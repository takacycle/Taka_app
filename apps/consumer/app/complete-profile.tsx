/**
 * Complete Profile (root-guarded: signed in, but profile lacks name/area).
 *
 * The post-OTP setup step: name + phone are already collected at sign-up —
 * this asks ONLY for area, zone and home address (current-location
 * autofill), then the collection sack, then home. Lives at the ROOT level
 * (not in the (auth) group): once the OTP lands, the session guards block
 * that whole group — navigating into it is what caused the update-depth
 * crash.
 *
 * Two stages, one save: fields → sack → persist everything → (app).
 * Returning users with name + area already set never see this screen.
 */
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text as RNText, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../lib/theme";
import { Text } from "../components/ui/app-text";
import { Blobatar } from "../components/ui/blobatar";
import { updateMyProfile } from "../lib/profile";
import { listZones, type Zone } from "../lib/zones";
import { getCurrentCoordinates } from "../lib/location";
import { saveAvatarSeed } from "../lib/avatar-settings";
import { useAuth } from "../lib/auth-context";
import { DEPOSIT_PER_SACK } from "../lib/sacks";

const SACK_OPTIONS = [1, 2, 3];

export default function CompleteProfileScreen() {
  const params = useLocalSearchParams<{ fullName?: string; phone?: string; accountType?: string }>();
  const { session, profile, refreshProfile } = useAuth();
  const insets = useSafeAreaInsets();

  const prefilledName = (params.fullName ?? profile?.fullName ?? "").trim();
  const [fullName, setFullName] = useState(prefilledName);
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [zones, setZones] = useState<Zone[]>([]);
  const [zone, setZone] = useState<Zone | null>(null);
  const [zonesOpen, setZonesOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<"profile" | "sack">("profile");
  const [sackCount, setSackCount] = useState(1);

  useEffect(() => {
    void listZones().then(setZones).catch(() => setZones([]));
  }, []);

  const useLocation = async () => {
    setIsLocating(true);
    const result = await getCurrentCoordinates();
    if (result.coords) {
      setAddress(`${result.coords.lat.toFixed(5)}, ${result.coords.lng.toFixed(5)}`);
    }
    setIsLocating(false);
  };

  const fieldsValid =
    (stage === "profile" && prefilledName.length === 0 ? fullName.trim().length > 1 : true) &&
    area.trim().length > 0 &&
    !!zone &&
    address.trim().length > 0;

  const save = async () => {
    if (!session) return;
    setIsSaving(true);
    setError(null);
    try {
      const patch: Parameters<typeof updateMyProfile>[1] = {
        area: area.trim(),
        landmarkNotes: address.trim(),
        zoneId: zone?.id,
      };
      if (fullName.trim()) patch.fullName = fullName.trim();
      if (params.phone) patch.phone = params.phone;
      const saved = await updateMyProfile(session.user.id, patch);
      if (fullName.trim()) {
        await saveAvatarSeed(`${fullName.trim().toLowerCase().split(/\s+/)[0] || "taka"}-1`);
      }
      // Re-read the profile into the auth context BEFORE navigating — the
      // (app) guard depends on it. Navigating on stale state targets a
      // still-blocked route, which spins expo-router into an update-depth
      // crash.
      await refreshProfile();
      if (!saved?.fullName) {
        setError("Saved, but the profile write didn't stick — please try again.");
        return;
      }
      // profile is now complete — the (app) route is allowed
      router.replace("/(app)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save your profile. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      {/* header */}
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => (stage === "sack" ? setStage("profile") : router.back())}
          hitSlop={12}
          style={styles.backCircle}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={20} color={colors.textStrong} />
        </Pressable>
        <Text style={styles.title}>{stage === "profile" ? "Set up your profile" : "Collection sack"}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* The list lifts above the soft keyboard: padding behavior on iOS
       * (Android's adjustResize shrinks the window instead), taps still reach
       * CTAs while the keyboard is up, drag dismisses it, and the extra
       * contentContainer bottom padding lets the focused field scroll clear. */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={styles.content}
        >
          {stage === "profile" ? (
            <>
              {/* avatar card — generated from the name, never asked twice */}
              <View style={styles.card}>
                <View style={styles.avatarWrap}>
                  <Blobatar name={fullName || "taka"} size={96} animate="none" />
                  <View style={styles.cameraBadge}>
                    <Ionicons name="camera-outline" size={16} color={colors.primary} />
                  </View>
                </View>
                <RNText style={styles.avatarCaption}>
                  {fullName.trim()
                    ? `Hi ${fullName.trim().split(/\s+/)[0]} — your avatar updates with your name`
                    : "Your avatar updates with your name"}
                </RNText>
                {prefilledName.length === 0 && (
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Full name"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="words"
                    style={styles.nameInput}
                  />
                )}
              </View>

              {/* fields card */}
              <View style={styles.card}>
                <View style={styles.fieldRow}>
                  <RNText style={styles.fieldLabel}>AREA</RNText>
                  <TextInput
                    value={area}
                    onChangeText={setArea}
                    placeholder="e.g. Ring Rd East"
                    placeholderTextColor={colors.textMuted}
                    style={styles.fieldValue}
                  />
                </View>

                <View style={styles.fieldRow}>
                  <RNText style={styles.fieldLabel}>ZONE</RNText>
                  <Pressable
                    onPress={() => setZonesOpen((v) => !v)}
                    style={[styles.fieldValue, { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 6 }]}
                  >
                    <RNText style={zone ? styles.zoneValue : styles.zonePlaceholder}>
                      {zone ? `${zone.city} • ${zone.name}` : "Select zone"}
                    </RNText>
                    <Ionicons name={zonesOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.textStrong} />
                  </Pressable>
                </View>
                {zonesOpen && (
                  <View style={styles.zoneList}>
                    {zones.map((z) => (
                      <Pressable
                        key={z.id}
                        onPress={() => {
                          setZone(z);
                          setZonesOpen(false);
                        }}
                        style={styles.zoneRow}
                      >
                        <RNText style={styles.zoneRowText}>{`${z.city} • ${z.name}`}</RNText>
                        {zone?.id === z.id && <Ionicons name="checkmark" size={16} color={colors.primary} />}
                      </Pressable>
                    ))}
                    {zones.length === 0 && <RNText style={styles.zoneEmpty}>No zones available yet.</RNText>}
                  </View>
                )}

                <View style={[styles.fieldRow, { alignItems: "flex-start" }]}>
                  <RNText style={[styles.fieldLabel, { paddingTop: 16 }]}>HOME ADDRESS OR LANDMARK</RNText>
                  <View style={{ flex: 1, gap: 8 }}>
                    <TextInput
                      value={address}
                      onChangeText={setAddress}
                      placeholder="House 14, Ring Rd East, Cape Coast"
                      placeholderTextColor={colors.textMuted}
                      multiline
                      style={[styles.fieldValue, { minHeight: 72, textAlignVertical: "top" }]}
                    />
                    <Pressable onPress={useLocation} style={styles.locationBtn}>
                      <Ionicons name="locate-outline" size={14} color={colors.primary} />
                      <RNText style={styles.locationText}>{isLocating ? "Locating…" : "Use Current Location"}</RNText>
                    </Pressable>
                  </View>
                </View>
              </View>

              {error ? <RNText style={styles.error}>{error}</RNText> : null}

              {/* continue CTA */}
              <Pressable
                onPress={() => fieldsValid && setStage("sack")}
                disabled={!fieldsValid}
                style={[styles.continueBtn, !fieldsValid && { opacity: 0.5 }]}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Ionicons name="checkmark" size={20} color={colors.surface} />
                  <RNText style={styles.continueText}>Continue</RNText>
                </View>
              </Pressable>
            </>
          ) : (
            <>
              {/* sack stage — frame-sacks-x */}
              <View style={styles.card}>
                <RNText style={styles.sackHeading}>How many collection sacks do you need?</RNText>
                <RNText style={styles.sackSub}>
                  GH₵{DEPOSIT_PER_SACK} deposit per sack — refunded on your first completed pickup.
                </RNText>
                <View style={styles.sackRow}>
                  {SACK_OPTIONS.map((n) => (
                    <Pressable
                      key={n}
                      onPress={() => setSackCount(n)}
                      style={[styles.sackOption, sackCount === n && styles.sackOptionActive]}
                    >
                      <Ionicons
                        name="archive-outline"
                        size={28}
                        color={sackCount === n ? colors.primary : colors.textMuted}
                      />
                      <RNText style={[styles.sackCount, sackCount === n && { color: colors.primary }]}>
                        {n} {n === 1 ? "sack" : "sacks"}
                      </RNText>
                    </Pressable>
                  ))}
                </View>
                <View style={styles.sackTotal}>
                  <RNText style={styles.sackTotalLabel}>Deposit total</RNText>
                  <RNText style={styles.sackTotalValue}>GH₵{DEPOSIT_PER_SACK * sackCount}</RNText>
                </View>
              </View>

              {error ? <RNText style={styles.error}>{error}</RNText> : null}

              <Pressable onPress={() => void save()} disabled={isSaving} style={styles.continueBtn}>
                {isSaving ? (
                  <ActivityIndicator color={colors.surface} />
                ) : (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Ionicons name="checkmark" size={20} color={colors.surface} />
                    <RNText style={styles.continueText}>Confirm & start recycling</RNText>
                  </View>
                )}
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = {
  screen: { flex: 1, backgroundColor: colors.surfaceAlt },
  headerRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: colors.surface,
  },
  backCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  title: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: colors.textStrong,
    fontFamily: "DMSans_600SemiBold",
  },
  headerSpacer: { width: 36 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 96,
    gap: 16,
    alignSelf: "center" as const,
    width: "100%" as const,
    maxWidth: 560, // tablet column — no-op on phones
  },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 16 },
  avatarWrap: { width: 96, alignSelf: "center" as const, alignItems: "center" as const },
  cameraBadge: {
    position: "absolute" as const,
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  avatarCaption: {
    marginTop: 10,
    textAlign: "center" as const,
    fontSize: 12,
    color: colors.textMuted,
    fontFamily: "DMSans_400Regular",
  },
  nameInput: {
    marginTop: 10,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.textStrong,
    fontFamily: "DMSans_400Regular",
  },
  fieldRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    gap: 12,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
  },
  fieldLabel: { fontSize: 11, fontWeight: "500" as const, color: colors.textMuted, maxWidth: 110, flexShrink: 1 },
  fieldValue: {
    flex: 1,
    fontSize: 15,
    color: colors.textStrong,
    textAlign: "right" as const,
    fontFamily: "DMSans_400Regular",
    paddingVertical: 6,
  },
  zoneValue: { fontSize: 15, fontWeight: "600" as const, color: colors.textStrong, fontFamily: "DMSans_600SemiBold" },
  zonePlaceholder: { fontSize: 15, color: colors.textMuted, fontFamily: "DMSans_400Regular" },
  zoneList: { backgroundColor: colors.surfaceAlt, borderRadius: 12, marginBottom: 10, overflow: "hidden" as const },
  zoneRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  zoneRowText: { fontSize: 14, color: colors.textStrong, fontFamily: "DMSans_400Regular" },
  zoneEmpty: { padding: 14, fontSize: 13, color: colors.textMuted, fontFamily: "DMSans_400Regular" },
  locationBtn: { flexDirection: "row" as const, alignItems: "center" as const, gap: 6, alignSelf: "flex-start" as const },
  locationText: { fontSize: 13, fontWeight: "600" as const, color: colors.primary, fontFamily: "DMSans_600SemiBold" },
  sackHeading: {
    fontSize: 17,
    fontWeight: "700" as const,
    color: colors.textStrong,
    fontFamily: "DMSans_700Bold",
  },
  sackSub: { marginTop: 6, fontSize: 13, color: colors.textMuted, fontFamily: "DMSans_400Regular" },
  sackRow: { flexDirection: "row" as const, gap: 10, marginTop: 14 },
  sackOption: {
    flex: 1,
    alignItems: "center" as const,
    gap: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: "transparent",
  },
  sackOptionActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  sackCount: { fontSize: 13, fontWeight: "600" as const, color: colors.textMuted, fontFamily: "DMSans_600SemiBold" },
  sackTotal: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    marginTop: 14,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sackTotalLabel: { fontSize: 13, color: colors.textMuted, fontFamily: "DMSans_400Regular" },
  sackTotalValue: { fontSize: 16, fontWeight: "700" as const, color: colors.primary, fontFamily: "DMSans_700Bold" },
  error: { fontSize: 13, color: colors.statusDanger, fontFamily: "DMSans_400Regular" },
  continueBtn: {
    height: 52,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginTop: 8,
  },
  continueText: { color: colors.surface, fontSize: 16, fontWeight: "600" as const, fontFamily: "DMSans_600SemiBold" },
};
