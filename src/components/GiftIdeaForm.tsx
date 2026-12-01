import { Link2, LoaderCircle, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { validateGift, toGiftInput } from "../utils/validators";
import type { GiftInput } from "../types";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

interface GiftIdeaFormProps {
  onSubmit: (gift: GiftInput) => Promise<void>;
  busy?: boolean;
  submitLabel?: string;
}

export function GiftIdeaForm({ onSubmit, busy = false, submitLabel = "Adicionar presente" }: GiftIdeaFormProps) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateGift(name, url);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    try {
      await onSubmit(toGiftInput(name, url));
      setName("");
      setUrl("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Não foi possível salvar o presente.");
    }
  }

  return (
    <form className="space-y-3 rounded-2xl border border-pine/10 bg-white p-4" onSubmit={handleSubmit}>
      <label className="block text-xs font-semibold text-slate-600" htmlFor="gift-name">
        Nome ou descrição do presente
      </label>
      <Input
        id="gift-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Ex.: Tênis de corrida"
        maxLength={200}
        required
      />
      <label className="flex items-center gap-2 text-xs font-semibold text-slate-600" htmlFor="gift-url">
        <Link2 className="h-3.5 w-3.5" /> Link do produto <span className="font-normal text-slate-400">(opcional)</span>
      </label>
      <Input
        id="gift-url"
        type="url"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        placeholder="https://..."
        maxLength={2048}
      />
      {error && <p role="alert" className="text-sm text-berry">{error}</p>}
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        {busy ? "Adicionando..." : submitLabel}
      </Button>
    </form>
  );
}
