import React, { useState, useRef, useEffect } from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../../store/useAppStore';

// Progress bar component
const ProgressBar = ({ progress }: { progress: number }) => (
  <View style={{ 
    position: 'absolute', 
    top: 78, 
    left: 72, 
    right: 40, 
    height: 2, 
    backgroundColor: '#404040',
    zIndex: 20,
    borderRadius: 1
  }}>
    <View style={{ 
      height: '100%', 
      backgroundColor: '#D4AF37', 
      width: `${progress}%`,
      shadowColor: '#D4AF37',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 1,
      elevation: 1,
      borderRadius: 1
    }} />
  </View>
);

export default function Onboarding2() {
  const navigation = useNavigation<any>();
  const [gender, setGender] = useState<string | null>('male');
  const setGenderStore = useAppStore(s => s.setGender);
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ Gender');
    setGenderStore('male'); // Set default selection
    
    // Start popup animation
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 12,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start();
    
    return () => {
      scaleAnim.setValue(0.3);
      opacityAnim.setValue(0);
    };
  }, []));

  const Card = ({ label, value }: { label: string; value: string }) => {
    const selected = gender === value;
    return (
      <TouchableOpacity
        onPress={async () => {
          try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          } catch (e) {
            console.warn('HAPTIC error', e);
          }
          setGender(value);
          setGenderStore(value);
          console.log(`🎯 Gender selected: ${value}`);
        }}
        activeOpacity={0.9}
        style={{
          height: 72,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 12,
          backgroundColor: selected ? '#D4AF37' : '#3A3A3A',
          borderWidth: selected ? 2 : 1,
          borderColor: selected ? '#B8860B' : '#404040',
        }}
      >
        <Text allowFontScaling={false} style={{ color: selected ? '#1A1A1A' : '#FFFFFF', fontWeight: '700', fontSize: 18 }}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const onContinue = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      console.warn('HAPTIC error', e);
    }
    navigation.navigate('Platform');
  };

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Main')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={6} />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'left', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>Choose your Gender</Text>
        <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'left', marginTop: 8 }}>This will be used to calibrate your custom plan.</Text>

        <Animated.View style={{ 
          marginTop: 40, 
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }]
        }}>
          <Card label="Male" value="male" />
          <Card label="Female" value="female" />
          <Card label="Other" value="other" />
        </Animated.View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity
          onPress={onContinue}
          disabled={!gender}
          activeOpacity={0.9}
          style={{
            backgroundColor: gender ? '#D4AF37' : '#3A3A3A',
            height: 56,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: gender ? '#D4AF37' : 'transparent',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8
          }}
        >
          <Text allowFontScaling={false} style={{ color: gender ? '#1A1A1A' : '#6B7280', fontWeight: '800', fontSize: 16 }}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 