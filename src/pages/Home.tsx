import { AlertCircle, Gift, LoaderCircle, Plus, Sparkles, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { GiftIdeaModal } from "../components/GiftIdeaModal";
import { Header } from "../components/Header";
import { ParticipantGrid } from "../components/ParticipantGrid";
import { ParticipantModal } from "../components/ParticipantModal";
import { SearchBar } from "../components/SearchBar";
import { Button } from "../components/ui/Button";
import { useParticipants } from "../hooks/useParticipants";
import type { Participant } from "../types";

export function Home() {
  const { participants, loading, error, refresh } = useParticipants();
  const [search, setSearch] = useState("");
  const [participantModalOpen, setParticipantModalOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [toast, setToast] = useState("");

  const filteredParticipants = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return participants;
    return participants.filter((participant) => participant.name.toLocaleLowerCase().includes(query));
  }, [participants, search]);

  const giftCount = participants.reduce((total, participant) => total + participant.giftCount, 0);

  async function handleCreated(_participantId: string, tokenSaved: boolean) {
    try {
      await refresh();
      setToast(tokenSaved
        ? "Sua lista foi salva! Agora todos podem ver suas dicas."
        : "Lista salva. Não foi possível guardar a permissão de edição neste navegador.");
    } catch {
      setToast("Cadastro salvo, mas a lista não atualizou. Tente recarregar a página.");
    }
    window.setTimeout(() => setToast(""), 6000);
  }

  async function handleChanged() {
    try {
      await refresh();
    } catch {
      // The refresh hook displays the connection error in the dashboard.
    }
  }

  return (
    <div className="min-h-screen bg-cream text-slate-800">
      <Header />
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <section className="relative overflow-hidden rounded-[2rem] bg-pine px-6 py-9 text-white shadow-xl shadow-pine/10 sm:px-10 sm:py-12">
          <div className="absolute -right-10 -top-12 h-56 w-56 rounded-full border-[24px] border-white/5" />
          <div className="absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-gold/10 blur-2xl" />
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85">
              <Sparkles className="h-3.5 w-3.5 text-gold" /> Natal com mais carinho
            </span>
            <h1 className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              🎁 Amigo Secreto
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
              Compartilhe suas ideias de presentes e descubra o que seus amigos gostariam de ganhar!
            </p>
            <Button
              className="mt-7 bg-white text-pine hover:bg-white/90"
              onClick={() => setParticipantModalOpen(true)}
            >
              <Plus className="h-4 w-4" /> Adicionar participante
            </Button>
          </div>
          <Gift className="absolute bottom-8 right-10 hidden h-24 w-24 rotate-12 text-white/10 sm:block" />
        </section>

        {error && (
          <div role="alert" className="mt-6 flex items-start gap-3 rounded-2xl border border-berry/20 bg-white px-4 py-4 text-sm text-berry">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Não foi possível conectar ao Supabase.</p>
              <p className="mt-1 text-berry/85">{error}</p>
              <p className="mt-2 text-xs text-slate-500">Confira as variáveis de ambiente e se a Edge Function está publicada.</p>
            </div>
          </div>
        )}

        <section className="mt-9">
          <div className="mb-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-berry">A lista da turma</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">Conheça os participantes</h2>
            </div>
            <SearchBar value={search} onChange={setSearch} />
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3 sm:max-w-md">
            <div className="flex items-center gap-3 rounded-2xl border border-pine/10 bg-white px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine/10 text-pine">
                <UsersRound className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-lg font-bold leading-5 text-slate-800">{participants.length}</span>
                <span className="text-xs text-slate-500">participantes</span>
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-pine/10 bg-white px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-berry/10 text-berry">
                <Gift className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-lg font-bold leading-5 text-slate-800">{giftCount}</span>
                <span className="text-xs text-slate-500">ideias de presente</span>
              </span>
            </div>
          </div>

          {loading && participants.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-3xl bg-white py-16 text-sm text-slate-500">
              <LoaderCircle className="h-5 w-5 animate-spin text-pine" /> Carregando participantes...
            </div>
          ) : (
            <ParticipantGrid
              participants={filteredParticipants}
              onView={setSelectedParticipant}
              hasSearch={Boolean(search.trim())}
            />
          )}
          <p className="mt-4 text-center text-xs text-slate-400">
            A lista é atualizada automaticamente a cada 30 segundos.
          </p>
        </section>
      </main>

      <ParticipantModal
        open={participantModalOpen}
        onOpenChange={setParticipantModalOpen}
        existingNames={participants.map((participant) => participant.name)}
        onCreated={(id, saved) => void handleCreated(id, saved)}
      />
      <GiftIdeaModal
        participant={selectedParticipant}
        open={Boolean(selectedParticipant)}
        onOpenChange={(open) => { if (!open) setSelectedParticipant(null); }}
        onChanged={() => void handleChanged()}
      />

      {toast && (
        <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-pine px-5 py-3 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
