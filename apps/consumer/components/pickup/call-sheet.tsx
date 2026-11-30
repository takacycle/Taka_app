/**
 * CallSheet — "Call <agent>" chooser from the v1.1 render: in-app call
 * (select to highlight, tap again to open the full-screen InAppCall) or a
 * plain phone call via the agent's number.
 */
import { useEffect, useState } from "react";
import { Linking, Modal, Pressable,  View } from "react-native";
import { Text } from "./../ui/app-text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { InAppCall } from "./in-app-call";
import { colors } from "../../lib/theme";

interface CallSheetProps {
  visible: boolean;
  agentName: string;
  onClose: () => void;
}

const AGENT_PHONE_DISPLAY = "+233 20 444 0188";
const AGENT_PHONE_TEL = "tel:+233204440188";

export function CallSheet({ visible, agentName, onClose }: CallSheetProps) {
  const insets = useSafeAreaInsets();
  const [inAppSelected, setInAppSelected] = useState(false);
  const [callOpen, setCallOpen] = useState(false);

  useEffect(() => {
    if (!visible) setInAppSelected(false);
  }, [visible]);

  const firstName = agentName.split(" ")[0] ?? agentName;

  const handleInAppPress = () => {
    if (inAppSelected) {
      setCallOpen(true);
    } else {
      setInAppSelected(true);
    }
  };

  return (
    <>
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
        <View className="flex-1 justify-end bg-scrim/60">
          <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Dismiss call options" />
          <View
            className="w-full self-center max-w-[560px] rounded-t-[24px] bg-surface px-[20px] pt-[20px]"
            style={{ paddingBottom: insets.bottom + 24 }}
          >
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-[20px] font-bold text-strong">{`Call ${firstName}`}</Text>
                <Text className="mt-1 text-[14px] text-muted">
                  {"Choose how you'd like to reach your agent."}
                </Text>
              </View>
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

            <Pressable
              onPress={handleInAppPress}
              className={`mt-[20px] flex-row items-center gap-[12px] rounded-[16px] p-[16px] active:opacity-80 ${
                inAppSelected ? "bg-primary-soft" : "bg-surface-alt"
              }`}
              accessibilityRole="button"
              accessibilityLabel="Call in-app"
            >
              <View
                className={`h-[44px] w-[44px] items-center justify-center rounded-full ${
                  inAppSelected ? "bg-primary" : "bg-surface"
                }`}
              >
                <Ionicons
                  name="call"
                  size={20}
                  color={inAppSelected ? colors.surface : colors.primary}
                />
              </View>
              <View className="flex-1">
                <Text className="text-[16px] font-semibold text-strong">Call in-app</Text>
                <Text className="mt-[2px] text-[13px] text-muted">Free over mobile data</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => void Linking.openURL(AGENT_PHONE_TEL).catch(() => {})}
              className="mt-[12px] flex-row items-center gap-[12px] rounded-[16px] bg-surface-alt p-[16px] active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel={`Call phone number ${AGENT_PHONE_DISPLAY}`}
            >
              <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-surface">
                <Ionicons name="call-outline" size={20} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-[16px] font-semibold text-strong">Call phone number</Text>
                <Text className="mt-[2px] text-[13px] text-muted">{`${AGENT_PHONE_DISPLAY} standard rates`}</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </Modal>

      <InAppCall visible={callOpen} agentName={agentName} onClose={() => setCallOpen(false)} />
    </>
  );
}
