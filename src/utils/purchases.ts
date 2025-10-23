import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { AgeGroup } from '../types';

const PRODUCT_IDS = {
  U16: { monthly: 'courtai_monthly_u16', yearly: 'courtai_yearly_u16' },
  ADULT: { monthly: 'courtai_monthly1', yearly: 'courtai_yearly1' },
};

async function getPurchases() {
  try {
    // Dynamic import so app runs even before native module is installed
    const Purchases = (await import('react-native-purchases')).default as any;
    return Purchases;
  } catch (e) {
    console.warn('RevenueCat not installed yet');
    return null as any;
  }
}

function updateEntitlementFromCustomerInfo(customerInfo: any) {
  try {
    const active = customerInfo?.entitlements?.active || {};
    const hasActive = Object.keys(active).length > 0;
    if (hasActive) useAppStore.getState().purchasePremium();
  } catch {}
}

export async function configureRevenueCat(userId?: string) {
  const Purchases = await getPurchases();
  if (!Purchases) return;
  const extra: any = Constants.expoConfig?.extra || {};
  const apiKey = Platform.select({ ios: extra.RC_API_KEY_IOS, android: extra.RC_API_KEY_ANDROID }) as string;
  if (!apiKey) {
    console.warn('Missing RevenueCat API key in app.config extra');
    return;
  }
  await Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
  await Purchases.configure({ apiKey, appUserID: userId });
  try {
    const info = await Purchases.getCustomerInfo();
    updateEntitlementFromCustomerInfo(info);
  } catch {}
  Purchases.addCustomerInfoUpdateListener((info: any) => updateEntitlementFromCustomerInfo(info));
}

export type BillingPeriod = 'monthly' | 'yearly';

export function getProductIdFor(age: AgeGroup | null | undefined, period: BillingPeriod): string {
  const tier = PRODUCT_IDS.ADULT;
  return tier[period];
}

export async function purchasePlan(age: AgeGroup | null | undefined, period: BillingPeriod) {
  const Purchases = await getPurchases();
  if (!Purchases) return { ok: false, error: 'Purchases SDK not installed' };
  try {
    const productId = getProductIdFor(age, period);
    const result = await Purchases.purchaseProduct(productId);
    const isActive = result.customerInfo?.entitlements?.active && Object.keys(result.customerInfo.entitlements.active).length > 0;
    if (isActive) {
      useAppStore.getState().purchasePremium();
      return { ok: true };
    }
    return { ok: false, error: 'No active entitlement' };
  } catch (e: any) {
    if (e?.userCancelled) return { ok: false, cancelled: true } as any;
    return { ok: false, error: e?.message || 'Purchase failed' };
  }
}

export async function restorePurchases() {
  const Purchases = await getPurchases();
  if (!Purchases) return { ok: false, error: 'Purchases SDK not installed' };
  try {
    const info = await Purchases.restorePurchases();
    updateEntitlementFromCustomerInfo(info);
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Restore failed' };
  }
}

// New: Offering helpers
export function hasPremiumEntitlement(customerInfo: any): boolean {
  try {
    return !!customerInfo?.entitlements?.active?.premium;
  } catch {
    return false;
  }
}

export async function fetchDefaultOffering(): Promise<any | null> {
  const Purchases = await getPurchases();
  if (!Purchases) return null as any;
  try {
    const offerings = await Purchases.getOfferings();
    return offerings?.current || null;
  } catch (e) {
    console.warn('Failed to fetch offerings', e);
    return null as any;
  }
}

export async function purchaseOfferingPackage(which: 'monthly' | 'annual') {
  const Purchases = await getPurchases();
  if (!Purchases) return { ok: false, error: 'Purchases SDK not installed' };
  try {
    const offering = await fetchDefaultOffering();
    const pkg = which === 'monthly' ? offering?.monthly : offering?.annual;
    if (!pkg) return { ok: false, error: 'Package not available' };
    const result = await Purchases.purchasePackage(pkg);
    const premium = hasPremiumEntitlement(result.customerInfo);
    if (premium) useAppStore.getState().purchasePremium();
    return { ok: premium, cancelled: result?.userCancelled } as any;
  } catch (e: any) {
    if (e?.userCancelled) return { ok: false, cancelled: true } as any;
    return { ok: false, error: e?.message || 'Purchase failed' };
  }
} 