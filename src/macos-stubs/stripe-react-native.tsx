/**
 * @stripe/stripe-react-native stub for macOS bundles ONLY (wired up
 * in metro.config.js; iOS/Android/web resolve the real package).
 *
 * The Stripe React Native SDK (PaymentSheet / Apple Pay) ships no
 * react-native-macos build, so the module cannot resolve for the
 * macos platform. The Mac app therefore has no in-app payment sheet:
 * StripeProvider renders its children untouched (the whole app runs
 * normally), and useStripe's sheet methods return a clear
 * "not available on macOS" error — the same shape app/checkout.tsx
 * already handles for any other init/present failure, so checkout on
 * Mac fails honestly at the payment step instead of crashing.
 */
import React, { type ReactNode } from 'react';

export function StripeProvider({ children }: { children?: ReactNode }) {
  return <>{children ?? null}</>;
}

const unavailableError = {
  code: 'Failed',
  message: 'In-app checkout is not available in the Mac app yet.',
};

export function useStripe() {
  return {
    initPaymentSheet: async (_params?: unknown) => ({ error: unavailableError }),
    presentPaymentSheet: async (_params?: unknown) => ({ error: unavailableError }),
  };
}

export default {};
