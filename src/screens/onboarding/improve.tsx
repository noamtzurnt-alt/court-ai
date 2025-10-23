import React from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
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

export default function Onboarding10() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const painPoint: string | undefined = route?.params?.painPoint;
  const setPainPointStore = useAppStore(s => s.setPainPoint);

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Improve');
    // Save painPoint to store when screen loads
    if (painPoint) {
      setPainPointStore(painPoint);
      console.log(`🎯 Pain point saved to store: ${painPoint}`);
    }
    return undefined;
  }, [painPoint, setPainPointStore]));

  const goalPhrase = (pp?: string) => {
    switch (pp) {
      case 'miss_open_shots':
        return 'shooting consistency';
      case 'tire_quickly':
        return 'energy and conditioning';
      case 'lose_the_ball':
        return 'ball handling and control';
      case 'crowd_stress':
        return 'confidence under pressure';
      default:
        return 'your top goal';
    }
  };

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Preblom')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={50} />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center', alignItems: 'center' }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>We've got your back</Text>

        <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: '900', fontSize: 22, marginTop: 12 }}>Improve your</Text>
        <Text allowFontScaling={false} style={{ color: '#D4AF37', textAlign: 'center', fontWeight: '900', fontSize: 22, marginTop: 4 }}>{goalPhrase(painPoint)}</Text>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: '900', fontSize: 22, marginTop: 4 }}>with smart tracking</Text>

        <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'center', marginTop: 16, maxWidth: 320 }}>
          90% of Court AI players report achieving their goal with Court AI - it's absolutely possible for you too.
        </Text>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            console.log(`🎯 Pain point confirmed: ${painPoint}`);
            requestAnimationFrame(() => {
              navigation.navigate('Position');
            });
          }}
          activeOpacity={0.9}
          style={{ backgroundColor: '#D4AF37', height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}
        >
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800', fontSize: 16 }}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 