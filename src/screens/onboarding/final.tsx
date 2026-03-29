import React from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, ScrollView, Animated, Dimensions } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import { generatePersonalizedPlan, UserProfile, TrainingPlan } from '../../utils/planEngine';
import { firebaseAuth, db } from '../../utils/firebase';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

// Helper function to format duration
const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}m`;
};

// SVG Icons
const BasketballIcon = ({ size = 24, color = "#D4AF37" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
    <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke={color} strokeWidth="1"/>
    <Path d="M12 2v20M2 12h20" stroke={color} strokeWidth="1"/>
  </Svg>
);

const TrophyIcon = ({ size = 24, color = "#D4AF37" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" stroke={color} strokeWidth="2"/>
    <Path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" stroke={color} strokeWidth="2"/>
    <Path d="M4 22h16" stroke={color} strokeWidth="2"/>
    <Path d="M10 14.66V17c0 .55.47 1 1.05 1h1.9c.58 0 1.05-.45 1.05-1v-2.34" stroke={color} strokeWidth="2"/>
    <Path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" stroke={color} strokeWidth="2"/>
  </Svg>
);

const ClockIcon = ({ size = 24, color = "#D4AF37" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
    <Path d="M12 6v6l4 2" stroke={color} strokeWidth="2"/>
  </Svg>
);

const TargetIcon = ({ size = 24, color = "#D4AF37" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
    <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="2"/>
    <Circle cx="12" cy="12" r="2" stroke={color} strokeWidth="2"/>
  </Svg>
);

const CheckIcon = ({ size = 24, color = "#D4AF37" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

export default function Final() {
  const navigation = useNavigation<any>();
  const { profile, ageGroup } = useAppStore();
  const [generatedPlan, setGeneratedPlan] = React.useState<TrainingPlan | null>(null);
  
  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Final');
    console.log('Profile from store:', profile);
    console.log('AgeGroup from store:', ageGroup);
    
    // Get the plan that was already generated in calculation.tsx
    const { trainingPlan } = useAppStore.getState();
    
    if (trainingPlan) {
      console.log('🎯 Using existing plan from store:', trainingPlan);
      setGeneratedPlan(trainingPlan);
    } else {
      // Fallback: generate plan if not in store
      const userProfile: UserProfile = {
        goal: profile?.goal || 'improve_shooting',
        position: profile?.position || 'guard',
        commitmentPerWeek: profile?.commitmentPerWeek || '3-4',
        ageGroup: ageGroup || 'A13_16',
        heightRange: profile?.heightRange || '5_8_to_6_2',
        weightRange: profile?.weightRange || '140_to_180',
        painPoint: profile?.painPoint || 'miss_open_shots',
        obstacle: 'motivation'
      };
      
      console.log('🎯 Creating fallback plan with profile:', userProfile);
      const plan = generatePersonalizedPlan(userProfile);
      setGeneratedPlan(plan);
      console.log('🎯 Fallback plan:', plan);
    }
    
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
    
    return undefined;
  }, [profile, ageGroup]));

  const savePlanToFirebase = async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) {
        console.log('🎯 No user logged in, plan will be saved after signup');
        return;
      }

      if (!generatedPlan) {
        console.log('🎯 No plan to save');
        return;
      }

      console.log('🎯 Saving plan to Firebase for user:', user.uid);
      
      // Save the complete plan to Firebase
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        trainingPlan: generatedPlan,
        profile: profile,
        ageGroup: ageGroup,
        updatedAt: new Date().toISOString()
      });
      
      console.log('🎯 Plan saved to Firebase successfully');
    } catch (error) {
      console.error('🎯 Error saving plan to Firebase:', error);
    }
  };

  // Function to save plan after successful signup
  const savePlanAfterSignup = async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user || !generatedPlan) {
        console.log('🎯 No user or plan to save after signup');
        return;
      }

      const { savePlanAfterSignup } = useAppStore.getState();
      await savePlanAfterSignup(user.uid, generatedPlan, profile, ageGroup);
    } catch (error) {
      console.error('🎯 Error saving plan after signup:', error);
    }
  };

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Calculation')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const PlanPreview = () => {
    if (!generatedPlan) return null;

    return (
      <Animated.View 
        style={{ 
          marginHorizontal: 24, 
          marginTop: 24, 
          marginBottom: 24,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
        }}
      >
        <View
          style={{ 
            borderRadius: 20, 
            padding: 20, 
            backgroundColor: '#1A1A1A',
            borderWidth: 2,
            borderColor: '#D4AF37',
            shadowColor: '#D4AF37', 
            shadowOffset: { width: 0, height: 8 }, 
            shadowOpacity: 0.3, 
            shadowRadius: 16, 
            elevation: 8 
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#D4AF37', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
              <BasketballIcon size={24} color="#1A1A1A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '900', fontSize: 20, marginBottom: 2 }}>Your Personalized Plan</Text>
              <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 14, fontWeight: '500' }}>Ready to transform your game!</Text>
            </View>
          </View>
          
          {/* Stats Cards */}
          <View style={{ flexDirection: 'row', marginBottom: 16 }}>
            <View style={{ flex: 1, backgroundColor: '#2A2A2A', borderRadius: 12, padding: 10, marginRight: 4, borderWidth: 1, borderColor: '#D4AF37', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <ClockIcon size={14} color="#D4AF37" />
                <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 11, marginLeft: 4, fontWeight: '600' }}>Session</Text>
              </View>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 16, textAlign: 'center', minHeight: 20 }}>{formatDuration(generatedPlan.duration)}</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: '#2A2A2A', borderRadius: 12, padding: 10, marginHorizontal: 2, borderWidth: 1, borderColor: '#D4AF37', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <TrophyIcon size={14} color="#D4AF37" />
                <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 11, marginLeft: 4, fontWeight: '600' }}>Per Week</Text>
              </View>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 16, textAlign: 'center', minHeight: 20 }}>
                {profile?.commitmentPerWeek || '3-4'}×
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: '#2A2A2A', borderRadius: 12, padding: 10, marginLeft: 4, borderWidth: 1, borderColor: '#D4AF37', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <TargetIcon size={14} color="#D4AF37" />
                <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 11, marginLeft: 4, fontWeight: '600' }}>Intensity</Text>
              </View>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 16, textTransform: 'capitalize', textAlign: 'center', minHeight: 20 }}>{generatedPlan.intensity}</Text>
            </View>
          </View>
          
          {/* Focus Areas */}
          <View style={{ marginBottom: 16 }}>
            <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '700', fontSize: 16, marginBottom: 12 }}>Training Focus</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {Object.entries(generatedPlan.focus).map(([area, percentage]) => (
                percentage > 0 && (
                  <View key={area} style={{ width: '48%', marginBottom: 8 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, textTransform: 'capitalize', fontWeight: '600' }}>
                        {area.replace(/([A-Z])/g, ' $1').trim()}
                      </Text>
                      <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '700', fontSize: 12 }}>{percentage}%</Text>
                    </View>
                    <View style={{ height: 6, backgroundColor: '#2A2A2A', borderRadius: 3, overflow: 'hidden' }}>
                      <Animated.View 
                        style={{ 
                          height: '100%', 
                          backgroundColor: '#D4AF37', 
                          width: `${percentage}%`,
                          borderRadius: 3
                        }} 
                      />
                    </View>
                  </View>
                )
              ))}
            </View>
          </View>
          
          {/* Program Duration */}
          <View style={{ marginBottom: 16 }}>
            <View style={{ backgroundColor: '#2A2A2A', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#D4AF37' }}>
              <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '800', fontSize: 24, textAlign: 'center' }}>
                Level 1
              </Text>
              <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 14, textAlign: 'center', fontWeight: '500' }}>
                Rising Star
              </Text>
            </View>
          </View>
          
          
          {/* Personal Insights - Visual Cards */}
          {generatedPlan.personalInsights && (
            <View style={{ marginBottom: 16 }}>
              <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '700', fontSize: 16, marginBottom: 12 }}>Why This Plan is Perfect for You</Text>
              
              {/* Visual Stats Grid */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 12 }}>
                {/* Height Card */}
                <View style={{ width: '48%', backgroundColor: '#2A2A2A', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#D4AF37' }}>
                  <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 24, textAlign: 'center', marginBottom: 4 }}>🏀</Text>
                  <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Height</Text>
                  <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{generatedPlan.personalInsights.heightComparison}</Text>
                </View>
                
                {/* Age Card */}
                <View style={{ width: '48%', backgroundColor: '#2A2A2A', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#D4AF37' }}>
                  <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 24, textAlign: 'center', marginBottom: 4 }}>⚡</Text>
                  <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Age</Text>
                  <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{generatedPlan.personalInsights.ageAdvantage}</Text>
                </View>
                
                {/* Position Card */}
                <View style={{ width: '48%', backgroundColor: '#2A2A2A', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#D4AF37' }}>
                  <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 24, textAlign: 'center', marginBottom: 4 }}>🎯</Text>
                  <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Position</Text>
                  <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{generatedPlan.personalInsights.positionInsight}</Text>
                </View>
                
                {/* Goal Card */}
                <View style={{ width: '48%', backgroundColor: '#2A2A2A', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#D4AF37' }}>
                  <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 24, textAlign: 'center', marginBottom: 4 }}>🎯</Text>
                  <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Goal</Text>
                  <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{generatedPlan.personalInsights.goalAlignment}</Text>
                </View>
              </View>
              
              {/* Unique Combination - Highlighted */}
              <View style={{ backgroundColor: '#D4AF37', borderRadius: 12, padding: 16, borderWidth: 2, borderColor: '#B8860B' }}>
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 16, fontWeight: '800', textAlign: 'center', marginBottom: 4 }}>🔥 1 in 1,000,000</Text>
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>This plan is literally built for YOU!</Text>
              </View>
            </View>
          )}
          
          {/* Goals Preview */}
          {generatedPlan.goals && generatedPlan.goals.length > 0 && (
            <View style={{ marginBottom: 16 }}>
              <Text allowFontScaling={false} style={{ color: '#D4AF37', fontWeight: '700', fontSize: 16, marginBottom: 12 }}>Your Goals</Text>
              {generatedPlan.goals[0].shortTerm.slice(0, 2).map((goal, index) => (
                <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#D4AF37', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <CheckIcon size={12} color="#1A1A1A" />
                  </View>
                  <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 14, flex: 1, fontWeight: '500' }}>{goal}</Text>
                </View>
              ))}
            </View>
          )}
          
          {/* Gamification Badge */}
          {generatedPlan.gamification && (
            <View style={{ 
              backgroundColor: '#2A2A2A', 
              borderRadius: 12, 
              padding: 12, 
              borderWidth: 1, 
              borderColor: '#D4AF37',
              flexDirection: 'row',
              alignItems: 'center'
            }}>
              <TrophyIcon size={20} color="#D4AF37" />
              <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 14, fontWeight: '700', marginLeft: 8 }}>
                Unlock Your Potential
              </Text>
            </View>
          )}
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <HeaderBack />

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* top success section */}
        <Animated.View 
          style={{ 
            alignItems: 'center', 
            marginTop: 88, 
            paddingHorizontal: 24,
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }}
        >
          <Animated.View 
            style={{ 
              width: 64, 
              height: 64, 
              borderRadius: 32, 
              backgroundColor: '#D4AF37', 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginBottom: 16,
              transform: [{ scale: scaleAnim }],
              shadowColor: '#D4AF37',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 8
            }}
          >
            <TrophyIcon size={32} color="#1A1A1A" />
          </Animated.View>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 24, textAlign: 'center', marginBottom: 6 }}>Amazing!</Text>
          <Text allowFontScaling={false} style={{ color: '#B8860B', fontWeight: '600', fontSize: 16, textAlign: 'center', lineHeight: 20 }}>Your personalized training plan is ready to transform your game</Text>
        </Animated.View>

        {/* Plan Preview */}
        <PlanPreview />

        {/* spacer so button sits at bottom */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* bottom continue button */}
      <Animated.View 
        style={{ 
          paddingHorizontal: 24, 
          paddingBottom: 24,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }}
      >
        <View
          style={{ 
            borderRadius: 24, 
            backgroundColor: '#D4AF37',
            shadowColor: '#D4AF37', 
            shadowOffset: { width: 0, height: 8 }, 
            shadowOpacity: 0.3, 
            shadowRadius: 16, 
            elevation: 8 
          }}
        >
          <TouchableOpacity 
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              
              // Save plan to Firebase before navigating
              await savePlanToFirebase();
              
              navigation.navigate('Signup');
            }} 
            activeOpacity={0.8} 
            style={{ height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}
          >
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800', fontSize: 16, marginRight: 8 }}>Let's get started!</Text>
            <TrophyIcon size={18} color="#1A1A1A" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
} 