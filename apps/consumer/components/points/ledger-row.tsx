/**
 * LedgerRow — one points-history line, shared verbatim by the Points tab
 * card and the Points History screen (design-exports/v11/points-b.png).
 *
 * Icon circle (green star = earn, red gift = spend) · title + "CODE • Kind"
 * caption · date over a green/red signed amount on the right.
 */
import {  View } from "react-native";
import { Text } from "./../ui/app-text";
import { Ionicons } from "@expo/vector-icons";
import type { PointsHistoryRow } from "../../lib/ledger";
import { formatDateLong } from "../../lib/demo-format";
import { colors } from "../../lib/theme";

export function formatLedgerAmount(row: PointsHistoryRow): string {
  const n = Math.abs(row.amount).toLocaleString("en-US");
  return row.kind === "earned" ? `+${n}` : `−${n}`;
}

export function LedgerRow({ row }: { row: PointsHistoryRow }) {
  const earned = row.kind === "earned";
  return (
    <View className="flex-row items-center gap-[12px] px-[16px] py-[14px]">
      <View
        className="h-[44px] w-[44px] items-center justify-center rounded-full"
        style={{ backgroundColor: earned ? colors.primarySoft : colors.chipDangerBg }}
      >
        <Ionicons
          name={earned ? "star-outline" : "gift-outline"}
          size={20}
          color={earned ? colors.primary : colors.statusDanger}
        />
      </View>

      <View className="flex-1">
        <Text className="text-[16px] font-semibold text-strong" numberOfLines={1}>
          {row.title}
        </Text>
        <View className="mt-[3px] flex-row items-center gap-[6px]">
          {row.pickupCode && <Text className="text-[13px] text-muted">{row.pickupCode}</Text>}
          <View className="h-[3px] w-[3px] rounded-full bg-muted" />
          <Text className="text-[13px] text-muted">{earned ? "Earn" : "Spend"}</Text>
        </View>
      </View>

      <View className="items-end">
        <Text className="text-[13px] text-muted">{formatDateLong(row.createdAt)}</Text>
        <Text
          className="mt-[3px] text-[18px] font-bold"
          style={{ color: earned ? colors.primary : colors.statusDanger }}
        >
          {formatLedgerAmount(row)}
        </Text>
      </View>
    </View>
  );
}

/** Hairline between ledger rows, inset from the card edges. */
export function LedgerDivider() {
  return <View className="mx-[16px] h-px bg-surface-alt" />;
}
