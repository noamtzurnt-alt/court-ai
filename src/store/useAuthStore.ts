import { create } from 'zustand';
import { firebaseAuth } from '../utils/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User, GoogleAuthProvider, signInWithCredential, OAuthProvider } from 'firebase/auth';
import * as AuthSession from 'expo-auth-session';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import Constants from 'expo-constants';
import { Alert, Platform } from 'react-native';

async function googleIdTokenViaAuthSession(): Promise<string> {
  const extra: any = (Constants.expoConfig?.extra as any) ?? (Constants.manifestExtra as any) ?? {};

  const isExpoGo = (Constants as any)?.appOwnership === 'expo';

  // Select the appropriate Google OAuth client id
  const selectedClientId: string | undefined = isExpoGo
    ? extra.GOOGLE_CLIENT_ID // Web client for Expo proxy flow
    : Platform.select({ ios: extra.GOOGLE_IOS_CLIENT_ID, android: extra.GOOGLE_ANDROID_CLIENT_ID, default: extra.GOOGLE_CLIENT_ID });

  if (!selectedClientId) throw new Error('Missing GOOGLE_CLIENT_ID / GOOGLE_IOS_CLIENT_ID / GOOGLE_ANDROID_CLIENT_ID in app config');

  // Redirect URI rules:
  // - Expo Go uses the proxy (https://auth.expo.io/...)
  // - Native dev/prod builds must use the client-bound native redirect: com.googleusercontent.apps.<CLIENT_ID>:/oauthredirect
  const redirectUri = isExpoGo
    ? AuthSession.makeRedirectUri()
    : AuthSession.makeRedirectUri({ native: `com.googleusercontent.apps.${selectedClientId}:/oauthredirect` });

  // Request OpenID id_token
  const request = new AuthSession.AuthRequest({
    clientId: selectedClientId,
    responseType: 'id_token',
    scopes: ['openid', 'email', 'profile'],
    redirectUri,
    usePKCE: false,
  });

  const discovery = { authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth' };
  const result = await request.promptAsync(discovery);
  if (result.type === 'success' && (result as any)?.params?.id_token) {
    return (result as any).params.id_token as string;
  }
  throw new Error('Google sign-in canceled or failed');
}

async function generateRandomNonce(length: number = 32) {
  const bytes = await Crypto.getRandomBytesAsync(length);
  const charset = '0123456789ABCDEFGHIJKLMNOPQRSTUVXYZabcdefghijklmnopqrstuvwxyz-._';
  let res = '';
  for (let i = 0; i < length; i++) res += charset[bytes[i] % charset.length];
  return res;
}

export type AuthState = {
  user: User | null;
  isLoading: boolean;
  signInEmail: (email: string, password: string) => Promise<Error | null>;
  signUpEmail: (email: string, password: string) => Promise<Error | null>;
  signInWithProvider: (provider: 'google' | 'apple') => Promise<Error | null>;
  signOutUser: () => Promise<void>;
  bootstrap: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  signInEmail: async (email, password) => {
    try {
      set({ isLoading: true });
      await signInWithEmailAndPassword(firebaseAuth, email, password);
      return null;
    } catch (e: any) {
      Alert.alert('Login failed', e?.message ?? 'Unknown error');
      return e;
    } finally {
      set({ isLoading: false });
    }
  },
  signUpEmail: async (email, password) => {
    try {
      set({ isLoading: true });
      await createUserWithEmailAndPassword(firebaseAuth, email, password);
      return null;
    } catch (e: any) {
      Alert.alert('Registration failed', e?.message ?? 'Unknown error');
      return e;
    } finally {
      set({ isLoading: false });
    }
  },
  signInWithProvider: async (provider) => {
    try {
      set({ isLoading: true });
      if (provider === 'google') {
        const idToken = await googleIdTokenViaAuthSession();
        const credential = GoogleAuthProvider.credential(idToken);
        await signInWithCredential(firebaseAuth, credential);
        return null;
      }
      if (provider === 'apple') {
        if (!AppleAuthentication.isAvailableAsync || !(await AppleAuthentication.isAvailableAsync())) {
          throw new Error('Apple Sign-In is not available on this device');
        }
        const rawNonce = await generateRandomNonce();
        const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
        const appleCred = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
          nonce: hashedNonce,
        });
        if (!appleCred.identityToken) throw new Error('Missing Apple identity token');
        const providerObj = new OAuthProvider('apple.com');
        const credential = providerObj.credential({ idToken: appleCred.identityToken, rawNonce });
        await signInWithCredential(firebaseAuth, credential as any);
        return null;
      }
      return new Error('Unsupported provider');
    } catch (e: any) {
      Alert.alert('Sign-in failed', e?.message ?? 'Unknown error');
      return e;
    } finally {
      set({ isLoading: false });
    }
  },
  signOutUser: async () => {
    await signOut(firebaseAuth);
  },
  bootstrap: async () => {
    console.log('🔥 useAuthStore: Starting auth bootstrap...');
    set({ isLoading: true });
    
    // Set up the auth state listener
    onAuthStateChanged(firebaseAuth, (user) => {
      console.log('🔥 useAuthStore: Auth state changed:', user ? `User logged in: ${user.uid}` : 'User logged out');
      set({ user, isLoading: false });
    });
  },
})); 