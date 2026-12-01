import { Check, ChevronLeft, Gift, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { GiftInput } from "../types";
import { checkParticipantName, registerParticipant } from "../services/participants";
import { normalizedName, toGiftInput, validateGift, validateParticipantName } from "../utils/validators";
import { saveManagementToken } from "../utils/managementTokens";
import { Button } from "./ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/Dialog";
import { Input } from "./ui/Input";

interface ParticipantModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingNames: string[];
  onCreated: (participantId: string, tokenSaved: boolean) => void;
}

export function ParticipantModal({ open, onOpenChange, existingNames, onCreated }: ParticipantModalProps) {
  const [step, setStep] = useState<"name" | "gifts">("name");
  const [name, setName] = useState("");
  const [giftName, setGiftName] = useState("");
  const [giftUrl, setGiftUrl] = useState("");
  const [gifts, setGifts] = useState<GiftInput[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setStep("name");
      setName("");
      setGiftName("");
      setGiftUrl("");
      setGifts([]);
      setEditingIndex(null);
      setError("");
      setBusy(false);
    }
  }, [open]);

  function close() {
    if (!busy) onOpenChange(false);
  }

  async function continueToGifts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateParticipantName(name);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (existingNames.some((existing) => normalizedName(existing) === normalizedName(name))) {
      setError("Já existe um participante com esse nome. Confira a grafia ou use outro nome.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const available = await checkParticipantName(name.trim());
      if (!available) {
        setError("Já existe um participante com esse nome. Confira a grafia ou use outro nome.");
        return;
      }
      setStep("gifts");
    } catch (checkError) {
      setError(checkError instanceof Error ? checkError.message : "Não foi possível verificar esse nome.");
    } finally {
      setBusy(false);
    }
  }

  function addOrUpdateGift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateGift(giftName, giftUrl);
    if (validationError) {
      setError(validationError);
      return;
    }
    const next = [...gifts];
    const gift = toGiftInput(giftName, giftUrl);
    if (editingIndex === null) next.push(gift);
    else next[editingIndex] = gift;
    setGifts(next);
    setGiftName("");
    setGiftUrl("");
    setEditingIndex(null);
    setError("");
  }

  function editGift(index: number) {
    setGiftName(gifts[index].gift_name);
    setGiftUrl(gifts[index].gift_url ?? "");
    setEditingIndex(index);
    setError("");
  }

  function removeGift(index: number) {
    if (!window.confirm(`Excluir a sugestão "${gifts[index].gift_name}"?`)) return;
    setGifts(gifts.filter((_, itemIndex) => itemIndex !== index));
    if (editingIndex === index) {
      setEditingIndex(null);
      setGiftName("");
      setGiftUrl("");
    }
  }

  async function saveParticipant() {
    setBusy(true);
    setError("");
    try {
      const result = await registerParticipant(name.trim(), gifts);
      const tokenSaved = saveManagementToken(result.participant.id, result.managementToken);
      onCreated(result.participant.id, tokenSaved);
      onOpenChange(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Não foi possível salvar suas dicas.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && close()}>
      <DialogContent>
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-berry/10 text-berry">
          <Gift className="h-6 w-6" />
        </div>
        <DialogTitle className="font-display text-2xl font-bold text-slate-900">
          {step === "name" ? "Vamos começar!" : "Quais presentes você gostaria de ganhar?"}
        </DialogTitle>
        <DialogDescription className="mt-2 text-sm leading-6 text-slate-500">
          {step === "name"
            ? "Informe seu nome para criar sua lista de desejos."
            : "Adicione quantas ideias quiser. Você pode incluir um link, se tiver."}
        </DialogDescription>

        {step === "name" ? (
          <form onSubmit={continueToGifts} className="mt-6 space-y-4">
            <label htmlFor="participant-name" className="text-sm font-semibold text-slate-700">Seu nome</label>
            <Input
              id="participant-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Ana Silva"
              maxLength={100}
              autoFocus
              required
            />
            {error && <p role="alert" className="text-sm text-berry">{error}</p>}
            <Button className="w-full" type="submit" disabled={busy}>
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
              {busy ? "Verificando..." : "Continuar"}
            </Button>
          </form>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-pine/5 px-4 py-3 text-sm text-pine">
              Sua lista será criada para <strong>{name.trim()}</strong>
            </div>
            <form onSubmit={addOrUpdateGift} className="space-y-3 rounded-2xl border border-pine/10 bg-white p-4">
              <label htmlFor="new-gift-name" className="block text-xs font-semibold text-slate-600">
                Nome ou descrição do presente
              </label>
              <Input
                id="new-gift-name"
                value={giftName}
                onChange={(event) => setGiftName(event.target.value)}
                placeholder="Ex.: Tênis de corrida"
                maxLength={200}
                required
              />
              <label htmlFor="new-gift-url" className="block text-xs font-semibold text-slate-600">
                Link do produto <span className="font-normal text-slate-400">(opcional)</span>
              </label>
              <Input
                id="new-gift-url"
                type="url"
                value={giftUrl}
                onChange={(event) => setGiftUrl(event.target.value)}
                placeholder="https://..."
                maxLength={2048}
              />
              <Button type="submit" variant="secondary" className="w-full">
                {editingIndex === null ? <Plus className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                {editingIndex === null ? "Adicionar presente" : "Atualizar presente"}
              </Button>
            </form>

            {error && <p role="alert" className="text-sm text-berry">{error}</p>}

            {gifts.length > 0 && (
              <ul className="max-h-48 space-y-2 overflow-y-auto">
                {gifts.map((gift, index) => (
                  <li key={`${gift.gift_name}-${index}`} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-700">{gift.gift_name}</span>
                      {gift.gift_url && <span className="block truncate text-xs text-slate-400">{gift.gift_url}</span>}
                    </span>
                    <span className="flex shrink-0">
                      <Button type="button" size="icon" variant="ghost" aria-label="Editar presente" onClick={() => editGift(index)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button type="button" size="icon" variant="ghost" aria-label="Excluir presente" onClick={() => removeGift(index)}>
                        <Trash2 className="h-4 w-4 text-berry" />
                      </Button>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={() => { setStep("name"); setError(""); }} disabled={busy}>
                <ChevronLeft className="h-4 w-4" /> Voltar
              </Button>
              <Button type="button" className="flex-1" onClick={() => void saveParticipant()} disabled={busy}>
                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {busy ? "Salvando..." : "Salvar minhas dicas"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
