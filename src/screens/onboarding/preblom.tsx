import React, { useState, useRef } from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import * as Haptics from 'expo-haptics';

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

export default function Onboarding9() {
  const navigation = useNavigation<any>();
  const [painPoint, setPainPoint] = useState<string | null>('miss_open_shots');
  const setPainPointStore = useAppStore(s => s.setPainPoint);
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ Problem');
    setPainPoint('miss_open_shots'); // Auto-select first option
    setPainPointStore('miss_open_shots');
    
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

  const Option = ({ label, value }: { label: string; value: string }) => {
    const selected = painPoint === value;
    return (
      <TouchableOpacity
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setPainPoint(value);
          setPainPointStore(value);
          console.log(`🎯 Pain point selected: ${value}`);
        }}
        activeOpacity={0.9}
        style={{
          height: 48,
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 8,
          backgroundColor: selected ? '#D4AF37' : '#2A2A2A',
          borderWidth: selected ? 2 : 1,
          borderColor: selected ? '#B8860B' : '#404040',
          paddingHorizontal: 12,
        }}
      >
        <Text allowFontScaling={false} style={{ color: selected ? '#1A1A1A' : '#FFFFFF', fontWeight: '700' }}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const onContinue = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!painPoint) return;
    requestAnimationFrame(() => {
      navigation.navigate('Improve', { painPoint });
    });
  };

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Goal')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={44} />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'left', fontWeight: '900', fontSize: 28, lineHeight: 34, marginBottom: 8 }}>What frustrates you the most on the court?</Text>
        <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'left' }}>Choose the one that most resonates with you.</Text>

        <Animated.View style={{ 
          marginTop: 40, 
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }]
        }}>
          <Option label="I struggle with my shooting" value="miss_open_shots" />
          <Option label="I run out of energy too quickly" value="tire_quickly" />
          <Option label="I have trouble handling the ball" value="lose_the_ball" />
          <Option label="I lose confidence under pressure" value="crowd_stress" />
        </Animated.View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity
          onPress={onContinue}
          disabled={!painPoint}
          activeOpacity={0.9}
          style={{
            backgroundColor: painPoint ? '#D4AF37' : '#3A3A3A',
            height: 56,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: painPoint ? '#D4AF37' : 'transparent',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8
          }}
        >
          <Text allowFontScaling={false} style={{ color: painPoint ? '#1A1A1A' : '#6B7280', fontWeight: '800', fontSize: 16 }}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 