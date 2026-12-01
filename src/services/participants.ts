import type { Participant, GiftInput } from "../types";
import { invoke } from "./supabase";

export async function listParticipants(): Promise<Participant[]> {
  const result = await invoke<{ participants: Participant[] }>({ action: "listParticipants" });
  return result.participants;
}

export async function checkParticipantName(name: string): Promise<boolean> {
  const result = await invoke<{ available: boolean }>({ action: "checkName", name });
  return result.available;
}

export async function registerParticipant(name: string, gifts: GiftInput[]) {
  return invoke<{ participant: { id: string }; managementToken: string }>({
    action: "registerParticipant",
    name,
    gifts,
  });
}
