import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Animated, Easing, Image } from 'react-native';
import { I18nManager } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import HoopAnimation from './HoopAnimation';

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

export default function Onboarding5() {
  const navigation = useNavigation<any>();
  const progress = useRef(new Animated.Value(0)).current;
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    
    const spin = () => {
      progress.setValue(0);
      Animated.timing(progress, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(() => spin());
    };
    spin();
    return () => progress.stopAnimation();
  }, [progress]);

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Progress');
    return undefined;
  }, []));

  const logoSize = 24;
  const knobX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, barWidth - logoSize)] });

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={22} />

      <TouchableOpacity onPress={() => navigation.navigate('OtherApps')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
        <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
      </TouchableOpacity>

      {/* Top copy like other screens */}
      <View style={{ paddingHorizontal: 24, paddingTop: 120 }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>Build your shot - the smart way</Text>
      </View>

      {/* Animation card with claim and progress */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
        <View style={{ width: '100%', borderRadius: 16, backgroundColor: '#2A2A2A', paddingVertical: 16, paddingHorizontal: 12, shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginBottom: 8 }}>Your Progress</Text>

          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
            <HoopAnimation size={240} />
          </View>

          {/* labels + progress with logo */}
          <View style={{ width: '100%', marginTop: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text allowFontScaling={false} style={{ color: '#6B7280', fontSize: 12 }}>Day 1</Text>
              <Text allowFontScaling={false} style={{ color: '#6B7280', fontSize: 12 }}>30 Days</Text>
            </View>
            <View onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)} style={{ width: '100%', height: 8, borderRadius: 999, backgroundColor: '#E5E7EB', position: 'relative', overflow: 'hidden' }}>
              <Animated.View style={{ position: 'absolute', top: -8, width: logoSize, height: logoSize, transform: [{ translateX: knobX }] }}>
                <Image source={require('../../../assets/ball_small.png')} style={{ width: logoSize, height: logoSize, borderRadius: logoSize / 2 }} resizeMode="contain" />
              </Animated.View>
            </View>
          </View>

          <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '700', textAlign: 'center', marginTop: 40 }}>
            90% of Court AI players report a dramatic boost in confidence and results within 30 days.
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity
          onPress={async () => {
            try {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            } catch (e) {
              console.warn('HAPTIC error', e);
            }
            navigation.navigate('Height');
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