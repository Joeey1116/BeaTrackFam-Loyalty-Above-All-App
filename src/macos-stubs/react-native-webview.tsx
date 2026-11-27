/**
 * react-native-webview stub for macOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/web resolve the real package).
 *
 * react-native-webview ships no react-native-macos build. Its only
 * use in this app is app/shop-chat.tsx (the storefront's live-chat
 * page); on macOS this inert placeholder renders instead, so the
 * screen opens without crashing and the rest of the app is
 * unaffected.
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
        <Text>Chat is not available in the Mac app yet — visit beatrackfam.info in your browser.</Text>
      </View>
    );
  },
);

export default WebView;
