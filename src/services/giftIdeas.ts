import type { GiftIdea, GiftInput } from "../types";
import { invoke } from "./supabase";

export async function listGiftIdeas(participantId: string): Promise<GiftIdea[]> {
  const result = await invoke<{ gifts: GiftIdea[] }>({ action: "listGiftIdeas", participantId });
  return result.gifts;
}

export async function updateGiftIdea(
  participantId: string,
  managementToken: string,
  giftId: string,
  gift: GiftInput,
): Promise<GiftIdea> {
  const result = await invoke<{ gift: GiftIdea }>({
    action: "updateGift",
    participantId,
    managementToken,
    giftId,
    ...gift,
  });
  return result.gift;
}

export async function addGiftIdea(
  participantId: string,
  managementToken: string,
  gift: GiftInput,
): Promise<GiftIdea> {
  const result = await invoke<{ gift: GiftIdea }>({
    action: "addGift",
    participantId,
    managementToken,
    ...gift,
  });
  return result.gift;
}

export async function deleteGiftIdea(
  participantId: string,
  managementToken: string,
  giftId: string,
): Promise<void> {
  await invoke({ action: "deleteGift", participantId, managementToken, giftId });
}
