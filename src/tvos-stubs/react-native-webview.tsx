/**
 * react-native-webview stub for tvOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/macOS/web resolve the real package —
 * macOS has its own stub under src/macos-stubs/).
 *
 * react-native-webview ships no tvOS build — its podspec declares
 * ios/osx/visionos only — so the module is gated out of the tvOS
 * Podfile target in react-native.config.js. Its only use in this
 * app is app/shop-chat.tsx (the storefront's live-chat page); on
 * tvOS this inert placeholder renders instead, so the screen opens
 * without crashing and the rest of the app is unaffected.
 */
import React from 'react';
import { Text, View } from 'react-native';

export const WebView = React.forwardRef<View, Record<string, unknown>>(
  function WebViewStub(_props, ref) {
    return (
      <View
        ref={ref}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}
      >
        <Text>Chat is not available in the Apple TV app yet — visit beatrackfam.info in your browser.</Text>
      </View>
    );
  },
);

export default WebView;
