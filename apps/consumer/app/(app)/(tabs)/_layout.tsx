/**
 * App tabs in the exact Figma bottom-nav order: Home, Pickups, Points,
 * Community, Profile — the floating SpringTabBar carries the Kola-style
 * spring. Detail flows (request pickup, tracking, support) live in the
 * surrounding (app) Stack above these tabs.
 *
 * Labels + exact Figma icons come from the "Bottom Nav" component set
 * (components/ui/nav-icons.tsx): outline glyph inactive, filled glyph
 * active, tinted with theme tokens.
 */
import { Tabs } from "expo-router";
import { useWindowDimensions } from "react-native";
import type { ComponentType } from "react";
import { SpringTabBar, type SpringTabItem } from "../../../components/ui/spring-tab-bar";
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
  navigateToTab: (routeKey: string) => void;
}

function AppTabBar(props: AppTabBarProps) {
  const { width: windowWidth } = useWindowDimensions();
  const items: SpringTabItem[] = props.state.routes.map((route, i) => {
    const meta = TAB_META[route.name];
    const focused = props.state.index === i;
    const Icon = focused ? (meta?.Fill ?? null) : (meta?.Outline ?? null);
    return {
      name: route.name,
      label: meta?.label ?? route.name,
      icon: Icon ? (
        <Icon color={focused ? colors.primary : colors.textMuted} size={26} />
      ) : undefined,
      onPress: () => {
        const event = props.emitter.emit({
          type: "tabPress",
          target: route.key,
          canPreventDefault: true,
        }) as { defaultPrevented?: boolean } | undefined;        if (!focused && !event?.defaultPrevented) {
          props.navigateToTab(route.key);
        }
      },
    };
  });
  return <SpringTabBar items={items} activeIndex={props.state.index} barWidth={windowWidth - 24} />;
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
