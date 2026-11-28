// React Native CLI / codegen config.
//
// Default (every normal invocation — iOS, Android, web, Metro, Expo
// autolinking): EMPTY. Nothing below changes any existing build.
//
// Two gated exceptions, both following the same mechanism (setting a
// library's `ios` platform config to null — the RN CLI's documented
// disable mechanism — which drops it from Apple-platform autolinking
// and codegen for that install only):
//
// 1. macOS: the macOS target's `pod install`. macos/Podfile sets
//    BEATRACKFAM_MACOS_POD_INSTALL=1 before any tooling runs, and that
//    environment variable is inherited by every process CocoaPods
//    spawns (the `react-native config` autolinking call and the
//    codegen script). Only then is react-native-screens excluded:
//    its podspec declares only ios/tvos/visionos — it can never link
//    into a macOS target — and react-native-macos 0.83's codegen
//    parser predates syntax that screens 4.26's Fabric specs use
//    (e.g. `React.ComponentRef<...>`), which otherwise aborts the
//    whole Mac `pod install`. (macOS rollout, Nov 27, 2026 — mirrors
//    the Flight Journal pilot.)
//
// 2. tvOS: the tvOS target's `pod install`. The generated tvOS
//    Podfile carries BEATRACKFAM_TVOS_POD_INSTALL=1 (stamped in by
//    plugins/with-tvos-pod-gating.js during the EXPO_TV=1 prebuild;
//    the tvOS workflow also exports EXPO_TV=1 on its pod-install and
//    archive steps, and either signal activates this gate). Only then
//    are @stripe/stripe-react-native and react-native-webview
//    excluded: Stripe's podspec declares ONLY ios ('13.0') and
//    WebView's declares ios/osx/visionos — neither declares tvOS, so
//    CocoaPods refuses to install either into a tvOS target
//    ("The platform of the target ... is not compatible"). Their
//    JS sides are stubbed for tvOS bundles in metro.config.js
//    (src/tvos-stubs/), mirroring the macOS stubs: checkout and the
//    live-chat WebView are simply unavailable in the TV app.
//    Every other RN library in this app was audited Nov 28, 2026:
//    async-storage, screens and safe-area-context all declare tvOS,
//    and the Expo modules are handled by Expo's own autolinking,
//    which filters by Apple platform (Flight Journal's tvOS build
//    ships the same ios-only Expo podspecs — expo-router,
//    expo-notifications — without issue).
//
// The iOS Podfile sets neither variable and EXPO_TV is unset for
// every non-tvOS build, so iOS/Android codegen and autolinking see
// exactly the empty/default config — Stripe, WebView and screens
// stay fully linked and code-generated there.
const isMacosPodInstall =
  process.env.BEATRACKFAM_MACOS_POD_INSTALL === '1';
const isTvosPodInstall =
  process.env.BEATRACKFAM_TVOS_POD_INSTALL === '1' ||
  process.env.EXPO_TV === '1' ||
  process.env.EXPO_TV === 'true';

const dependencies = {};

if (isMacosPodInstall) {
  dependencies['react-native-screens'] = {
    platforms: {
      ios: null,
    },
  };
}

if (isTvosPodInstall) {
  dependencies['@stripe/stripe-react-native'] = {
    platforms: {
      ios: null,
    },
  };
  dependencies['react-native-webview'] = {
    platforms: {
      ios: null,
    },
  };
}

module.exports =
  Object.keys(dependencies).length > 0 ? { dependencies } : {};
