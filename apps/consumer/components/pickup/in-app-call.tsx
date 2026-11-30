/**
 * InAppCall — the v1.1 full-screen in-app call overlay: deep green wash,
 * count-up timer, the agent's Blobatar in a frosted circle, and a single
 * red end-call button. Pure overlay — no navigation, no audio backend yet.
 */
import { useEffect, useState } from "react";
import { Modal, Pressable,  View } from "react-native";
import { Text } from "./../ui/app-text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Blobatar } from "../ui/blobatar";
import { colors } from "../../lib/theme";

interface InAppCallProps {
  visible: boolean;
  agentName: string;
  onClose: () => void;
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function InAppCall({ visible, agentName, onClose }: InAppCallProps) {
  const insets = useSafeAreaInsets();
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!visible) return;
    setSeconds(0);
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View
        className="flex-1 items-center bg-primary-dark/95"
        style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 48 }}
      >
        <Text className="text-[14px] text-white/80">In-app call</Text>

        <Text className="mt-8 text-[28px] font-normal text-white">{formatDuration(seconds)}</Text>

        <View
          className="mt-14 h-[128px] w-[128px] items-center justify-center rounded-full bg-surface/10"
          accessibilityLabel={`Calling ${agentName}`}
        >
          <Blobatar name={agentName} size={80} animate="none" />
        </View>
        <Text className="mt-5 text-[22px] text-white">{agentName}</Text>

        <View className="flex-1" />

        <Pressable
          onPress={onClose}
          hitSlop={12}
          className="h-[72px] w-[72px] items-center justify-center rounded-full bg-danger active:opacity-80"
          accessibilityRole="button"
          accessibilityLabel="End call"
        >
          <Ionicons name="close" size={34} color={colors.surface} />
        </Pressable>
      </View>
    </Modal>
  );
}
