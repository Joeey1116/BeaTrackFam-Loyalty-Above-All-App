import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Tabs } from "expo-router";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { Platform } from "react-native";
import { useTheme } from "../../components/ThemeProvider";

/**
 * Bottom navigation is the OS's OWN tab bar (UITabBar on iOS, the
 * Material navigation bar on Android) instead of a hand-drawn pill.
 * On iOS 26 the system draws it as the floating Liquid Glass capsule
 * with the label under each icon — the genuine article, rendered by
 * Apple like the native switches and buttons, not an imitation.
 * (Swapped in Oct 4, 2026 at Joey's direction after two custom-bar
 * passes: "I want the built in... exactly like".)
 *
 * Two things come free with the system bar:
 * - Scrolling: iOS gives the first ScrollView in each tab automatic
 *   content insets, so the last rows (e.g. Delete Account) can scroll
 *   fully into view instead of hiding behind a floating overlay bar.
 * - The labels: laid out by the system, always on one line.
 */
/**
 * tvOS fallback (Nov 27, 2026, mirroring the Flight Journal pilot):
 * NativeTabs (the Liquid Glass UITabBar) is not the tvOS navigation
 * model — Apple TV needs a focus-driven bar the Siri Remote can move
 * through. The JS Tabs bar below renders the same four tabs
 * (Home/Collections/Wishlist/Profile) from Pressables, which the
 * react-native-tvos fork makes focusable with native focus events.
 * iOS/Android/macOS never take this branch (Platform.isTV is false
 * there; macOS resolves _layout.macos.tsx instead).
 */
function TvTabsLayout() {
  const { colors } = useTheme();

  const icon =
    (focusedName: keyof typeof Ionicons.glyphMap, outlineName: keyof typeof Ionicons.glyphMap) =>
    ({ focused, size }: { focused: boolean; size: number }) => (
      <Ionicons
        name={focused ? focusedName : outlineName}
        size={size}
        color={focused ? colors.text : colors.textDim}
      />
    );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textDim,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Home", tabBarIcon: icon("home", "home-outline") }}
      />
      <Tabs.Screen
        name="collections"
        options={{ title: "Collections", tabBarIcon: icon("grid", "grid-outline") }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{ title: "Wishlist", tabBarIcon: icon("heart", "heart-outline") }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: "Profile", tabBarIcon: icon("person-circle", "person-circle-outline") }}
      />
    </Tabs>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();

  if ((Platform as unknown as { isTV?: boolean }).isTV) {
    return <TvTabsLayout />;
  }

  return (
    <NativeTabs
      tintColor={colors.text}
      iconColor={{ default: colors.textDim, selected: colors.text }}
      labelStyle={{
        default: { color: colors.textDim, fontWeight: "500" },
        selected: { color: colors.text, fontWeight: "700" },
      }}
    >
      <NativeTabs.Trigger
        name="index"
        contentStyle={{ backgroundColor: colors.background }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="collections"
        contentStyle={{ backgroundColor: colors.background }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Collections</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "square.grid.2x2", selected: "square.grid.2x2.fill" }}
          md="grid_view"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="wishlist"
        contentStyle={{ backgroundColor: colors.background }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Wishlist</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "heart", selected: "heart.fill" }}
          md="favorite"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="settings"
        contentStyle={{ backgroundColor: colors.background }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "person.crop.circle",
            selected: "person.crop.circle.fill",
          }}
          md="person"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
