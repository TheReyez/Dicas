import { ArrowUpRight, Gift, Sparkles } from "lucide-react";
import { Button } from "./ui/Button";
import type { Participant } from "../types";

interface ParticipantCardProps {
  participant: Participant;
  onView: (participant: Participant) => void;
}

export function ParticipantCard({ participant, onView }: ParticipantCardProps) {
  const initial = participant.name.trim().charAt(0).toLocaleUpperCase();
  return (
    <article className="group rounded-3xl border border-pine/10 bg-white p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pine/10 font-display text-xl font-bold text-pine">
          {initial}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
          <Sparkles className="h-3.5 w-3.5 text-gold" />
          {participant.giftCount > 0 ? "Dicas cadastradas" : "Sem dicas ainda"}
        </span>
      </div>
      <h3 className="mt-5 truncate font-display text-lg font-bold text-slate-800" title={participant.name}>
        {participant.name}
      </h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
        <Gift className="h-4 w-4 text-berry" />
        {participant.giftCount} {participant.giftCount === 1 ? "ideia de presente" : "ideias de presente"}
      </p>
      <Button className="mt-5 w-full" variant="secondary" onClick={() => onView(participant)}>
        Ver dicas <ArrowUpRight className="h-4 w-4" />
      </Button>
    </article>
  );
}
