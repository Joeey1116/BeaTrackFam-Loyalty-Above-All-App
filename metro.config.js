// Metro config — Expo defaults, plus a macOS-only resolver shim for
// the react-native-macos target (see macos/ and
// .github/workflows/macos-build.yml). Mirrors the Flight Journal
// pilot's metro.config.js.
//
// WHY THIS FILE EXISTS: until now the project had no metro.config.js
// and Expo used its built-in defaults. This file calls
// getDefaultConfig(), which IS those defaults (SDK 57's default
// resolver platforms already include 'macos', so .macos.ts/.macos.tsx
// variants resolve with no further config). The only addition is a
// resolveRequest wrapper that activates EXCLUSIVELY for
// platform === 'macos' bundles:
//
//   - 'react-native' (and its subpaths) resolve to
//     'react-native-macos', the standard react-native-macos metro
//     mapping. react-native-macos is a fork of RN 0.83 while the app
//     runs RN 0.86 on ios/android — see the version-mismatch note in
//     the macOS workflow header.
//   - 'expo-modules-core' resolves to the copy nested under
//     node_modules/expo/ when it isn't hoisted (this app's lockfile
//     nests it; the plain RN CLI bundle can't find it otherwise).
//   - '@stripe/stripe-react-native' and 'react-native-webview'
//     resolve to local inert stubs: neither ships a react-native-
//     macos build. Stripe is only used for the in-app PaymentSheet
//     (app/_layout.tsx's StripeProvider + app/checkout.tsx's
//     useStripe); the stub provider renders its children untouched
//     and the stub hook reports checkout unavailable, so the Mac app
//     runs and browses normally and only the payment sheet itself is
//     absent on macOS. WebView is only used by app/shop-chat.tsx;
//     the stub renders an inert placeholder view.
//
//   - For tvOS bundles, the same two modules resolve to the tvOS
//     stubs under src/tvos-stubs/ — see TVOS_MODULE_STUBS below.
//     CRITICAL (Dec 3, 2026): the tvOS stub branch must key on the
//     EXPO_TV=1 env var, NOT on Metro's platform string. The generated
//     tvOS project's bundle phase runs react-native-tvos's
//     react-native-xcode.sh, whose PLATFORM_NAME mapping sends every
//     non-macOS target — appletvos and appletvsimulator included — to
//     BUNDLE_PLATFORM="ios" (verified in react-native-tvos@0.86.3-0's
//     scripts/react-native-xcode.sh: only "macosx" is special-cased).
//     So during a real Xcode tvOS build Metro bundles with platform
//     'ios', a platform==='tvos' check NEVER fires, and the stubs were
//     dead code — the shipped tvOS builds carried the real Stripe /
//     notifications JS and died at launch on the missing native
//     modules (Main tvOS 1401 rejection; simulator diagnostic run 1
//     caught 'StripeSdk' could not be found verbatim). The tvOS
//     workflows export EXPO_TV=1 on their prebuild/pod/archive steps
//     and that env propagates into the bundle phase, so it is the only
//     reliable tvOS signal. platform==='tvos' is still honored for
//     direct CLI bundles (react-native bundle --platform tvos).
//
// iOS / Android / web bundles pass through to Expo's resolver
// untouched.
const { getDefaultConfig } = require('expo/metro-config');
const fs = require('fs');
const path = require('path');

const config = getDefaultConfig(__dirname);

// This app's lockfile nests expo-modules-core under expo/node_modules
// (two expo versions in the tree), so Metro's plain node_modules walk
// cannot find it from sibling packages like expo-constants. Expo's
// own export tooling works around that, but the react-native CLI
// bundle (which the Mac Xcode bundle phase runs) does not — so for
// macos bundles only, point the bare module at the nested copy's
// entry (its package.json "main"). If a future install hoists it to
// the top level again, the default resolution wins and this is a
// no-op.
const EXPO_MODULES_CORE_NESTED = path.resolve(
  __dirname,
  'node_modules/expo/node_modules/expo-modules-core/src/index.ts',
);
const EXPO_MODULES_CORE_TOPLEVEL = path.resolve(
  __dirname,
  'node_modules/expo-modules-core',
);

const MACOS_MODULE_STUBS = {
  '@stripe/stripe-react-native': path.resolve(
    __dirname,
    'src/macos-stubs/stripe-react-native.tsx',
  ),
  'react-native-webview': path.resolve(
    __dirname,
    'src/macos-stubs/react-native-webview.tsx',
  ),
  // Dec 30, 2026: Main macOS 16.0.0 (1601) rejected Guideline 2.1(a)
  // crashed on launch. These five Expo packages' podspecs declare
  // iOS (blur/tracking also tvOS) only — use_expo_modules! skips them
  // in the Mac Podfile, so their native modules do not exist in the
  // Mac build, yet their JS barrels were in the macOS bundle and
  // evaluate through the require graph (expo-image-picker is even a
  // static import in app/profile/index.tsx; the rest are lazy imports
  // whose barrels Metro still evaluates — the exact fatal proven on
  // tvOS Dec 3, 2026, where these same modules are stubbed via
  // TVOS_MODULE_STUBS below). Their top-level
  // requireNativeModule('ExpoPushTokenManager' / 'ExpoLocation' /
  // 'ExponentImagePicker' / 'ExpoTrackingTransparency') throws as an
  // unhandled fatal at startup on macOS. Inert stubs (mirroring the
  // tvOS ones) keep that JS out of the Mac bundle entirely; push,
  // location prompt, photo picking, ATT and blur are simply
  // unavailable/dormant on Mac, which every call site already
  // handles.
  'expo-notifications': path.resolve(
    __dirname,
    'src/macos-stubs/expo-notifications.ts',
  ),
  'expo-location': path.resolve(
    __dirname,
    'src/macos-stubs/expo-location.ts',
  ),
  'expo-image-picker': path.resolve(
    __dirname,
    'src/macos-stubs/expo-image-picker.ts',
  ),
  'expo-tracking-transparency': path.resolve(
    __dirname,
    'src/macos-stubs/expo-tracking-transparency.ts',
  ),
  'expo-blur': path.resolve(__dirname, 'src/macos-stubs/expo-blur.tsx'),
};

