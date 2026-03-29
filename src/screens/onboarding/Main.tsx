import React, { useRef } from 'react';
import { View, StatusBar, Text, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import Basketball from './Basketball';
import { I18nManager } from 'react-native';

// Progress bar component
const ProgressBar = ({ progress }: { progress: number }) => (
  <View style={{ 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    height: 4, 
    backgroundColor: '#404040',
    zIndex: 20
  }}>
    <View style={{ 
      height: '100%', 
      backgroundColor: '#D4AF37', 
      width: `${progress}%`,
      shadowColor: '#D4AF37',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 2
    }} />
  </View>
);

export default function OnboardingIntro2Screen() {
  const navigation = useNavigation<any>();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Main');
    return undefined;
  }, []));

  const handleGetStartedPress = async () => {
    console.log('HAPTIC start');
    try {
      // תן חיווי מורגש לפני כל דבר אחר
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      console.warn('HAPTIC error', e);
    }

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 300,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    // תן לפריים להיסגר לפני ניווט – אחרת ההרגשה "נאכלת"
    requestAnimationFrame(() => {
      navigation.navigate('Gender');
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />


      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 24 }}>
        <Basketball size={220} fillColor="#D4AF37" stripeColor="#1A1A1A" />
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 24, marginBottom: 32 }}>
        <Text 
          allowFontScaling={false}
          style={{ 
            color: '#FFFFFF', 
            textAlign: 'center', 
            fontWeight: '900', 
            fontSize: 32, 
            lineHeight: 38, 
            marginBottom: 8
          }}
        >
          Smarter Workouts
        </Text>
        <Text 
          allowFontScaling={false}
          style={{ 
            color: '#D4AF37', 
            textAlign: 'center', 
            fontWeight: '800', 
            fontSize: 28, 
            lineHeight: 34, 
            marginBottom: 16
          }}
        >
          Better Hoops
        </Text>

        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            onPress={handleGetStartedPress}
            activeOpacity={0.9}
            style={{ 
              marginTop: 16, 
              backgroundColor: '#D4AF37', 
              height: 56, 
              borderRadius: 28, 
              alignItems: 'center', 
              justifyContent: 'center',
              shadowColor: '#D4AF37',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 8
            }}
          >
            <Text 
              allowFontScaling={false}
              style={{ 
                color: '#1A1A1A', 
                fontWeight: '800', 
                fontSize: 16,
                textAlign: 'center'
              }}
            >
              Get Started
            </Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ alignItems: 'center', marginTop: 16 }}>
          <Text 
            allowFontScaling={false}
            style={{ 
              color: '#B8860B', 
              fontSize: 14,
              textAlign: 'center'
            }}
          >
            Already have an account? 
            <Text 
              allowFontScaling={false}
              onPress={() => navigation.navigate('Signin')} 
              style={{ 
                fontWeight: '800', 
                color: '#D4AF37'
              }}
            >
              Sign In
            </Text>
          </Text>
        </View>
      </View>
    </View>
  );
} 