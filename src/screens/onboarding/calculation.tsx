import React from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import { generatePersonalizedPlan, UserProfile, TrainingPlan } from '../../utils/planEngine';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

export default function Calculation() {
  const navigation = useNavigation<any>();
  const { profile, ageGroup } = useAppStore();
  const [percent, setPercent] = React.useState(0);
  const [isAnimating, setIsAnimating] = React.useState(true);
  const [generatedPlan, setGeneratedPlan] = React.useState<TrainingPlan | null>(null);

  useFocusEffect(React.useCallback(() => {
    const generateAndSavePlan = async () => {
      console.log('✅ Calculation');
      console.log('Profile from store:', profile);
      console.log('AgeGroup from store:', ageGroup);
      
      // Generate plan based on REAL onboarding answers from store
      const userProfile: UserProfile = {
        goal: profile?.goal || 'improve_shooting',
        position: profile?.position || 'guard',
        commitmentPerWeek: profile?.commitmentPerWeek || '3-4',
        ageGroup: ageGroup || 'A13_16',
        heightRange: profile?.heightRange || '5_8_to_6_2',
        weightRange: profile?.weightRange || '140_to_180',
        painPoint: profile?.painPoint || 'miss_open_shots',
        obstacle: 'motivation' // Default obstacle
      };
      
      console.log('🎯 Creating plan with profile:', userProfile);
      const plan = generatePersonalizedPlan(userProfile);
      setGeneratedPlan(plan);
      console.log('🎯 Generated plan:', plan);
      
      // Save the generated plan to store immediately (temporary for this session)
      const { setTrainingPlan } = useAppStore.getState();
      setTrainingPlan(plan);
      console.log('🎯 Plan saved to store (temporary)');
      
      // Also save to AsyncStorage for persistence during onboarding
      try {
        await AsyncStorage.setItem('tempGeneratedPlan', JSON.stringify(plan));
        console.log('🎯 Plan saved to AsyncStorage');
      } catch (error) {
        console.error('Error saving plan to AsyncStorage:', error);
      }
    };

    generateAndSavePlan();
    return undefined;
  }, [profile, ageGroup]));


  React.useEffect(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    if (!isAnimating) return;
    
    let mounted = true;
    const id = setInterval(() => {
      setPercent(prev => {
        if (!mounted || !isAnimating) return prev;
        if (prev >= 100) return 100;
        return prev + 1;
      });
    }, 35);
    return () => { mounted = false; clearInterval(id); };
  }, [isAnimating]);

  React.useEffect(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    if (percent >= 100 && isAnimating) {
      const t = setTimeout(() => navigation.navigate('Final'), 400);
      return () => clearTimeout(t);
    }
  }, [percent, navigation, isAnimating]);

  const checks = [20, 40, 60, 80, 95];
  
  const getDynamicItems = () => {
    if (!generatedPlan) {
      return [
        'Shooting reps for today',
        'Conditioning minutes',
        'Ball-handling focus',
        'Recovery guidance',
        'Skill priority score',
      ];
    }
    
    const items = [];
    const focus = generatedPlan.focus;
    
    // Add items based on plan focus
    if (focus.shooting > 0) {
      items.push(`${focus.shooting}% Shooting practice`);
    }
    if (focus.ballHandling > 0) {
      items.push(`${focus.ballHandling}% Ball handling drills`);
    }
    if (focus.finishing > 0) {
      items.push(`${focus.finishing}% Finishing moves`);
    }
    if (focus.defense > 0) {
      items.push(`${focus.defense}% Defensive training`);
    }
    if (focus.athleticism > 0) {
      items.push(`${focus.athleticism}% Athletic conditioning`);
    }
    
    // Add plan features
    if (generatedPlan.gamification) {
      items.push('Gamification elements');
    }
    if (generatedPlan.guidance !== 'basic') {
      items.push(`${generatedPlan.guidance} guidance level`);
    }
    
    return items.slice(0, 5); // Limit to 5 items
  };
  
  const items = getDynamicItems();

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={100} />

      {/* Back button */}
      <TouchableOpacity onPress={() => {
        setIsAnimating(false);
        navigation.navigate('Generate');
      }} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
        <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
      </TouchableOpacity>

      <View style={{ flex: 1, paddingHorizontal: 24, alignItems: 'center', paddingTop: 60 }}>
        <View style={{ width: '100%', maxWidth: 360, alignItems: 'center', flex: 1, justifyContent: 'flex-end', paddingBottom: 210 }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 40 }}>{percent}%</Text>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 22, textAlign: 'center', marginTop: 8 }}>We're preparing everything for you</Text>

          {/* progress bar */}
          <View style={{ width: '100%', marginTop: 16 }}>
            <View style={{ height: 8, backgroundColor: '#404040', borderRadius: 8, overflow: 'hidden' }}>
              <View style={{ width: `${percent}%`, height: '100%', backgroundColor: '#D4AF37' }} />
            </View>
          </View>

          <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 28 }}>
            {generatedPlan ? 
              `Creating your ${generatedPlan.duration}-minute, ${profile?.commitmentPerWeek || '3-4'}-day plan…` : 
              'Customizing your training plan…'
            }
          </Text>

          {/* checklist card */}
          <View style={{ width: '100%', backgroundColor: '#2A2A2A', borderRadius: 16, padding: 16, marginTop: 35, borderWidth: 1, borderColor: '#404040' }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800', marginBottom: 8 }}>
              {generatedPlan ? 
                `Your personalized ${generatedPlan.intensity}-intensity plan` : 
                'Daily recommendations for'
              }
            </Text>
            {items.map((label, idx) => {
              const threshold = checks[idx] ?? 1000;
              const done = percent >= threshold;
              return (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 4 }}>
                  <Text allowFontScaling={false} style={{ width: 20, textAlign: 'center', color: done ? '#D4AF37' : '#B8860B' }}>{done ? '✔︎' : '•'}</Text>
                  <Text allowFontScaling={false} style={{ color: done ? '#FFFFFF' : '#B8860B' }}>{label}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
} 