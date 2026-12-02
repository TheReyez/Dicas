import { createClient } from "https://esm.sh/@supabase/supabase-js@2.75.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const legacyServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const secretKeysValue = Deno.env.get("SUPABASE_SECRET_KEYS");

if (!supabaseUrl) throw new Error("A variável SUPABASE_URL não está disponível na Edge Function.");

let defaultSecretKey = legacyServiceRoleKey;
if (!defaultSecretKey && secretKeysValue) {
  const secretKeys = JSON.parse(secretKeysValue) as Record<string, unknown>;
  const configuredKey = secretKeys.default;
  if (typeof configuredKey === "string" && configuredKey.length > 0) {
    defaultSecretKey = configuredKey;
  }
}
if (!defaultSecretKey) {
  throw new Error("Nenhuma chave secreta Supabase padrão está disponível na Edge Function.");
}

const supabase = createClient(supabaseUrl, defaultSecretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

type GiftInput = { gift_name: string; gift_url?: string | null };
type RequestBody = Record<string, unknown> & { action?: string };

class InvalidRequest extends Error {}

function invalid(message: string): never {
  throw new InvalidRequest(message);
}

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function validateName(value: unknown): string {
  if (typeof value !== "string") invalid("Informe seu nome.");
  const name = value.trim();
  if (name.length < 1 || name.length > 100) invalid("O nome deve ter até 100 caracteres.");
  return name;
}

function validateGift(value: unknown): GiftInput {
  if (!value || typeof value !== "object") invalid("Dica de presente inválida.");
  const gift = value as Record<string, unknown>;
  if (typeof gift.gift_name !== "string") invalid("Informe o nome do presente.");
  const gift_name = gift.gift_name.trim();
  if (gift_name.length < 1 || gift_name.length > 200) {
    invalid("O presente deve ter até 200 caracteres.");
  }

  const rawUrl = typeof gift.gift_url === "string" ? gift.gift_url.trim() : "";
  if (rawUrl.length > 2048) invalid("O link deve ter até 2048 caracteres.");
  if (rawUrl) {
    let url: URL;
    try {
      url = new URL(rawUrl);
    } catch {
      invalid("Informe um link válido começando com http:// ou https://.");
    }
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password) {
      invalid("Informe um link válido começando com http:// ou https://.");
    }
  }
  return { gift_name, gift_url: rawUrl || null };
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function secureToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function authorize(participantId: string, token: unknown): Promise<boolean> {
  if (typeof token !== "string" || token.length < 32 || token.length > 256) return false;
  const { data, error } = await supabase
    .from("participants")
    .select("management_token_hash")
    .eq("id", participantId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return false;
  return (await hashToken(token)) === data.management_token_hash;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return response({ error: "Método não permitido." }, 405);

  try {
    const body = (await request.json()) as RequestBody;
    switch (body.action) {
      case "listParticipants": {
        const { data, error } = await supabase
          .from("participants")
          .select("id, name, created_at, gift_ideas(count)")
          .order("name", { ascending: true });
        if (error) throw error;
        const participants = (data ?? []).map((participant) => ({
          id: participant.id,
          name: participant.name,
          created_at: participant.created_at,
          giftCount: participant.gift_ideas?.[0]?.count ?? 0,
        }));
        return response({ participants });
      }

      case "checkName": {
        const name = validateName(body.name);
        const { data, error } = await supabase.from("participants").select("name");
        if (error) throw error;
        const exists = (data ?? []).some((participant) =>
          participant.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
        );
        return response({ available: !exists });
      }

      case "listGiftIdeas": {
        if (typeof body.participantId !== "string") invalid("Participante inválido.");
        const { data, error } = await supabase
          .from("gift_ideas")
          .select("id, participant_id, gift_name, gift_url, created_at")
          .eq("participant_id", body.participantId)
          .order("created_at", { ascending: true });
        if (error) throw error;
        return response({ gifts: data ?? [] });
      }

      case "registerParticipant": {
        const name = validateName(body.name);
        if (!Array.isArray(body.gifts)) invalid("A lista de presentes é inválida.");
        const gifts = body.gifts.map(validateGift);
        const token = secureToken();
        const { data, error } = await supabase.rpc("register_participant", {
          p_name: name,
          p_management_token_hash: await hashToken(token),
          p_gifts: gifts,
        });
        if (error) {
          if (error.code === "23505") return response({ error: "Já existe um participante com esse nome." }, 409);
          throw error;
        }
        return response({ participant: data, managementToken: token }, 201);
      }

      case "updateGift": {
        const participantId = body.participantId;
        const giftId = body.giftId;
        if (typeof participantId !== "string" || typeof giftId !== "string") {
          invalid("Dica inválida.");
        }
        if (!(await authorize(participantId, body.managementToken))) {
          return response({ error: "Você não tem autorização para alterar estas dicas." }, 403);
        }
        const gift = validateGift({ gift_name: body.gift_name, gift_url: body.gift_url });
        const { data, error } = await supabase
          .from("gift_ideas")
          .update(gift)
          .eq("id", giftId)
          .eq("participant_id", participantId)
          .select("id, participant_id, gift_name, gift_url, created_at")
          .maybeSingle();
        if (error) throw error;
        if (!data) return response({ error: "Dica não encontrada." }, 404);
        return response({ gift: data });
      }

      case "addGift": {
        const participantId = body.participantId;
        if (typeof participantId !== "string") invalid("Participante inválido.");
        if (!(await authorize(participantId, body.managementToken))) {
          return response({ error: "Você não tem autorização para alterar estas dicas." }, 403);
        }
        const gift = validateGift({ gift_name: body.gift_name, gift_url: body.gift_url });
        const { data, error } = await supabase
          .from("gift_ideas")
          .insert({ ...gift, participant_id: participantId })
          .select("id, participant_id, gift_name, gift_url, created_at")
          .single();
        if (error) throw error;
        return response({ gift: data }, 201);
      }

      case "deleteGift": {
        const participantId = body.participantId;
        const giftId = body.giftId;
        if (typeof participantId !== "string" || typeof giftId !== "string") {
          invalid("Dica inválida.");
        }
        if (!(await authorize(participantId, body.managementToken))) {
          return response({ error: "Você não tem autorização para alterar estas dicas." }, 403);
        }
        const { data, error } = await supabase
          .from("gift_ideas")
          .delete()
          .eq("id", giftId)
          .eq("participant_id", participantId)
          .select("id")
          .maybeSingle();
        if (error) throw error;
        if (!data) return response({ error: "Dica não encontrada." }, 404);
        return response({ success: true });
      }

      default:
        return response({ error: "Operação não reconhecida." }, 400);
    }
  } catch (error) {
    if (error instanceof InvalidRequest || error instanceof SyntaxError) {
      return response({ error: error.message || "Requisição inválida." }, 400);
    }
    console.error("gift-board request failed", error);
    return response({ error: "Erro interno ao processar a solicitação." }, 500);
  }
});
