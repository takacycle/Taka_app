import { supabase, isOfflineMode } from "./supabase";
import { DEMO_POINTS_BALANCE } from "./ledger";
import { generateRedemptionCode } from "./demo-format";

export interface Reward {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  category: string | null;
  imageKey: string | null;
  /** Catalogue extras: partner logo line + remaining stock + emoji fallback art. */
  partnerName?: string | null;
  stockLeft?: number | null;
  emoji?: string | null;
}

export interface RedeemResult {
  redemptionId: string;
  newBalance: number;
  /** Redemption code + expiry — the demo fills these; the edge function
   * returns them whenever its response carries a code. */
  code?: string;
  expiresAt?: string;
}

/** 8-item catalogue mirroring design-exports/v11/rewards-1.png (2,840 pts · 143 left each). */
export const DEMO_REWARDS: Reward[] = [
  {
    id: "r-mtn-20",
    name: "₵20 MTN Airtime",
    description:
      "Enjoy ₵20 MTN Airtime courtesy of MTN — one of our verified Takacycle partners. Redeem your Taka Points for real value while supporting Ghana's plastic recycling movement.",
    pointsCost: 2840,
    category: "Food & Drink",
    imageKey: "mtn",
    partnerName: "MTN",
    stockLeft: 143,
    emoji: "📶",
  },
  {
    id: "r-shoprite-50",
    name: "Shoprite ₵50 voucher",
    description:
      "Enjoy a Shoprite ₵50 voucher courtesy of Shoprite — one of our verified Takacycle partners. Redeem your Taka Points for real value while supporting Ghana's plastic recycling movement.",
    pointsCost: 2840,
    category: "Shopping",
    imageKey: "shoprite",
    partnerName: "Shoprite",
    stockLeft: 143,
    emoji: "🛍️",
  },
  {
    id: "r-tshirt",
    name: "Takacycle T-Shirt",
    description:
      "Enjoy Takacycle T-Shirt courtesy of Takacycle — one of our verified Takacycle partners. Redeem your Taka Points for real value while supporting Ghana's plastic recycling movement.",
    pointsCost: 2840,
    category: "Merch",
    imageKey: "tshirt",
    partnerName: "Takacycle",
    stockLeft: 143,
    emoji: "👕",
  },
  {
    id: "r-tote-bag",
    name: "Takacycle Tote Bag",
    description:
      "Enjoy the Takacycle Tote Bag courtesy of Takacycle — one of our verified Takacycle partners. Redeem your Taka Points for real value while supporting Ghana's plastic recycling movement.",
    pointsCost: 2840,
    category: "Merch",
    imageKey: "tote-bag",
    partnerName: "Takacycle",
    stockLeft: 143,
    emoji: "👜",
  },
  {
    id: "r-vodafone-50",
    name: "₵50 Vodafone Airtime",
    description:
      "Enjoy ₵50 Vodafone Airtime courtesy of Vodafone — one of our verified Takacycle partners. Redeem your Taka Points for real value while supporting Ghana's plastic recycling movement.",
    pointsCost: 2840,
    category: "Services",
    imageKey: null,
    partnerName: "Vodafone",
    stockLeft: 143,
    emoji: "📶",
  },
  {
    id: "r-shoprite-100",
    name: "₵100 Shoprite voucher",
    description:
      "Enjoy a ₵100 Shoprite voucher courtesy of Shoprite — one of our verified Takacycle partners. Redeem your Taka Points for real value while supporting Ghana's plastic recycling movement.",
    pointsCost: 2840,
    category: "Shopping",
    imageKey: "shoprite",
    partnerName: "Shoprite",
    stockLeft: 143,
    emoji: "🛍️",
  },
  {
    id: "r-cap",
    name: "Takacycle Cap",
    description:
      "Enjoy the Takacycle Cap courtesy of Takacycle — one of our verified Takacycle partners. Redeem your Taka Points for real value while supporting Ghana's plastic recycling movement.",
    pointsCost: 2840,
    category: "Merch",
    imageKey: null,
    partnerName: "Takacycle",
    stockLeft: 143,
    emoji: "🧢",
  },
  {
    id: "r-bottle",
    name: "Takacycle Water Bottle",
    description:
      "Enjoy the Takacycle Water Bottle courtesy of Takacycle — one of our verified Takacycle partners. Redeem your Taka Points for real value while supporting Ghana's plastic recycling movement.",
    pointsCost: 2840,
    category: "Merch",
    imageKey: null,
    partnerName: "Takacycle",
    stockLeft: 143,
    emoji: "🥤",
  },
];

interface RewardDbRow {
  id: string;
  name: string;
  description: string;
  points_cost: number;
  category: string | null;
  image_key: string | null;
  partner_name?: string | null;
  stock_left?: number | null;
}

function mapReward(row: RewardDbRow): Reward {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    pointsCost: row.points_cost,
    category: row.category,
    imageKey: row.image_key,
    partnerName: row.partner_name ?? null,
    stockLeft: row.stock_left ?? null,
    emoji: null,
  };
}

export async function listActiveRewards(): Promise<Reward[]> {
  if (isOfflineMode) {
    return DEMO_REWARDS;
  }

  const { data, error } = await supabase
    .from("rewards")
    .select("id, name, description, points_cost, category, image_key, partner_name, stock_left")
    .eq("is_active", true)
    .order("points_cost", { ascending: true });

  if (error) throw error;

  return ((data ?? []) as RewardDbRow[]).map(mapReward);
}

export async function getReward(id: string): Promise<Reward | null> {
  if (isOfflineMode) {
    return DEMO_REWARDS.find((reward) => reward.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("rewards")
    .select("id, name, description, points_cost, category, image_key, partner_name, stock_left")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapReward(data as RewardDbRow) : null;
}

export async function redeemReward(rewardId: string): Promise<RedeemResult> {
  if (isOfflineMode) {
    const reward = DEMO_REWARDS.find((r) => r.id === rewardId);
    return {
      redemptionId: `demo-${Date.now()}`,
      newBalance: Math.max(0, DEMO_POINTS_BALANCE - (reward?.pointsCost ?? 0)),
      code: generateRedemptionCode(),
      expiresAt: new Date(Date.now() + 30 * 86_400_000).toISOString(),
    };
  }

  const { data, error } = await supabase.functions.invoke("redeem-reward", {
    body: { rewardId },
  });
  if (error) throw error;

  return {
    redemptionId: data.redemption_id,
    newBalance: data.new_balance,
    code: data.code,
    expiresAt: data.expires_at,
  };
}
