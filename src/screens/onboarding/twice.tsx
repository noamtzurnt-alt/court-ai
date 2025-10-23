import React, { useRef, useEffect } from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Animated } from 'react-native';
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

export default function Twice() {
  const navigation = useNavigation<any>();
  const withoutFillAnim = useRef(new Animated.Value(0)).current;
  const withFillAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ Twice');
    
    // Start animations
    Animated.parallel([
      Animated.timing(withoutFillAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: false,
      }),
      Animated.timing(withFillAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: false,
      })
    ]).start();
    
    return () => {
      withoutFillAnim.setValue(0);
      withFillAnim.setValue(0);
    };
  }, []));


  const BarCard = () => {
    const BAR_WIDTH = 120;
    const BAR_HEIGHT = 220;
    const WITHOUT_FILL_RATIO = 0.20; // 20%
    const withoutFillHeight = Math.max(24, BAR_HEIGHT * WITHOUT_FILL_RATIO);

    return (
      <View style={{ borderRadius: 24, backgroundColor: '#2A2A2A', borderWidth: 1, borderColor: '#404040', paddingVertical: 24, paddingHorizontal: 16, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-evenly' }}>
          {/* Without Court AI */}
          <View style={{ alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800' }}>Without</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800' }}>Court AI</Text>
            <View style={{ marginTop: 12, width: BAR_WIDTH, height: BAR_HEIGHT, borderRadius: 16, backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'flex-end', position: 'relative', overflow: 'hidden' }}>
              <Animated.View style={{ 
                position: 'absolute', 
                left: 0, 
                right: 0, 
                bottom: 0, 
                height: withoutFillHeight, 
                backgroundColor: '#404040', 
                borderBottomLeftRadius: 16, 
                borderBottomRightRadius: 16, 
                alignItems: 'center', 
                justifyContent: 'center',
                transform: [{
                  translateY: withoutFillAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [withoutFillHeight, 0]
                  })
                }]
              }}>
                <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700' }}>20%</Text>
              </Animated.View>
            </View>
          </View>
          {/* With Court AI */}
          <View style={{ alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800' }}>With</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800' }}>Court AI</Text>
            <View style={{ marginTop: 12, width: BAR_WIDTH, height: BAR_HEIGHT, borderRadius: 16, backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <Animated.View style={{ 
                width: '100%', 
                height: BAR_HEIGHT, 
                backgroundColor: '#D4AF37', 
                alignItems: 'center', 
                justifyContent: 'center',
                transform: [{
                  translateY: withFillAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [BAR_HEIGHT, 0]
                  })
                }]
              }}>
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800' }}>10X</Text>
              </Animated.View>
            </View>
          </View>
        </View>
        <View style={{ marginTop: 20, alignItems: 'center' }}>
          <Text allowFontScaling={false} style={{ color: '#B8860B', fontWeight: '700' }}>Court AI keeps you consistent</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B' }}>with built-in accountability.</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={67} />
      {/* Back button - positioned lower */}
      <TouchableOpacity onPress={() => navigation.navigate('Days')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
        <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
      </TouchableOpacity>

      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <View style={{ alignSelf: 'center', width: '100%', maxWidth: 360, flex: 1, justifyContent: 'flex-end', paddingBottom: 40 }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34, marginBottom: 8 }}>Get results 10× faster</Text>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>with Court AI vs</Text>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34 }}>going solo</Text>

          <View style={{ marginTop: 40 }}>
            <BarCard />
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity 
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            requestAnimationFrame(() => {
              navigation.navigate('StopGoal');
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