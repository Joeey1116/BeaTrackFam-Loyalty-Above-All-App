/**
 * Profile tab (12.0.0 redesign) — Klarna-style member home.
 *
 * Big initial avatar + name + Manage account, a black/white FAM MEMBER
 * card (member since, order count, Loyalty above all), grouped sections
 * (Your stuff / How you pay / Settings / Help / More), a big pill Sign
 * out using the existing store sign-out, and a version footer. Every
 * row routes to screens that already exist — nothing was removed.
 */
import React, { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Constants from "expo-constants";
import { useTheme, type ThemePreference } from "../../components/ThemeProvider";
import {
  MenuRow,
  OutlineButton,
  PrimaryButton,
  SectionLabel,
} from "../../components/ui";
import { TopBar } from "../../components/TopBar";
import { NativeDropdown } from "../../components/NativeDropdown";
import { useShop } from "../../store/shop";
import { useMergedOrderCount } from "../../lib/ordersCount";
import { LANGUAGE_OPTIONS, useLanguage, type LanguageCode } from "../../lib/i18n";
import { Radius, Spacing, TabBarClearance, Type } from "../../constants/theme";

const STORE_LINKS =
  "Get the BeaTrackFam app — Loyalty Above All.\n" +
  "iOS: https://apps.apple.com/app/id6758099740\n" +
  "Android: https://play.google.com/store/apps/details?id=com.beatrackfaminc";

const THEME_LABELS: Record<ThemePreference, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};
const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "light", label: THEME_LABELS.light },
  { value: "dark", label: THEME_LABELS.dark },
  { value: "system", label: THEME_LABELS.system },
];

const APP_VERSION = Constants.expoConfig?.version ?? "";
const BUILD_NUMBER =
  Constants.nativeBuildVersion ??
  (Platform.OS === "ios"
    ? Constants.expoConfig?.ios?.buildNumber
    : String(Constants.expoConfig?.android?.versionCode ?? "")) ??
  "";

function memberSinceLabel(createdAt: string | undefined): string | null {
  if (!createdAt) return null;
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function ProfileHero() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const router = useRouter();
  const { account, profile } = useShop();

  const name =
    [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
    "Fam Member";
  const initial = (profile.firstName || account?.email || "F")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <View style={styles.hero}>
      {profile.avatarUri ? (
        <Image source={{ uri: profile.avatarUri }} style={styles.heroAvatar} />
      ) : (
        <View
          style={[styles.heroAvatar, { backgroundColor: colors.text }]}
        >
          <Text
            style={[styles.heroInitial, { color: colors.background }]}
          >
            {initial}
          </Text>
        </View>
      )}
      <Text style={[styles.heroName, { color: colors.text }]}>{name}</Text>
      {account?.email ? (
        <Text style={[styles.heroEmail, { color: colors.textMuted }]}>
          {account.email}
        </Text>
      ) : null}
      <Pressable
        onPress={() => router.push("/profile")}
        hitSlop={8}
        style={styles.manageRow}
      >
        <Text style={[styles.manageText, { color: colors.text }]}>
          {t("manageAccount")}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={colors.textDim} />
      </Pressable>
    </View>
  );
}

function GuestHero() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const router = useRouter();
  return (
    <View style={styles.hero}>
      <View
        style={[styles.heroAvatar, { backgroundColor: colors.surface }]}
      >
        <Ionicons name="person" size={40} color={colors.textDim} />
      </View>
      <Text style={[styles.heroName, { color: colors.text }]}>
        {t("welcomeFam")}
      </Text>
      <Text style={[styles.heroEmail, { color: colors.textMuted }]}>
        {t("guestSub")}
      </Text>
      <View style={styles.guestCtas}>
        <View style={styles.guestCta}>
          <PrimaryButton
            label={t("logIn")}
            onPress={() => router.push("/(onboarding)/login")}
          />
        </View>
        <View style={styles.guestCta}>
          <OutlineButton
            label={t("signUp")}
            onPress={() => router.push("/(onboarding)/signup")}
          />
        </View>
      </View>
    </View>
  );
}

