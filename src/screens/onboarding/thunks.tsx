import React, { useRef } from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Svg, Path, Rect } from 'react-native-svg';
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

export default function Thunks() {
  const navigation = useNavigation<any>();
  const ringAnim = useRef(new Animated.Value(0)).current;
  const textAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const spotlightsAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ Thunks');
    
    // Start entrance animations
    Animated.sequence([
      Animated.timing(ringAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(textAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(cardAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        })
      ])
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
      cardAnim.setValue(0);
      spotlightsAnim.setValue(0);
    };
  }, []));

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('CrashGoal')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const TrustHandsIcon = ({ size = 120 }: { size?: number }) => (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Rect x="0" y="0" width="120" height="120" fill="none" />
      {/* heart above hands */}
      <Path d="M60 28 C58 24, 50 24, 50 30 C50 34, 54 37, 60 41 C66 37, 70 34, 70 30 C70 24, 62 24, 60 28 Z" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1.5" />
      {/* left hand outline */}
      <Path d="M22 68 C22 58, 34 56, 40 62 L56 78 C58.5 80.5, 58.5 84, 56 86.5 C53.5 89, 50 89, 47.5 86.5 L36 75 C33 72, 28.5 72.5, 26.5 75.5 C24.5 78.5,22 75,22 68 Z" fill="#FFFFFF" stroke="#111827" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* right hand outline */}
      <Path d="M98 68 C98 58, 86 56, 80 62 L64 78 C61.5 80.5, 61.5 84, 64 86.5 C66.5 89, 70 89, 72.5 86.5 L84 75 C87 72, 91.5 72.5, 93.5 75.5 C95.5 78.5,98 75,98 68 Z" fill="#FFFFFF" stroke="#111827" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* gentle overlap strokes to imply handshake */}
      <Path d="M46 66 L74 66" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
      <Path d="M50 71 L70 71" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
      <Path d="M54 76 L66 76" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );

  const RingWithHands = () => (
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
      {/* outer ring base */}
      <View style={{ position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: '#2A2A2A' }} />
      {/* right tint to simulate gradient */}
      <View style={{ position: 'absolute', right: 0, width: 100, height: 200, borderTopRightRadius: 100, borderBottomRightRadius: 100, backgroundColor: '#404040' }} />
      {/* inner black circle to create ring thickness */}
      <View style={{ position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center' }}>
        <TrustHandsIcon size={80} />
        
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

  const PrivacyCard = () => (
    <Animated.View style={{ 
      width: '100%', 
      marginTop: 20, 
      alignItems: 'center',
      opacity: cardAnim,
      transform: [{
        translateY: cardAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0]
        })
      }]
    }}>
      {/* small badge */}
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(212, 175, 55, 0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#D4AF37', marginBottom: -22, zIndex: 2 }}>
        <Text allowFontScaling={false} style={{ fontSize: 20 }}>🔒</Text>
      </View>
      <View style={{ width: '100%', borderRadius: 16, backgroundColor: '#2A2A2A', borderWidth: 1, borderColor: '#404040', padding: 16, alignItems: 'center' }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800' }}>Your privacy and security matter to us</Text>
        <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'center', marginTop: 6 }}>We'll always keep your personal information private and secure.</Text>
      </View>
    </Animated.View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={83} />
      <HeaderBack />


      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <View style={{ alignSelf: 'center', width: '100%', maxWidth: 360, flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 90 }}>
          <RingWithHands />

          <Animated.View style={{
            opacity: textAnim,
            transform: [{
              translateY: textAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0]
              })
            }]
          }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: '900', fontSize: 28, lineHeight: 34, marginTop: 24 }}>Thank you for trusting Court AI</Text>
            <Text allowFontScaling={false} style={{ color: '#B8860B', textAlign: 'center', marginTop: 8 }}>We'll personalize your training in seconds.</Text>
          </Animated.View>

          <PrivacyCard />
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity 
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            requestAnimationFrame(() => {
              navigation.navigate('Rate');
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