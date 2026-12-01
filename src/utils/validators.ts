import type { GiftInput } from "../types";

export function validateParticipantName(name: string): string | null {
  const value = name.trim();
  if (!value) return "Informe seu nome para continuar.";
  if (value.length > 100) return "O nome deve ter até 100 caracteres.";
  return null;
}

export function validateGift(giftName: string, giftUrl: string): string | null {
  const name = giftName.trim();
  const link = giftUrl.trim();
  if (!name) return "Informe o nome do presente.";
  if (name.length > 200) return "O presente deve ter até 200 caracteres.";
  if (!link) return null;
  if (link.length > 2048) return "O link deve ter até 2048 caracteres.";

  try {
    const url = new URL(link);
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password) {
      return "Informe um link válido começando com http:// ou https://.";
    }
  } catch {
    return "Informe um link válido começando com http:// ou https://.";
  }
  return null;
}

export function normalizedName(name: string): string {
  return name.trim().toLocaleLowerCase();
}

export function toGiftInput(giftName: string, giftUrl: string): GiftInput {
  return { gift_name: giftName.trim(), gift_url: giftUrl.trim() || null };
}
