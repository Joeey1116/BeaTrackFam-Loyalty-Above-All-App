/**
 * expo-location stub for tvOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/macOS resolve the real package).
 *
 * Apple TV has no location prompt flow for this app and the package's
 * native module is not part of the tvOS build. lib/launchPermissions.ts
 * lazy-imports expo-location inside try/catch (the Oct 2, 2026
 * crash-safety rule), but resolving it to an inert stub keeps its JS
 * barrel out of the tvOS bundle entirely (the expo-notifications
 * barrel is what fatally crashed the tvOS launch — Dec 3, 2026).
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
