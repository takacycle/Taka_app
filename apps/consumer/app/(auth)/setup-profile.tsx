/**
 * Set up your profile (Figma: edit-profile-2) — the post-OTP step.
 * Name + phone are already collected; this asks ONLY for area, zone and
 * home address, with a current-location autofill. Continue → collection
 * sack → home.
 */
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text as RNText, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../lib/theme";
import { Text } from "../../components/ui/app-text";
import { Blobatar } from "../../components/ui/blobatar";
import { updateMyProfile } from "../../lib/profile";
import { listZones, type Zone } from "../../lib/zones";
import { getCurrentCoordinates } from "../../lib/location";
import { saveAvatarSeed } from "../../lib/avatar-settings";

export default function SetupProfileScreen() {
  const params = useLocalSearchParams<{ fullName?: string; phone?: string; accountType?: string }>();
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState(params.fullName ?? "");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [zones, setZones] = useState<Zone[]>([]);
  const [zone, setZone] = useState<Zone | null>(null);
  const [zonesOpen, setZonesOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    void saveAvatarSeed((params.fullName ?? "taka").toLowerCase().split(/\s+/)[0] + "-1");
    void listZones().then(setZones).catch(() => setZones([]));
  }, [params.fullName]);

  const useLocation = async () => {
    setIsLocating(true);
    const result = await getCurrentCoordinates();
    if (result.coords) {
      setAddress(`${result.coords.lat.toFixed(5)}, ${result.coords.lng.toFixed(5)}`);
    }
    setIsLocating(false);
  };

  const canContinue = area.trim().length > 0 && !!zone && address.trim().length > 0 && !isSaving;

  const save = async () => {
    if (!canContinue) return;
    setIsSaving(true);
    try {
      await updateMyProfile("me", {
        area: area.trim(),
        landmarkNotes: address.trim(),
        zoneId: zone?.id,
      });
      router.replace("/(auth)/collection-sack");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      {/* header */}
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backCircle}>
          <Ionicons name="chevron-back" size={20} color={colors.textStrong} />
        </Pressable>
        <Text style={styles.title}>Set up your profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* avatar card — generated from the name, never asked twice */}
        <View style={styles.card}>
          <View style={styles.avatarWrap}>
            <Blobatar name={fullName || "taka"} size={96} animate="none" />
            <View style={styles.cameraBadge}>
              <Ionicons name="camera-outline" size={16} color={colors.primary} />
            </View>
          </View>
          <Pressable style={styles.changeBtn}>
            <RNText style={styles.changeText}>Change</RNText>
          </Pressable>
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

        {/* continue CTA */}
        <Pressable
          onPress={save}
          disabled={!canContinue}
          style={[styles.continueBtn, !canContinue && { opacity: 0.5 }]}
        >
          {isSaving ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="checkmark" size={20} color={colors.surface} />
              <RNText style={styles.continueText}>Continue</RNText>
            </View>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: colors.surface,
  },
  backCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textStrong,
    fontFamily: "DMSans_600SemiBold",
  },
  headerSpacer: { width: 36 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  avatarWrap: {
    alignItems: "center",
  },
  cameraBadge: {
    position: "absolute",
    right: -4,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  changeBtn: {
    marginTop: 10,
    alignSelf: "center",
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 8,
  },
  changeText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "DMSans_600SemiBold",
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: colors.textMuted,
    width: 110,
  },
  fieldValue: {
    flex: 1,
    fontSize: 15,
    color: colors.textStrong,
    textAlign: "right",
    fontFamily: "DMSans_400Regular",
    paddingVertical: 6,
  },
  zoneValue: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textStrong,
    fontFamily: "DMSans_600SemiBold",
  },
  zonePlaceholder: {
    fontSize: 15,
    color: colors.textMuted,
    fontFamily: "DMSans_400Regular",
  },
  zoneList: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    marginBottom: 10,
    overflow: "hidden",
  },
  zoneRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  zoneRowText: {
    fontSize: 14,
    color: colors.textStrong,
    fontFamily: "DMSans_400Regular",
  },
  zoneEmpty: {
    padding: 14,
    fontSize: 13,
    color: colors.textMuted,
    fontFamily: "DMSans_400Regular",
  },
  locationBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  locationText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
    fontFamily: "DMSans_600SemiBold",
  },
  continueBtn: {
    height: 52,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  continueText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "DMSans_600SemiBold",
  },
});
