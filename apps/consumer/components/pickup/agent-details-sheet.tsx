/**
 * AgentDetailsSheet — the v1.1 agent profile card: centered Blobatar on a
 * soft mint circle, identity line, three stat tiles (pickups / accepted /
 * avg. arrival) and the Message + Call pair. Static stats until the agent
 * reputation backend lands.
 */
import { Modal, Pressable,  View } from "react-native";
import { Text } from "./../ui/app-text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Blobatar } from "../ui/blobatar";
import { colors } from "../../lib/theme";

interface AgentDetailsSheetProps {
  visible: boolean;
  agentName: string;
  onClose: () => void;
  onMessage: () => void;
  onCall: () => void;
}

const STATS: { icon: React.ReactNode; value: string; label: string }[] = [
  { icon: <Text className="text-[18px]">🚚</Text>, value: "204", label: "PICKUPS" },
  { icon: <Text className="text-[18px]">🏅</Text>, value: "98%", label: "ACCEPTED" },
  {
    icon: <Ionicons name="time-outline" size={20} color={colors.textMuted} />,
    value: "6 min",
    label: "AVG. ARRIVAL",
  },
];

export function AgentDetailsSheet({ visible, agentName, onClose, onMessage, onCall }: AgentDetailsSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 justify-end bg-scrim/60">
        <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Dismiss agent details" />
        <View
          className="w-full self-center max-w-[560px] rounded-t-[24px] bg-surface px-[20px] pt-[16px]"
          style={{ paddingBottom: insets.bottom + 24 }}
        >
          <View className="flex-row justify-end">
            <Pressable
              onPress={onClose}
              hitSlop={10}
              className="h-[36px] w-[36px] items-center justify-center rounded-full bg-surface-alt active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={20} color={colors.textStrong} />
            </Pressable>
          </View>

          <View className="-mt-[10px] items-center">
            <View className="h-[132px] w-[132px] items-center justify-center rounded-full bg-primary-soft">
              <Blobatar name={agentName} size={96} animate="none" />
            </View>
            <Text className="mt-[12px] text-[20px] font-bold text-strong">{agentName}</Text>
            <Text className="mt-[4px] text-[14px] text-muted">"GT-4821-22 • 4.5 average rating"</Text>
            {/* Verified agent badge (frame-agent-x render) */}
            <View className="mt-[8px] flex-row items-center gap-[6px] self-center rounded-full bg-success-soft px-[12px] py-[5px]">
              <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
              <Text className="text-[12px] font-semibold text-primary">Verified agent</Text>
            </View>
          </View>

          <View className="mt-[16px] flex-row gap-[12px]">
            {STATS.map((stat) => (
              <View key={stat.label} className="flex-1 items-center rounded-[12px] bg-surface-alt p-[12px]">
                {stat.icon}
                <Text className="mt-[6px] text-[18px] font-bold text-strong">{stat.value}</Text>
                <Text className="mt-[2px] text-[11px] font-medium tracking-widest text-muted">{stat.label}</Text>
              </View>
            ))}
          </View>

          <View className="mt-[20px] flex-row gap-[12px]">
            <Pressable
              onPress={onMessage}
              className="h-[42px] flex-1 flex-row items-center justify-center gap-[10px] rounded-full bg-primary-soft active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel="Message agent"
            >
              <Ionicons name="chatbubble-outline" size={18} color={colors.textStrong} />
              <Text className="text-[15px] font-semibold text-strong">Message</Text>
            </Pressable>
            <Pressable
              onPress={onCall}
              className="h-[42px] flex-1 flex-row items-center justify-center gap-[10px] rounded-full bg-primary active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel="Call agent"
            >
              <Ionicons name="call" size={18} color={colors.surface} />
              <Text className="text-[15px] font-semibold text-surface">Call</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
