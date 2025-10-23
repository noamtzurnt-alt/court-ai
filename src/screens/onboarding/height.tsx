import React, { useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StatusBar, ScrollView, NativeScrollEvent, NativeSyntheticEvent, Switch, Animated } from 'react-native';
import { I18nManager } from 'react-native';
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

export default function Onboarding6() {
  const navigation = useNavigation<any>();
  const [useMetric, setUseMetric] = useState(false);
  const setHeightRange = useAppStore(s => s.setHeightRange);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ Height');
    return undefined;
  }, []));

  // Layout constants
  const CONTENT_MAX_WIDTH = 360;

  // Wheel picker core
  const ITEM_HEIGHT = 40;
  const VISIBLE_COUNT = 5;
  const CONTAINER_HEIGHT = ITEM_HEIGHT * VISIBLE_COUNT;

  const onSnap = async (
    e: NativeSyntheticEvent<NativeScrollEvent>,
    dataLength: number,
    setIndex: (idx: number) => void,
    ref?: React.RefObject<ScrollView | null>
  ) => {
    const y = e.nativeEvent.contentOffset.y;
    const idx = Math.max(0, Math.min(dataLength - 1, Math.round(y / ITEM_HEIGHT)));
    setIndex(idx);
    // Remove haptics from scroll - only keep for button presses
    if (ref && ref.current) {
      ref.current.scrollTo({ y: idx * ITEM_HEIGHT, animated: true });
    }
  };

  const feetOptions = useMemo(() => [4, 5, 6, 7].map(v => `${v} ft`), []);
  const inchOptions = useMemo(() => Array.from({ length: 12 }, (_, i) => `${i} in`), []);
  const weightLbOptions = useMemo(() => Array.from({ length: 221 }, (_, i) => 80 + i).map(v => `${v} lb`), []); // 80-300

  const heightCmOptions = useMemo(() => Array.from({ length: 101 }, (_, i) => 140 + i).map(v => `${v} cm`), []); // 140-240
  const weightKgOptions = useMemo(() => Array.from({ length: 111 }, (_, i) => 40 + i).map(v => `${v} kg`), []); // 40-150

  const [feetIdx, setFeetIdx] = useState(1); // default 5 ft
  const [inchIdx, setInchIdx] = useState(6); // default 6 in
  const [weightLbIdx, setWeightLbIdx] = useState(40); // default 120 lb

  const [heightCmIdx, setHeightCmIdx] = useState(35); // default 175 cm
  const [weightKgIdx, setWeightKgIdx] = useState(35); // default 75 kg

  const feetRef = useRef<ScrollView | null>(null);
  const inchRef = useRef<ScrollView | null>(null);
  const weightLbRef = useRef<ScrollView | null>(null);
  const heightCmRef = useRef<ScrollView | null>(null);
  const weightKgRef = useRef<ScrollView | null>(null);

  const renderWheel = (
    data: string[],
    selectedIndex: number,
    onMomentumEnd: (e: NativeSyntheticEvent<NativeScrollEvent>) => void,
    keyPrefix: string,
    ref: React.RefObject<ScrollView | null>,
    width: number
  ) => (
    <View style={{ height: CONTAINER_HEIGHT, width, position: 'relative' }}>
      {/* center highlight pill behind text */}
      <View pointerEvents="none" style={{ position: 'absolute', left: 8, right: 8, top: (CONTAINER_HEIGHT - ITEM_HEIGHT) / 2, height: ITEM_HEIGHT, borderRadius: 16, backgroundColor: 'rgba(212, 175, 55, 0.15)', borderWidth: 1.5, borderColor: '#D4AF37', zIndex: 0, shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 }} />
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        contentOffset={{ y: selectedIndex * ITEM_HEIGHT, x: 0 }}
        contentContainerStyle={{ paddingVertical: (CONTAINER_HEIGHT - ITEM_HEIGHT) / 2 }}
        onMomentumScrollEnd={onMomentumEnd}
        style={{ zIndex: 1 }}
      >
        {data.map((label, idx) => (
          <View
            key={`${keyPrefix}-${idx}`}
            style={{
              height: ITEM_HEIGHT,
              alignItems: 'center',
              justifyContent: 'center',
              marginHorizontal: 6,
            }}
          >
            <View style={{
              backgroundColor: idx === selectedIndex ? 'transparent' : 'rgba(212, 175, 55, 0.08)',
              borderWidth: idx === selectedIndex ? 0 : 1,
              borderColor: idx === selectedIndex ? 'transparent' : 'rgba(212, 175, 55, 0.3)',
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 8,
              minWidth: 70,
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Text allowFontScaling={false} style={{ 
                color: idx === selectedIndex ? '#FFFFFF' : '#D4AF37', 
                fontWeight: idx === selectedIndex ? '900' : '600', 
                fontSize: idx === selectedIndex ? 20 : 15,
                textShadowColor: idx === selectedIndex ? 'rgba(0, 0, 0, 0.3)' : 'transparent',
                textShadowOffset: idx === selectedIndex ? { width: 0, height: 1 } : { width: 0, height: 0 },
                textShadowRadius: idx === selectedIndex ? 2 : 0
              }}>{label}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('OnboardingProgress')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const ModeHeaderRow = () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Text allowFontScaling={false} style={{ color: !useMetric ? '#D4AF37' : '#B8860B', fontWeight: !useMetric ? '900' : '700', fontSize: 20 }}>Imperial</Text>
      </View>
      <View style={{ width: 64, alignItems: 'center' }}>
        <Switch
          value={useMetric}
          onValueChange={setUseMetric}
          trackColor={{ false: '#404040', true: '#D4AF37' }}
          thumbColor="#FFFFFF"
          ios_backgroundColor="#404040"
          style={{ transform: [{ scaleX: 0.95 }, { scaleY: 0.95 }] }}
        />
      </View>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Text allowFontScaling={false} style={{ color: useMetric ? '#D4AF37' : '#B8860B', fontWeight: useMetric ? '900' : '700', fontSize: 20 }}>Metric</Text>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={28} />

      <HeaderBack />


      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <View style={{ alignSelf: 'center', width: '100%', maxWidth: CONTENT_MAX_WIDTH, flex: 1, justifyContent: 'center', paddingTop: 40 }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>Physical Attributes</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 8 }}>Let's measure your physical profile for optimal training.</Text>

          {/* Imperial / Metric over columns with centered switch */}
          <View style={{ marginTop: 24 }}>
            <ModeHeaderRow />
          </View>

          {/* Column headers */}
          <View style={{ marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800' }}>Height</Text>
            </View>
            <View style={{ width: 64 }} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800' }}>Weight</Text>
            </View>
          </View>

          {/* Pickers */}
          <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, alignItems: useMetric ? 'center' : 'flex-start' }}>
              {useMetric ? (
                <View>
                  {renderWheel(
                    heightCmOptions,
                    heightCmIdx,
                    (e) => onSnap(e, heightCmOptions.length, setHeightCmIdx, heightCmRef),
                    'cm',
                    heightCmRef,
                    120
                  )}
                </View>
              ) : (
                <View style={{ flexDirection: 'row' }}>
                  <View style={{ marginRight: 10 }}>
                    {renderWheel(
                      feetOptions,
                      feetIdx,
                      (e) => onSnap(e, feetOptions.length, setFeetIdx, feetRef),
                      'ft',
                      feetRef,
                      90
                    )}
                  </View>
                  {renderWheel(
                    inchOptions,
                    inchIdx,
                    (e) => onSnap(e, inchOptions.length, setInchIdx, inchRef),
                    'in',
                    inchRef,
                    90
                  )}
                </View>
              )}
            </View>

            <View style={{ width: 64 }} />

            <View style={{ flex: 1, alignItems: useMetric ? 'center' : 'flex-end' }}>
              {useMetric ? (
                renderWheel(
                  weightKgOptions,
                  weightKgIdx,
                  (e) => onSnap(e, weightKgOptions.length, setWeightKgIdx, weightKgRef),
                  'kg',
                  weightKgRef,
                  140
                )
              ) : (
                renderWheel(
                  weightLbOptions,
                  weightLbIdx,
                  (e) => onSnap(e, weightLbOptions.length, setWeightLbIdx, weightLbRef),
                  'lb',
                  weightLbRef,
                  140
                )
              )}
            </View>
          </View>
        </View>
      </View>

      {/* bottom action */}
      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            onPress={async () => {
              try {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              } catch (e) {
                console.warn('HAPTIC error', e);
              }

              Animated.sequence([
                Animated.timing(scaleAnim, {
                  toValue: 0.9,
                  duration: 50,
                  useNativeDriver: true,
                }),
                Animated.spring(scaleAnim, {
                  toValue: 1,
                  tension: 300,
                  friction: 4,
                  useNativeDriver: true,
                }),
              ]).start();

              const height = useMetric ? `${140 + heightCmIdx} cm` : `${4 + feetIdx} ft ${inchIdx} in`;
              const weight = useMetric ? `${40 + weightKgIdx} kg` : `${80 + weightLbIdx} lb`;
              console.log(`🎯 Height selected: ${height}`);
              console.log(`🎯 Weight selected: ${weight}`);
              
              // Save height range to store
              let heightRange = '5_8_to_6_2'; // default
              if (useMetric) {
                const heightCm = 140 + heightCmIdx;
                if (heightCm < 160) heightRange = 'under_5_4';
                else if (heightCm < 170) heightRange = '5_4_to_5_8';
                else if (heightCm < 180) heightRange = '5_8_to_6_2';
                else if (heightCm < 190) heightRange = '6_2_to_6_6';
                else heightRange = 'over_6_6';
              } else {
                const totalInches = (4 + feetIdx) * 12 + inchIdx;
                if (totalInches < 64) heightRange = 'under_5_4';
                else if (totalInches < 68) heightRange = '5_4_to_5_8';
                else if (totalInches < 72) heightRange = '5_8_to_6_2';
                else if (totalInches < 78) heightRange = '6_2_to_6_6';
                else heightRange = 'over_6_6';
              }
              setHeightRange(heightRange);
              console.log(`🎯 Height range saved: ${heightRange}`);
              
              requestAnimationFrame(() => {
                navigation.navigate('Born');
              });
            }}
            activeOpacity={0.9}
            style={{ backgroundColor: '#D4AF37', height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}
          >
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800', fontSize: 16 }}>Continue</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
} 