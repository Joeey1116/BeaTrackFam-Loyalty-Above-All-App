import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Slot, Tabs, usePathname, useRouter } from "expo-router";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../components/ThemeProvider";
import { useLanguage, type TranslationKey } from "../../lib/i18n";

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
 * iOS/Android never take this branch (Platform.isTV is false there).
 *
 * macOS: NativeTabs has no macOS renderer either, so the desktop window
 * gets a plain left SIDEBAR (MacSidebarLayout below) instead of a tab
 * bar. It lives HERE, behind a Platform.OS branch — NOT in a
 * _layout.macos.tsx file: expo-router's VALID_PLATFORMS is only
 * android/ios/native/web, so 'macos' is never recognised as a platform
 * extension and a .macos route file collides with this one (this file
 * wins, NativeTabs renders, and the app shows "You are using NativeTabs
 * on an unsupported platform"). Proven on SimDeck, recording run #18.
 */
function TvTabsLayout() {
  const { colors } = useTheme();
  const { t } = useLanguage();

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
        options={{ title: t("tabHome"), tabBarIcon: icon("home", "home-outline") }}
      />
      <Tabs.Screen
        name="collections"
        options={{ title: t("tabCollections"), tabBarIcon: icon("grid", "grid-outline") }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{ title: t("tabWishlist"), tabBarIcon: icon("heart", "heart-outline") }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: t("tabProfile"), tabBarIcon: icon("person-circle", "person-circle-outline") }}
      />
    </Tabs>
  );
}

/* ------------------------------------------------------------------ */
/* macOS sidebar (no NativeTabs on macOS — see the header comment)     */
/* ------------------------------------------------------------------ */

interface MacTabDef {
  href: string;
  match: (pathname: string) => boolean;
  labelKey: TranslationKey;
  ion: {
    focused: keyof typeof Ionicons.glyphMap;
    outline: keyof typeof Ionicons.glyphMap;
  };
}

const MAC_TABS: MacTabDef[] = [
  {
    href: "/(tabs)",
    match: (p) => p === "/" || p === "/index",
    labelKey: "tabHome",
    ion: { focused: "home", outline: "home-outline" },
  },
  {
    href: "/(tabs)/collections",
    match: (p) => p.startsWith("/collections"),
    labelKey: "tabCollections",
    ion: { focused: "grid", outline: "grid-outline" },
  },
  {
    href: "/(tabs)/wishlist",
    match: (p) => p.startsWith("/wishlist"),
    labelKey: "tabWishlist",
    ion: { focused: "heart", outline: "heart-outline" },
  },
  {
    href: "/(tabs)/settings",
    match: (p) => p.startsWith("/settings"),
    labelKey: "tabProfile",
    ion: { focused: "person-circle", outline: "person-circle-outline" },
  },
];

function MacSidebarLayout() {
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const { colors } = useTheme();

  return (
    <View style={[macStyles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          macStyles.sidebar,
          { backgroundColor: colors.surface, borderRightColor: colors.border },
        ]}
      >
        <Text style={[macStyles.brand, { color: colors.text }]}>BeaTrackFam</Text>
        {MAC_TABS.map((tab) => {
          const focused = tab.match(pathname);
          return (
            <Pressable
              key={tab.href}
              onPress={() => router.navigate(tab.href as never)}
              style={[
                macStyles.item,
                focused && { backgroundColor: colors.surfaceRaised },
              ]}
            >
              <Ionicons
                name={focused ? tab.ion.focused : tab.ion.outline}
                size={19}
                color={focused ? colors.text : colors.textDim}
              />
              <Text
                style={[
                  macStyles.label,
                  { color: colors.textDim },
                  focused && { color: colors.text, fontWeight: "700" },
                ]}
              >
                {t(tab.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={[macStyles.content, { backgroundColor: colors.background }]}>
        <Slot />
      </View>
    </View>
  );
}

const macStyles = StyleSheet.create({
  root: { flex: 1, flexDirection: "row" },
  sidebar: {
    width: 216,
    borderRightWidth: 1,
    paddingTop: 28,
    paddingHorizontal: 12,
    gap: 4,
  },
  brand: {
    fontSize: 17,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingBottom: 18,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  label: { fontSize: 14, fontWeight: "500" },
  content: { flex: 1 },
});

export default function TabsLayout() {
  const { colors } = useTheme();
  const { t } = useLanguage();

  if ((Platform as unknown as { isTV?: boolean }).isTV) {
    return <TvTabsLayout />;
  }

  // macOS: no NativeTabs renderer — the desktop window gets the left
  // sidebar above. (Do NOT move this into a _layout.macos.tsx file:
  // expo-router does not recognise 'macos' as a platform extension,
  // so that file collides with this one and NativeTabs wins.)
  if (Platform.OS === "macos") {
    return <MacSidebarLayout />;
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
        <NativeTabs.Trigger.Label>{t("tabHome")}</NativeTabs.Trigger.Label>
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
        <NativeTabs.Trigger.Label>{t("tabCollections")}</NativeTabs.Trigger.Label>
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
        <NativeTabs.Trigger.Label>{t("tabWishlist")}</NativeTabs.Trigger.Label>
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
        <NativeTabs.Trigger.Label>{t("tabProfile")}</NativeTabs.Trigger.Label>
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