// tvOS bundles (Nov 28, 2026): the same two modules have no tvOS
// build either — Stripe's podspec declares only ios and WebView's
// ios/osx/visionos — and react-native.config.js gates both out of
// the tvOS Podfile target. Their JS sides resolve to the inert
// tvOS stubs so the TV bundle builds and runs, with checkout and
// live chat honestly unavailable on Apple TV.
const TVOS_MODULE_STUBS = {
  '@stripe/stripe-react-native': path.resolve(
    __dirname,
    'src/tvos-stubs/stripe-react-native.tsx',
  ),
  'react-native-webview': path.resolve(
    __dirname,
    'src/tvos-stubs/react-native-webview.tsx',
  ),
  // Dec 3, 2026: the tvOS launch fatal was expo-notifications — its JS
  // barrel eagerly evaluates PushTokenManager.native.js, whose top
  // level requireNativeModule('ExpoPushTokenManager') throws on tvOS
  // (no such native module) as an unhandled fatal before any screen
  // (proven on Rewards' tvOS simulator diagnostic; Main's 1401 tvOS
  // rejection carried the identical crash signature). ATT, location
  // and image picking are likewise phone-only with no tvOS native
  // module — stubbed inert so none of their JS reaches the TV bundle.
  'expo-notifications': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-notifications.ts',
  ),
  'expo-tracking-transparency': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-tracking-transparency.ts',
  ),
  'expo-location': path.resolve(__dirname, 'src/tvos-stubs/expo-location.ts'),
  'expo-image-picker': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-image-picker.ts',
  ),
};

const upstreamResolveRequest =
  typeof config.resolver.resolveRequest === 'function'
    ? config.resolver.resolveRequest
    : null;

const resolveDefault = (context, moduleName, platform) =>
  upstreamResolveRequest
    ? upstreamResolveRequest(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);

const RNSCREENS_MACOS_STUB = path.resolve(
  __dirname,
  'src/macos-stubs/rnscreens-tabs.tsx',
);

// EXPO_TV=1 is set ONLY by the tvOS workflows (prebuild/pod/archive
// steps); iOS, Android and macOS builds never see it. See the header
// comment for why this — not the Metro platform string — is the
// reliable tvOS signal inside Xcode-driven builds.
const IS_TVOS_BUILD = process.env.EXPO_TV === '1';

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'tvos' || IS_TVOS_BUILD) {
    if (Object.prototype.hasOwnProperty.call(TVOS_MODULE_STUBS, moduleName)) {
      return { type: 'sourceFile', filePath: TVOS_MODULE_STUBS[moduleName] };
    }
    return resolveDefault(context, moduleName, platform);
  }
  if (platform === 'macos') {
    if (moduleName === 'react-native') {
      return context.resolveRequest(context, 'react-native-macos', platform);
    }
    if (moduleName.startsWith('react-native/')) {
      return context.resolveRequest(
        context,
        `react-native-macos/${moduleName.slice('react-native/'.length)}`,
        platform,
      );
    }
    if (Object.prototype.hasOwnProperty.call(MACOS_MODULE_STUBS, moduleName)) {
      return { type: 'sourceFile', filePath: MACOS_MODULE_STUBS[moduleName] };
    }
    if (
      moduleName === 'expo-modules-core' &&
      !fs.existsSync(EXPO_MODULES_CORE_TOPLEVEL) &&
      fs.existsSync(EXPO_MODULES_CORE_NESTED)
    ) {
      return { type: 'sourceFile', filePath: EXPO_MODULES_CORE_NESTED };
    }
    try {
      return resolveDefault(context, moduleName, platform);
    } catch (e) {
      // react-native-screens ships a tail of native components
      // (native-tabs host/screen, the experimental "gamma" stack
      // header, …) for ios/android/web only — no .macos or .native
      // file exists, so resolution can NEVER succeed for them on
      // macOS. They are all native view components the macOS build
      // never renders (the macOS layout is a sidebar + <Slot />), so
      // an inert component stub is the correct resolution.
      if (context.originModulePath.includes('react-native-screens/')) {
        return { type: 'sourceFile', filePath: RNSCREENS_MACOS_STUB };
      }
      throw e;
    }
  }
  return resolveDefault(context, moduleName, platform);
};

module.exports = config;
