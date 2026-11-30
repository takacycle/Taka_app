/**
 * Edit Profile (design-exports/v11/edit-profile-1.png) — avatar card
 * (Blobatar 96pt + camera badge, Change/Remove pills) over the BASIC INFO
 * card (NAME / PHONE NUMBER / ZONE / AREA / LANDMARK NOTES field rows) and
 * a full-width green Save Changes pill. Zone opens the select-zone modal.
 */
import React, { useCallback, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  
  TextInput,
  View,
} from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActivityIndicator, Modal } from "react-native";
import { useAuth } from "../../../lib/auth-context";
import { colors } from "../../../lib/theme";
import { getMyProfile, updateMyProfile, DEMO_PROFILE, type MyProfile } from "../../../lib/profile";
import { getAvatarSeed, saveAvatarSeed } from "../../../lib/avatar-settings";
import { Blobatar } from "../../../components/ui/blobatar";
import { CenterHeader } from "../../../components/ui/center-header";
import { OtpCodeInput } from "../../../components/ui/otp-input";
import { PopIn } from "../../../components/ui/pop-in";

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="flex-row items-center bg-surface-alt rounded-[12px] px-[16px] py-[16px]">
      <Text className="text-[12px] font-medium text-muted tracking-wide w-[110px]">{label}</Text>
      <View className="flex-1 flex-row items-center justify-end gap-[8px]">{children}</View>
    </View>
  );
}

