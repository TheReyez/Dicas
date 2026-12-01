export interface Participant {
  id: string;
  name: string;
  created_at: string;
  giftCount: number;
}

export interface GiftIdea {
  id: string;
  participant_id: string;
  gift_name: string;
  gift_url: string | null;
  created_at: string;
}

export interface GiftInput {
  gift_name: string;
  gift_url: string | null;
}
