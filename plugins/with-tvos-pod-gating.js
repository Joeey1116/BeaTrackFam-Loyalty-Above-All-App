/**
 * Expo config plugin: with-tvos-pod-gating
 *
 * tvOS pod gating (Nov 28, 2026). Applies ONLY when EXPO_TV=1 (the
 * tvOS workflow's prebuild); a complete no-op for iOS/Android/macOS/
 * web, so every other prebuild's Podfile is byte-for-byte unchanged.
 *
 * WHY: @stripe/stripe-react-native's podspec declares ONLY ios and
 * react-native-webview's declares ios/osx/visionos — neither declares
 * tvOS, so `pod install` for the converted tvOS target fails on both.
 * They must be excluded from RN CLI autolinking/codegen for the tvOS
 * install, which react-native.config.js does when it sees
 * BEATRACKFAM_TVOS_POD_INSTALL=1 (the same documented ios:null
 * disable mechanism, and the same env-flag pattern, this repo already
 * uses to exclude react-native-screens from the macOS install via
 * BEATRACKFAM_MACOS_POD_INSTALL in macos/Podfile).
 *
 * The flag has to live IN the generated Podfile: `pod install` is a
 * separate workflow step from `expo prebuild`, and the macOS pattern
 * works precisely because macos/Podfile sets its flag before any
 * tooling runs — every process CocoaPods spawns (the
 * `react-native config` autolinking call and the codegen script)
 * inherits it. This plugin stamps the tvOS equivalent into the
 * generated ios/Podfile at prebuild time, so the gate survives
 * prebuild regeneration. (The tvOS workflow additionally exports
 * EXPO_TV=1 on its pod-install/archive steps; react-native.config.js
 * honors either signal.)
 *
 * Registered AFTER @react-native-tvos/config-tv and
 * ./plugins/with-tvos-signing in app.json; config-tv's own Podfile
 * mod only rewrites the `platform :ios` line, so the stamped ENV
 * line at the top of the file is preserved.
 */
const {
  withPodfile,
  createRunOncePlugin,
} = require('@expo/config-plugins');

const FLAG_LINE = "ENV['BEATRACKFAM_TVOS_POD_INSTALL'] = '1'";

const withTvosPodGating = (config) => {
  if (process.env.EXPO_TV !== '1' && process.env.EXPO_TV !== 'true') {
    return config;
  }
  return withPodfile(config, (config) => {
    if (!config.modResults.contents.includes('BEATRACKFAM_TVOS_POD_INSTALL')) {
      config.modResults.contents = `${FLAG_LINE}\n\n${config.modResults.contents}`;
    }
    return config;
  });
};

module.exports = createRunOncePlugin(withTvosPodGating, 'with-tvos-pod-gating', '1.0.0');