export default function EditProfileScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const [my, setMy] = useState<MyProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [area, setArea] = useState("");
  const [landmarkNotes, setLandmarkNotes] = useState("");
  const [seed, setSeed] = useState("ama");
  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [phoneSheetOpen, setPhoneSheetOpen] = useState(false);
  const [phoneStage, setPhoneStage] = useState<"phone" | "otp">("phone");
  const [phoneDraft, setPhoneDraft] = useState("");
  const [otpDraft, setOtpDraft] = useState("");
  const [isSendingCode, setIsSendingCode] = useState(false);

  const userId = session?.user.id ?? DEMO_PROFILE.id;

  useFocusEffect(
    useCallback(() => {
      void getMyProfile(userId)
        .then((p) => {
          setMy(p);
          setFullName(p.fullName);
          setArea(p.area);
          setLandmarkNotes(p.landmarkNotes);
          return p;
        })
        .then(async (p) => {
          const saved = await getAvatarSeed();
          setSeed(saved ?? p?.fullName ?? "ama");
        })
        .catch(() => {});
    }, [userId]),
  );

  function handleChangeAvatar() {
    const next = `taka-${Math.floor(Math.random() * 9000 + 1000)}`;
    setSeed(next);
    void saveAvatarSeed(next);
  }

  function handleRemoveAvatar() {
    setSeed("ama");
    void saveAvatarSeed("ama");
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      await updateMyProfile(userId, {
        fullName: fullName.trim(),
        area: area.trim(),
        landmarkNotes: landmarkNotes.trim(),
      });
      setIsSaving(false);
      setShowSaved(true);
      setTimeout(() => router.back(), 900);
    } catch (err) {
      setIsSaving(false);
      Alert.alert("Couldn't save changes", err instanceof Error ? err.message : "Please try again.");
    }
  }

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Edit Profile" />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View className="px-[20px] pt-[16px] gap-[16px]" style={{ paddingBottom: insets.bottom + 24 }}>
            <PopIn>
              <View className="bg-surface rounded-[16px] p-[16px] items-center gap-[14px]">
                <View>
                  <Blobatar name={seed} size={96} animate="none" accessibilityLabel="Profile avatar" />
                  <View className="absolute -bottom-[2px] -right-[4px] w-[32px] h-[32px] rounded-full bg-primary-soft items-center justify-center">
                    <Text style={{ fontSize: 14 }}>📷</Text>
                  </View>
                </View>
                <View className="flex-row gap-[12px]">
                  <Pressable
                    onPress={handleChangeAvatar}
                    className="h-[42px] rounded-full bg-primary px-[24px] items-center justify-center active:opacity-80"
                  >
                    <Text className="text-[15px] font-semibold text-surface">Change</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleRemoveAvatar}
                    className="h-[42px] rounded-full bg-surface-alt px-[24px] items-center justify-center active:opacity-80"
                  >
                    <Text className="text-[15px] font-semibold text-strong">Remove</Text>
                  </Pressable>
                </View>
              </View>
            </PopIn>

            <PopIn delay={60}>
              <View className="bg-surface rounded-[16px] p-[16px] gap-[12px]">
                <Text className="text-[12px] font-medium text-muted tracking-wide">BASIC INFO</Text>

                <FieldRow label="NAME">
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    className="flex-1 text-[16px] text-strong"
                    style={{ textAlign: "right" }}
                    placeholder="Your name"
                    placeholderTextColor={colors.textMuted}
                  />
                </FieldRow>

                <FieldRow label="PHONE NUMBER">
                  <Pressable
                    onPress={() => setPhoneSheetOpen(true)}
                    className="flex-row items-center gap-[6px] active:opacity-70"
                  >
                    <Text className="text-[16px] text-muted">{my?.phone || "—"}</Text>
                    <Ionicons name="create-outline" size={16} color={colors.primary} />
                  </Pressable>
                </FieldRow>

                <FieldRow label="ZONE">
                  <Pressable
                    onPress={() => router.push("/(app)/select-zone")}
                    className="flex-row items-center gap-[6px] active:opacity-70"
                  >
                    <Text className="text-[16px] font-semibold text-strong">
                      {my?.zoneLabel || "Select a zone"}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={colors.textStrong} />
                  </Pressable>
                </FieldRow>

                <FieldRow label="AREA">
                  <TextInput
                    value={area}
                    onChangeText={setArea}
                    className="flex-1 text-[16px] text-strong"
                    style={{ textAlign: "right" }}
                    placeholder="e.g. Ring Rd East"
                    placeholderTextColor={colors.textMuted}
                  />
                </FieldRow>

                <View className="bg-surface-alt rounded-[12px] px-[16px] py-[12px]">
                  <Text className="text-[12px] font-medium text-muted tracking-wide">LANDMARK NOTES</Text>
                  <TextInput
                    value={landmarkNotes}
                    onChangeText={setLandmarkNotes}
                    multiline
                    className="text-[16px] text-strong mt-[6px]"
                    style={{ minHeight: 96, textAlignVertical: "top" }}
                    placeholder="Give your agent further info…"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              </View>
            </PopIn>

            {showSaved && (
              <View className="bg-success-soft rounded-[12px] px-[16px] py-[12px] flex-row items-center gap-[8px]">
                <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                <Text className="text-[14px] font-semibold text-primary">Profile saved</Text>
              </View>
            )}

            <Pressable
              onPress={() => void handleSave()}
              disabled={isSaving}
              className="h-[42px] rounded-full bg-primary flex-row items-center justify-center gap-[10px] active:opacity-80"
              style={isSaving ? { backgroundColor: colors.textMuted } : null}
            >
              <Ionicons name="checkmark" size={20} color={colors.surface} />
              <Text className="text-[15px] font-semibold text-surface">
                {isSaving ? "Saving…" : "Save Changes"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ---- Phone verification sheet, two stages (edit-profile-3 / edit-profile-4) ---- */}
      <Modal visible={phoneSheetOpen} transparent animationType="slide" onRequestClose={() => setPhoneSheetOpen(false)}>
        <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(12, 42, 64, 0.5)" }}>
          <View className="rounded-t-[28px] bg-surface px-[24px] pb-[40px] pt-[10px]">
            {/* drag handle + close */}
            <View className="items-center">
              <View className="h-[4px] w-[40px] rounded-full bg-ozone" />
            </View>
            <View className="absolute right-[16px] top-[16px]">
              <Pressable
                onPress={() => {
                  setPhoneSheetOpen(false);
                  setPhoneStage("phone");
                  setOtpDraft("");
                }}
                hitSlop={10}
                className="h-[32px] w-[32px] items-center justify-center rounded-full bg-surface-alt"
              >
                <Ionicons name="close" size={18} color={colors.textStrong} />
              </Pressable>
            </View>

            <View className="mt-[28px] h-[64px] w-[64px] items-center justify-center rounded-full bg-primary-soft">
              <Ionicons name="phone-portrait-outline" size={26} color={colors.primary} />
            </View>

            {phoneStage === "phone" ? (
              <>
                <Text className="mt-[18px] text-[20px] font-semibold text-strong">Enter your phone number</Text>
                <Text className="mt-[4px] text-[14px] text-muted">We will send you a code to verify.</Text>

                <TextInput
                  value={phoneDraft}
                  onChangeText={setPhoneDraft}
                  placeholder="0241234567"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="phone-pad"
                  className="mt-[20px] rounded-[12px] bg-surface-alt px-[16px] py-[16px] text-[16px] text-strong"
                />

                <Pressable
                  onPress={async () => {
                    setIsSendingCode(true);
                    // Demo mode: OTP lands instantly; live mode sends via SMS when the backend lands.
                    await new Promise((r) => setTimeout(r, 600));
                    setIsSendingCode(false);
                    setPhoneStage("otp");
                  }}
                  disabled={phoneDraft.trim().length < 9 || isSendingCode}
                  className={`mt-[24px] h-[48px] flex-row items-center justify-center rounded-full bg-primary ${
                    phoneDraft.trim().length < 9 || isSendingCode ? "opacity-60" : "active:opacity-85"
                  }`}
                >
                  {isSendingCode ? (
                    <ActivityIndicator color={colors.surface} />
                  ) : (
                    <Text className="text-[16px] font-semibold text-surface">Send Verification Code</Text>
                  )}
                </Pressable>
              </>
            ) : (
              <>
                <Text className="mt-[18px] text-[20px] font-semibold text-strong">Enter OTP Code</Text>
                <Text className="mt-[4px] text-[14px] leading-[20px] text-muted">
                  We've sent you a 6-digit code to +233 {phoneDraft.replace(/^0/, "").trim()}. Enter it below.
                </Text>

                <View className="mt-[20px]">
                  <OtpCodeInput value={otpDraft} onChange={setOtpDraft} length={6} />
                </View>

                <Text className="mt-[16px] text-center text-[14px]">
                  <Text className="font-medium text-primary">Resend code in </Text>
                  <Text className="text-muted">0:59</Text>
                </Text>

                <Pressable
                  onPress={async () => {
                    setIsSendingCode(true);
                    // Demo mode: any 6 digits verify; live mode verifies via Supabase OTP.
                    await new Promise((r) => setTimeout(r, 600));
                    await updateMyProfile(userId, { phone: phoneDraft.trim() });
                    const updated = await getMyProfile(userId);
                    setMy(updated);
                    setIsSendingCode(false);
                    setPhoneSheetOpen(false);
                    setPhoneStage("phone");
                    setOtpDraft("");
                  }}
                  disabled={otpDraft.length < 6 || isSendingCode}
                  className={`mt-[20px] h-[48px] flex-row items-center justify-center rounded-full bg-primary ${
                    otpDraft.length < 6 || isSendingCode ? "opacity-60" : "active:opacity-85"
                  }`}
                >
                  {isSendingCode ? (
                    <ActivityIndicator color={colors.surface} />
                  ) : (
                    <Text className="text-[16px] font-semibold text-surface">Verify</Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
