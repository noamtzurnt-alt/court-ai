import React, { useEffect } from 'react';
import { View, Text, Image } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';
import { I18nManager } from 'react-native';

export default function SplashScreen() {
  const navigation = useNavigation<any>();
  const { user, isLoading } = useAuthStore();
  const { isPremium } = useAppStore();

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
      
      console.log('Auth initialized, checking user state...');
      console.log('User:', user ? 'Logged in' : 'Not logged in');
      console.log('isPremium:', isPremium);
      
      // Add a small delay to ensure all state is properly set
      const t = setTimeout(() => {
        if (user) {
          // User is logged in - check premium status
          console.log('User logged in, checking premium status...');
          
          if (isPremium) {
            // User has premium - go to Home
            console.log('User has premium, navigating to Home');
            navigation.replace('Home');
          } else {
            // User is logged in but no premium - go to Paywall
            console.log('User logged in but no premium, navigating to Paywall');
            navigation.replace('Paywall');
          }
        } else {
          // User is not logged in - go to Onboarding
          console.log('User not logged in, navigating to Main');
          navigation.replace('Main');
        }
      }, 500); // Reduced delay but still give time for state to settle
      
      return () => clearTimeout(t);
    };

    checkUserState();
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