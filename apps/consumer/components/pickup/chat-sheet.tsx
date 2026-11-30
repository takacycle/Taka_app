/**
 * ChatSheet — the v1.1 agent chat: header (back, Blobatar, name + Online
 * pill, close), the demo thread on a soft gray canvas, and the pill input
 * with a green send button. Sends are optimistic — the consumer bubble
 * appears immediately and the lib call lands it in pickup_chat_messages.
 */
import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  
  TextInput,
  View,
} from "react-native";
import { Text } from "./../ui/app-text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Blobatar } from "../ui/blobatar";
import { colors } from "../../lib/theme";
import { getPickupChat, sendPickupChatMessage, type ChatMessage } from "../../lib/chat";

interface ChatSheetProps {
  visible: boolean;
  pickupId: string;
  agentName: string;
  onClose: () => void;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const hours = d.getHours();
  const minutes = d.getMinutes();
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function ChatSheet({ visible, pickupId, agentName, onClose }: ChatSheetProps) {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    getPickupChat(pickupId)
      .then((thread) => {
        if (!cancelled) setMessages(thread);
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [visible, pickupId]);

  const handleSend = useCallback(async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setDraft("");
    try {
      const message = await sendPickupChatMessage(pickupId, body);
      setMessages((prev) => [...prev, message]);
    } catch {
      // Keep the draft so nothing is lost — a retry can resend it.
      setDraft(body);
    } finally {
      setSending(false);
    }
  }, [draft, sending, pickupId]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 justify-end bg-scrim/60">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 justify-end">
          <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Dismiss chat" />
          <View
            className="h-[88%] w-full self-center max-w-[560px] overflow-hidden rounded-t-[24px] bg-surface"
            style={{ paddingBottom: insets.bottom }}
          >
            {/* Header */}
            <View className="flex-row items-center gap-[12px] bg-surface px-[16px] pb-[12px] pt-[16px]">
              <Pressable
                onPress={onClose}
                hitSlop={10}
                className="h-[36px] w-[36px] items-center justify-center active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel="Back"
              >
                <Ionicons name="chevron-back" size={22} color={colors.textStrong} />
              </Pressable>
              <Blobatar name={agentName} size={40} animate="none" />
              <View className="flex-1">
                <Text className="text-[16px] font-semibold text-strong" numberOfLines={1}>
                  {agentName}
                </Text>
                <View className="mt-[1px] flex-row items-center gap-[5px]">
                  <View className="h-[6px] w-[6px] rounded-full bg-primary" />
                  <Text className="text-[13px] text-primary">Online</Text>
                </View>
              </View>
              <Pressable
                onPress={onClose}
                hitSlop={10}
                className="h-[36px] w-[36px] items-center justify-center rounded-full bg-surface-alt active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel="Close chat"
              >
                <Ionicons name="close" size={20} color={colors.textStrong} />
              </Pressable>
            </View>

            {/* Thread */}
            <FlatList
              data={messages}
              keyExtractor={(item) => item.id}
              className="flex-1 bg-surface-alt"
              contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end", padding: 16 }}
              ListHeaderComponent={
                <Text className="mb-[12px] text-center text-[12px] text-muted">Today</Text>
              }
              renderItem={({ item }) => {
                const sent = item.senderRole === "consumer";
                return (
                  <View
                    className={`mb-[10px] max-w-[75%] rounded-[16px] px-[14px] pb-[10px] pt-[12px] ${
                      sent ? "self-end bg-primary rounded-br-[4px]" : "self-start bg-primary-soft rounded-bl-[4px]"
                    }`}
                  >
                    <Text className={`text-[15px] ${sent ? "text-surface" : "text-strong"}`}>{item.body}</Text>
                    <Text className={`mt-[4px] text-[11px] ${sent ? "text-surface/80" : "text-muted"}`}>
                      {formatTime(item.createdAt)}
                    </Text>
                  </View>
                );
              }}
            />

            {/* Composer */}
            <View className="flex-row items-center gap-[10px] bg-surface px-[16px] pb-[12px] pt-[12px]">
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Message your agent..."
                placeholderTextColor={colors.textMuted}
                multiline
                className="max-h-[96px] min-h-[44px] flex-1 rounded-full bg-surface-alt px-[16px] py-[11px] text-[15px] text-strong"
              />
              <Pressable
                onPress={() => void handleSend()}
                disabled={sending || draft.trim().length === 0}
                className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary active:opacity-80"
                accessibilityRole="button"
                accessibilityLabel="Send message"
              >
                <Ionicons name="paper-plane-outline" size={20} color={colors.surface} />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
