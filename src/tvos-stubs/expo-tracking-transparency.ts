/**
 * expo-tracking-transparency stub for tvOS bundles ONLY (wired up in
 * metro.config.js; iOS resolves the real package).
 *
 * App Tracking Transparency does not exist on Apple TV — no ATT prompt,
 * no advertising identifier, and the package's native module is absent
 * from a tvOS build. lib/tracking.ts lazy-imports the package inside
 * try/catch, but resolving it to an inert stub keeps its JS barrel out
 * of the tvOS bundle entirely (the expo-notifications barrel is what
 * fatally crashed the tvOS launch — Dec 3, 2026). Both entry points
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
