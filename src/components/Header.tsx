import { Gift, Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="relative overflow-hidden border-b border-pine/10 bg-white/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <a href="/" className="flex items-center gap-3" aria-label="Amigo Secreto - início">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pine text-white shadow-sm">
            <Gift className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-pine">Amigo Secreto</span>
        </a>
        <div className="hidden items-center gap-2 rounded-full bg-gold/10 px-4 py-2 text-xs font-semibold text-amber-800 sm:flex">
          <Sparkles className="h-4 w-4 text-gold" />
          Um presente cheio de carinho
        </div>
      </div>
    </header>
  );
}
