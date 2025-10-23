import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Animated } from 'react-native';
import { I18nManager } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Svg, Path } from 'react-native-svg';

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

export default function Onboarding4() {
  const navigation = useNavigation<any>();
  const [answer, setAnswer] = useState<string | null>('yes');
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    console.log('✅ OtherApps');
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    
    setAnswer('yes'); // Set default selection
    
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

  const Back = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Platform')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const OptionIcon = ({ option }: { option: string }) => {
    const iconColor = answer === option ? '#1A1A1A' : '#FFFFFF';
    
    switch (option) {
      case 'yes':
        return (
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
        );
      case 'no':
        return (
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.28a2 2 0 0 1 2 1.7l1.38 9a2 2 0 0 1-2 2.3H17" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
        );
      case 'free':
        return (
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M9 12l2 2 4-4" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
        );
      case 'other':
        return (
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill={iconColor}/>
          </Svg>
        );
      default:
        return null;
    }
  };

  const Pill = ({ label, value }: { label: string; value: string }) => {
    const selected = answer === value;
    return (
      <TouchableOpacity
        onPress={async () => {
          try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          } catch (e) {
            console.warn('HAPTIC error', e);
          }
          setAnswer(value);
          console.log(`🎯 OtherApps selected: ${value}`);
        }}
        activeOpacity={0.9}
        style={{ 
          height: 56, 
          borderRadius: 28, 
          alignItems: 'center', 
          justifyContent: 'center', 
          marginTop: 12, 
          backgroundColor: selected ? '#D4AF37' : '#3A3A3A', 
          borderWidth: selected ? 2 : 1, 
          borderColor: selected ? '#B8860B' : '#404040',
          flexDirection: 'row',
          paddingHorizontal: 20
        }}
      >
        <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
          <OptionIcon option={value} />
        </View>
        <Text allowFontScaling={false} style={{ color: selected ? '#1A1A1A' : '#FFFFFF', fontWeight: '700' }}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const onContinue = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      console.warn('HAPTIC error', e);
    }
    navigation.navigate('OnboardingProgress');
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={17} />
      <Back />

      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34, marginBottom: 8 }}>Have you tried other basketball training apps?</Text>
        <Text allowFontScaling={false} style={{ color: '#B8860B' }}>We'd love to know what worked for you.</Text>

        <Animated.View style={{ 
          marginTop: 40, 
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }]
        }}>
          <Pill label="Yes" value="yes" />
          <Pill label="No" value="no" />
          <Pill label="I tried free drills" value="free" />
          <Pill label="Other" value="other" />
        </Animated.View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity
          onPress={onContinue}
          disabled={!answer}
          activeOpacity={0.9}
          style={{ 
            backgroundColor: answer ? '#D4AF37' : '#3A3A3A', 
            height: 56, 
            borderRadius: 28, 
            alignItems: 'center', 
            justifyContent: 'center',
            shadowColor: answer ? '#D4AF37' : 'transparent',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8
          }}
        >
          <Text allowFontScaling={false} style={{ color: answer ? '#1A1A1A' : '#6B7280', fontWeight: '800', fontSize: 16 }}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 