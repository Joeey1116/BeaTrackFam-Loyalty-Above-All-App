/**
 * @stripe/stripe-react-native stub for tvOS bundles ONLY (wired up
 * in metro.config.js; iOS/Android/macOS/web resolve the real
 * package — macOS has its own stub under src/macos-stubs/).
 *
 * The Stripe React Native SDK (PaymentSheet / Apple Pay) ships no
 * tvOS build — its podspec declares only ios — so the module is
 * gated out of the tvOS Podfile target in react-native.config.js
 * and cannot resolve for the tvos platform. The TV app therefore
 * has no in-app payment sheet: StripeProvider renders its children
 * untouched (the whole app runs normally), and useStripe's sheet
 * methods return a clear "not available on Apple TV" error — the
 * same shape app/checkout.tsx already handles for any other
 * init/present failure, so checkout on TV fails honestly at the
 * payment step instead of crashing.
 */
import React, { type ReactNode } from 'react';

export function StripeProvider({ children }: { children?: ReactNode }) {
  return <>{children ?? null}</>;
}

const unavailableError = {
  code: 'Failed',
  message: 'In-app checkout is not available in the Apple TV app yet.',
};

export function useStripe() {
  return {
    initPaymentSheet: async (_params?: unknown) => ({ error: unavailableError }),
    presentPaymentSheet: async (_params?: unknown) => ({ error: unavailableError }),
  };
}

export default {};
