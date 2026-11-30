import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { router, useFocusEffect } from "expo-router";
import { CenterHeader } from "../../components/ui/center-header";
import { AppTextField } from "../../components/ui/text-field";
import { useAuth } from "../../lib/auth-context";
import { colors, spacing, layout, textField } from "../../lib/theme";
import { createSupportTicket, listMySupportTickets, type SupportTicket } from "../../lib/support";


const GREEN = colors.primary;

const CATEGORIES: { value: string; label: string }[] = [
  { value: "pickup_issue", label: "Pickup issue" },
  { value: "points_rewards", label: "Points or rewards" },
  { value: "account", label: "Account" },
  { value: "other", label: "Other" },
];

export default function SupportScreen() {
  const { session } = useAuth();
  const [category, setCategory] = useState(CATEGORIES[0].value);
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(() => {
    if (!session) return;
    setIsLoading(true);
    listMySupportTickets(session.user.id)
      .then(setTickets)
      .finally(() => setIsLoading(false));
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function handleSubmit() {
    if (!session || !description.trim()) return;
    setIsSubmitting(true);
    try {
      await createSupportTicket({ userId: session.user.id, category, description: description.trim() });
      setDescription("");
      load();
    } catch (err) {
      Alert.alert("Couldn't submit", err instanceof Error ? err.message : "Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <CenterHeader title="Support" />

      {/* Same keyboard contract as the rest of the app: the list lifts above
       * the soft keyboard so the focused field stays visible while typing. */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
            contentContainerStyle={[styles.content, { alignSelf: "center", width: "100%", maxWidth: 560 }]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>What's this about?</Text>
            <View style={styles.filterRow}>
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c.value}
                  style={[styles.filterChip, category === c.value && styles.filterChipActive]}
                  onPress={() => setCategory(c.value)}
                >
                  <Text style={[styles.filterChipText, category === c.value && styles.filterChipTextActive]}>
                    {c.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <AppTextField
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your issue"
              multiline
              numberOfLines={4}
              style={styles.input}
            />
            <Pressable
              style={[styles.submitButton, (!description.trim() || isSubmitting) && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={!description.trim() || isSubmitting}
            >
              {isSubmitting ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.submitButtonText}>Submit</Text>}
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>Your tickets</Text>
          {isLoading ? (
            <ActivityIndicator style={{ marginTop: 20 }} />
          ) : tickets.length === 0 ? (
            <Text style={styles.emptyText}>No tickets yet.</Text>
          ) : (
            tickets.map((ticket) => (
              <View key={ticket.id} style={styles.ticketCard}>
                <View style={styles.ticketHeaderRow}>
                  <Text style={styles.ticketCategory}>
                    {CATEGORIES.find((c) => c.value === ticket.category)?.label ?? ticket.category}
                  </Text>
                  <View style={[styles.statusBadge, ticket.resolvedAt ? styles.statusResolved : styles.statusOpen]}>
                    <Text style={[styles.statusBadgeText, ticket.resolvedAt ? styles.statusResolvedText : styles.statusOpenText]}>
                      {ticket.resolvedAt ? "Resolved" : "Open"}
                    </Text>
                  </View>
                </View>
                <Text style={styles.ticketDescription}>{ticket.description}</Text>
                {ticket.resolutionNote && (
                  <View style={styles.resolutionBox}>
                    <Text style={styles.resolutionLabel}>Response</Text>
                    <Text style={styles.resolutionText}>{ticket.resolutionNote}</Text>
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { paddingHorizontal: layout.screenPaddingH, paddingTop: spacing(5), paddingBottom: 96, gap: 16 },
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 16, gap: 12 },
  sectionLabel: { fontSize: 10, color: colors.textMuted, fontWeight: "600", textTransform: "uppercase" },
  sectionTitle: { fontSize: 14, fontWeight: "600", color: colors.textStrong },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filterChip: { backgroundColor: colors.surfaceAlt, borderRadius: 26, paddingHorizontal: 14, paddingVertical: 8 },
  filterChipActive: { backgroundColor: "rgba(62,163,95,0.1)" },
  filterChipText: { fontSize: 12, color: colors.textBody, fontWeight: "500" },
  filterChipTextActive: { color: GREEN },
  input: {
    ...textField, // app-wide input standard (min height, border, focus)
    minHeight: 96, // description textarea override
    textAlignVertical: "top",
    padding: spacing(3),
  },
  submitButton: {
    backgroundColor: GREEN,
    borderRadius: 30,
    paddingVertical: 12,
    alignItems: "center",
  },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { color: colors.surface, fontSize: 14, fontWeight: "600" },
  emptyText: { fontSize: 13, color: colors.textMuted },
  ticketCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 14, gap: 6 },
  ticketHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  ticketCategory: { fontSize: 13, fontWeight: "600", color: colors.textStrong },
  statusBadge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  statusOpen: { backgroundColor: "rgba(255,146,146,0.15)" },
  statusResolved: { backgroundColor: "rgba(62,163,95,0.1)" },
  statusBadgeText: { fontSize: 10, fontWeight: "600" },
  statusOpenText: { color: colors.statusDanger },
  statusResolvedText: { color: GREEN },
  ticketDescription: { fontSize: 13, color: colors.textBody },
  resolutionBox: { backgroundColor: colors.surfaceAlt, borderRadius: 10, padding: 10, gap: 2 },
  resolutionLabel: { fontSize: 9, color: colors.textMuted, fontWeight: "600", textTransform: "uppercase" },
  resolutionText: { fontSize: 13, color: colors.textStrong },
});
