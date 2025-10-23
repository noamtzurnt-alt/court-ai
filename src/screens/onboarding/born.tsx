import React, { useState, useRef } from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import { AgeGroup } from '../../types';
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

export default function Onboarding7() {
  const navigation = useNavigation<any>();
  const [selected, setSelected] = useState<string | null>('17–25');
  const setAgeGroup = useAppStore(s => s.setAgeGroup);
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ Born');
    setSelected('17–25'); // Set default selection
    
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

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Height')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const Option = ({ label }: { label: string }) => {
    const isSelected = selected === label;
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setSelected(label);
          console.log(`🎯 Age selected: ${label}`);
        }}
        style={{
          borderRadius: 12,
          borderWidth: 1,
          borderColor: isSelected ? '#D4AF37' : '#404040',
          backgroundColor: isSelected ? '#D4AF37' : '#2A2A2A',
          paddingVertical: 14,
          paddingHorizontal: 16,
          marginTop: 12,
        }}
      >
        <Text allowFontScaling={false} style={{ color: isSelected ? '#1A1A1A' : '#FFFFFF', fontWeight: '700' }}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const onContinue = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (selected) {
      let key: AgeGroup = 'A17_25';
      if (selected === '12 or younger') key = 'U12';
      else if (selected === '13–16') key = 'A13_16';
      else if (selected === '17–25') key = 'A17_25';
      else if (selected === '26 or older') key = 'A26_PLUS';
      setAgeGroup(key);
    }
    requestAnimationFrame(() => {
      navigation.navigate('Goal');
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={33} />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <View style={{ alignSelf: 'center', width: '100%', maxWidth: 360, flex: 1, justifyContent: 'center' }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'left', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>How old are you?</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'left', marginTop: 8 }}>Choose your age range.</Text>

          <Animated.View style={{ 
            marginTop: 16, 
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }]
          }}>
            <Option label="12 or younger" />
            <Option label="13–16" />
            <Option label="17–25" />
            <Option label="26 or older" />
          </Animated.View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity
          onPress={onContinue}
          activeOpacity={0.9}
          style={{
            backgroundColor: selected ? '#D4AF37' : '#3A3A3A',
            height: 56,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: selected ? '#D4AF37' : 'transparent',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8
          }}
          disabled={!selected}
        >
          <Text allowFontScaling={false} style={{ color: selected ? '#1A1A1A' : '#6B7280', fontWeight: '800', fontSize: 16 }}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 