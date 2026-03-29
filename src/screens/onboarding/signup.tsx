import React from 'react';
import { View, StatusBar, Text, TouchableOpacity, TextInput, Alert, Platform, Linking } from 'react-native';
import { I18nManager } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import Constants from 'expo-constants';
import { createUserWithEmailAndPassword, signInWithCredential, GoogleAuthProvider, OAuthProvider } from 'firebase/auth';
import { firebaseAuth, db } from '../../utils/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { configureRevenueCat } from '../../utils/purchases';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppStore } from '../../store/useAppStore';
import * as Haptics from 'expo-haptics';

WebBrowser.maybeCompleteAuthSession();

export default function Signup() {
  const navigation = useNavigation<any>();
  const { profile, ageGroup, savePlanAfterSignup } = useAppStore();

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Signup');
    return undefined;
  }, []));

  // Function to save the generated plan to Firebase after successful signup
  const saveUserPlanToFirebase = async (userId: string) => {
    try {
      // Get the temporary plan from AsyncStorage
      const tempPlan = await AsyncStorage.getItem('tempGeneratedPlan');
      if (!tempPlan) {
        console.log('No temporary plan found');
        return;
      }

      const generatedPlan = JSON.parse(tempPlan);
      console.log('🎯 Saving plan to Firebase for user:', userId);
      console.log('🎯 Profile from store:', profile);
      console.log('🎯 AgeGroup from store:', ageGroup);

      // Save plan, profile, and ageGroup to Firebase
      await savePlanAfterSignup(userId, generatedPlan, profile, ageGroup);
      
      // Clear the temporary plan from AsyncStorage
      await AsyncStorage.removeItem('tempGeneratedPlan');
      console.log('🎯 Plan saved to Firebase and temp plan cleared');
    } catch (error) {
      console.error('Error saving plan to Firebase:', error);
    }
  };

  const extra = Constants.expoConfig?.extra as any;

  // Native redirect must be the reversed client ID scheme
  const GOOGLE_IOS_URL_SCHEME = 'com.googleusercontent.apps.672206444785-i2ie2nktbb33adaieflrhg55vjdbn8fk';
  const redirectUri = `${GOOGLE_IOS_URL_SCHEME}:/oauthredirect`;

  const [googleRequest, googleResponse, googlePromptAsync] = Google.useAuthRequest({
    iosClientId: extra?.GOOGLE_IOS_CLIENT_ID,
    androidClientId: extra?.GOOGLE_ANDROID_CLIENT_ID,
    responseType: 'code' as any,
    scopes: ['openid', 'profile', 'email'],
    redirectUri,
    usePKCE: true,
  } as any);

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Final')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const exchangeCodeForTokens = async (code: string) => {
    const clientId = Platform.select({ ios: extra?.GOOGLE_IOS_CLIENT_ID, android: extra?.GOOGLE_ANDROID_CLIENT_ID }) as string;
    if (!clientId) throw new Error('Missing platform Google client id');
    const codeVerifier = (googleRequest as any)?.codeVerifier as string | undefined;
    if (!codeVerifier) throw new Error('Missing code_verifier');

    const body = new URLSearchParams({
      client_id: clientId,
      code,
      code_verifier: codeVerifier,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }).toString();

    const resp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const json = await resp.json();
    if (!resp.ok) throw new Error(json?.error_description || json?.error || 'Token exchange failed');
    return json as { id_token?: string; access_token?: string };
  };

  const onGooglePress = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setLoading(true);
      
      const res = await googlePromptAsync({ useProxy: false, preferEphemeralSession: true } as any);
      if (res?.type !== 'success') return;
      
      const code = res?.params?.code;
      if (!code) throw new Error('Missing authorization code');
      
      const tokens = await exchangeCodeForTokens(code);
      const idToken = tokens.id_token;
      if (!idToken) throw new Error('Missing Google id_token after exchange');
      
      const credential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(firebaseAuth, credential);
      await configureRevenueCat(firebaseAuth.currentUser?.uid);
      
      // Save the user's plan to Firebase
      if (firebaseAuth.currentUser?.uid) {
        await saveUserPlanToFirebase(firebaseAuth.currentUser.uid);
      }
      
      navigation.navigate('Paywall');
    } catch (e: any) {
      if (e?.code === 'ERR_CANCELED' || e?.message?.includes('canceled') || e?.message?.includes('cancelled')) return;
      console.log('Google sign-in error', e);
      Alert.alert('Google sign-in failed', e?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onApplePress = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setLoading(true);
      
      const rawNonce = Math.random().toString(36).substring(2);
      const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
      const result = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });
      if (!result.identityToken) throw new Error('Missing Apple identityToken');
      
      const provider = new OAuthProvider('apple.com');
      const credential = provider.credential({ idToken: result.identityToken, rawNonce });
      await signInWithCredential(firebaseAuth, credential);
      await configureRevenueCat(firebaseAuth.currentUser?.uid);
      
      // Save the user's plan to Firebase
      if (firebaseAuth.currentUser?.uid) {
        await saveUserPlanToFirebase(firebaseAuth.currentUser.uid);
      }
      
      navigation.navigate('Paywall');
    } catch (e: any) {
      if (e?.code === 'ERR_CANCELED' || e?.message?.includes('canceled') || e?.message?.includes('cancelled')) return;
      console.log('Apple sign-in error', e);
      Alert.alert('Apple sign-in failed', e?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onEmailSignup = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setLoading(true);
      if (!email || !password) {
        Alert.alert('Missing info', 'Please enter email and password.');
        return;
      }
      
      await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
      await configureRevenueCat(firebaseAuth.currentUser?.uid);
      
      // Save the user's plan to Firebase
      if (firebaseAuth.currentUser?.uid) {
        await saveUserPlanToFirebase(firebaseAuth.currentUser.uid);
      }
      
      navigation.navigate('Paywall');
    } catch (e: any) {
      console.log('Email signup error', e);
      
      let errorMessage = 'Please try again.';
      
      if (e?.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please sign in instead.';
      } else if (e?.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please choose a stronger password.';
      } else if (e?.code === 'auth/invalid-email') {
        errorMessage = 'Please enter a valid email address.';
      } else if (e?.message) {
        errorMessage = e.message;
      }
      
      Alert.alert('Sign up failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const SocialWrapper = ({ children }: { children: React.ReactNode }) => (
    <View style={{ borderRadius: 28, borderWidth: 2, borderColor: '#D4AF37', padding: 4 }}>{children}</View>
  );

  const AppleButton = () => (
    <SocialWrapper>
      <TouchableOpacity disabled={loading || !AppleAuthentication.isAvailableAsync} onPress={onApplePress} activeOpacity={0.9} style={{ height: 56, borderRadius: 24, backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', paddingHorizontal: 16 }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 18, marginRight: 8 }}></Text>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700' }}>Sign in with Apple</Text>
      </TouchableOpacity>
    </SocialWrapper>
  );

  const GoogleButton = () => (
    <TouchableOpacity disabled={loading || !googleRequest} onPress={onGooglePress} activeOpacity={0.9} style={{ height: 56, borderRadius: 28, backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', borderWidth: 1.5, borderColor: '#D4AF37', paddingHorizontal: 16 }}>
      <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
        <Text allowFontScaling={false} style={{ color: '#4285F4', fontWeight: '900' }}>G</Text>
      </View>
      <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700' }}>Sign in with Google</Text>
    </TouchableOpacity>
  );


  const TermsFooter = () => (
    <View style={{ alignItems: 'center', marginTop: 16 }}>
      <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'center' }}>
        By signing up, you agree to our{' '}
        <Text allowFontScaling={false} style={{ color: '#D4AF37', textDecorationLine: 'underline' }} onPress={() => Linking.openURL('https://www.courtai.live/terms')}>Terms of Use</Text>
        {' '}and{' '}
        <Text allowFontScaling={false} style={{ color: '#D4AF37', textDecorationLine: 'underline' }} onPress={() => Linking.openURL('https://www.courtai.live/privacy')}>Privacy Policy</Text>.
      </Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <View style={{ alignSelf: 'center', width: '100%', maxWidth: 360, flex: 1, justifyContent: 'center' }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, textAlign: 'center' }}>Secure your progress</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 8, textAlign: 'center' }}>Sync across devices and never lose your plan</Text>

          <View style={{ height: 24 }} />

          <View style={{ marginTop: 12 }}>
            <Text allowFontScaling={false} style={{ color: '#B8860B', marginBottom: 6 }}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor="#6B7280"
              allowFontScaling={false}
              style={{ 
                height: 52, 
                borderRadius: 12, 
                borderWidth: 1, 
                borderColor: '#404040', 
                backgroundColor: '#2A2A2A', 
                paddingHorizontal: 12,
                color: '#FFFFFF', 
                fontSize: 16 
              }}
            />
          </View>

          <View style={{ marginTop: 12 }}>
            <Text allowFontScaling={false} style={{ color: '#B8860B', marginBottom: 6 }}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry={true}
              placeholder="Password"
              placeholderTextColor="#6B7280"
              allowFontScaling={false}
              style={{ 
                height: 52, 
                borderRadius: 12, 
                borderWidth: 1, 
                borderColor: '#404040', 
                backgroundColor: '#2A2A2A', 
                paddingHorizontal: 12,
                color: '#FFFFFF', 
                fontSize: 16 
              }}
            />
          </View>
          <TouchableOpacity disabled={loading} onPress={onEmailSignup} activeOpacity={0.9} style={{ marginTop: 16, backgroundColor: '#D4AF37', height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700' }}>Sign up with Email</Text>
          </TouchableOpacity>

          <View style={{ height: 22 }} />

          {/* Social buttons */}
          <AppleButton />

          <View style={{ height: 12 }} />

          <GoogleButton />

          <TermsFooter />
        </View>
      </View>

      {/* Removed bottom Continue button */}
    </View>
  );
} 