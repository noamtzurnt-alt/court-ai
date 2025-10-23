import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import { I18nManager } from 'react-native';

export default function HoopAnimation({ size = 220 }: { size?: number }) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 200, easing: Easing.linear, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [t]);

  const width = size;
  const height = size * 0.8;

  // Path: left-bottom → arc → hoop center
  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [-width * 0.35, width * 0.2] });
  const translateY = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [height * 0.25, -height * 0.25, -height * 0.05] });
  const rotateZ = t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '540deg'] });

  return (
    <View pointerEvents="none" style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
      {/* Hoop */}
      <View style={{ position: 'absolute', bottom: height * 0.1, width: width * 0.5, height: 6, backgroundColor: '#EF4444', borderRadius: 999 }} />
      <View style={{ position: 'absolute', bottom: height * 0.1 + 6, width: width * 0.12, height: 28, backgroundColor: '#374151', borderRadius: 8 }} />

      {/* Ball */}
      <Animated.View
        style={{
          position: 'absolute',
          width: 46,
          height: 46,
          borderRadius: 23,
          backgroundColor: '#F97316',
          transform: [{ translateX }, { translateY }, { rotateZ }],
          shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 6 },
        }}
      >
        <View style={{ position: 'absolute', width: 4, height: 46, backgroundColor: '#0B0D12', opacity: 0.25 }} />
        <View style={{ position: 'absolute', width: 46, height: 4, backgroundColor: '#0B0D12', opacity: 0.25 }} />
      </Animated.View>
    </View>
  );
} 