/** Inverse black/white member card — the eye, the motto, the receipts. */
function MemberCard({ orderCount }: { orderCount: number }) {
  const { colors } = useTheme();
  const { account, profile } = useShop();
  if (!account) return null;

  const name =
    [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
    "Fam Member";
  const since = memberSinceLabel(account.createdAt);
  const facts = [
    since ? `Member since ${since}` : null,
    `${orderCount} order${orderCount === 1 ? "" : "s"}`,
  ]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <View style={[styles.memberCard, { backgroundColor: colors.button }]}>
      <Text style={[styles.memberEyebrow, { color: colors.buttonText }]}>
        FAM MEMBER
      </Text>
      <Text style={[styles.memberName, { color: colors.buttonText }]}>
        {name}
      </Text>
      {facts ? (
        <Text style={[styles.memberFacts, { color: colors.buttonText }]}>
          {facts}
        </Text>
      ) : null}
      <Text style={[styles.memberMotto, { color: colors.buttonText }]}>
        Loyalty above all
      </Text>
    </View>
  );
}

export default function SettingsHub() {
  const { colors, theme, setTheme } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const router = useRouter();
  const { account, profile, signOut } = useShop();
  // Order count merged exactly as Order History shows it (Shopify
  // session orders incl. cancelled + linked + local receipts, deduped)
  // — refreshes on focus and on pull-to-refresh.
  const { count: orderCount, refresh: refreshOrderCount } =
    useMergedOrderCount();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshOrderCount();
    } finally {
      setRefreshing(false);
    }
  };

  const icon = (name: React.ComponentProps<typeof Ionicons>["name"]) => (
    <Ionicons name={name} size={20} color={colors.text} />
  );

  const onShare = async () => {
    try {
      await Share.share({ message: STORE_LINKS });
    } catch {
      // user dismissed — nothing to do
    }
  };

  const onSignOut = () => {
    Alert.alert("Sign out", "Sign out of your BeaTrackFam account?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  return (
    <View style={[styles.safe, { backgroundColor: colors.background }]}>
      <TopBar />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.text}
            colors={[colors.text]}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        {account ? <ProfileHero /> : <GuestHero />}
        <MemberCard orderCount={orderCount} />

        <SectionLabel text={t("yourStuff")} />

        <MenuRow
          icon={icon("cube-outline")}
          title={t("orderHistory")}
          subtitle={t("orderHistorySub")}
          onPress={() => router.push("/settings/order-history")}
        />
        <MenuRow
          icon={icon("heart-outline")}
          title={t("wishlist")}
          subtitle={t("wishlistSub")}
          onPress={() => router.push("/(tabs)/wishlist")}
        />
        <MenuRow
          icon={icon("location-outline")}
          title={t("savedAddresses")}
          subtitle={
            profile.addresses.length > 0
              ? `${profile.addresses.length} ${t("savedCount")}`
              : t("addAddresses")
          }
          onPress={() => router.push("/profile/addresses")}
        />

        <SectionLabel text={t("howYouPay")} />

        <MenuRow
          icon={icon("card-outline")}
          title={t("paymentMethods")}
          subtitle={t("paymentMethodsSub")}
          onPress={() =>
            router.push(account ? "/profile" : "/(onboarding)/login")
          }
        />

        <SectionLabel text={t("settings")} />

        <View
          style={[styles.dropdownCard, { backgroundColor: colors.surface }]}
        >
          <View style={styles.dropdownHead}>
            <View
              style={[
                styles.dropdownIcon,
                { backgroundColor: colors.surfaceRaised },
              ]}
            >
              {icon(
                theme === "dark"
                  ? "moon-outline"
                  : theme === "light"
                    ? "sunny-outline"
                    : "phone-portrait-outline"
              )}
            </View>
            <View style={styles.dropdownTextWrap}>
              <Text style={[styles.dropdownTitle, { color: colors.text }]}>
                {t("appearance")}
              </Text>
              <Text
                style={[styles.dropdownSubtitle, { color: colors.textMuted }]}
              >
                {t(theme)}
              </Text>
            </View>
          </View>
          <NativeDropdown
            value={theme}
            options={THEME_OPTIONS.map((o) => ({ ...o, label: t(o.value) }))}
            onSelect={(v) => setTheme(v as ThemePreference)}
            sheetTitle={t("appearance")}
            accessibilityLabel={t("appearance")}
          />
        </View>
        <View
          style={[styles.dropdownCard, { backgroundColor: colors.surface }]}
        >
          <View style={styles.dropdownHead}>
            <View
              style={[
                styles.dropdownIcon,
                { backgroundColor: colors.surfaceRaised },
              ]}
            >
              {icon("language-outline")}
            </View>
            <View style={styles.dropdownTextWrap}>
              <Text style={[styles.dropdownTitle, { color: colors.text }]}>
                {t("language")}
              </Text>
              <Text
                style={[styles.dropdownSubtitle, { color: colors.textMuted }]}
              >
                {LANGUAGE_OPTIONS.find((o) => o.value === language)?.label}
              </Text>
            </View>
          </View>
          <NativeDropdown
            value={language}
            options={LANGUAGE_OPTIONS}
            onSelect={(v) => setLanguage(v as LanguageCode)}
            sheetTitle={t("language")}
            accessibilityLabel={t("language")}
          />
        </View>
        <MenuRow
          icon={icon("information-circle-outline")}
          title={t("appSettings")}
          subtitle={t("appSettingsSub")}
          onPress={() => router.push("/settings/app-settings")}
        />

        <SectionLabel text={t("help")} />

        <MenuRow
          icon={icon("chatbubble-ellipses-outline")}
          title={t("customerService")}
          subtitle="Get help — contact@beatrackfam.info"
          onPress={() => router.push("/settings/support")}
        />
        <MenuRow
          icon={icon("help-circle-outline")}
          title={t("faq")}
          subtitle={t("faqSub")}
          onPress={() => router.push("/settings/faq")}
        />

        <SectionLabel text={t("more")} />

        <MenuRow
          icon={icon("color-palette-outline")}
          title={t("customDesign")}
          subtitle={t("customDesignSub")}
          onPress={() => router.push("/settings/design-request")}
        />
        <MenuRow
          icon={icon("cash-outline")}
          title={t("earnWithFam")}
          subtitle={t("earnWithFamSub")}
          onPress={() => router.push("/settings/affiliates")}
        />
        <MenuRow
          icon={icon("share-social-outline")}
          title={t("shareApp")}
          subtitle={t("shareAppSub")}
          onPress={onShare}
        />
        <MenuRow
          icon={icon("eye-outline")}
          title={t("about")}
          subtitle={t("aboutSub")}
          onPress={() => router.push("/settings/about")}
        />

        {account && (
          <>
            <SectionLabel text={t("dangerZone")} />
            <MenuRow
              icon={
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={colors.danger}
                />
              }
              title={t("deleteAccount")}
              subtitle={t("deleteAccountSub")}
              onPress={() => router.push("/settings/delete-account")}
            />

            <Pressable
              onPress={onSignOut}
              style={({ pressed }) => [
                styles.signOutPill,
                {
                  backgroundColor: colors.button,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[styles.signOutText, { color: colors.buttonText }]}
              >
                {t("signOut")}
              </Text>
            </Pressable>
          </>
        )}

        <Text style={[styles.versionFooter, { color: colors.textDim }]}>
          BeaTrackFam {APP_VERSION}
          {BUILD_NUMBER ? ` (${BUILD_NUMBER})` : ""}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: Spacing.md, paddingBottom: TabBarClearance },
  hero: { alignItems: "center", paddingVertical: Spacing.md, gap: 4 },
  heroAvatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  heroInitial: { fontSize: 34, fontWeight: "800" },
  heroName: { ...Type.headline, textAlign: "center" },
  heroEmail: {
    ...Type.caption,
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },
  manageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: Spacing.xs,
    paddingVertical: 4,
  },
  manageText: { fontSize: 14, fontWeight: "700" },
  guestCtas: {
    flexDirection: "row",
    gap: Spacing.sm,
    width: "100%",
    marginTop: Spacing.md,
  },
  guestCta: { flex: 1 },
  memberCard: {
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginTop: Spacing.sm,
    gap: 3,
  },
  memberEyebrow: { ...Type.eyebrow, opacity: 0.75 },
  memberName: { fontSize: 20, fontWeight: "800" },
  memberFacts: { fontSize: 13, opacity: 0.85 },
  memberMotto: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.4,
    marginTop: Spacing.xs,
  },
  dropdownCard: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  dropdownHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  dropdownIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  dropdownTextWrap: { flex: 1 },
  dropdownTitle: { fontSize: 16, fontWeight: "700" },
  dropdownSubtitle: { fontSize: 13, marginTop: 2 },
  signOutPill: {
    borderRadius: Radius.pill,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: Spacing.lg,
  },
  signOutText: { fontSize: 16, fontWeight: "800" },
  versionFooter: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    marginTop: Spacing.lg,
  },
});
