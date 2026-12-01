import { useCallback, useEffect, useState } from "react";
import type { Participant } from "../types";
import { listParticipants } from "../services/participants";

export function useParticipants() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    try {
      const current = await listParticipants();
      setParticipants(current);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Não foi possível carregar participantes.";
      setError(message);
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh().catch(() => undefined);
    const timer = window.setInterval(() => {
      void refresh().catch(() => undefined);
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return { participants, loading, error, refresh };
}
