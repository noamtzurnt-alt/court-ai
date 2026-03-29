import React from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import Constants from 'expo-constants';
import { signInWithEmailAndPassword, signInWithCredential, GoogleAuthProvider, OAuthProvider, deleteUser, signOut } from 'firebase/auth';
import { firebaseAuth } from '../../utils/firebase';
import { useAppStore } from '../../store/useAppStore';

WebBrowser.maybeCompleteAuthSession();

export default function Signin() {
  const navigation = useNavigation<any>();
  const { loadUserData } = useAppStore();

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Signin');
    return undefined;
  }, []));

  // Function to load user data after successful signin
  const loadUserDataAfterSignin = async (userId: string) => {
    try {
      console.log('🎯 Loading user data for:', userId);
      await loadUserData(userId);
      console.log('🎯 User data loaded successfully');
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const extra = Constants.expoConfig?.extra as any;
  const [googleRequest, googleResponse, googlePromptAsync] = Google.useIdTokenAuthRequest({
    clientId: extra?.GOOGLE_CLIENT_ID || extra?.GOOGLE_IOS_CLIENT_ID || extra?.GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: extra?.GOOGLE_IOS_CLIENT_ID,
    androidClientId: extra?.GOOGLE_ANDROID_CLIENT_ID,
  });

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Main')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const rejectIfNewSocial = async (credResult: any) => {
    try {
      if (credResult?.additionalUserInfo?.isNewUser) {
        Alert.alert('No account found', 'Please sign up first to use this method.');
        if (firebaseAuth.currentUser) {
          try { await deleteUser(firebaseAuth.currentUser); } catch {}
          try { await signOut(firebaseAuth); } catch {}
        }
        return false;
      }
      return true;
    } catch {
      return true;
    }
  };

  const onGooglePress = async () => {
    try {
      setLoading(true);
      const res = await googlePromptAsync({ showInRecents: true });
      if (res?.type === 'success') {
        // @ts-ignore
        const idToken = res.params?.id_token || res.authentication?.idToken;
        if (!idToken) throw new Error('Missing Google id_token');
        const credential = GoogleAuthProvider.credential(idToken);
        const userCred = await signInWithCredential(firebaseAuth, credential);
        const ok = await rejectIfNewSocial(userCred);
        if (ok) {
          // Load user data after successful signin
          if (firebaseAuth.currentUser?.uid) {
            await loadUserDataAfterSignin(firebaseAuth.currentUser.uid);
          }
          navigation.navigate('Home');
        }
      }
    } catch (e: any) {
      if (e?.code === 'ERR_CANCELED') return;
      console.log('Google sign-in error', e);
      Alert.alert('Google sign-in failed', e?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onApplePress = async () => {
    try {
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
      const userCred = await signInWithCredential(firebaseAuth, credential);
      const ok = await rejectIfNewSocial(userCred);
      if (ok) {
        // Load user data after successful signin
        if (firebaseAuth.currentUser?.uid) {
          await loadUserDataAfterSignin(firebaseAuth.currentUser.uid);
        }
        navigation.navigate('Home');
      }
    } catch (e: any) {
      if (e?.code === 'ERR_CANCELED') return;
      console.log('Apple sign-in error', e);
      Alert.alert('Apple sign-in failed', e?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onEmailSignin = async () => {
    try {
      setLoading(true);
      if (!email || !password) {
        Alert.alert('Missing info', 'Please enter email and password.');
        return;
      }
      await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
      
      // Load user data after successful signin
      if (firebaseAuth.currentUser?.uid) {
        await loadUserDataAfterSignin(firebaseAuth.currentUser.uid);
      }
      
      navigation.navigate('Home');
    } catch (e: any) {
      console.log('Email sign-in error', e);
      Alert.alert('Sign in failed', e?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const SocialWrapper = ({ children }: { children: React.ReactNode }) => (
    <View style={{ borderRadius: 28, borderWidth: 2, borderColor: '#D4AF37', padding: 4 }}>{children}</View>
  );

  const AppleButton = () => (
    <SocialWrapper>
      <TouchableOpacity disabled={loading || !AppleAuthentication.isAvailableAsync} onPress={onApplePress} activeOpacity={0.9} style={{ height: 56, borderRadius: 24, backgroundColor: '#0B1B3A', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', paddingHorizontal: 16 }}>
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


  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar hidden />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <View style={{ alignSelf: 'center', width: '100%', maxWidth: 360, flex: 1, justifyContent: 'center' }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, textAlign: 'center' }}>Welcome back</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 8, textAlign: 'center' }}>Sign in to continue your training</Text>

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
          <TouchableOpacity disabled={loading} onPress={onEmailSignin} activeOpacity={0.9} style={{ marginTop: 16, backgroundColor: '#D4AF37', height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' }}>
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700' }}>Sign in with Email</Text>
          </TouchableOpacity>

          <View style={{ height: 22 }} />

          <AppleButton />

          <View style={{ height: 12 }} />

          <GoogleButton />
        </View>
      </View>
    </View>
  );
} 