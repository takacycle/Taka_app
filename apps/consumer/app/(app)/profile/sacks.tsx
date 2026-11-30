/**
 * My Sacks (design-exports/v11/my-sacks-1.png) — green hero card with the
 * soft top-peek lip (SACKS ASSIGNED count, paid/pending/waived inner row
 * with lime hairline dividers, white "Request more Sacks" pill), the sack
 * inventory card, the HOW TO USE YOUR SACKS card, and the soft-red
 * Report lost Sack pill.
 */
import React, { useCallback, useState } from "react";
import { Alert, ImageBackground, Pressable, ScrollView, View } from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../lib/auth-context";
import { colors } from "../../../lib/theme";
import { listSacks, reportLostSack, DEPOSIT_PER_SACK, type Sack, type SackStatus } from "../../../lib/sacks";
import { DEMO_PROFILE } from "../../../lib/profile";
import { SackBagIcon } from "../../../components/ui/simple-icons";
import { CenterHeader } from "../../../components/ui/center-header";
import { PopIn } from "../../../components/ui/pop-in";

function formatDay(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const CHIP_CLASS: Record<SackStatus, string> = {
  paid: "bg-success-soft text-primary",
  pending: "bg-warn-soft text-warn",
  waived: "bg-surface-alt text-muted",
};

function HeroStat({ value, label }: { value: number; label: string }) {
  return (
    <View className="flex-1 items-center">
      <Text className="text-[20px] font-bold text-surface">{value}</Text>
      <Text className="text-[11px] font-medium text-on-photo opacity-80 tracking-wide mt-[1px]">{label}</Text>
    </View>
  );
}

function SackRow({ sack, isLast }: { sack: Sack; isLast: boolean }) {
  return (
    <View>
      {!isLast && <View className="h-px bg-ozone ml-[72px]" />}
      <View className="flex-row items-center gap-[12px] px-[16px] py-[12px]">
        <View className="h-[44px] w-[44px] rounded-full bg-surface-alt items-center justify-center">
          <SackBagIcon color={colors.textBody} size={22} />
        </View>
        <View className="flex-1">
          <Text className="text-[16px] font-semibold text-strong">{sack.code}</Text>
          <Text className="text-[13px] text-muted mt-[1px]">Assigned {formatDay(sack.assignedAt)}</Text>
        </View>
        <Text className={`${CHIP_CLASS[sack.status]} text-[12px] font-semibold tracking-wide rounded-full px-[12px] py-[6px]`}>
          {sack.status.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const HOW_TO: string[] = [
  "Only clean PET plastic bottles and containers.",
  "Rinse off any food or drink residue before placing inside.",
  "Flatten bottles to save space and fit more in each sack",
  "Tie the sack closed before your pickup window",
];

export default function MySacksScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const [sacks, setSacks] = useState<Sack[]>([]);

  const userId = session?.user.id ?? DEMO_PROFILE.id;

  useFocusEffect(
    useCallback(() => {
      void listSacks(userId)
        .then(setSacks)
        .catch(() => setSacks([]));
    }, [userId]),
  );


  function handleReportLost(sack: Sack) {
    Alert.alert(
      "Report lost sack?",
      `We'll flag ${sack.code} for review and arrange a replacement after verification.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Report",
          style: "destructive",
          onPress: () => {
            void reportLostSack(userId, sack.id)
              .then(() => listSacks(userId))
              .then(setSacks)
              .catch((err) =>
                Alert.alert("Couldn't report", err instanceof Error ? err.message : "Please try again."),
              );
          },
        },
      ],
    );
  }

  const paid = sacks.filter((s) => s.status === "paid").length;
  const pending = sacks.filter((s) => s.status === "pending").length;
  const waived = sacks.filter((s) => s.status === "waived").length;

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="My Sacks" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="w-full self-center max-w-[560px] px-[20px] pt-[16px] gap-[16px]" style={{ paddingBottom: insets.bottom + 24 }}>
          <PopIn>
            {/* soft top-peek lip behind the hero card (points-card family) */}
            <View className="items-center">
              <View
                className="w-[92%] h-[18px] rounded-t-[18px]"
                style={{ backgroundColor: colors.primary, opacity: 0.3 }}
              />
              <ImageBackground
                source={require("../../../assets/home/card-watermark.png")}
                className="w-full rounded-[24px] p-[16px] items-center -mt-[10px]"
                style={{ backgroundColor: colors.primary }}
                resizeMode="repeat"
                imageStyle={{ opacity: 0.06 }}
              >
                <Text className="text-[12px] font-semibold text-on-photo opacity-80 tracking-wide">
                  SACKS ASSIGNED
                </Text>
                <Text className="text-[40px] font-bold text-surface mt-[2px]">{sacks.length}</Text>

                <View
                  className="w-full rounded-[16px] px-[4px] py-[12px] mt-[12px] flex-row items-center"
                  style={{ backgroundColor: colors.primaryDeep }}
                >
                  <HeroStat value={paid} label="PAID" />
                  <View className="w-px h-[26px] bg-lime" />
                  <HeroStat value={pending} label="PENDING" />
                  <View className="w-px h-[26px] bg-lime" />
                  <HeroStat value={waived} label="WAIVED" />
                </View>

                <Pressable
                  onPress={() => router.push("/(app)/profile/request-sacks")}
                  className="w-full h-[48px] rounded-full bg-surface flex-row items-center justify-center gap-[10px] mt-[12px] active:opacity-80"
                >
                  <Ionicons name="add" size={20} color={colors.textStrong} />
                  <Text className="text-[15px] font-semibold text-strong">Request more Sacks</Text>
                </Pressable>
              </ImageBackground>
            </View>
          </PopIn>

          <PopIn delay={60}>
            <View className="gap-[8px]">
              <Text className="text-[12px] font-medium text-muted tracking-wide">SACK INVENTORY</Text>
              <View className="bg-surface rounded-[16px]">
                {sacks.map((sack, i) => (
                  <SackRow key={sack.id} sack={sack} isLast={i === sacks.length - 1} />
                ))}
                {sacks.length === 0 && (
                  <Text className="text-[14px] text-body text-center px-[16px] py-[24px]">
                    No sacks assigned yet — request your first above.
                  </Text>
                )}
              </View>
            </View>
          </PopIn>

          <PopIn delay={120}>
            <View className="bg-surface rounded-[16px] p-[16px] gap-[14px]">
              <Text className="text-[12px] font-medium text-muted tracking-wide">HOW TO USE YOUR SACKS</Text>
              {HOW_TO.map((text, i) => (
                <View key={text} className="flex-row items-start gap-[12px]">
                  <View className="w-[28px] h-[28px] rounded-full bg-primary-soft items-center justify-center">
                    <Text className="text-[14px] font-semibold text-primary">{i + 1}</Text>
                  </View>
                  <Text className="flex-1 text-[15px] text-body leading-[21px] mt-[3px]">{text}</Text>
                </View>
              ))}
            </View>
          </PopIn>

          {/* Deposit refund notice (Figma frame-sacks-x) */}
          <PopIn delay={150}>
            <View className="flex-row items-center gap-[8px] rounded-[12px] bg-surface px-[14px] py-[12px]">
              <Ionicons name="information-circle-outline" size={16} color={colors.textMuted} />
              <Text className="flex-1 text-[11px] font-medium uppercase leading-[15px] text-muted">
                The ₵{DEPOSIT_PER_SACK} deposit is fully refundable when you return the sack in
                usable condition. Payment is collected on delivery.
              </Text>
            </View>
          </PopIn>

          <PopIn delay={180}>
            <Pressable
              onPress={() => sacks.length > 0 && handleReportLost(sacks[sacks.length - 1])}
              className="h-[48px] rounded-full bg-danger-soft flex-row items-center justify-center gap-[10px] active:opacity-80"
            >
              <Ionicons name="flag" size={18} color={colors.statusDanger} />
              <Text className="text-[15px] font-semibold text-danger">Report lost Sack</Text>
            </Pressable>
          </PopIn>
        </View>
      </ScrollView>
    </View>
  );
}
