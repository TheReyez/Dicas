import { UsersRound } from "lucide-react";
import type { Participant } from "../types";
import { ParticipantCard } from "./ParticipantCard";

interface ParticipantGridProps {
  participants: Participant[];
  onView: (participant: Participant) => void;
  hasSearch: boolean;
}

export function ParticipantGrid({ participants, onView, hasSearch }: ParticipantGridProps) {
  if (!participants.length) {
    return (
      <div className="rounded-3xl border border-dashed border-pine/20 bg-white/60 px-6 py-14 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-pine/10 text-pine">
          <UsersRound className="h-6 w-6" />
        </span>
        <h3 className="mt-4 font-display text-lg font-bold text-slate-800">
          {hasSearch ? "Ninguém encontrado" : "Sua lista começa aqui"}
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          {hasSearch ? "Tente buscar por outro nome." : "Adicione o primeiro participante para ver as dicas."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {participants.map((participant) => (
        <ParticipantCard key={participant.id} participant={participant} onView={onView} />
      ))}
    </div>
  );
}
