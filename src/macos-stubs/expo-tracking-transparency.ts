/**
 * expo-tracking-transparency stub for macOS bundles ONLY (wired up in
 * metro.config.js; iOS resolves the real package).
 *
 * App Tracking Transparency prompt is iOS-only here and the package's native module is absent from the Mac build. lib/tracking.ts lazy-imports the package inside
 * try/catch, but resolving it to an inert stub keeps its JS barrel out
 * of the macOS bundle entirely (the expo-notifications barrel is what
 * fatally crashed the tvOS launch, and Main macOS 16.0.0 (1601) was rejected Dec 30, 2026 Guideline 2.1(a) crashed-on-launch with the identical unstubbed barrels in the Mac bundle — Dec 3, 2026). Both entry points
 * report "unavailable", which lib/tracking.ts already treats as
 * "tracking stays off".
 */

const unavailablePermission = {
  status: 'unavailable',
  granted: false,
  canAskAgain: false,
  expires: 'never',
};

export async function getTrackingPermissionsAsync() {
  return unavailablePermission;
}

export async function requestTrackingPermissionsAsync() {
  return unavailablePermission;
}

export function isAvailable(): boolean {
  return false;
}

export default {};
