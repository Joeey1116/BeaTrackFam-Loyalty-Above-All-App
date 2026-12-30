/**
 * expo-notifications stub for macOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/tvOS resolve their own builds).
 *
 * WHY: expo-notifications has no macOS native module (its podspec declares iOS only, so use_expo_modules! skips it in the Mac Podfile). Its JS barrel
 * eagerly evaluates PushTokenManager.native.js, whose top level calls
 * requireNativeModule('ExpoPushTokenManager') — on macOS that throws
 * "Cannot find native module 'ExpoPushTokenManager'" as an UNHANDLED
 * fatal exception during startup. Proven on Rewards (tvOS simulator
 * diagnostic, Dec 3, 2026: RCTFatalException before any screen) and
 * the cause of the Main tvOS 15.0.0 (1401) launch rejection — Main's
 * own lib/push.ts is lazy + try/caught, but the barrel is evaluated
 * through the bundle's require graph regardless. The Mac build has no push-notification native module, so every export here is inert, matching the
 * "push unavailable — dormant" semantics lib/push.ts already applies
 * when its lazy import fails.
 */

const deniedPermission = {
  status: 'denied',
  granted: false,
  canAskAgain: false,
  expires: 'never',
};

export const AndroidImportance = {
  UNSPECIFIED: 0,
  NONE: 1,
  MIN: 2,
  LOW: 3,
  DEFAULT: 4,
  HIGH: 5,
  MAX: 6,
};

export function setNotificationHandler(_handler: unknown): void {}

export function addNotificationResponseReceivedListener(_listener: unknown) {
  return { remove: () => {} };
}

export function addNotificationReceivedListener(_listener: unknown) {
  return { remove: () => {} };
}

export function addPushTokenListener(_listener: unknown) {
  return { remove: () => {} };
}

export function removeNotificationSubscription(_subscription: unknown): void {}

export async function getLastNotificationResponseAsync(): Promise<null> {
  return null;
}

export async function getPermissionsAsync() {
  return deniedPermission;
}

export async function requestPermissionsAsync() {
  return deniedPermission;
}

export async function getExpoPushTokenAsync(): Promise<never> {
  throw new Error('Push notifications are not available on macOS.');
}

export async function getDevicePushTokenAsync(): Promise<never> {
  throw new Error('Push notifications are not available on macOS.');
}

export async function setNotificationChannelAsync(
  _id: string,
  _channel: unknown,
): Promise<null> {
  return null;
}

export default {};
