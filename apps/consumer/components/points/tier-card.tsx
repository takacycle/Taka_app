/**
 * TierCard — the "CURRENT TIER" card from the Points tab
 * (design-exports/v11/tier-2.png, bronze/silver/gold states).
 *
 * Crown + tier name on the left; "NEXT TIER" caps + "N kg to go" pill on
 * the right; "kg/current kg" + green percentage; orange progress bar
 * (medal-gold tail once Gold is reached); BRONZE/SILVER/GOLD crown legend;
 * info banner. Extracted from the Points tab so the profile suite can
 * reuse the exact same states.
 */
import {  View } from "react-native";
import { Text } from "./../ui/app-text";
import { Ionicons } from "@expo/vector-icons";
import type { BadgeTier } from "@takacycle/types";
import { BADGE_THRESHOLD_KG } from "@takacycle/types";
import { CrownIcon } from "../ui/simple-icons";
import { colors } from "../../lib/theme";

const TIER_LABEL: Record<BadgeTier, string> = { bronze: "Bronze", silver: "Silver", gold: "Gold" };
const NEXT_TIER: Record<BadgeTier, BadgeTier | null> = { bronze: "silver", silver: "gold", gold: null };

/** Crown-circle + label tint per tier state (gray crown while Silver, gold otherwise). */
const TIER_STYLE: Record<BadgeTier, { circle: string; crown: string; name: string }> = {
  bronze: { circle: "bg-gold-soft", crown: colors.bannerGoldFg, name: "text-gold" },
  silver: { circle: "bg-surface-alt", crown: colors.textMuted, name: "text-strong" },
  gold: { circle: "bg-gold-soft", crown: colors.bannerGoldFg, name: "text-gold" },
};

const LEGEND: { tier: BadgeTier; label: string; circle: string; text: string }[] = [
  { tier: "bronze", label: "BRONZE", circle: "bg-gold-soft", text: "text-medal-bronze" },
  { tier: "silver", label: "SILVER", circle: "bg-surface-alt", text: "text-muted" },
  { tier: "gold", label: "GOLD", circle: "bg-gold-soft", text: "text-gold" },
];

function formatKg(n: number): string {
  return n % 1 === 0 ? String(n) : n.toFixed(1);
}

export function TierCard({ lifetimeKg, tier }: { lifetimeKg: number; tier: BadgeTier }) {
  const currentThreshold = BADGE_THRESHOLD_KG[tier];
  const next = NEXT_TIER[tier];
  const nextThreshold = next ? BADGE_THRESHOLD_KG[next] : null;
  const kgToGo = next && nextThreshold ? Math.max(0, nextThreshold - lifetimeKg) : 0;
  const percent = Math.min(100, Math.max(0, Math.round((lifetimeKg / currentThreshold) * 100)));
  const style = TIER_STYLE[tier];

  return (
    <View className="rounded-[16px] bg-surface p-[16px]">
      <Text className="text-[12px] font-medium uppercase tracking-wide text-muted">Current tier</Text>

      {/* crown + tier name — next-tier pill column on the right */}
      <View className="mt-[10px] flex-row items-center justify-between">
        <View className="flex-row items-center gap-[10px]">
          <View className={`h-[40px] w-[40px] items-center justify-center rounded-full ${style.circle}`}>
            <CrownIcon color={style.crown} size={18} />
          </View>
          <Text className={`text-[24px] font-bold ${style.name}`}>{TIER_LABEL[tier]}</Text>
        </View>

        {next ? (
          <View className="items-end">
            <Text className="text-[11px] font-medium uppercase tracking-wide text-muted">
              Next tier: {TIER_LABEL[next]}
            </Text>
            <View className="mt-[6px] rounded-full bg-surface-alt px-[12px] py-[7px]">
              <Text className="text-[15px] font-semibold text-strong">{`${formatKg(kgToGo)} kg to go`}</Text>
            </View>
          </View>
        ) : (
          <View className="items-end">
            <Text className="text-[11px] font-medium uppercase tracking-wide text-muted">Highest tier</Text>
            <View className="mt-[6px] rounded-full bg-gold-soft px-[12px] py-[7px]">
              <Text className="text-[15px] font-semibold text-gold">Top tier unlocked</Text>
            </View>
          </View>
        )}
      </View>

      {/* progress caption + percentage */}
      <View className="mt-[14px] flex-row items-center justify-between">
        <Text className="text-[15px] font-semibold text-strong">{`${formatKg(lifetimeKg)}/${currentThreshold} kg`}</Text>
        <Text className="text-[13px] font-semibold text-primary">{`${percent}%`}</Text>
      </View>

      {/* progress bar — orange fill, medal-gold tail once Gold is reached */}
      <View className="mt-[8px] h-[8px] overflow-hidden rounded-full bg-surface-alt">
        <View
          className={`h-full rounded-full ${tier === "gold" ? "bg-medal-gold" : "bg-gold"}`}
          style={{ width: `${percent}%` }}
        />
      </View>

      {/* BRONZE / SILVER / GOLD crown legend */}
      <View className="mt-[10px] flex-row items-center justify-between">
        {LEGEND.map((marker) => (
          <View key={marker.tier} className="flex-row items-center gap-[5px]">
            <View className={`h-[18px] w-[18px] items-center justify-center rounded-full ${marker.circle}`}>
              <CrownIcon color={marker.tier === "silver" ? colors.textMuted : colors.bannerGoldFg} size={9} />
            </View>
            <Text className={`text-[11px] font-bold tracking-wide ${marker.text}`}>{marker.label}</Text>
          </View>
        ))}
      </View>

      {/* info banner */}
      <View className="mt-[12px] flex-row items-center gap-[6px] rounded-[10px] bg-surface-alt px-[12px] py-[10px]">
        <Ionicons name="information-circle-outline" size={14} color={colors.textMuted} />
        <Text className="flex-1 text-[11px] font-medium uppercase tracking-wide text-muted">
          Points cannot be transferred or converted to cash
        </Text>
      </View>
    </View>
  );
}
