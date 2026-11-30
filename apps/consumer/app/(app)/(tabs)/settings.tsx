/**
 * Profile tab (design-exports/v11/profile-a.png) — profile card (Blobatar
 * 72pt, name, zone • Household line, crown tier pill, stats tile) over
 * three sectioned menu cards (ACCOUNT / SUPPORT / ACTIONS) + version
 * footer. Tab screen: centered title, NO back button.
 */
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Share,  View } from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { router, useFocusEffect } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import type { BadgeTier } from "@takacycle/types";
import { useAuth } from "../../../lib/auth-context";
import { colors } from "../../../lib/theme";
import { getMyProfile, getProfileStats, DEMO_PROFILE, type MyProfile, type ProfileStats } from "../../../lib/profile";
import { getAvatarSeed } from "../../../lib/avatar-settings";
import { Blobatar } from "../../../components/ui/blobatar";
import { SackBagIcon } from "../../../components/ui/simple-icons";
import { CenterHeader } from "../../../components/ui/center-header";
import { PopIn } from "../../../components/ui/pop-in";

const LOGO = require("../../../assets/brand/logo.png");

type MenuIcon =
  | { kind: "ion"; name: keyof typeof Ionicons.glyphMap }
  | { kind: "sack" }
  | { kind: "logo" };

interface MenuRow {
  icon: MenuIcon;
  title: string;
  /** Rows without one (ACTIONS section in the render) omit this. */
  sub?: string;
  onPress: () => void;
}

function formatKg(n: number): string {
  return n % 1 === 0 ? String(n) : n.toFixed(1);
}

function MenuIconCircle({ icon }: { icon: MenuIcon }) {
  return (
    <View className="h-[44px] w-[44px] rounded-full bg-surface-alt items-center justify-center">
      {icon.kind === "ion" ? (
        <Ionicons name={icon.name} size={22} color={colors.textBody} />
      ) : icon.kind === "sack" ? (
        <SackBagIcon color={colors.textBody} size={22} />
      ) : (
        <Image source={LOGO} style={{ width: 22, height: 22 }} resizeMode="contain" />
      )}
    </View>
  );
}

