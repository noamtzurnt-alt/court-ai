import React from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { getPricingForAge } from '../../utils/pricing';
import { restorePurchases } from '../../utils/purchases';
import { notificationService } from '../../utils/notifications';
import * as Haptics from 'expo-haptics';

export default function Paywall() {
  const navigation = useNavigation<any>();
  const ageGroup = useAppStore(s => s.ageGroup);
  const pricing = getPricingForAge(ageGroup);
  const period: 'monthly' | 'yearly' = 'yearly';
  const { user } = useAuthStore();
  const [restoring, setRestoring] = React.useState(false);

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Paywall');
    
    // Initialize notifications when entering paywall
    (async () => {
      try {
        await notificationService.initialize();
        console.log('Notification service initialized for paywall');
      } catch (error) {
        console.error('Error initializing notifications in paywall:', error);
      }
    })();
    
    return undefined;
  }, []));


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

      <View style={{ position: 'absolute', right: 24, top: 60, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' }}>
        <View style={{ marginRight: -20 }}>
          <TouchableOpacity onPress={onRestore} disabled={restoring} activeOpacity={0.8} style={{ paddingHorizontal: 16, height: 40, alignItems: 'center', justifyContent: 'center', opacity: restoring ? 0.7 : 1 }}>
            {restoring && <ActivityIndicator size="small" color="#D4AF37" style={{ marginRight: 8 }} />}
            <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '600', fontSize: 14 }}>{restoring ? 'Restoring...' : 'Restore'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'flex-start', paddingTop: 100 }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34, textAlign: 'center', marginBottom: 24 }}>
          We want you to{`\n`}try Court AI for free.
        </Text>

        <Image
          source={require('../../../assets/courtai_shooter_paywall.png')}
          style={{
            width: 415,
            height: 415,
            alignSelf: 'center',
            marginTop: 20,
            marginBottom: 20,
          }}
          resizeMode="contain"
        />

        <View style={{ alignItems: 'center', marginTop: 20 }}>
          <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 20, fontWeight: '900', textShadowColor: '#D4AF37', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }}>✓ No Payment Due Now</Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 50 }}>
        <View style={{ alignItems: 'center', marginBottom: -90 }}>
          <Text allowFontScaling={false} style={{ color: '#B8860B' }}>Just 26.99$ per year ($2.25/mo)</Text>
        </View>
        
        <TouchableOpacity onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          navigation.navigate('PaywallStep2', { period });
        }} activeOpacity={0.9} style={{ backgroundColor: '#D4AF37', height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800', fontSize: 16 }}>Try for $0.00</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 