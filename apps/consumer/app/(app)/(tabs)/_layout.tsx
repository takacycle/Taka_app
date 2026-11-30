/**
 * App tabs in the exact Figma bottom-nav order: Home, Pickups, Points,
 * Community, Profile — the v1.1 flat white TabBar (filled green glyph +
 * green label when active). Detail flows (request pickup, tracking,
 * support) live in the surrounding (app) Stack above these tabs.
 *
 * Labels + exact Figma icons come from the "Bottom Nav" component set
 * (components/ui/nav-icons.tsx): outline glyph inactive, filled glyph
 * active, tinted with theme tokens.
 */
import { Tabs } from "expo-router";
import type { ComponentType } from "react";
import { FlatTabBar, type FlatTabItem } from "../../../components/ui/tab-bar";
import {
  HomeFill, HomeOutline,
  PickupsFill, PickupsOutline,
  PointsFill, PointsOutline,
  CommunityFill, CommunityOutline,
  ProfileFill, ProfileOutline,
} from "../../../components/ui/nav-icons";
import { colors } from "../../../lib/theme";

type NavIcon = ComponentType<{ color: string; size?: number }>;

const TAB_META: Record<string, { label: string; Outline: NavIcon; Fill: NavIcon }> = {
  index: { label: "Home", Outline: HomeOutline, Fill: HomeFill },
  pickups: { label: "Pickups", Outline: PickupsOutline, Fill: PickupsFill },
  leaderboard: { label: "Community", Outline: CommunityOutline, Fill: CommunityFill },
  rewards: { label: "Points", Outline: PointsOutline, Fill: PointsFill },
  settings: { label: "Profile", Outline: ProfileOutline, Fill: ProfileFill },
};

/* Minimal local contract for the SDK 58 tabBar render-prop shape. */
interface AppTabBarProps {
  state: {
    routes: Array<{ key: string; name: string; params?: object }>;
    index: number;
  };
  emitter: {
    emit: (event: {
      type: "tabPress";
      target?: string;
      canPreventDefault: true;
    }) => unknown;
  };
  /** Standard react-navigation navigation object (present in expo-router's tabBar prop). */
  navigation?: { navigate: (name: string) => void };
  /** Older expo-router builds passed this instead — kept as a fallback. */
  navigateToTab?: (routeKey: string) => void;
}

function AppTabBar(props: AppTabBarProps) {
  const items: FlatTabItem[] = props.state.routes.map((route, i) => {
    const meta = TAB_META[route.name];
    const focused = props.state.index === i;
    const Icon = focused ? (meta?.Fill ?? null) : (meta?.Outline ?? null);
    return {
      key: route.name,
      label: meta?.label ?? route.name,
      icon: Icon ? (
        <Icon color={focused ? colors.primary : colors.textMuted} size={24} />
      ) : undefined,
      focused,
      onPress: () => {
        const event = props.emitter.emit({
          type: "tabPress",
          target: route.key,
          canPreventDefault: true,
        }) as { defaultPrevented?: boolean } | undefined;
        if (!focused && !event?.defaultPrevented) {
          if (typeof props.navigateToTab === "function") {
            props.navigateToTab(route.key);
          } else {
            props.navigation?.navigate(route.name);
          }
        }
      },
    };
  });
  return <FlatTabBar items={items} />;
}


export default function AppTabsLayout() {
  return (
    <Tabs tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ headerShown: false }} />
      <Tabs.Screen name="pickups" options={{ headerShown: false }} />
      <Tabs.Screen name="rewards" options={{ headerShown: false }} />
      <Tabs.Screen name="leaderboard" options={{ headerShown: false }} />
      <Tabs.Screen name="settings" options={{ headerShown: false }} />
    </Tabs>
  );
}
