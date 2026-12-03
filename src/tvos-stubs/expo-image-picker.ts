/**
 * expo-image-picker stub for tvOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/macOS resolve the real package).
 *
 * There is no photo-library picking on Apple TV and the package's
 * native module is absent from a tvOS build. app/profile/index.tsx
 * imports the package statically, so its JS barrel would otherwise be
 * evaluated in the TV bundle (the expo-notifications barrel is what
 * fatally crashed the tvOS launch — Dec 3, 2026). Permissions report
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
