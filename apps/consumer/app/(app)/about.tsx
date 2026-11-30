/**
 * About Takacycle — no v11 render; matches the design language (white
 * detail screen, soft-gray cards, CenterHeader). Brand hero, mission
 * quote from design_doc.md, legal links, copyright footer.
 */
import React from "react";
import { Alert, Image, Pressable, ScrollView,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../lib/theme";
import { CenterHeader } from "../../components/ui/center-header";
import { PopIn } from "../../components/ui/pop-in";

const LOGO = require("../../assets/brand/logo.png");

const MISSION =
  "Takacycle gamifies plastic waste collection with weight-based verification, fraud prevention, and a circular economy ecosystem in Ghana.";

export default function AboutScreen() {
  const insets = useSafeAreaInsets();

  function openLegal(title: string) {
    Alert.alert(title, "The full policy document is coming soon.");
  }

  return (
    <View className="flex-1 bg-surface">
      <CenterHeader title="About Takacycle" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="w-full self-center max-w-[560px] px-[20px] pt-[16px] gap-[16px]" style={{ paddingBottom: insets.bottom + 24 }}>
          <PopIn>
            <View className="bg-surface-alt rounded-[16px] p-[24px] items-center gap-[8px]">
              <Image source={LOGO} style={{ width: 72, height: 72 }} resizeMode="contain" />
              <Text className="text-[22px] font-bold text-strong">Takacycle</Text>
              <Text className="text-[13px] text-muted">App version: V.1.0</Text>
            </View>
          </PopIn>

          <PopIn delay={60}>
            <View className="bg-surface-alt rounded-[16px] p-[16px] gap-[8px]">
              <Text className="text-[12px] font-medium text-muted tracking-wide">OUR MISSION</Text>
              <Text className="text-[15px] text-body leading-[22px]">“{MISSION}”</Text>
            </View>
          </PopIn>

          <PopIn delay={120}>
            <View className="bg-surface-alt rounded-[16px]">
              {[
                { title: "Privacy Policy", isLast: false },
                { title: "Terms of Service", isLast: true },
              ].map((row) => (
                <View key={row.title}>
                  {!row.isLast && <View className="h-px bg-ozone ml-[16px]" />}
                  <Pressable
                    onPress={() => openLegal(row.title)}
                    className="flex-row items-center justify-between px-[16px] py-[14px] active:opacity-70"
                  >
                    <Text className="text-[16px] font-semibold text-strong">{row.title}</Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                  </Pressable>
                </View>
              ))}
            </View>
          </PopIn>

          <Text className="text-[12px] text-muted text-center mt-[4px]">© 2026 Takacycle Innovations</Text>
        </View>
      </ScrollView>
    </View>
  );
}
