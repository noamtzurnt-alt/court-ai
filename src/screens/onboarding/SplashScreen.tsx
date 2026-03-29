import React, { useEffect, useRef } from 'react';
import { View, Text, Image } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';
import { firebaseAuth, db } from '../../utils/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { I18nManager } from 'react-native';

export default function SplashScreen() {
  const navigation = useNavigation<any>();
  const { user, isLoading } = useAuthStore();
  const { isPremium } = useAppStore();
  const hasNavigatedRef = useRef(false);
  const pendingTimerRef = useRef<any>(null);

  useFocusEffect(React.useCallback(() => {
    console.log('✅ SplashScreen');
    return undefined;
  }, []));

  useEffect(() => {
    const checkUserState = async () => {
      // Wait for auth to initialize completely
      if (isLoading) {
        console.log('Auth still loading, waiting...');
        return;
      }

      const startedAt = Date.now();
      const minSplashMs = 700; // ensure splash is visible ~0.7s
      const navigateWithMinimumDelay = (route: string) => {
        if (hasNavigatedRef.current) return;
        const elapsed = Date.now() - startedAt;
        const remaining = Math.max(0, minSplashMs - elapsed);
        if (pendingTimerRef.current) {
          clearTimeout(pendingTimerRef.current);
        }
        pendingTimerRef.current = setTimeout(() => {
          if (hasNavigatedRef.current) return;
          hasNavigatedRef.current = true;
          navigation.replace(route);
        }, remaining);
      };

      console.log('Auth initialized, checking user state...');
      const authUser = user || firebaseAuth.currentUser;
      console.log('User:', authUser ? 'Logged in' : 'Not logged in');
      console.log('isPremium (store):', isPremium);

      if (!authUser) {
        console.log('User not logged in, navigating to Main');
        navigateWithMinimumDelay('Main');
        return;
      }

      // If user is logged in, confirm premium from Firestore to avoid stale store state
      let premium = isPremium;
      try {
        const snap = await getDoc(doc(db, 'users', authUser.uid));
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data.isPremium === 'boolean') premium = data.isPremium;
        }
      } catch (e) {
        console.warn('Failed to confirm premium from Firestore, using store value');
      }

      if (premium) {
        console.log('Premium active → Home');
        navigateWithMinimumDelay('Home');
      } else {
        console.log('Logged in without premium → Paywall');
        navigateWithMinimumDelay('Paywall');
      }
    };

    checkUserState();
    return () => {
      if (pendingTimerRef.current) {
        clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
    };
  }, [user, isPremium, isLoading, navigation]);

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Image 
          source={require('../../../assets/ball_small.png')} 
          style={{ width: 56, height: 56, marginRight: 10 }} 
          resizeMode="contain"
        />
        <Text 
          allowFontScaling={false}
          style={{ 
            color: '#FFFFFF', 
            fontSize: 32, 
            fontWeight: '900',
            textAlign: 'left'
          }}
        >
          Court AI
        </Text>
      </View>
    </View>
  );
} 