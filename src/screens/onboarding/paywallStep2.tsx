import React from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Animated, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';
import { notificationService } from '../../utils/notifications';
import { restorePurchases } from '../../utils/purchases';
import * as Haptics from 'expo-haptics';

export default function PaywallStep2() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const period = route.params?.period || 'yearly';
  const [responded, setResponded] = React.useState(false);
  const [restoring, setRestoring] = React.useState(false);
  const { user } = useAuthStore();
  
  // Animation values
  const bellAnim = React.useRef(new Animated.Value(0)).current;
  const notificationAnim = React.useRef(new Animated.Value(0)).current;

  useFocusEffect(React.useCallback(() => {
    console.log('✅ PaywallStep2');
    
    // Start bell animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(bellAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
    
    // Start notification pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(notificationAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(notificationAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
    
    (async () => {
      try {
        // Initialize notification service first
        await notificationService.initialize();
        
        // Request permissions
        const status = await notificationService.requestPermissions();
        setResponded(true);
        console.log('Notification permission:', status);
        
        // If permissions granted, schedule trial reminder (no immediate notification)
        if (status) {
          // Schedule trial reminder (24 hours before trial ends)
          const trialStartDate = new Date(); // Trial starts now
          await notificationService.scheduleTrialReminder(trialStartDate);
          console.log('Trial reminder scheduled for 24 hours before end');
        }
      } catch (error) {
        console.error('Notification setup error:', error);
        setResponded(true);
      }
    })();
    return undefined;
  }, []));

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Paywall')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const onRestore = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setRestoring(true);
      const res = await restorePurchases();
      if ((res as any).ok) {
        // Update premium status in store
        useAppStore.getState().purchasePremium();
        Alert.alert('Success', 'Your purchases were restored successfully!', [
          { text: 'OK', onPress: () => navigation.navigate('Home') }
        ]);
      } else {
        Alert.alert('Restore Failed', (res as any).error || 'No previous purchases found. Please try again.');
      }
    } catch (error) {
      console.error('Restore error:', error);
      Alert.alert('Error', 'Failed to restore purchases. Please try again.');
    } finally {
      setRestoring(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <HeaderBack />

      <View style={{ position: 'absolute', right: 24, top: 60, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' }}>
        <View style={{ marginRight: -20 }}>
          <TouchableOpacity onPress={onRestore} disabled={restoring} activeOpacity={0.8} style={{ paddingHorizontal: 16, height: 40, alignItems: 'center', justifyContent: 'center', opacity: restoring ? 0.7 : 1 }}>
            {restoring && <ActivityIndicator size="small" color="#D4AF37" style={{ marginRight: 8 }} />}
            <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '600', fontSize: 14 }}>{restoring ? 'Restoring...' : 'Restore'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34, textAlign: 'center' }}>
          We'll send you{`\n`}a reminder before your{`\n`}free trial ends
        </Text>

        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 20, fontWeight: '900', textShadowColor: '#D4AF37', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }}>✓ No Payment Due Now</Text>
        </View>

        <View style={{ alignItems: 'center', marginTop: 20 }}>
          <Animated.View 
            style={{ 
              transform: [
                { 
                  rotate: bellAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['-15deg', '15deg']
                  })
                }
              ]
            }}
          >
            <View style={{ 
              width: 120, 
              height: 120, 
              borderRadius: 60, 
              backgroundColor: '#2A2A2A', 
              alignItems: 'center', 
              justifyContent: 'center',
              borderWidth: 3,
              borderColor: '#D4AF37',
              position: 'relative'
            }}>
              <Text allowFontScaling={false} style={{ fontSize: 60, color: '#D4AF37' }}>🔔</Text>
              
              {/* Notification badge */}
              <Animated.View 
                style={{ 
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: '#FF3B30',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: [
                    { 
                      scale: notificationAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.2]
                      })
                    }
                  ],
                  opacity: notificationAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1]
                  })
                }}
              >
                <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>1</Text>
              </Animated.View>
            </View>
          </Animated.View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 50 }}>
        <View style={{ alignItems: 'center', marginBottom: -90 }}>
          <Text allowFontScaling={false} style={{ color: '#B8860B' }}>Just 26.99$ per year ($2.25/mo)</Text>
        </View>
        
        <TouchableOpacity disabled={!responded} onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          navigation.navigate('PaywallStep3', { period });
        }} activeOpacity={0.9} style={{ backgroundColor: responded ? '#D4AF37' : '#9CA3AF', height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: responded ? '#D4AF37' : 'transparent', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}>
          <Text allowFontScaling={false} style={{ color: responded ? '#1A1A1A' : '#FFFFFF', fontWeight: '800', fontSize: 16 }}>Continue for FREE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}