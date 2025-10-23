import React, { useEffect, useRef } from 'react';
import { I18nManager } from 'react-native';
import { View, Animated, Easing, Text } from 'react-native';

export type BasketballProps = {
  size?: number;
  fillColor?: string; // ball fill
  stripeColor?: string; // seams color
  showEmoji?: boolean;
};

export default function Basketball({ size = 200, fillColor = '#D4AF37', stripeColor = '#1A1A1A', showEmoji = true }: BasketballProps) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    const anim = Animated.loop(
      Animated.timing(t, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.cubic), useNativeDriver: true })
    );
    anim.start();
    return () => anim.stop();
  }, [t]);

  const translateY = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -size * 1.1, 0] });
  const translateX = t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, size * 0.22, size * 0.3, -size * 0.18, 0] });
  const rotateZ = t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '720deg'] });
  const rotateX = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-12deg', '14deg', '-10deg'] });
  const scale = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.88, 1.03] });
  const shadowScale = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.5, 1] });
  const shadowOpacity = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.22, 0.08, 0.22] });
  const opacity = t.interpolate({ inputRange: [0, 0.45, 0.5, 0.55, 1], outputRange: [1, 0.8, 0.45, 0.8, 1] });

  const trail = (lag: number) => ({
    transform: [
      { perspective: 700 },
      { translateX: Animated.multiply(translateX, new Animated.Value(lag)) },
      { translateY: Animated.multiply(translateY, new Animated.Value(lag)) },
      { rotateX },
      { rotateZ },
      { scale: Animated.multiply(scale, new Animated.Value(0.95)) },
    ],
    opacity: Animated.multiply(opacity, new Animated.Value(0.22 * lag)),
  });

  return (
    <View pointerEvents="none" style={{ width: size * 2, height: size * 1.6, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', bottom: size * 0.1, width: size * 0.9, height: size * 0.16, backgroundColor: '#000', borderRadius: size, opacity: shadowOpacity as any, transform: [{ scaleX: shadowScale as any }] }}
      />

      <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size * 0.9, height: size * 0.9, borderRadius: size, backgroundColor: fillColor }, trail(0.6) as any]} />
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size * 0.8, height: size * 0.8, borderRadius: size, backgroundColor: fillColor }, trail(0.45) as any]} />

      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: fillColor,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: opacity as any,
          transform: [{ perspective: 700 }, { translateX: translateX as any }, { translateY: translateY as any }, { rotateX: rotateX as any }, { rotateZ: rotateZ as any }, { scale: scale as any }],
          shadowColor: '#000',
          shadowOpacity: 0.18,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
        }}
      >
        <View style={{ position: 'absolute', width: size * 0.05, height: size, backgroundColor: stripeColor, opacity: 0.25 }} />
        <View style={{ position: 'absolute', width: size, height: size * 0.05, backgroundColor: stripeColor, opacity: 0.25 }} />
        {showEmoji && <Text allowFontScaling={false} style={{ color: 'rgba(26,26,26,0.9)', fontSize: size * 0.24, fontWeight: '900' }}>🏀</Text>}
      </Animated.View>
    </View>
  );
} 