import React, { useState, useRef } from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, LayoutChangeEvent, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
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

export default function CrashGoal() {
  const navigation = useNavigation<any>();
  const lineAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ CrashGoal');
    
    // Start line animation
    Animated.timing(lineAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: false,
    }).start();
    
    return () => {
      lineAnim.setValue(0);
    };
  }, []));

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('StopGoal')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const ChartCard = () => {
    const [size, setSize] = useState({ w: 0, h: 0 });
    const padding = 24;

    const onLayout = (e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      setSize({ w: width, h: height });
    };

    const gridColor = 'rgba(17,24,39,0.08)';
    const lineColor = '#EA580C'; // vibrant orange

    const contentW = Math.max(0, size.w - padding * 2);
    const contentH = Math.max(0, size.h - padding * 2);

    // Points (x in 0..1, y in 0..1 from bottom)
    const pts = [
      { xr: 0.10, yr: 0.18 }, // 1 day
      { xr: 0.50, yr: 0.52 }, // 7 days
      { xr: 0.92, yr: 0.88 }, // 30 days
    ];

    const px = (xr: number) => padding + xr * contentW;
    const py = (yr: number) => size.h - padding - yr * contentH;

    const Dot = ({ x, y }: { x: number; y: number }) => (
      <View style={{ position: 'absolute', left: x - 10, top: y - 10, width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: lineColor, shadowColor: '#EA580C', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, zIndex: 1 }} />
    );

    const Segment = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      return (
        <View
          style={{
            position: 'absolute',
            left: x1,
            top: y1,
            width: length,
            height: 5,
            backgroundColor: lineColor,
            transform: [{ rotateZ: `${angle}deg` }],
            borderRadius: 3,
            shadowColor: '#EA580C',
            shadowOpacity: 0.2,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 1 },
            zIndex: 0,
          }}
        />
      );
    };

    function cubicBezier(t: number, p0: { x: number; y: number }, p1: { x: number; y: number }, p2: { x: number; y: number }, p3: { x: number; y: number }) {
      const x =
        (1 - t) * (1 - t) * (1 - t) * p0.x +
        3 * (1 - t) * (1 - t) * t * p1.x +
        3 * (1 - t) * t * t * p2.x +
        t * t * t * p3.x;
      const y =
        (1 - t) * (1 - t) * (1 - t) * p0.y +
        3 * (1 - t) * (1 - t) * t * p1.y +
        3 * (1 - t) * t * t * p2.y +
        t * t * t * p3.y;
      return { x, y };
    }

    const renderCurve = () => {
      const p0 = { x: px(pts[0].xr), y: py(pts[0].yr) };
      const p1 = { x: px(pts[1].xr), y: py(pts[1].yr) };
      const p2 = { x: px(pts[2].xr), y: py(pts[2].yr) };

      // Control points tuned for smooth ascent
      const c01a = { x: p0.x + (p1.x - p0.x) * 0.35, y: p0.y - contentH * 0.02 };
      const c01b = { x: p0.x + (p1.x - p0.x) * 0.65, y: p1.y + contentH * 0.08 };

      const c12a = { x: p1.x + (p2.x - p1.x) * 0.25, y: p1.y - contentH * 0.08 };
      const c12b = { x: p1.x + (p2.x - p1.x) * 0.85, y: p2.y + contentH * 0.02 };

      const segments: React.ReactElement[] = [];

      let prev = p0;
      for (let t = 0.05; t <= 1.0001; t += 0.05) {
        const curr = cubicBezier(t, p0, c01a, c01b, p1);
        const animatedT = lineAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, t]
        });
        segments.push(
          <Animated.View key={`s01-${t.toFixed(2)}`}>
            <Segment x1={prev.x} y1={prev.y} x2={curr.x} y2={curr.y} />
          </Animated.View>
        );
        prev = curr;
      }

      prev = p1;
      for (let t = 0.05; t <= 1.0001; t += 0.05) {
        const curr = cubicBezier(t, p1, c12a, c12b, p2);
        segments.push(
          <Animated.View key={`s12-${t.toFixed(2)}`}>
            <Segment x1={prev.x} y1={prev.y} x2={curr.x} y2={curr.y} />
          </Animated.View>
        );
        prev = curr;
      }

      return segments;
    };

    return (
      <View style={{ borderRadius: 20, backgroundColor: '#2A2A2A', borderWidth: 1, borderColor: '#404040', padding: 16 }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800', marginBottom: 8 }}>Your progress trend</Text>
        <View style={{ height: 220, borderRadius: 16, backgroundColor: '#1A1A1A', overflow: 'hidden' }} onLayout={onLayout}>
          {size.w > 0 && (
            <>
              {/* grid */}
              <View style={{ position: 'absolute', left: padding, right: padding, top: size.h - padding, height: 1, backgroundColor: gridColor }} />
              <View style={{ position: 'absolute', left: padding, right: padding, top: size.h - padding - contentH * 0.33, height: 1, backgroundColor: gridColor }} />
              <View style={{ position: 'absolute', left: padding, right: padding, top: size.h - padding - contentH * 0.66, height: 1, backgroundColor: gridColor }} />
              {/* shaded areas */}
              <View style={{ position: 'absolute', left: padding, top: padding, bottom: padding, width: contentW * 0.33, backgroundColor: 'rgba(17,24,39,0.03)' }} />

              {/* smooth curve built from short segments */}
              {renderCurve()}

              {/* dots on top */}
              <Animated.View style={{
                opacity: lineAnim.interpolate({
                  inputRange: [0, 0.3, 1],
                  outputRange: [0, 1, 1]
                })
              }}>
                <Dot x={px(pts[0].xr)} y={py(pts[0].yr)} />
              </Animated.View>
              
              <Animated.View style={{
                opacity: lineAnim.interpolate({
                  inputRange: [0, 0.6, 1],
                  outputRange: [0, 1, 1]
                })
              }}>
                <Dot x={px(pts[1].xr)} y={py(pts[1].yr)} />
              </Animated.View>

              {/* trophy at goal */}
              <Animated.View style={{ 
                position: 'absolute', 
                left: px(pts[2].xr) - 14, 
                top: py(pts[2].yr) - 14, 
                width: 28, 
                height: 28, 
                borderRadius: 14, 
                backgroundColor: '#D4AF37', 
                alignItems: 'center', 
                justifyContent: 'center', 
                shadowColor: '#D4AF37', 
                shadowOpacity: 0.35, 
                shadowRadius: 8, 
                shadowOffset: { width: 0, height: 2 },
                opacity: lineAnim.interpolate({
                  inputRange: [0, 0.8, 1],
                  outputRange: [0, 1, 1]
                }),
                transform: [{
                  scale: lineAnim.interpolate({
                    inputRange: [0, 0.8, 1],
                    outputRange: [0, 1.2, 1]
                  })
                }]
              }}>
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 16 }}>🏆</Text>
              </Animated.View>
            </>
          )}
        </View>
        {/* x axis labels */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingHorizontal: 8 }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF' }}>1 Day</Text>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF' }}>7 Days</Text>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF' }}>30 Days</Text>
        </View>
        <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 12 }}>See improvements fast with Court AI, momentum builds quickly.</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={78} />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 60 }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'left', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>You're ready to</Text>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'left', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>crush your goal</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'left', fontSize: 16, marginTop: 8 }}>Here's what your next month can look like.</Text>

          <View style={{ height: 16 }} />
          <ChartCard />
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity 
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            requestAnimationFrame(() => {
              navigation.navigate('Thunks');
            });
          }} 
          activeOpacity={0.9} 
          style={{ 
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
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800', fontSize: 16 }}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 