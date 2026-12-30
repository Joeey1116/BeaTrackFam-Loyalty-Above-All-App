/**
 * expo-image-picker stub for macOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/tvOS resolve their own builds).
 *
 * The package's native module is iOS-only and absent from the Mac build. app/profile/index.tsx
 * imports the package statically, so its JS barrel would otherwise be
 * evaluated in the Mac bundle (the expo-notifications barrel is what
 * fatally crashed the tvOS launch, and Main macOS 16.0.0 (1601) was rejected Dec 30, 2026 Guideline 2.1(a) crashed-on-launch with the identical unstubbed barrels in the Mac bundle — Dec 3, 2026). Permissions report
 * denied and the picker resolves as cancelled — the profile screen
 * already handles both outcomes.
 */

const deniedPermission = {
  status: 'denied',
  granted: false,
  canAskAgain: false,
  expires: 'never',
};

export const MediaTypeOptions = {
  All: 'All',
  Images: 'Images',
  Videos: 'Videos',
};

export async function getMediaLibraryPermissionsAsync() {
  return deniedPermission;
}

export async function requestMediaLibraryPermissionsAsync() {
  return deniedPermission;
}

export async function launchImageLibraryAsync(_options?: unknown) {
  return { canceled: true, cancelled: true, assets: null };
}

export async function launchCameraAsync(_options?: unknown) {
  return { canceled: true, cancelled: true, assets: null };
}

export default {};
