import React, { useState, useRef } from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import * as Haptics from 'expo-haptics';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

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

export default function Onboarding11() {
  const navigation = useNavigation<any>();
  const [position, setPosition] = useState<string | null>('guard');
  const setPositionStore = useAppStore(s => s.setPosition);
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ Position');
    setPosition('guard'); // Auto-select first option
    setPositionStore('guard');
    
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

  // Custom SVG Icons
  const GuardIcon = ({ color = "#FFFFFF", size = 20 }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 2L12 22" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M2 12L22 12" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Circle cx="12" cy="12" r="3" fill={color}/>
      <Path d="M8 8L16 16" stroke={color} strokeWidth="1" strokeLinecap="round"/>
      <Path d="M16 8L8 16" stroke={color} strokeWidth="1" strokeLinecap="round"/>
    </Svg>
  );

  const ForwardIcon = ({ color = "#FFFFFF", size = 20 }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M8 12L10 14L16 8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M12 6L12 18" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );

  const CenterIcon = ({ color = "#FFFFFF", size = 20 }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 6L12 18" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M6 12H18" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Circle cx="12" cy="12" r="3" fill={color}/>
    </Svg>
  );

  const UnknownIcon = ({ color = "#FFFFFF", size = 20 }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M9.09 9C9.3251 8.33167 9.78915 7.76811 10.4 7.40913C11.0108 7.05016 11.7289 6.91894 12.4272 7.03871C13.1255 7.15849 13.7588 7.52152 14.2151 8.06353C14.6713 8.60553 14.9211 9.29152 14.92 10C14.92 12 11.92 13 11.92 13" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M12 17H12.01" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );

  const Option = ({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) => {
    const selected = position === value;
    return (
      <TouchableOpacity
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setPosition(value);
          setPositionStore(value);
          console.log(`🎯 Position selected: ${value}`);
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
          flexDirection: 'row',
        }}
      >
        <View style={{ marginRight: 8 }}>
          {icon}
        </View>
        <Text allowFontScaling={false} style={{ color: selected ? '#1A1A1A' : '#FFFFFF', fontWeight: '700' }}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Improve')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={56} />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'left', fontWeight: '900', fontSize: 28, lineHeight: 34, marginBottom: 8 }}>What's your playing style?</Text>
        <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'left' }}>Every elite player has a unique style. Which one fits you?</Text>

        <Animated.View style={{ 
          marginTop: 40, 
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }]
        }}>
          <Option label="Guard" value="guard" icon={<GuardIcon color={position === 'guard' ? '#1A1A1A' : '#FFFFFF'} />} />
          <Option label="Forward" value="forward" icon={<ForwardIcon color={position === 'forward' ? '#1A1A1A' : '#FFFFFF'} />} />
          <Option label="Center" value="center" icon={<CenterIcon color={position === 'center' ? '#1A1A1A' : '#FFFFFF'} />} />
          <Option label="Not sure yet" value="unknown" icon={<UnknownIcon color={position === 'unknown' ? '#1A1A1A' : '#FFFFFF'} />} />
        </Animated.View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            requestAnimationFrame(() => {
              navigation.navigate('Days');
            });
          }}
          disabled={!position}
          activeOpacity={0.9}
          style={{ 
            backgroundColor: position ? '#D4AF37' : '#3A3A3A', 
            height: 56, 
            borderRadius: 28, 
            alignItems: 'center', 
            justifyContent: 'center',
            shadowColor: position ? '#D4AF37' : 'transparent',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8
          }}
        >
          <Text allowFontScaling={false} style={{ color: position ? '#1A1A1A' : '#6B7280', fontWeight: '800', fontSize: 16 }}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 