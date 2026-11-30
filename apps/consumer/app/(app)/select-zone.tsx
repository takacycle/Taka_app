import { colors, spacing, layout } from "../../lib/theme";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { listZones, type Zone } from "../../lib/zones";
import { db } from "../../lib/db";

export default function SelectZoneScreen() {
  const { session, profile, refreshProfile } = useAuth();
  const insets = useSafeAreaInsets();
  const [zones, setZones] = useState<Zone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingZoneId, setSavingZoneId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listZones()
      .then(setZones)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load zones"))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleSelect(zone: Zone) {
    if (!session) return;
    setError(null);
    setSavingZoneId(zone.id);

    // UPDATE app_users SET zone_id = … WHERE id = …
    try {
      await db.updateSet("app_users", { id: session.user.id }, { zone_id: zone.id });
    } catch (e) {
      setSavingZoneId(null);
      setError(e instanceof Error ? e.message : "Couldn't save your zone");
      return;
    }

    await refreshProfile();
    router.back();
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <Text style={styles.title}>Select your zone</Text>
      <Text style={styles.subtitle}>Takacycle currently serves these zones. Pick the one you live in.</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={zones}
        keyExtractor={(zone) => zone.id}
        contentContainerStyle={{ gap: 10 }}
        renderItem={({ item }) => {
          const isSelected = profile?.zoneId === item.id;
          return (
            <Pressable
              style={[styles.row, isSelected && styles.rowSelected]}
              onPress={() => handleSelect(item)}
              disabled={savingZoneId !== null}
            >
              <View>
                <Text style={styles.rowTitle}>{item.name}</Text>
                <Text style={styles.rowSubtitle}>{item.city}</Text>
              </View>
              {savingZoneId === item.id ? <ActivityIndicator /> : null}
            </Pressable>
          );
        }}
        ListEmptyComponent={<Text style={styles.subtitle}>No zones available yet — check back soon.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  /* safe-area insets join at render time; the column caps at 560 on tablets */
  container: {
    flex: 1,
    alignSelf: "center",
    width: "100%",
    maxWidth: 560,
    paddingHorizontal: 24,
    gap: 12,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "700" },
  subtitle: { fontSize: 14, color: colors.textBody, marginBottom: 8 },
  error: { color: colors.statusDanger },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    paddingHorizontal: layout.screenPaddingH,
    paddingVertical: spacing(3.5),
  },
  rowSelected: { borderWidth: 1, borderColor: colors.primary },
  rowTitle: { fontSize: 14, fontWeight: "600", color: colors.textStrong },
  rowSubtitle: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
});
