/**
 * CenterHeader — the v1.1 detail-screen header: left circular back button
 * (36pt surface-alt circle) + centered 18pt semibold title + optional right
 * action, on a white bar with safe-area top padding. Tab screens use a
 * plain centered title instead (no back button).
 */
import { Pressable,  View } from "react-native";
import { Text } from "./app-text";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../lib/theme";

interface CenterHeaderProps {
  title: string;
  /** Omit on tab screens — hides the back button. */
  back?: boolean;
  /** Optional right-side element (keeps the title perfectly centered). */
  right?: React.ReactNode;
}

export function CenterHeader({ title, back = true, right = null }: CenterHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-surface" style={{ paddingTop: insets.top + 8 }}>
      <View className="flex-row items-center justify-between px-[12px] pb-[10px]">
        {back ? (
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            className="h-[36px] w-[36px] items-center justify-center rounded-full bg-surface-alt active:opacity-70"
          >
            <Ionicons name="chevron-back" size={20} color={colors.textStrong} />
          </Pressable>
        ) : (
          <View className="h-[36px] w-[36px]" />
        )}

        <Text numberOfLines={1} className="flex-1 text-center text-[18px] font-semibold text-strong">{title}</Text>

        <View className="h-[36px] w-[36px] items-center justify-center">{right}</View>
      </View>
    </View>
  );
}