function MenuCard({ rows }: { rows: MenuRow[] }) {
  return (
    <View className="bg-surface rounded-[16px]">
      {rows.map((row, i) => (
        <View key={row.title}>
          {i > 0 && <View className="h-px bg-ozone ml-[72px]" />}
          <Pressable
            onPress={row.onPress}
            className="flex-row items-center gap-[12px] px-[16px] py-[12px] active:opacity-70"
          >
            <MenuIconCircle icon={row.icon} />
            <View className="flex-1">
              <Text className="text-[16px] font-semibold text-strong">{row.title}</Text>
              {row.sub && <Text className="text-[13px] text-muted mt-[1px]">{row.sub}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        </View>
      ))}
    </View>
  );
}

function TierPill({ tier }: { tier: BadgeTier | null }) {
  if (!tier) return null;
  const labelClass =
    tier === "gold" ? "text-gold" : tier === "bronze" ? "text-warn" : "text-muted";
  return (
    <View className="flex-row items-center gap-[6px] self-start bg-surface-alt rounded-full px-[12px] py-[5px]">
      <MaterialCommunityIcons name="crown" size={13} color={colors.bannerGoldFg} />
      <Text className={`text-[12px] font-semibold tracking-wide ${labelClass}`}>{tier.toUpperCase()}</Text>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 items-center">
      <Text className="text-[18px] font-bold text-strong">{value}</Text>
      <Text className="text-[10px] font-medium text-muted tracking-wide mt-[1px]">{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { profile, session, signOut, deleteAccount } = useAuth();
  const [my, setMy] = useState<MyProfile | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [avatarSeed, setAvatarSeed] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const userId = session?.user.id ?? DEMO_PROFILE.id;

  useFocusEffect(
    useCallback(() => {
      void getMyProfile(userId)
        .then(setMy)
        .catch(() => setMy(null));
      void getProfileStats(userId)
        .then(setStats)
        .catch(() => setStats(null));
      void getAvatarSeed().then(setAvatarSeed);
    }, [userId]),
  );

  function confirmDelete() {
    Alert.alert(
      "Delete your account?",
      "This permanently removes your profile and personal data and signs you out. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete account", style: "destructive", onPress: handleDelete },
      ],
    );
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteAccount();
      router.replace("/(auth)/sign-in");
    } catch (err) {
      setIsDeleting(false);
      Alert.alert("Couldn't delete account", err instanceof Error ? err.message : "Please try again.");
    }
  }

  async function handleLogout() {
    try {
      await signOut();
      router.replace("/(auth)/sign-in");
    } catch (err) {
      Alert.alert("Couldn't sign out", err instanceof Error ? err.message : "Please try again.");
    }
  }

  async function handleRefer() {
    try {
      await Share.share({
        message: "I'm recycling plastic with Takacycle and earning Taka Points for clean PET. Join me!",
      });
    } catch {
      // share sheet dismissed — nothing to do
    }
  }

  const seed = avatarSeed ?? my?.fullName ?? profile?.fullName ?? "ama";
  const fullName = my?.fullName || profile?.fullName || "Takacycle user";
  const zoneShort = my?.zoneLabel ? my.zoneLabel.split(",")[0].trim() : "";
  const locationLine = zoneShort
    ? `${my?.city || "Cape Coast"}, ${zoneShort} • Household`
    : `${my?.city || "Cape Coast"} • Household`;
  const tier = my?.tier ?? null;

  const accountRows: MenuRow[] = [
    {
      icon: { kind: "ion", name: "person-outline" },
      title: "Edit Profile",
      sub: "Update personal details, address, and zone",
      onPress: () => router.push("/(app)/profile/edit"),
    },
    {
      icon: { kind: "sack" },
      title: "My Sacks",
      sub: "Information about the user's collection sacks",
      onPress: () => router.push("/(app)/profile/sacks"),
    },
    {
      icon: { kind: "ion", name: "notifications-outline" },
      title: "Notification Preferences",
      sub: "Toggle which push notifications to receive",
      onPress: () => router.push("/(app)/profile/notification-prefs"),
    },
    {
      icon: { kind: "ion", name: "moon-outline" },
      title: "App Appearance",
      sub: "Toggle between dark & light mode",
      onPress: () => Alert.alert("App Appearance", "Light and dark themes are coming soon."),
    },
  ];

  const supportRows: MenuRow[] = [
    {
      icon: { kind: "ion", name: "alert-circle-outline" },
      title: "Help & Support",
      sub: "FAQ and issue submission for user support",
      onPress: () => router.push("/(app)/support"),
    },
    {
      icon: { kind: "logo" },
      title: "About Takacycle",
      sub: "App information, mission, and legal links",
      onPress: () => router.push("/(app)/about"),
    },
  ];

  const actionRows: MenuRow[] = [
    {
      icon: { kind: "ion", name: "share-social-outline" },
      title: "Refer a friend",
      onPress: () => void handleRefer(),
    },
    {
      icon: { kind: "ion", name: "log-out-outline" },
      title: "Logout",
      onPress: () => void handleLogout(),
    },
    {
      icon: { kind: "ion", name: "trash-outline" },
      title: "Delete Account",
      onPress: confirmDelete,
    },
  ];

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Profile" back={false} />

      <ScrollView contentContainerClassName="w-full self-center max-w-[560px]" showsVerticalScrollIndicator={false}>
        <View className="px-[20px] pt-[16px] gap-[16px]" style={{ paddingBottom: 120 }}>
          <PopIn>
            <Pressable
              onPress={() => router.push("/(app)/profile/edit")}
              className="bg-surface rounded-[16px] p-[16px] active:opacity-90"
            >
              <View className="flex-row items-center gap-[14px]">
                <Blobatar name={seed} size={72} animate="idle" accessibilityLabel="Profile avatar" />
                <View className="flex-1 gap-[6px]">
                  <Text className="text-[20px] font-bold text-strong">{fullName}</Text>
                  <Text className="text-[15px] text-muted">{locationLine}</Text>
                  <TierPill tier={tier} />
                </View>
              </View>

              <View className="bg-surface-alt rounded-[12px] mt-[14px] px-[4px] py-[12px] flex-row items-center">
                <Stat value={stats ? formatKg(stats.kgRecycled) : "–"} label="KG RECYCLED" />
                <View className="w-px h-[28px] bg-ozone" />
                <Stat value={stats ? String(stats.pickups) : "–"} label="PICKUPS" />
                <View className="w-px h-[28px] bg-ozone" />
                <Stat value={stats ? `${stats.points.toLocaleString("en-US")} pts` : "–"} label="TAKA POINTS" />
              </View>
            </Pressable>
          </PopIn>

          <PopIn delay={60}>
            <View className="gap-[8px]">
              <Text className="text-[12px] font-medium text-muted tracking-wide">ACCOUNT</Text>
              <MenuCard rows={accountRows} />
            </View>
          </PopIn>

          <PopIn delay={120}>
            <View className="gap-[8px]">
              <Text className="text-[12px] font-medium text-muted tracking-wide">SUPPORT</Text>
              <MenuCard rows={supportRows} />
            </View>
          </PopIn>

          <PopIn delay={180}>
            <View className="gap-[8px]">
              <Text className="text-[12px] font-medium text-muted tracking-wide">ACTIONS</Text>
              <MenuCard rows={actionRows} />
            </View>
          </PopIn>

          {isDeleting && (
            <ActivityIndicator className="self-center" color={colors.statusDanger} />
          )}

          <Text className="text-[12px] text-muted text-center mt-[4px]">App version: V.1.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}
