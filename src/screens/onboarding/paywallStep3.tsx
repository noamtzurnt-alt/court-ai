import React from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, Alert, ActivityIndicator, Linking } from 'react-native';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { fetchDefaultOffering, purchaseOfferingPackage, restorePurchases } from '../../utils/purchases';
import { notificationService } from '../../utils/notifications';
import * as Haptics from 'expo-haptics';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

export default function PaywallStep3() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const initialPeriod: 'monthly' | 'yearly' = route.params?.period || 'yearly';
  const [period, setPeriod] = React.useState<'monthly' | 'yearly'>(initialPeriod);
  const [offering, setOffering] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [purchasing, setPurchasing] = React.useState(false);
  const [restoring, setRestoring] = React.useState(false);
  const { user } = useAuthStore();

  useFocusEffect(React.useCallback(() => {
    console.log('✅ PaywallStep3');
    
    
    (async () => {
      try {
        setLoading(true);
        const off = await fetchDefaultOffering();
        setOffering(off);
      } finally {
        setLoading(false);
      }
    })();
    return undefined;
  }, [navigation]));

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('PaywallStep2', { period })} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const HeaderRestore = () => (
    <TouchableOpacity onPress={onRestore} disabled={restoring} activeOpacity={0.8} style={{ paddingHorizontal: 16, height: 40, alignItems: 'center', justifyContent: 'center', opacity: restoring ? 0.7 : 1 }}>
      {restoring && <ActivityIndicator size="small" color="#D4AF37" style={{ marginRight: 8 }} />}
      <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '600', fontSize: 14 }}>{restoring ? 'Restoring...' : 'Restore'}</Text>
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

  const ageGroup = useAppStore(s => s.ageGroup);
  const monthlyUSD = 9.99;
  const yearlyUSD = 26.99;
  const yearlyPerMoUSD = yearlyUSD / 12;

  const monthlyLabelFallback = `$${monthlyUSD.toFixed(2)}/mo`;
  const yearlyLabelFallback = `$${yearlyPerMoUSD.toFixed(2)}/mo`;
  const footerYearly = `3 days free, then $${yearlyUSD.toFixed(2)} per year ($${yearlyPerMoUSD.toFixed(2)}/mo)`;
  const footerMonthly = `Just $${monthlyUSD.toFixed(2)}/mo`;

  const getMonthlyTitle = () => offering?.monthly?.product?.title || 'Monthly';
  const getYearlyTitle = () => offering?.annual?.product?.title || 'Yearly';

  // Premium SVG Icons
  const LockIcon = ({ size = 24, color = "#F59E0B" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke={color} strokeWidth="2"/>
      <Path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={color} strokeWidth="2"/>
      <Path d="M12 15v-2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M8 12h8" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M8 8h8" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );

  const BellIcon = ({ size = 24, color = "#F59E0B" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke={color} strokeWidth="2"/>
      <Path d="M13.73 21a2 2 0 0 1-3.46 0" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const CrownIcon = ({ size = 24, color = "#111827" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5z" stroke={color} strokeWidth="2" fill={color}/>
      <Path d="M12 4v8" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const onStart = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setPurchasing(true);
      const which = period === 'yearly' ? 'annual' : 'monthly';
      const res = await purchaseOfferingPackage(which as any);
      if ((res as any).ok) {
        // Update premium status in store
        useAppStore.getState().purchasePremium();

        // Only yearly plan gets 3-day free trial reminder
        if (period === 'yearly') {
          try {
            // Ensure notifications are initialized (in case user skipped Step2 or app restarted)
            await notificationService.initialize();
            const trialStartDate = new Date(); // trial starts at purchase time
            await notificationService.scheduleTrialReminder(trialStartDate);
            console.log('✅ Yearly trial reminder scheduled from PaywallStep3');
          } catch (error) {
            console.error('Error scheduling yearly trial reminder:', error);
          }
        }
        
        Alert.alert('Success', 'Your subscription is active.', [
          { text: 'OK', onPress: () => navigation.navigate('Home') }
        ]);
      } else if (!(res as any).cancelled) {
        Alert.alert('Purchase failed', (res as any).error || 'Please try again.');
      }
    } finally {
      setPurchasing(false);
    }
  };

  const openPrivacyPolicy = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Linking.openURL('https://www.courtai.live/privacy');
    } catch (error) {
      console.error('Failed to open Privacy Policy:', error);
    }
  };

  const openTermsOfService = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Linking.openURL('https://www.courtai.live/terms');
    } catch (error) {
      console.error('Failed to open Terms of Service:', error);
    }
  };

  const Timeline = () => {
    const today = new Date();
    const billingDate = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
    const dateStr = billingDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    return (
      <View style={{ flexDirection: 'row', marginTop: 16 }}>
        <View style={{ width: 32, alignItems: 'center', position: 'relative' }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center' }}>
            <LockIcon size={16} color="#FFFFFF" />
          </View>
          <View style={{ width: 12, height: 130, backgroundColor: '#F59E0B', opacity: 0.6, position: 'absolute', top: 30, left: 10 }} />
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center', position: 'absolute', bottom: 120 }}>
            <BellIcon size={16} color="#FFFFFF" />
          </View>
          <View style={{ width: 12, height: 70, backgroundColor: '#9CA3AF', opacity: 0.6, position: 'absolute', bottom: -15, left: 10, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 }} />
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#D4AF37', alignItems: 'center', justifyContent: 'center', position: 'absolute', bottom: 40, zIndex: 10 }}>
            <CrownIcon size={16} color="#1A1A1A" />
          </View>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 24 }}>Today</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 2, fontSize: 16 }}>Unlock Court AI's full training features, reminders and more.</Text>

          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 24, marginTop: 12 }}>In 2 Days - Reminder</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 2, fontSize: 16 }}>We'll send you a reminder that your trial is ending soon.</Text>

          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 24, marginTop: 12 }}>In 3 Days - Billing Starts</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 2, fontSize: 16 }}>Your subscription will begin on {dateStr} unless you cancel before then.</Text>
        </View>
      </View>
    );
  };

  const Benefits = () => (
    <View style={{ marginTop: 16 }}>
      <View style={{ marginTop: 16 }}>
        <View style={{ flexDirection: 'row' }}>
          <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 19, fontWeight: '700', marginRight: 8 }}>✓</Text>
          <View style={{ flex: 1 }}>
            <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 19, fontWeight: '700' }}>Easy training planning</Text>
            <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 8, fontSize: 16, lineHeight: 21 }}>Personalized drills with just a tap - no more guessing</Text>
          </View>
        </View>
        
        <View style={{ flexDirection: 'row', marginTop: 14 }}>
          <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 19, fontWeight: '700', marginRight: 8 }}>✓</Text>
          <View style={{ flex: 1 }}>
            <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 19, fontWeight: '700' }}>Improve your skills</Text>
            <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 8, fontSize: 16, lineHeight: 21 }}>Simple structure that makes progress easy and measurable</Text>
          </View>
        </View>
        
        <View style={{ flexDirection: 'row', marginTop: 14 }}>
          <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 19, fontWeight: '700', marginRight: 8 }}>✓</Text>
          <View style={{ flex: 1 }}>
            <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 19, fontWeight: '700' }}>Track your progress</Text>
            <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 8, fontSize: 16, lineHeight: 21 }}>Smart insights and reminders that keep you motivated</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const Radio = ({ selected }: { selected: boolean }) => (
    <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#D4AF37', backgroundColor: selected ? '#D4AF37' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
      {selected ? <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12 }}>✓</Text> : null}
    </View>
  );

  const PlanCard = ({ title, price, selected, badge, onPress }: { title: string; price: string; selected?: boolean; badge?: string; onPress: () => void }) => (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={{ flex: 1, borderRadius: 16, borderWidth: 2, borderColor: selected ? '#D4AF37' : '#404040', backgroundColor: selected ? '#2A2A2A' : '#1A1A1A', padding: 16, marginHorizontal: 4, position: 'relative', minHeight: 80 }}>
      {badge ? (
        <View style={{ position: 'absolute', top: -8, left: 12, backgroundColor: '#D4AF37', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 }}>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 10, fontWeight: '600' }}>{badge}</Text>
        </View>
      ) : null}
      <Text allowFontScaling={false} style={{ color: selected ? '#D4AF37' : '#B8860B', fontSize: 16, fontWeight: '500' }}>{title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, justifyContent: 'space-between' }}>
        <Text allowFontScaling={false} style={{ color: selected ? '#FFFFFF' : '#B8860B', fontWeight: '600', fontSize: 18 }}>{price}</Text>
        <Radio selected={!!selected} />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center' }}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="small" color="#D4AF37" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <HeaderBack />
      
      {/* Loading overlay for purchase */}
      {purchasing && (
        <View style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0, 0, 0, 0.7)', 
          alignItems: 'center', 
          justifyContent: 'center', 
          zIndex: 1000 
        }}>
          <View style={{ 
            backgroundColor: '#1A1A1A', 
            padding: 24, 
            borderRadius: 16, 
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8
          }}>
            <ActivityIndicator size="large" color="#D4AF37" style={{ marginBottom: 16 }} />
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>Processing...</Text>
          </View>
        </View>
      )}

      <View style={{ paddingHorizontal: 24, paddingTop: 56, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' }}>
        <View style={{ marginRight: -20 }}>
          <HeaderRestore />
        </View>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        {/* text block */}
        <View style={{ marginTop: 50, height: 300 }}>
          {period === 'yearly' ? (
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34, textAlign: 'center' }}>Start your 3-day FREE{`\n`}trial to continue.</Text>
            </View>
          ) : (
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28, lineHeight: 34, textAlign: 'center' }}>Unlock Court AI to reach{`\n`}your goals faster.</Text>
            </View>
          )}
          {period === 'yearly' ? <Timeline /> : <Benefits />}
        </View>

        {/* plans + note consistent position */}
        <View style={{ flex: 1, justifyContent: 'flex-start', paddingTop: 125 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <PlanCard title="Monthly" price={monthlyLabelFallback} selected={period === 'monthly'} onPress={() => setPeriod('monthly')} />
            <PlanCard title="Yearly" price={yearlyLabelFallback} selected={period === 'yearly'} badge="3 DAYS FREE" onPress={() => setPeriod('yearly')} />
          </View>
          
          <View style={{ alignItems: 'center', marginTop: 16 }}>
            <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 18, fontWeight: '700', textAlign: 'center', textShadowColor: '#F59E0B', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 6 }}>{period === 'yearly' ? '✓ No Payment Due Now' : '✓ No Commitment - Cancel Anytime'}</Text>
          </View>
        </View>

      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 22 }}>
        <TouchableOpacity disabled={purchasing} onPress={onStart} activeOpacity={0.9} style={{ backgroundColor: '#D4AF37', height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', opacity: purchasing ? 0.7 : 1, shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 18 }}>{purchasing ? 'Processing…' : (period === 'yearly' ? 'Start My 3-Day Free Trial' : 'Start My Personal Training')}</Text>
        </TouchableOpacity>
        <View style={{ alignItems: 'center', marginTop: 6 }}>
          <Text allowFontScaling={false} style={{ color: '#B8860B' }}>{period === 'yearly' ? footerYearly : footerMonthly}</Text>
        </View>
        
        <View style={{ alignItems: 'center', marginTop: 16, flexDirection: 'row', justifyContent: 'center' }}>
          <TouchableOpacity onPress={openPrivacyPolicy} activeOpacity={0.7}>
            <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, textDecorationLine: 'underline' }}>Privacy Policy</Text>
          </TouchableOpacity>
          <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, marginHorizontal: 8 }}>•</Text>
          <TouchableOpacity onPress={openTermsOfService} activeOpacity={0.7}>
            <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, textDecorationLine: 'underline' }}>Terms of Use</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
} 