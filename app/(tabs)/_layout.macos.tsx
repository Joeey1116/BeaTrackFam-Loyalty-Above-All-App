import { Ionicons } from "@expo/vector-icons";
import { Slot, usePathname, useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../components/ThemeProvider";

/**
 * macOS variant of the (tabs) layout — Metro resolves this file
 * instead of _layout.tsx for platform === 'macos'; iOS/Android/web
 * are untouched.
 *
 * NativeTabs (the OS tab bar / Liquid Glass) is iOS/Android-only and
 * has no macOS renderer, so the desktop window gets a plain left
 * SIDEBAR instead: the same four tabs, same labels, rendered as a
 * vertical nav next to the matched screen (<Slot />). Navigation
 * goes through the router with the same group hrefs the rest of the
 * app already uses. Plainer than the phone UI by design — a
 * functional desktop window over the same screens and data.
 */

interface TabDef {
  href: string;
  match: (pathname: string) => boolean;
  label: string;
  ion: {
    focused: keyof typeof Ionicons.glyphMap;
    outline: keyof typeof Ionicons.glyphMap;
  };
}

const TABS: TabDef[] = [
  {
    href: "/(tabs)",
    match: (p) => p === "/" || p === "/index",
    label: "Home",
    ion: { focused: "home", outline: "home-outline" },
  },
  {
    href: "/(tabs)/collections",
    match: (p) => p.startsWith("/collections"),
    label: "Collections",
    ion: { focused: "grid", outline: "grid-outline" },
  },
  {
    href: "/(tabs)/wishlist",
    match: (p) => p.startsWith("/wishlist"),
    label: "Wishlist",
    ion: { focused: "heart", outline: "heart-outline" },
  },
  {
    href: "/(tabs)/settings",
    match: (p) => p.startsWith("/settings"),
    label: "Profile",
    ion: { focused: "person-circle", outline: "person-circle-outline" },
  },
];

export default function TabsLayoutMacOS() {
  const router = useRouter();
  const pathname = usePathname();
  const { colors } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.sidebar,
          { backgroundColor: colors.surface, borderRightColor: colors.border },
        ]}
      >
        <Text style={[styles.brand, { color: colors.text }]}>BeaTrackFam</Text>
        {TABS.map((tab) => {
          const focused = tab.match(pathname);
          return (
            <Pressable
              key={tab.href}
              onPress={() => router.navigate(tab.href as never)}
              style={[
                styles.item,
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
                  styles.label,
                  { color: colors.textDim },
                  focused && { color: colors.text, fontWeight: "700" },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={[styles.content, { backgroundColor: colors.background }]}>
        <Slot />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
