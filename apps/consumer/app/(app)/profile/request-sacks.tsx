/**
 * Request Sacks (Figma: my-sacks-2/3 — design-exports/v11).
 * Counter → deposit math (₵20/sack, refundable, collected on delivery) →
 * delivery address (+ current location) → agent notes → Send Request →
 * "Requested sent!" success sheet → View Sacks / Back to home.
 */
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView,  TextInput, View } from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { colors } from "../../../lib/theme";
import { DEPOSIT_PER_SACK, requestSacks } from "../../../lib/sacks";
import { getCurrentCoordinates } from "../../../lib/location";

export default function RequestSacksScreen() {
  const [count, setCount] = useState(2);
  const [address, setAddress] = useState("House 14, Ring Rd East, Cape Coast");
  const [notes, setNotes] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const insets = useSafeAreaInsets();

  const total = count * DEPOSIT_PER_SACK;

  const locate = async () => {
    const result = await getCurrentCoordinates();
    if (result.coords) {
      setAddress(`${result.coords.lat.toFixed(5)}, ${result.coords.lng.toFixed(5)}`);
    }
  };

  const send = async () => {
    setIsSending(true);
    try {
      await requestSacks("me", count);
      setShowSuccess(true);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={["top", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between bg-surface px-[12px] pt-3 pb-4">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="h-[36px] w-[36px] items-center justify-center rounded-full bg-surface-alt"
        >
          <Ionicons name="chevron-back" size={20} color={colors.textStrong} />
        </Pressable>
        <Text className="text-[18px] font-semibold text-strong">Request Sacks</Text>
        <View className="h-[36px] w-[36px]" />
      </View>

      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          className="flex-1 bg-surface-alt"
          contentContainerClassName="w-full self-center max-w-[560px] px-[20px] pt-4"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* How many sacks */}
          <View className="rounded-[16px] bg-surface p-[16px]">
            <Text className="text-[12px] font-semibold uppercase tracking-wide text-muted">
              How many sacks?
            </Text>

            <View className="mt-[14px] flex-row items-center justify-center gap-[26px]">
              <Pressable
                onPress={() => setCount((n) => Math.max(1, n - 1))}
                disabled={count <= 1}
                className={`h-[44px] w-[44px] items-center justify-center rounded-full border border-ozone bg-surface ${
                  count <= 1 ? "opacity-40" : "active:opacity-70"
                }`}
              >
                <Ionicons name="remove" size={22} color={colors.textStrong} />
              </Pressable>

              <Text className="min-w-[44px] text-center text-[36px] font-semibold text-strong">{count}</Text>

              <Pressable
                onPress={() => setCount((n) => Math.min(10, n + 1))}
                disabled={count >= 10}
                className={`h-[44px] w-[44px] items-center justify-center rounded-full bg-primary ${
                  count >= 10 ? "opacity-40" : "active:opacity-85"
                }`}
              >
                <Ionicons name="add" size={22} color={colors.surface} />
              </Pressable>
            </View>

            {/* Deposit summary */}
            <View className="mt-[16px] rounded-[12px] bg-surface-alt p-[14px]">
              <View className="flex-row items-center justify-between py-[6px]">
                <Text className="text-[15px] text-body">Sacks requested</Text>
                <Text className="text-[15px] font-semibold text-strong">{count}</Text>
              </View>
              <View className="flex-row items-center justify-between py-[6px]">
                <Text className="text-[15px] text-body">Deposit per sack</Text>
                <Text className="text-[15px] font-semibold text-strong">₵{DEPOSIT_PER_SACK}</Text>
              </View>
              <View className="mt-[6px] h-[1px] bg-ozone" />
              <View className="mt-[6px] flex-row items-center justify-between py-[4px]">
                <Text className="text-[15px] font-semibold text-strong">Total deposit due</Text>
                <Text className="text-[17px] font-bold text-primary">₵{total}</Text>
              </View>
            </View>
          </View>

          {/* Delivery address */}
          <View className="mt-[16px] rounded-[16px] bg-surface p-[16px]">
            <View className="flex-row items-center gap-[6px]">
              <Ionicons name="location-outline" size={14} color={colors.textMuted} />
              <Text className="text-[12px] font-semibold uppercase tracking-wide text-muted">
                Delivery address
              </Text>
            </View>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Enter delivery address"
              placeholderTextColor={colors.textMuted}
              className="mt-[10px] rounded-[12px] bg-surface-alt px-[14px] py-[14px] text-[15px] text-strong"
            />
            <Pressable onPress={locate} className="mt-[10px] flex-row items-center gap-[6px] self-start active:opacity-70">
              <Ionicons name="locate-outline" size={15} color={colors.primary} />
              <Text className="text-[13px] font-semibold text-primary">Use Current Location</Text>
            </Pressable>
          </View>

          {/* Notes for agent */}
          <View className="mt-[16px] rounded-[16px] bg-surface p-[16px]">
            <View className="flex-row items-center gap-[6px]">
              <MaterialCommunityIcons name="note-edit-outline" size={15} color={colors.textMuted} />
              <Text className="text-[12px] font-semibold uppercase tracking-wide text-muted">
                Notes for agent (optional)
              </Text>
            </View>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Give your agent further info..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              className="mt-[10px] min-h-[96px] rounded-[12px] bg-surface-alt px-[14px] py-[12px] text-[14px] text-strong"
            />
          </View>

          {/* Deposit refund notice */}
          <View className="mt-[16px] flex-row items-center gap-[8px] rounded-[12px] bg-surface px-[14px] py-[12px]">
            <Ionicons name="information-circle-outline" size={16} color={colors.textMuted} />
            <Text className="flex-1 text-[11px] font-medium uppercase leading-[15px] text-muted">
              The ₵{DEPOSIT_PER_SACK} deposit is fully refundable when you return the sack in usable
              condition. Payment is collected on delivery.
            </Text>
          </View>

          {/* Send request CTA */}
          <Pressable
            onPress={send}
            disabled={isSending || address.trim().length === 0}
            className={`mt-[20px] h-[50px] flex-row items-center justify-center gap-[6px] rounded-full bg-primary ${
              isSending || address.trim().length === 0 ? "opacity-60" : "active:opacity-85"
            }`}
          >
            {isSending ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <>
                <Text className="text-[16px] font-semibold text-surface">Send Request</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.surface} />
              </>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ---- "Requested sent!" success sheet (my-sacks-3) ---- */}
      {showSuccess && (
        <View className="absolute inset-0 justify-end" style={{ backgroundColor: "rgba(12, 42, 64, 0.5)" }}>
          <View className="w-full self-center max-w-[560px] items-center rounded-t-[28px] bg-surface px-[24px] pt-[28px]" style={{ paddingBottom: insets.bottom + 24 }}>
            {/* concentric check rings */}
            <View className="h-[160px] w-[160px] items-center justify-center rounded-full bg-primary-soft">
              <View className="h-[118px] w-[118px] items-center justify-center rounded-full bg-primary-soft">
                <View className="h-[84px] w-[84px] items-center justify-center rounded-full bg-primary">
                  <Ionicons name="checkmark" size={40} color={colors.surface} />
                </View>
              </View>
            </View>

            <Text className="mt-[22px] text-[24px] font-bold text-strong">Requested sent!</Text>
            <Text className="mt-[6px] text-center text-[14px] text-body">
              Your request for more sacks has been sent.
            </Text>

            <Pressable
              onPress={() => {
                setShowSuccess(false);
                router.back();
              }}
              className="mt-[24px] h-[48px] w-full flex-row items-center justify-center gap-[6px] rounded-full bg-primary active:opacity-85"
            >
              <Text className="text-[15px] font-semibold text-surface">View Sacks</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.surface} />
            </Pressable>

            <Pressable
              onPress={() => {
                setShowSuccess(false);
                router.replace("/(app)");
              }}
              className="mt-[12px] py-[10px]"
            >
              <Text className="text-[15px] font-medium text-body">Back to home</Text>
            </Pressable>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
