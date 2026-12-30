/**
 * expo-location stub for macOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/tvOS resolve their own builds).
 *
 * The package's native module is iOS-only and not part of the Mac build. lib/launchPermissions.ts
 * lazy-imports expo-location inside try/catch (the Oct 2, 2026
 * crash-safety rule), but resolving it to an inert stub keeps its JS
 * barrel out of the macOS bundle entirely (the expo-notifications
 * barrel is what fatally crashed the tvOS launch, and Main macOS 16.0.0 (1601) was rejected Dec 30, 2026 Guideline 2.1(a) crashed-on-launch with the identical unstubbed barrels in the Mac bundle — Dec 3, 2026).
 * Both entry points report "denied", which the launch-permissions
 * flow already treats as "no location — carry on quietly".
 */

const deniedPermission = {
  status: 'denied',
  granted: false,
  canAskAgain: false,
  expires: 'never',
};

export async function getForegroundPermissionsAsync() {
  return deniedPermission;
}

export async function requestForegroundPermissionsAsync() {
  return deniedPermission;
}

export default {};
