/**
 * Points History (design-exports/v11/points-history-1.png).
 *
 * CenterHeader → All/Earned/Redeemed filter pills (selected = surface-alt
 * pill with green label) → month selector card (📅 month, prev/next
 * chevrons) → one continuous ledger card of rows identical to the Points
 * tab. Data via lib/ledger.ts only.
 *
 * The month opens on the latest month with activity (the render's ledger
 * rows all sit on March 24, 2026), then steps one month per chevron.
 */
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../lib/auth-context";
import {
  getPointsHistory,
  type PointsHistoryFilter,
  type PointsHistoryRow,
} from "../../lib/ledger";
import { LedgerRow, LedgerDivider } from "../../components/points/ledger-row";
import { CenterHeader } from "../../components/ui/center-header";
import { colors } from "../../lib/theme";
import { currentMonth, formatMonthLabel, monthOf, shiftMonth } from "../../lib/demo-format";

const FILTERS: { key: PointsHistoryFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "earned", label: "Earned" },
  { key: "redeemed", label: "Redeemed" },
];

export default function PointsHistoryScreen() {
  const { session } = useAuth();
  const [filter, setFilter] = useState<PointsHistoryFilter>("all");
  /** "YYYY-MM"; null until the first load pins it to the latest activity month. */
  const [monthIso, setMonthIso] = useState<string | null>(null);
  const [rows, setRows] = useState<PointsHistoryRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    if (!session) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const history = await getPointsHistory(session.user.id, monthIso, filter);
      setRows(history);
      if (!monthIso && history.length > 0) {
        setMonthIso(monthOf(history[0].createdAt));
        return; // re-runs the effect with the pinned month
      }
    } catch (err) {
      console.warn("[points-history] load failed", err);
    } finally {
      setIsLoading(false);
    }
  }, [session, monthIso, filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const thisMonth = currentMonth();
  const canGoNext = monthIso !== null && monthIso < thisMonth;
  const monthLabel = monthIso ? formatMonthLabel(monthIso) : "All months";

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Points History" />

      {/* filter pills */}
      <View className="px-[20px] pt-[16px]">
        <View className="flex-row rounded-full bg-surface p-[4px]">
          {FILTERS.map((option) => {
            const selected = filter === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => setFilter(option.key)}
                className={`h-[36px] flex-1 items-center justify-center rounded-full active:opacity-80 ${
                  selected ? "bg-surface-alt" : ""
                }`}
              >
                <Text className={`text-[14px] font-semibold ${selected ? "text-primary" : "text-strong"}`}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* month selector card */}
      <View className="px-[20px] pt-[12px]">
        <View className="flex-row items-center justify-between rounded-[14px] bg-surface px-[10px] py-[10px]">
          <Pressable
            onPress={() => monthIso && setMonthIso(shiftMonth(monthIso, -1))}
            disabled={!monthIso}
            hitSlop={10}
            className="h-[32px] w-[32px] items-center justify-center active:opacity-70"
          >
            <Ionicons name="chevron-back" size={18} color={monthIso ? colors.textStrong : colors.textMuted} />
          </Pressable>

          <Pressable onPress={() => monthIso && setMonthIso(currentMonth())} className="flex-row items-center gap-[8px]">
            <Text className="text-[15px]">📅</Text>
            <Text className="text-[15px] font-semibold text-strong">{monthLabel}</Text>
            <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={() => monthIso && canGoNext && setMonthIso(shiftMonth(monthIso, 1))}
            disabled={!canGoNext}
            hitSlop={10}
            className="h-[32px] w-[32px] items-center justify-center active:opacity-70"
          >
            <Ionicons name="chevron-forward" size={18} color={canGoNext ? colors.textStrong : colors.textMuted} />
          </Pressable>
        </View>
      </View>

      {/* ledger card */}
      <View className="mx-[20px] mb-[24px] mt-[16px] flex-1 overflow-hidden rounded-[16px] bg-surface">
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={rows}
            keyExtractor={(row) => row.id}
            renderItem={({ item }) => <LedgerRow row={item} />}
            ItemSeparatorComponent={LedgerDivider}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
            ListEmptyComponent={
              <View className="items-center py-[40px]">
                <Text className="text-[32px]">🗓️</Text>
                <Text className="mt-[10px] px-[24px] text-center text-[13px] text-muted">
                  {monthIso ? `No points activity in ${monthLabel}.` : "No points activity yet."}
                </Text>
              </View>
            }
          />
        )}
      </View>
    </View>
  );
}
