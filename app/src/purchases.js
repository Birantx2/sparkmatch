// sparkmatch — RevenueCat purchase layer (App Store + Play; pays out to Turkey)
// SETUP: create an app in RevenueCat → add your iOS/Android API keys below → create
// an entitlement called "pro" and products "annual" / "weekly". Needs a DEV BUILD
// (not Expo Go) for live IAP: `npx expo prebuild && npx expo run:ios|android`.
import Purchases from "react-native-purchases";
import { Platform } from "react-native";

const KEYS = {
  ios: "appl_XXXXXXXXXXXXXXXXXXXX",      // ← RevenueCat iOS key
  android: "goog_XXXXXXXXXXXXXXXXXXXX",  // ← RevenueCat Android key
};
const ENTITLEMENT = "pro";

const keyMissing = () => {
  const apiKey = Platform.select(KEYS);
  return !apiKey || apiKey.includes("XXXX");
};

export function initPurchases() {
  if (keyMissing()) {
    // FAIL CLOSED in production: a release build must have keys, or premium would be free.
    if (!__DEV__) {
      console.error("[purchases] FATAL: RevenueCat key missing in a production build — purchases disabled, premium locked.");
      return;
    }
    console.warn("[purchases] no key — DEV mode: purchases auto-unlock for testing only");
    return;
  }
  Purchases.configure({ apiKey: Platform.select(KEYS) });
}

export async function getPlans() {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current?.availablePackages ?? [];
  } catch (e) {
    console.warn("[purchases] getOfferings failed", e?.message);
    return [];
  }
}

// Returns true only if the purchase actually succeeded. FAILS CLOSED in production:
// a release build missing keys returns false (no free premium); only __DEV__ auto-unlocks.
export async function buy(pkg) {
  if (keyMissing()) return __DEV__; // dev: unlock for testing; prod: locked
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return !!customerInfo.entitlements.active[ENTITLEMENT];
  } catch (e) {
    if (e?.userCancelled) return false;
    console.warn("[purchases] purchase error", e?.message);
    return false;
  }
}

export async function isPro() {
  const apiKey = Platform.select(KEYS);
  if (!apiKey || apiKey.includes("XXXX")) return false;
  try {
    const info = await Purchases.getCustomerInfo();
    return !!info.entitlements.active[ENTITLEMENT];
  } catch { return false; }
}

export async function restore() {
  try {
    const info = await Purchases.restorePurchases();
    return !!info.entitlements.active[ENTITLEMENT];
  } catch { return false; }
}
