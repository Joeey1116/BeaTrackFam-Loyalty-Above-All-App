/**
 * expo-blur stub for macOS bundles ONLY (wired up in metro.config.js;
 * iOS/Android resolve the real package).
 *
 * expo-blur's podspec declares iOS/tvOS only, so no native BlurView
 * exists in the Mac build. components/NativeDropdown.tsx already
 * lazy-requires expo-blur inside try/catch and falls back to a solid
 * card when BlurView is null — this stub makes that fallback the
 * deterministic macOS path and keeps the real package's JS (which
 * requireNativeModule()s at evaluation) out of the Mac bundle.
 * Main macOS 16.0.0 (1601) was rejected Dec 30, 2026 Guideline
 * 2.1(a) crashed-on-launch; unstubbed iOS-only Expo barrels in the
 * Mac bundle are the same fatal proven on tvOS Dec 3, 2026.
 */
export const BlurView = null;
export const BlurTargetView = null;
export default {};
