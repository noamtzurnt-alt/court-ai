import React, { useRef } from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Svg, Path, Polygon } from 'react-native-svg';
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

export default function Generate() {
  const navigation = useNavigation<any>();
  const ringAnim = useRef(new Animated.Value(0)).current;
  const textAnim = useRef(new Animated.Value(0)).current;
  const spotlightsAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ Generate');
    
    // Start entrance animations
    Animated.sequence([
      Animated.timing(ringAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(textAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
    
    // Start subtle pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(spotlightsAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(spotlightsAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        })
      ])
    ).start();
    
    return () => {
      ringAnim.setValue(0);
      textAnim.setValue(0);
      spotlightsAnim.setValue(0);
    };
  }, []));

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Rate')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const PinchHandWithStar = ({ size = 120 }: { size?: number }) => (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      {/* star above */}
      <Polygon points="60,24 64,32 73,33 66,39 68,48 60,44 52,48 54,39 47,33 56,32" fill="#D4AF37" />
      {/* simple pinch hand */}
      <Path d="M38 76 C38 66, 52 64, 58 70 L70 82 C73 85, 73 90, 70 93 C67 96, 62 96, 59 93 L50 84 C47 81, 42 81, 40 84 C38 87,38 82,38 76 Z" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M82 66 C82 58, 72 56, 66 61 L58 68" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" />
      <Path d="M86 72 C86 64, 76 62, 70 67 L60 76" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );

  const Ring = () => (
    <Animated.View style={{ 
      width: 200, 
      height: 200, 
      alignItems: 'center', 
      justifyContent: 'center',
      opacity: ringAnim,
      transform: [{
        scale: ringAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.5, 1]
        })
      }]
    }}>
      {/* outer ring base (dark gray) */}
      <View style={{ position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: '#2A2A2A' }} />
      {/* right tint to simulate gradient */}
      <View style={{ position: 'absolute', right: 0, width: 100, height: 200, borderTopRightRadius: 100, borderBottomRightRadius: 100, backgroundColor: '#404040' }} />
      {/* inner black circle */}
      <View style={{ position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center' }}>
        <PinchHandWithStar size={80} />
        
        {/* Animated white dots around the hands */}
        <Animated.View style={{ 
          position: 'absolute', 
          top: 20, 
          left: 20, 
          width: 6, 
          height: 6, 
          borderRadius: 3, 
          backgroundColor: '#D4AF37',
          opacity: spotlightsAnim.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.2, 1, 0.2]
          }),
          transform: [{
            scale: spotlightsAnim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0.5, 1.5, 0.5]
            })
          }]
        }} />
        <Animated.View style={{ 
          position: 'absolute', 
          top: 20, 
          right: 20, 
          width: 6, 
          height: 6, 
          borderRadius: 3, 
          backgroundColor: '#D4AF37',
          opacity: spotlightsAnim.interpolate({
            inputRange: [0, 0.3, 0.6, 1],
            outputRange: [0.2, 1, 0.2, 1]
          }),
          transform: [{
            scale: spotlightsAnim.interpolate({
              inputRange: [0, 0.3, 0.6, 1],
              outputRange: [0.5, 1.5, 0.5, 1.5]
            })
          }]
        }} />
        <Animated.View style={{ 
          position: 'absolute', 
          bottom: 20, 
          left: 20, 
          width: 6, 
          height: 6, 
          borderRadius: 3, 
          backgroundColor: '#D4AF37',
          opacity: spotlightsAnim.interpolate({
            inputRange: [0, 0.6, 1],
            outputRange: [0.2, 1, 0.2]
          }),
          transform: [{
            scale: spotlightsAnim.interpolate({
              inputRange: [0, 0.6, 1],
              outputRange: [0.5, 1.5, 0.5]
            })
          }]
        }} />
        <Animated.View style={{ 
          position: 'absolute', 
          bottom: 20, 
          right: 20, 
          width: 6, 
          height: 6, 
          borderRadius: 3, 
          backgroundColor: '#D4AF37',
          opacity: spotlightsAnim.interpolate({
            inputRange: [0, 0.2, 0.8, 1],
            outputRange: [0.2, 1, 0.2, 1]
          }),
          transform: [{
            scale: spotlightsAnim.interpolate({
              inputRange: [0, 0.2, 0.8, 1],
              outputRange: [0.5, 1.5, 0.5, 1.5]
            })
          }]
        }} />
        
        {/* Smaller dots in the middle */}
        <Animated.View style={{ 
          position: 'absolute', 
          top: 35, 
          left: 50, 
          width: 4, 
          height: 4, 
          borderRadius: 2, 
          backgroundColor: '#FFFFFF',
          opacity: spotlightsAnim.interpolate({
            inputRange: [0, 0.4, 1],
            outputRange: [0.1, 1, 0.1]
          }),
          transform: [{
            scale: spotlightsAnim.interpolate({
              inputRange: [0, 0.4, 1],
              outputRange: [0.3, 1.3, 0.3]
            })
          }]
        }} />
        <Animated.View style={{ 
          position: 'absolute', 
          top: 35, 
          right: 50, 
          width: 4, 
          height: 4, 
          borderRadius: 2, 
          backgroundColor: '#FFFFFF',
          opacity: spotlightsAnim.interpolate({
            inputRange: [0, 0.7, 1],
            outputRange: [0.1, 1, 0.1]
          }),
          transform: [{
            scale: spotlightsAnim.interpolate({
              inputRange: [0, 0.7, 1],
              outputRange: [0.3, 1.3, 0.3]
            })
          }]
        }} />
        <Animated.View style={{ 
          position: 'absolute', 
          bottom: 35, 
          left: 50, 
          width: 4, 
          height: 4, 
          borderRadius: 2, 
          backgroundColor: '#FFFFFF',
          opacity: spotlightsAnim.interpolate({
            inputRange: [0, 0.1, 0.9, 1],
            outputRange: [0.1, 1, 0.1, 1]
          }),
          transform: [{
            scale: spotlightsAnim.interpolate({
              inputRange: [0, 0.1, 0.9, 1],
              outputRange: [0.3, 1.3, 0.3, 1.3]
            })
          }]
        }} />
        <Animated.View style={{ 
          position: 'absolute', 
          bottom: 35, 
          right: 50, 
          width: 4, 
          height: 4, 
          borderRadius: 2, 
          backgroundColor: '#FFFFFF',
          opacity: spotlightsAnim.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.1, 1, 0.1]
          }),
          transform: [{
            scale: spotlightsAnim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0.3, 1.3, 0.3]
            })
          }]
        }} />
      </View>
      
      {/* Subtle pulse effect */}
      <Animated.View style={{
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        opacity: spotlightsAnim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.1, 0.3, 0.1]
        }),
        backgroundColor: 'rgba(212, 175, 55, 0.05)',
        transform: [{
          scale: spotlightsAnim.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [1, 1.05, 1]
          })
        }]
      }} />
    </Animated.View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={94} />
      <HeaderBack />

      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <View style={{ alignSelf: 'center', width: '100%', maxWidth: 360, flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 40 }}>
          <Ring />

          {/* all done badge */}
          <Animated.View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            marginTop: 16,
            opacity: textAnim,
            transform: [{
              translateY: textAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0]
              })
            }]
          }}>
            <Svg width="18" height="18" viewBox="0 0 18 18">
              <Path d="M3 9 L6 12 L15 3" stroke="#D4AF37" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <Path d="M9 1 C4.5 1, 1 4.5, 1 9 C1 13.5, 4.5 17, 9 17 C13.5 17, 17 13.5, 17 9 C17 4.5, 13.5 1, 9 1 Z" stroke="#D4AF37" strokeWidth="1.5" fill="rgba(212, 175, 55, 0.1)" />
            </Svg>
            <Text allowFontScaling={false} style={{ color: '#B8860B', marginLeft: 8 }}>All set!</Text>
          </Animated.View>

          <Animated.View style={{
            opacity: textAnim,
            transform: [{
              translateY: textAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0]
              })
            }]
          }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: '900', fontSize: 28, lineHeight: 34, marginTop: 12 }}>Time to generate your custom plan</Text>
            <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'center', marginTop: 8 }}>We'll tailor drills and workouts to your goals in seconds.</Text>
          </Animated.View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity 
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            requestAnimationFrame(() => {
              navigation.navigate('Calculation');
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