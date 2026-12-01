import { ExternalLink, Gift, LoaderCircle, Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { GiftIdea, GiftInput, Participant } from "../types";
import { addGiftIdea, deleteGiftIdea, listGiftIdeas, updateGiftIdea } from "../services/giftIdeas";
import { getManagementToken } from "../utils/managementTokens";
import { validateGift, toGiftInput } from "../utils/validators";
import { GiftIdeaForm } from "./GiftIdeaForm";
import { Button } from "./ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/Dialog";
import { Input } from "./ui/Input";

interface GiftIdeaModalProps {
  participant: Participant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChanged: () => void;
}

export function GiftIdeaModal({ participant, open, onOpenChange, onChanged }: GiftIdeaModalProps) {
  const [gifts, setGifts] = useState<GiftIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<GiftIdea | null>(null);
  const [editName, setEditName] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editError, setEditError] = useState("");

  const participantId = participant?.id;
  const managementToken = participantId ? getManagementToken(participantId) : null;

  async function reload() {
    if (!participantId) return;
    setLoading(true);
    setError("");
    try {
      setGifts(await listGiftIdeas(participantId));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar as dicas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open || !participantId) return;
    setEditing(null);
    setNotice("");
    setEditError("");
    void reload();
  }, [open, participantId]);

  async function addGift(gift: GiftInput) {
    if (!participantId || !managementToken) throw new Error("Este navegador não tem permissão para editar esta lista.");
    await addGiftIdea(participantId, managementToken, gift);
    setNotice("Presente adicionado à lista.");
    await reload();
    onChanged();
  }

  function startEditing(gift: GiftIdea) {
    setEditing(gift);
    setEditName(gift.gift_name);
    setEditUrl(gift.gift_url ?? "");
    setEditError("");
  }

  async function saveEdit() {
    if (!participantId || !managementToken || !editing) return;
    const validationError = validateGift(editName, editUrl);
    if (validationError) {
      setEditError(validationError);
      return;
    }
    setSaving(true);
    setEditError("");
    try {
      const updated = await updateGiftIdea(
        participantId,
        managementToken,
        editing.id,
        toGiftInput(editName, editUrl),
      );
      setGifts((current) => current.map((gift) => gift.id === updated.id ? updated : gift));
      setEditing(null);
      setNotice("Dica atualizada.");
      onChanged();
    } catch (saveError) {
      setEditError(saveError instanceof Error ? saveError.message : "Não foi possível atualizar a dica.");
    } finally {
      setSaving(false);
    }
  }

  async function removeGift(gift: GiftIdea) {
    if (!participantId || !managementToken) return;
    if (!window.confirm(`Excluir a sugestão "${gift.gift_name}"?`)) return;
    setSaving(true);
    setError("");
    try {
      await deleteGiftIdea(participantId, managementToken, gift.id);
      setGifts((current) => current.filter((item) => item.id !== gift.id));
      setNotice("Dica excluída.");
      setEditing(null);
      onChanged();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Não foi possível excluir a dica.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-amber-800">
          <Gift className="h-6 w-6" />
        </div>
        <DialogTitle className="font-display text-2xl font-bold text-slate-900">
          As dicas de {participant?.name ?? "participante"}
        </DialogTitle>
        <DialogDescription className="mt-2 text-sm leading-6 text-slate-500">
          Algumas ideias para acertar em cheio no presente.
        </DialogDescription>

        <div className="mt-6 space-y-3">
          {error && <p role="alert" className="rounded-xl bg-berry/10 px-4 py-3 text-sm text-berry">{error}</p>}
          {notice && <p role="status" className="rounded-xl bg-pine/10 px-4 py-3 text-sm text-pine">{notice}</p>}
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
              <LoaderCircle className="h-4 w-4 animate-spin" /> Carregando dicas...
            </div>
          ) : gifts.length === 0 ? (
            <p className="rounded-2xl bg-white px-4 py-6 text-center text-sm text-slate-500">
              Ainda não há sugestões cadastradas.
            </p>
          ) : (
            <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {gifts.map((gift) => (
                <li key={gift.id} className="rounded-2xl border border-pine/10 bg-white p-4">
                  {editing?.id === gift.id ? (
                    <div className="space-y-3">
                      <Input
                        aria-label="Nome do presente"
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        maxLength={200}
                        autoFocus
                      />
                      <Input
                        aria-label="Link do produto"
                        type="url"
                        value={editUrl}
                        onChange={(event) => setEditUrl(event.target.value)}
                        placeholder="Link do produto (opcional)"
                        maxLength={2048}
                      />
                      {editError && <p role="alert" className="text-sm text-berry">{editError}</p>}
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancelar</Button>
                        <Button size="sm" onClick={() => void saveEdit()} disabled={saving}>
                          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                          Salvar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800">{gift.gift_name}</p>
                        {gift.gift_url && (
                          <a
                            href={gift.gift_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-sm text-pine underline decoration-pine/30 underline-offset-2 hover:decoration-pine"
                          >
                            <span className="truncate">Ver produto</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        )}
                      </div>
                      {managementToken && (
                        <div className="flex shrink-0">
                          <Button variant="ghost" size="icon" aria-label="Editar dica" onClick={() => startEditing(gift)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" aria-label="Excluir dica" onClick={() => void removeGift(gift)} disabled={saving}>
                            <Trash2 className="h-4 w-4 text-berry" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {managementToken && (
            <div className="pt-2">
              <GiftIdeaForm onSubmit={addGift} busy={saving} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
