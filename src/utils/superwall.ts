import Superwall from '@superwall/react-native-superwall';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export async function configureSuperwall() {
  const extra: any = Constants.expoConfig?.extra || {};
  const platformKey = Platform.select({ ios: extra.SUPERWALL_API_KEY_IOS, android: extra.SUPERWALL_API_KEY_ANDROID }) as string | undefined;
  const apiKey = platformKey || extra.SUPERWALL_API_KEY;
  if (!apiKey) {
    console.warn('Missing SUPERWALL_API_KEY');
    return;
  }
  try {
    await (Superwall as any).configure(apiKey);
    try { (Superwall as any).setLogLevel?.('debug'); } catch {}
  } catch (e) {
    console.warn('Superwall configure failed', e);
  }
}

export async function presentPaywallIfNeeded(event: string) {
  try {
    const anySW = Superwall as any;
    if (anySW.register) {
      await anySW.register(event);
    } else if (anySW.presentPaywall) {
      await anySW.presentPaywall({ event });
    }
  } catch (e) {
    console.warn('Superwall present error', e);
  }
} 