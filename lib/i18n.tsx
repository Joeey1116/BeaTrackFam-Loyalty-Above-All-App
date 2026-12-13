/**
 * Minimal i18n (Dec 13, 2026 — Hebrew added at Joey's request).
 *
 * The app had NO language support before this (no Spanish either —
 * the website has /es/, the app never did). This is the clean
 * structure to grow: add a locale dictionary + a LanguageCode and
 * every screen using useLanguage().t() picks it up.
 *
 * Coverage today: tab labels, Profile/settings hub, cart, checkout,
 * product page actions, collections + wishlist headers/empty states,
 * home section headers. Product titles/descriptions come from the
 * catalog and stay as-is (same as the website's Spanish mirror).
 * Deeper screens (order history detail, policies, FAQ, onboarding,
 * Ask Bea) still render English — reported honestly, not faked.
 *
 * RTL: selecting Hebrew calls I18nManager.forceRTL(true). React
 * Native applies full layout mirroring on next app restart; Hebrew
 * text itself renders right-to-left immediately. Persisted choice
 * is re-applied on launch.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { I18nManager } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type LanguageCode = "en" | "he";

const STORAGE_KEY = "btf-language-v1";

export const LANGUAGE_OPTIONS: { value: LanguageCode; label: string }[] = [
  { value: "en", label: "English" },
  { value: "he", label: "עברית" },
];

const en = {
  tabHome: "Home",
  tabCollections: "Collections",
  tabWishlist: "Wishlist",
  tabProfile: "Profile",
  language: "Language",
  appearance: "Appearance",
  light: "Light",
  dark: "Dark",
  system: "System",
  yourStuff: "YOUR STUFF",
  howYouPay: "HOW YOU PAY",
  settings: "SETTINGS",
  help: "HELP",
  more: "MORE",
  orderHistory: "Order History",
  orderHistorySub: "Track orders, view details & tracking",
  wishlist: "Wishlist",
  wishlistSub: "Your saved picks",
  savedAddresses: "Saved Addresses",
  addAddresses: "Add your shipping addresses",
  savedCount: "saved",
  paymentMethods: "Payment Methods",
  paymentMethodsSub: "Cards you save at checkout are stored securely",
  appSettings: "App Settings",
  appSettingsSub: "Permissions, notifications, version and policies",
  customerService: "Customer Service",
  faq: "FAQ",
  faqSub: "Shipping, returns & more",
  customDesign: "Custom Design Request",
  customDesignSub: "Get a one-of-a-kind piece made",
  earnWithFam: "Earn With the Fam",
  earnWithFamSub: "Share the brand — earn when your people shop",
  shareApp: "Share App",
  shareAppSub: "Tell your friends about BeaTrackFam",
  about: "About BeaTrackFam",
  aboutSub: "Our story — Loyalty Above All",
  deleteAccount: "Delete Account",
  deleteAccountSub: "Request deletion of your account",
  dangerZone: "DANGER ZONE",
  signOut: "Sign out",
  logIn: "Log In",
  signUp: "Sign Up",
  manageAccount: "Manage account",
  welcomeFam: "Welcome to the Fam",
  guestSub:
    "Browsing as guest — log in to track orders, save addresses and manage your profile across devices.",
  cart: "Cart",
  checkout: "Checkout",
  subtotal: "Subtotal",
  total: "Total",
  shipping: "Shipping",
  discount: "Discount",
  tax: "Tax",
  items: "Items",
  free: "Free",
  emptyCart: "Your cart is empty.",
  continueShopping: "Continue shopping",
  addToCart: "Add to Cart",
  buyNow: "Buy Now",
  collections: "Collections",
  search: "Search",
  yourDetails: "Your Details",
  promoCode: "Promo Code",
  apply: "Apply",
  orderSummary: "Order Summary",
  continueToPayment: "Continue to Payment",
  country: "Country",
  email: "Email",
  firstName: "First name",
  lastName: "Last name",
  streetAddress: "Street address",
  city: "City",
  state: "State",
  zip: "ZIP",
  phoneOptional: "Phone (optional)",
  secureCheckout: "Secure In-App Checkout",
  poweredByStripe: "Powered by Stripe",
  acceptedPayments: "Accepted Payment Methods",
  selectCountryShipping: "Select a country above to see shipping options.",
  loadingShipping: "Loading shipping options…",
  shoppingCart: "Shopping Cart",
  proceedToCheckout: "Proceed to Checkout",
  soldOut: "Sold Out",
  shopByCollection: "Shop by collection",
  seeAll: "See all",
  newestDrops: "Newest drops",
  shopAll: "Shop all",
  theresMore: "There's more",
  wishlistEmpty: "Your wishlist is empty",
} as const;

export type TranslationKey = keyof typeof en;

const he: Record<TranslationKey, string> = {
  tabHome: "בית",
  tabCollections: "קולקציות",
  tabWishlist: "מועדפים",
  tabProfile: "פרופיל",
  language: "שפה",
  appearance: "מראה",
  light: "בהיר",
  dark: "כהה",
  system: "מערכת",
  yourStuff: "הדברים שלך",
  howYouPay: "איך אתה משלם",
  settings: "הגדרות",
  help: "עזרה",
  more: "עוד",
  orderHistory: "היסטוריית הזמנות",
  orderHistorySub: "מעקב אחר הזמנות, פרטים ומשלוח",
  wishlist: "מועדפים",
  wishlistSub: "הבחירות השמורות שלך",
  savedAddresses: "כתובות שמורות",
  addAddresses: "הוסף את כתובות המשלוח שלך",
  savedCount: "שמורות",
  paymentMethods: "אמצעי תשלום",
  paymentMethodsSub: "כרטיסים שתשמור בתשלום נשמרים בצורה מאובטחת",
  appSettings: "הגדרות האפליקציה",
  appSettingsSub: "הרשאות, התראות, גרסה ומדיניות",
  customerService: "שירות לקוחות",
  faq: "שאלות נפוצות",
  faqSub: "משלוח, החזרות ועוד",
  customDesign: "בקשת עיצוב אישי",
  customDesignSub: "קבל פריט ייחודי בעיצוב אישי",
  earnWithFam: "להרוויח עם המשפחה",
  earnWithFamSub: "שתף את המותג — והרוויח כשאנשים קונים",
  shareApp: "שיתוף האפליקציה",
  shareAppSub: "ספר לחברים שלך על BeaTrackFam",
  about: "אודות BeaTrackFam",
  aboutSub: "הסיפור שלנו — נאמנות מעל הכול",
  deleteAccount: "מחיקת חשבון",
  deleteAccountSub: "בקשה למחיקת החשבון שלך",
  dangerZone: "אזור סכנה",
  signOut: "התנתקות",
  logIn: "התחברות",
  signUp: "הרשמה",
  manageAccount: "ניהול חשבון",
  welcomeFam: "ברוך הבא למשפחה",
  guestSub:
    "אתה גולש כאורח — התחבר כדי לעקוב אחר הזמנות, לשמור כתובות ולנהל את הפרופיל בכל המכשירים.",
  cart: "עגלה",
  checkout: "תשלום",
  subtotal: "סכום ביניים",
  total: "סך הכול",
  shipping: "משלוח",
  discount: "הנחה",
  tax: "מס",
  items: "פריטים",
  free: "חינם",
  emptyCart: "העגלה שלך ריקה.",
  continueShopping: "המשך בקניות",
  addToCart: "הוסף לעגלה",
  buyNow: "קנה עכשיו",
  collections: "קולקציות",
  search: "חיפוש",
  yourDetails: "הפרטים שלך",
  promoCode: "קוד קופון",
  apply: "החל",
  orderSummary: "סיכום הזמנה",
  continueToPayment: "המשך לתשלום",
  country: "מדינה",
  email: "אימייל",
  firstName: "שם פרטי",
  lastName: "שם משפחה",
  streetAddress: "כתובת",
  city: "עיר",
  state: "מדינה / מחוז",
  zip: "מיקוד",
  phoneOptional: "טלפון (לא חובה)",
  secureCheckout: "תשלום מאובטח באפליקציה",
  poweredByStripe: "מופעל על ידי Stripe",
  acceptedPayments: "אמצעי תשלום מקובלים",
  selectCountryShipping: "בחר מדינה למעלה כדי לראות אפשרויות משלוח.",
  loadingShipping: "טוען אפשרויות משלוח…",
  shoppingCart: "עגלת קניות",
  proceedToCheckout: "המשך לתשלום",
  soldOut: "אזל מהמלאי",
  shopByCollection: "קנייה לפי קולקציה",
  seeAll: "הצג הכול",
  newestDrops: "החדשים ביותר",
  shopAll: "לכל המוצרים",
  theresMore: "יש עוד",
  wishlistEmpty: "רשימת המועדפים שלך ריקה",
};

const DICTS: Record<LanguageCode, Record<TranslationKey, string>> = { en, he };

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  isRTL: boolean;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  isRTL: false,
  t: (key) => en[key],
});

function applyRTL(code: LanguageCode) {
  try {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(code === "he");
  } catch {
    // RTL forcing is best-effort; Hebrew text still renders RTL.
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (cancelled) return;
        if (saved === "he" || saved === "en") {
          setLanguageState(saved);
          applyRTL(saved);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
    applyRTL(code);
    AsyncStorage.setItem(STORAGE_KEY, code).catch(() => {});
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      isRTL: language === "he",
      t: (key) => DICTS[language][key] ?? en[key],
    }),
    [language, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
