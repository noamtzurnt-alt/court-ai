import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StatusBar, Alert, ActivityIndicator, Animated, InteractionManager, Modal } from 'react-native';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { useAuthStore } from '../store/useAuthStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { firebaseAuth } from '../utils/firebase';
import { generatePersonalizedPlan, getPlanDescription, UserProfile, TrainingPlan, WeeklyWorkout } from '../utils/planEngine';
import { db } from '../utils/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import LogoHeader from '../components/LogoHeader';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

// Helper function to format duration (same as Home.tsx)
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

const YourPlan = () => {
  const navigation = useNavigation<any>();
  const { profile, ageGroup, isPremium, setGoal, setPosition, setHeightRange, setGender, setCommitmentPerWeek, loadUserData, trainingPlan, setTrainingPlan } = useAppStore();
  const { isDarkMode } = useDarkModeStore();
  const { user } = useAuthStore();
  const { userStats } = useTrainingStore();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGoalAnim] = useState(new Animated.Value(1));
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [currentRecommendation, setCurrentRecommendation] = useState<any>(null);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [modalAnim] = useState(new Animated.Value(0));
  const route = useRoute<any>();
  const scrollRef = React.useRef<ScrollView>(null);
  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(30)).current;
  const [generatedPlan, setGeneratedPlan] = useState<TrainingPlan | null>(null);

  useFocusEffect(React.useCallback(() => {
    // Start animations only – avoid heavy reloads on focus to prevent loops
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300, // Even faster animation
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300, // Even faster animation
        useNativeDriver: true,
      }),
    ]).start();
    
    // Don't run any heavy operations - let the UI be completely responsive
    return undefined;
  }, []));

  // If navigated with openGoalSelector, scroll to bottom where the goal selector resides
  React.useEffect(() => {
    if (route?.params?.openGoalSelector) {
      setTimeout(() => {
        try { scrollRef.current?.scrollToEnd({ animated: true }); } catch {}
      }, 300);
    }
  }, [route?.params?.openGoalSelector]);

  const getThemeColors = () => {
    return {
      background: '#1A1A1A',
      cardBackground: '#2A2A2A',
      text: '#FFFFFF',
      secondaryText: '#B8860B',
      border: '#404040',
      accent: '#D4AF37',
      accentSecondary: '#F59E0B'
    };
  };

  const colors = getThemeColors();

  // SVG Icons
  const BasketballIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" fill={color}/>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill={color}/>
      <Path d="M12 2v20M2 12h20" stroke="#1A1A1A" strokeWidth="1"/>
    </Svg>
  );

  // Additional small icons (to avoid using keyboard emojis)
  const ShieldIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2l9 4v6c0 5.5-3.9 10.7-9 12C6.9 22.7 3 17.5 3 12V6l9-4z" fill={color}/>
    </Svg>
  );

  const MuscleIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 14c2 0 3-1 4-3 1-2 2-3 4-3s3 1 4 3 2 3 4 3v3c-2 0-3-1-4-3-1-2-2-3-4-3s-3 1-4 3-2 3-4 3v-3z" fill={color}/>
    </Svg>
  );

  const SprintIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M13 2l-2 4 3 2-2 4 3 2-2 4M3 13h6M1 17h6M5 9h6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );

  const TargetIconTiny = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="5" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="1.8" fill={color}/>
    </Svg>
  );

  const FireIcon = ({ size = 18, color = '#1A1A1A' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color}/>
      <Path d="M12 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#FF6B35"/>
    </Svg>
  );

  // Helper: map goal/focus names to SVG icons (no keyboard emojis)
  const renderIconForKey = (key: string, size = 24, color = '#FFFFFF') => {
    switch (key) {
      case 'improve_shooting':
      case 'Shooting':
      case 'Finishing':
      case 'Goal':
        return <TargetIconTiny size={size} color={color} />;
      case 'better_layups':
      case 'Ball Handling':
      case 'improve_ballHandling':
      case 'improve_ball_handling':
      case 'Height':
        return <BasketballIcon size={size} color={color} />;
      case 'develop_stepback':
      case 'Athleticism':
        return <SprintIcon size={size} color={color} />;
      case 'improve_defense':
      case 'Defense':
      case 'Position':
        return <ShieldIcon size={size} color={color} />;
      case 'become_more_athletic':
      case 'more_athletic':
        return <MuscleIcon size={size} color={color} />;
      case 'Age':
        return <ClockIcon size={size} color={color} />;
      default:
        return <TargetIconTiny size={size} color={color} />;
    }
  };

  const TargetIconSmall = ({ size = 12, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const HomeIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke={color} strokeWidth="2"/>
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const ChartIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 20V10" stroke={color} strokeWidth="2"/>
      <Path d="M12 20V4" stroke={color} strokeWidth="2"/>
      <Path d="M6 20v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const PlanIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={color} strokeWidth="2"/>
      <Path d="M14 2v6h6" stroke={color} strokeWidth="2"/>
      <Path d="M16 13H8" stroke={color} strokeWidth="2"/>
      <Path d="M16 17H8" stroke={color} strokeWidth="2"/>
      <Path d="M10 9H8" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const SettingsIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2"/>
      <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  // Recommendation Modal Icons
  const WarningIcon = ({ size = 24, color = '#F59E0B' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 9v4" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M12 17h.01" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const ProgressIcon = ({ size = 24, color = '#3B82F6' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 6v6l4 2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );

  const TargetIcon = ({ size = 24, color = '#EF4444' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const TrophyIcon = ({ size = 24, color = '#10B981' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" stroke={color} strokeWidth="2"/>
      <Path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M4 11h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3z" stroke={color} strokeWidth="2"/>
      <Path d="M10 14v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const ClockIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2"/>
      <Path d="M12 7v5l4 2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );

  const RocketIcon = ({ size = 24, color = '#8B5CF6' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4.5 16.5c-1.5 1.5-1.5 4 0 5.5s4 1.5 5.5 0L12 20l-7.5-3.5z" stroke={color} strokeWidth="2"/>
      <Path d="M12 20l7.5-3.5c1.5-1.5 1.5-4 0-5.5s-4-1.5-5.5 0L12 20z" stroke={color} strokeWidth="2"/>
      <Path d="M12 4L9 7l3 3 3-3-3-3z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const Header = () => (
    <LogoHeader
      title="Court AI"
      showBackButton={true}
      onBackPress={() => navigation.goBack()}
    />
  );

  const PlanOverview = () => {
    let currentPlan = trainingPlan || generatedPlan;
    
    // If no plan available, generate one from profile
    if (!currentPlan && profile) {
      currentPlan = generatePersonalizedPlan({
        goal: profile.goal,
        position: profile.position,
        commitmentPerWeek: profile.commitmentPerWeek,
        ageGroup: ageGroup || 'A17_25',
        heightRange: profile.heightRange,
        weightRange: profile.weightRange,
        painPoint: profile.painPoint,
        obstacle: ''
      });
    }
    
    return (
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        margin: 16,
        marginBottom: 8
      }}>
        {/* Hero Section with Gradient Background */}
        <View style={{
          backgroundColor: '#8B5CF6',
          borderRadius: 24,
          padding: 32,
          marginBottom: 20,
          shadowColor: '#8B5CF6',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.4,
          shadowRadius: 20,
          elevation: 12,
          borderWidth: 2,
          borderColor: '#A855F7'
        }}>
          <Text allowFontScaling={false} style={{ 
            color: '#FFFFFF', 
            fontSize: 32, 
            fontWeight: '900', 
            marginBottom: 8, 
            textAlign: 'center',
            textShadowColor: 'rgba(0,0,0,0.3)',
            textShadowOffset: { width: 0, height: 3 },
            textShadowRadius: 6
          }}>
            Your Training Plan
          </Text>
          
          <Text allowFontScaling={false} style={{ 
            color: '#E0E7FF', 
            fontSize: 16, 
            textAlign: 'center',
            marginBottom: 24,
            fontWeight: '500'
          }}>
            Personalized for your goals and schedule
          </Text>
          
          {/* Stats Grid */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ alignItems: 'center', flex: 1 }}>
              <View style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 8,
                borderWidth: 2,
                borderColor: 'rgba(255,255,255,0.3)'
              }}>
                <TargetIconTiny size={20} color={'#FFFFFF'} />
              </View>
              <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                {ageGroup === 'U12' ? 'Age: 12 or younger' :
                 ageGroup === 'A13_16' ? 'Age: 13–16' :
                 ageGroup === 'A17_25' ? 'Age: 17–25' :
                 ageGroup === 'A26_PLUS' ? 'Age: 26 or older' : 'Age'}
              </Text>
            </View>
            
            <View style={{ alignItems: 'center', flex: 1 }}>
              <View style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 8,
                borderWidth: 2,
                borderColor: 'rgba(255,255,255,0.3)'
              }}>
                <SprintIcon size={20} color={'#FFFFFF'} />
              </View>
              <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                {profile?.commitmentPerWeek === '1-2' ? '1–2 days/week' :
                 profile?.commitmentPerWeek === '3-4' ? '3–4 days/week' :
                 profile?.commitmentPerWeek === '5+' ? '5+ days/week' : 'Days/Week'}
              </Text>
            </View>
            
            <View style={{ alignItems: 'center', flex: 1 }}>
              <View style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 8,
                borderWidth: 2,
                borderColor: 'rgba(255,255,255,0.3)'
              }}>
                <ClockIcon size={20} color={'#FFFFFF'} />
              </View>
              <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                {currentPlan ? formatDuration(currentPlan.duration) : 'Duration'}
              </Text>
            </View>
            
            <View style={{ alignItems: 'center', flex: 1 }}>
              <View style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 8,
                borderWidth: 2,
                borderColor: 'rgba(255,255,255,0.3)'
              }}>
                <MuscleIcon size={20} color={'#FFFFFF'} />
              </View>
              <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                Intensity: {currentPlan ? currentPlan.intensity : '—'}
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  const VisualPlanOverview = () => {
    // Use the training plan from store first, then fallback to generated plan
    let currentPlan = trainingPlan || generatedPlan;
    
    // If no plan available, try to generate one from profile (same as PlanOverview)
    if (!currentPlan && profile) {
      currentPlan = generatePersonalizedPlan({
        goal: profile.goal,
        position: profile.position,
        commitmentPerWeek: profile.commitmentPerWeek,
        ageGroup: ageGroup || 'A17_25',
        heightRange: profile.heightRange,
        weightRange: profile.weightRange,
        painPoint: profile.painPoint,
        obstacle: ''
      });
      // Save the generated plan to state so it persists
      if (currentPlan) {
        setGeneratedPlan(currentPlan);
      }
    }
    
    // Only show error if we still don't have a plan and no profile
    if (!currentPlan) {
      return (
        <Animated.View style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
          backgroundColor: colors.cardBackground,
          borderRadius: 20,
          padding: 24,
          margin: 16,
          borderWidth: 2,
          borderColor: '#D4AF37',
          alignItems: 'center'
        }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 20, textAlign: 'center' }}>
            Training Stats
          </Text>
          
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, textAlign: 'center', marginBottom: 20 }}>
            Please complete your profile to generate a training plan
          </Text>
          
          <TouchableOpacity
            onPress={async () => {
              try {
                setIsLoading(true);
                if (firebaseAuth.currentUser) {
                  await loadUserData(firebaseAuth.currentUser.uid);
                  // After loading, try to generate plan again
                  if (profile) {
                    const newPlan = generatePersonalizedPlan({
                      goal: profile.goal,
                      position: profile.position,
                      commitmentPerWeek: profile.commitmentPerWeek,
                      ageGroup: ageGroup || 'A17_25',
                      heightRange: profile.heightRange,
                      weightRange: profile.weightRange,
                      painPoint: profile.painPoint,
                      obstacle: ''
                    });
                    if (newPlan) {
                      setGeneratedPlan(newPlan);
                    }
                  }
                }
                setIsLoading(false);
              } catch (error) {
                console.error('Error refreshing data:', error);
                setIsLoading(false);
              }
            }}
            style={{
              backgroundColor: colors.accent,
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center'
            }}
          >
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 16, fontWeight: '700', marginRight: 8 }}>
              Refresh
            </Text>
            <Svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <Path d="M23 4v6h-6" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <Path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </Svg>
          </TouchableOpacity>
        </Animated.View>
      );
    }
    
    // Get workout days from profile commitment, not from generated schedule
    const getWorkoutDaysFromCommitment = (commitment: string) => {
      switch (commitment) {
        case '1-2': return 2;
        case '3-4': return 4;
        case '5+': return 6; // 5+ means 5-6 days
        default: return 4;
      }
    };
    
    const workoutDays = profile?.commitmentPerWeek ? getWorkoutDaysFromCommitment(profile.commitmentPerWeek) : 4;
    const restDays = 7 - workoutDays;
    
    return (
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        backgroundColor: colors.cardBackground,
        borderRadius: 20,
        padding: 24,
        margin: 16,
        borderWidth: 2,
        borderColor: '#D4AF37'
      }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 20, textAlign: 'center' }}>
          Training Stats
        </Text>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 }}>
            <View style={{ alignItems: 'center', width: 92 }}>
              <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center', marginBottom: 8, shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: '#2563EB' }}>
                <SprintIcon size={28} color={'#FFFFFF'} />
              </View>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center' }}>{workoutDays} workout days</Text>
            </View>
          
            <View style={{ alignItems: 'center', width: 92 }}>
              <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center', marginBottom: 8, shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: '#D97706' }}>
                <ClockIcon size={28} color={'#FFFFFF'} />
              </View>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center' }}>{currentPlan ? formatDuration(currentPlan.duration) : 'Duration'}</Text>
            </View>
          
            <View style={{ alignItems: 'center', width: 92 }}>
              <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center', marginBottom: 8, shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: '#059669' }}>
                <ShieldIcon size={28} color={'#FFFFFF'} />
              </View>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center' }}>{restDays} rest days</Text>
            </View>
        </View>
      </Animated.View>
    );
  };

  const TrainingFocus = () => {
    let currentPlan = trainingPlan || generatedPlan;
    
    // If no plan available, generate one from profile
    if (!currentPlan && profile) {
      currentPlan = generatePersonalizedPlan({
        goal: profile.goal,
        position: profile.position,
        commitmentPerWeek: profile.commitmentPerWeek,
        ageGroup: ageGroup || 'A17_25',
        heightRange: profile.heightRange,
        weightRange: profile.weightRange,
        painPoint: profile.painPoint,
        obstacle: ''
      });
    }
    
    if (!currentPlan || !profile) return null;
    
    // noisy logs removed
    
    const getGoalIcon = (goal: string) => {
      switch (goal) {
        case 'improve_shooting': return '🎯';
        case 'better_layups': return '🏀';
        case 'develop_stepback': return '⚡';
        case 'improve_ball_handling': return '🤾';
        case 'improve_ballHandling': return '🤾';
        case 'improve_defense': return '🛡️';
        case 'become_more_athletic': return '💪';
        case 'more_athletic': return '💪';
        default: return '🤾';
      }
    };

    const getGoalTitle = (goal: string) => {
      switch (goal) {
        case 'improve_shooting': return 'Improve Shooting';
        case 'better_layups': return 'Better Layups';
        case 'develop_stepback': return 'Develop Stepback';
        case 'improve_ball_handling': return 'Improve Ball Handling';
        case 'improve_ballHandling': return 'Improve Ball Handling';
        case 'improve_defense': return 'Improve Defense';
        case 'become_more_athletic': return 'More Athletic';
        case 'more_athletic': return 'More Athletic';
        default: 
          console.log('🎯 getGoalTitle - unknown goal, returning default');
          return 'Improve Ball Handling';
      }
    };

    const focus = {
      id: profile.goal,
      title: getGoalTitle(profile.goal),
      color: '#D4AF37'
    };

    const getFocusAreas = () => {
      if (!currentPlan || !currentPlan.focus) {
        return [
          { name: 'Shooting', progress: 45, color: '#D4AF37', icon: '🎯' },
          { name: 'Ball Handling', progress: 35, color: '#F59E0B', icon: '🏀' },
          { name: 'Defense', progress: 25, color: '#EF4444', icon: '🛡️' },
          { name: 'Athleticism', progress: 20, color: '#10B981', icon: '💪' },
          { name: 'Conditioning', progress: 15, color: '#8B5CF6', icon: '🏃' }
        ];
      }

      const focusData = currentPlan.focus;
      // Calculate relative percentages without forcing to 100%
      const maxValue = Math.max(focusData.shooting, focusData.ballHandling, focusData.defense, focusData.athleticism, focusData.finishing || 0);
      
      return [
        { name: 'Shooting', progress: Math.round((focusData.shooting / maxValue) * 80) + 20, color: '#D4AF37', icon: '🎯' },
        { name: 'Ball Handling', progress: Math.round((focusData.ballHandling / maxValue) * 80) + 20, color: '#8B5CF6', icon: '🤾' },
        { name: 'Defense', progress: Math.round((focusData.defense / maxValue) * 80) + 20, color: '#10B981', icon: '🛡️' },
        { name: 'Athleticism', progress: Math.round((focusData.athleticism / maxValue) * 80) + 20, color: '#06B6D4', icon: '💪' },
        { name: 'Finishing', progress: Math.round(((focusData.finishing || 0) / maxValue) * 80) + 20, color: '#F59E0B', icon: '🏃' }
      ];
    };

    const focusAreas = getFocusAreas();

    return (
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        backgroundColor: colors.cardBackground,
        borderRadius: 24,
        padding: 24,
        margin: 16,
        borderWidth: 3,
        borderColor: '#D4AF37',
        shadowColor: '#D4AF37',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8
      }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 22, fontWeight: '800', marginBottom: 20, textAlign: 'center' }}>
          Training Focus
        </Text>
        
        {/* Current Focus */}
        <View style={{
          backgroundColor: focus.color + '30',
          borderRadius: 16,
          padding: 20,
          alignItems: 'center',
          marginBottom: 20,
          borderWidth: 3,
          borderColor: focus.color,
          shadowColor: focus.color,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.4,
          shadowRadius: 12,
          elevation: 6
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            {renderIconForKey(profile.goal, 28, focus.color)}
            <Text allowFontScaling={false} style={{ color: focus.color, fontSize: 18, fontWeight: '800', marginLeft: 10 }}>
              {focus.title}
            </Text>
          </View>
        </View>

        {/* Focus Areas */}
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 16, textAlign: 'center' }}>
          Focus Areas
        </Text>
        
        {focusAreas.map((area, index) => (
          <View key={index} style={{ marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ marginRight: 8 }}>
                  {renderIconForKey(area.name, 20, area.color)}
                </View>
                <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{area.name}</Text>
              </View>
              <Text allowFontScaling={false} style={{ color: area.color, fontSize: 16, fontWeight: '700' }}>{area.progress}%</Text>
            </View>
            
            <View style={{
              backgroundColor: colors.border,
              borderRadius: 8,
              height: 12,
              overflow: 'hidden',
              shadowColor: area.color,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 2
            }}>
              <Animated.View style={{
                backgroundColor: area.color,
                height: '100%',
                width: `${area.progress}%`,
                borderRadius: 8,
                shadowColor: area.color,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 3
              }} />
            </View>
          </View>
        ))}
      </Animated.View>
    );
  };


  const PersonalInsights = () => {
    let currentPlan = trainingPlan || generatedPlan;
    
    // If no plan available, generate one from profile
    if (!currentPlan && profile) {
      currentPlan = generatePersonalizedPlan({
        goal: profile.goal,
        position: profile.position,
        commitmentPerWeek: profile.commitmentPerWeek,
        ageGroup: ageGroup || 'A17_25',
        heightRange: profile.heightRange,
        weightRange: profile.weightRange,
        painPoint: profile.painPoint,
        obstacle: ''
      });
    }
    
    if (!currentPlan || !currentPlan.personalInsights) return null;

    return (
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        backgroundColor: colors.cardBackground,
        borderRadius: 20,
        padding: 24,
        margin: 16,
        borderWidth: 2,
        borderColor: '#D4AF37'
      }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 20, textAlign: 'center' }}>
          Why This Plan is Perfect for You
        </Text>
        
        {/* Visual Stats Grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 }}>
          {/* Height Card */}
          <View style={{ width: '48%', backgroundColor: '#3B82F6', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: '#2563EB', shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <View style={{ alignItems: 'center', marginBottom: 4 }}>{renderIconForKey('Height', 24, '#FFFFFF')}</View>
            <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Height</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{currentPlan.personalInsights.heightComparison}</Text>
          </View>
          
          {/* Age Card */}
          <View style={{ width: '48%', backgroundColor: '#F59E0B', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: '#D97706', shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <View style={{ alignItems: 'center', marginBottom: 4 }}>{renderIconForKey('Age', 24, '#FFFFFF')}</View>
            <Text allowFontScaling={false} style={{ color: '#FEF3C7', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Age</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{currentPlan.personalInsights.ageAdvantage}</Text>
          </View>
          
          {/* Position Card */}
          <View style={{ width: '48%', backgroundColor: '#10B981', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: '#059669', shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <View style={{ alignItems: 'center', marginBottom: 4 }}>{renderIconForKey('Position', 24, '#FFFFFF')}</View>
            <Text allowFontScaling={false} style={{ color: '#D1FAE5', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Position</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{currentPlan.personalInsights.positionInsight}</Text>
          </View>
          
          {/* Goal Card */}
          <View style={{ width: '48%', backgroundColor: '#8B5CF6', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: '#7C3AED', shadowColor: '#8B5CF6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <View style={{ alignItems: 'center', marginBottom: 4 }}>{renderIconForKey('Goal', 24, '#FFFFFF')}</View>
            <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Goal</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{currentPlan.personalInsights.goalAlignment}</Text>
          </View>
        </View>
        
        {/* Unique Combination - Highlighted */}
        <View style={{ backgroundColor: '#D4AF37', borderRadius: 12, padding: 16, borderWidth: 2, borderColor: '#B8860B', alignItems: 'center' }}>
          <View style={{ marginBottom: 6 }}>
            <FireIcon size={22} color={'#1A1A1A'} />
          </View>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 16, fontWeight: '800', textAlign: 'center', marginBottom: 2 }}>1 in 1,000,000</Text>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>This plan is literally built for YOU!</Text>
        </View>
      </Animated.View>
    );
  };

  const GoalSelector = () => {
    // noisy logs removed
    
    const goals = [
      { id: 'improve_shooting', title: 'Improve Shooting', color: '#D4AF37', description: 'Better accuracy and form', icon: '🎯' },
      { id: 'better_layups', title: 'Better Layups', color: '#F59E0B', description: 'Master the art of layups', icon: '🏀' },
      { id: 'develop_stepback', title: 'Develop Stepback', color: '#EF4444', description: 'Create space and score', icon: '⚡' },
      { id: 'improve_ball_handling', title: 'Improve Ball Handling', color: '#8B5CF6', description: 'Control the ball better', icon: '🤾' },
      { id: 'improve_defense', title: 'Improve Defense', color: '#10B981', description: 'Lock down opponents', icon: '🛡️' },
      { id: 'become_more_athletic', title: 'More Athletic', color: '#3B82F6', description: 'Build speed and power', icon: '💪' }
    ];
    
    return (
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        backgroundColor: colors.cardBackground,
        borderRadius: 20,
        padding: 24,
        margin: 16,
        borderWidth: 2,
        borderColor: '#D4AF37'
      }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 20, textAlign: 'center' }}>
          Choose Your Focus
        </Text>
        
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {goals.map((goal) => (
            <TouchableOpacity
              key={goal.id}
              onPress={() => {
                if (goal.id !== profile?.goal) {
                  const proceed = async () => {
                    try {
                      setIsLoading(true);
                      // keep all previous onboarding selections, only change goal
                      setGoal(goal.id);
                      setPosition(profile?.position || '');
                      setHeightRange(profile?.heightRange || '');
                      setGender('');
                      setCommitmentPerWeek(profile?.commitmentPerWeek || '');
                      if (user) {
                        const userRef = doc(db, 'users', user.uid);
                        await updateDoc(userRef, {
                          goal: goal.id,
                          position: profile?.position || '',
                          heightRange: profile?.heightRange || '',
                          gender: '',
                          commitmentPerWeek: profile?.commitmentPerWeek || '',
                          ageGroup: ageGroup || '',
                          weightRange: profile?.weightRange || '',
                          painPoint: profile?.painPoint || '',
                          obstacle: '',
                          // keep nested profile in sync so that loaders reading profile reflect new goal
                          profile: {
                            ...(profile || {}),
                            goal: goal.id,
                            position: profile?.position || '',
                            heightRange: profile?.heightRange || ''
                          }
                        });
                      }
                      const userProfile: UserProfile = {
                        goal: goal.id,
                        position: profile?.position || '',
                        commitmentPerWeek: profile?.commitmentPerWeek || '',
                        ageGroup: ageGroup || '',
                        heightRange: profile?.heightRange || '',
                        weightRange: profile?.weightRange || '',
                        painPoint: profile?.painPoint || '',
                        obstacle: ''
                      };
                      const newPlan = generatePersonalizedPlan(userProfile);
                      setGeneratedPlan(newPlan);
                      setTrainingPlan(newPlan); // persist globally and to Firebase
                      if (user?.uid) {
                        // reload to ensure consistency
                        await loadUserData(user.uid);
                      }
                      setIsLoading(false);
                      Alert.alert('Updated', `Your goal has been changed to ${goal.title}.`);
                    } catch (e) {
                      setIsLoading(false);
                      Alert.alert('Error', 'Failed updating plan. Please try again.');
                    }
                  };
                  // Always confirm with goal name
                  setCurrentRecommendation({
                    type: 'warning',
                    title: 'Change Focus?',
                    message: `Are you sure you want to change your goal to ${goal.title}?`,
                    icon: '🎯',
                    actions: [
                      { text: 'No', onPress: () => setCurrentRecommendation(null) },
                      { text: 'Yes', onPress: () => { setCurrentRecommendation(null); proceed(); } }
                    ]
                  });
                  setShowRecommendationModal(true);
                } else {
                  // Same goal selected, just add animation feedback
                  Animated.sequence([
                    Animated.timing(selectedGoalAnim, {
                      toValue: 0.95,
                      duration: 100,
                      useNativeDriver: true,
                    }),
                    Animated.timing(selectedGoalAnim, {
                      toValue: 1,
                      duration: 100,
                      useNativeDriver: true,
                    }),
                  ]).start();
                }
              }}
              style={{
                width: '48%',
                backgroundColor: goal.id === profile?.goal ? goal.color + '50' : goal.color + '25',
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
                borderWidth: goal.id === profile?.goal ? 3 : 2,
                borderColor: goal.id === profile?.goal ? goal.color : goal.color + '90',
                shadowColor: goal.id === profile?.goal ? goal.color : goal.color,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: goal.id === profile?.goal ? 0.7 : 0.4,
                shadowRadius: 10,
                elevation: goal.id === profile?.goal ? 6 : 3,
                transform: goal.id === profile?.goal ? [{ scale: 1.05 }] : [{ scale: 1 }]
              }}
            >
              {goal.id === profile?.goal && (
                <View style={{ position: 'absolute', top: 10, right: 10, backgroundColor: '#1A1A1A', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, borderWidth: 1, borderColor: '#FFFFFF20' }}>
                  <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>Current</Text>
                </View>
              )}
              <View style={{ alignItems: 'center', marginBottom: 14 }}>
                {renderIconForKey(goal.id, 28, '#FFFFFF')}
              </View>
              
              <Text allowFontScaling={false} style={{
                color: goal.id === profile?.goal ? '#FFFFFF' : goal.color,
                fontSize: 16,
                fontWeight: '900',
                textAlign: 'center',
                marginBottom: 6,
                textShadowColor: goal.id === profile?.goal ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.2)',
                textShadowOffset: { width: 0, height: 2 },
                textShadowRadius: 3
              }}>
                {goal.title}
              </Text>
              
              <Text allowFontScaling={false} style={{
                color: goal.id === profile?.goal ? '#FFFFFF' : colors.secondaryText,
                fontSize: 12,
                textAlign: 'center',
                lineHeight: 16,
                fontWeight: '700',
                textShadowColor: goal.id === profile?.goal ? 'rgba(0,0,0,0.3)' : 'transparent',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 2
              }}>
                {goal.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>
    );
  };

  // Premium Focus Change Icon
  const FocusChangePremiumIcon = ({ size = 28, color = "#FFFFFF" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
      <Path d="M12 2l2 4-2 4-2-4 2-4z" fill={color}/>
      <Path d="M12 18l2 4-2 4-2-4 2-4z" fill={color}/>
      <Path d="M2 12l4 2-4 2-4-2 4-2z" fill={color}/>
      <Path d="M22 12l4 2-4 2-4-2 4-2z" fill={color}/>
    </Svg>
  );

  const RecommendationModal = () => {
    if (!showRecommendationModal || !currentRecommendation) return null;

    return (
      <Modal
        transparent={true}
        visible={showRecommendationModal}
        animationType="fade"
        onRequestClose={() => setShowRecommendationModal(false)}
      >
        <View style={{ 
          flex: 1, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          justifyContent: 'center', 
          alignItems: 'center',
          paddingHorizontal: 24
        }}>
          <View style={{
            backgroundColor: colors.cardBackground,
            borderRadius: 20,
            padding: 28,
            width: '100%',
            maxWidth: 400,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 12,
            borderWidth: 3,
            borderColor: colors.accent
          }}>
            {/* Header */}
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <View style={{ 
                width: 60, 
                height: 60, 
                borderRadius: 30, 
                backgroundColor: colors.accent,
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: 16,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4
              }}>
                <FocusChangePremiumIcon size={28} color="#FFFFFF" />
              </View>
              
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8, textAlign: 'center' }}>
                Change Focus?
              </Text>
              
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, textAlign: 'center', lineHeight: 22 }}>
                You haven't finished your current goal yet. Are you sure you want to change your focus?
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <TouchableOpacity
                onPress={() => {
                  setShowRecommendationModal(false);
                  setCurrentRecommendation(null);
                }}
                style={{
                  flex: 1,
                  backgroundColor: colors.border,
                  borderRadius: 16,
                  paddingVertical: 16,
                  alignItems: 'center',
                  borderWidth: 2,
                  borderColor: colors.border
                }}
              >
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                  Keep Current Goal
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => {
                  setShowRecommendationModal(false);
                  if (currentRecommendation.actions && currentRecommendation.actions[1]) {
                    currentRecommendation.actions[1].onPress();
                  }
                }}
                style={{
                  flex: 1,
                  backgroundColor: colors.accent,
                  borderRadius: 16,
                  paddingVertical: 16,
                  alignItems: 'center',
                  borderWidth: 2,
                  borderColor: colors.accent,
                  shadowColor: colors.accent,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 4
                }}
              >
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                  Change Focus
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const BottomNavigation = () => (
    <View style={{ backgroundColor: colors.cardBackground, paddingHorizontal: 24, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ alignItems: 'center', flex: 1 }}>
          <HomeIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Progress')} style={{ alignItems: 'center', flex: 1 }}>
          <ChartIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Progress</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={{ alignItems: 'center', flex: 1 }}>
          <PlanIcon size={20} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Your Plan</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ alignItems: 'center', flex: 1 }}>
          <SettingsIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Settings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Training')} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 16 }}>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 20, fontWeight: '600' }}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView ref={scrollRef} style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <PlanOverview />
        <VisualPlanOverview />
        <TrainingFocus />
        <PersonalInsights />
        <GoalSelector />
      </ScrollView>
      
      <BottomNavigation />
      
      {/* Recommendation Modal */}
      <RecommendationModal />
      
      {/* Loading Overlay */}
      {isLoading && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <View style={{
            backgroundColor: colors.cardBackground,
            borderRadius: 20,
            padding: 40,
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8
          }}>
            <ActivityIndicator size="large" color={colors.accent} style={{ marginBottom: 20 }} />
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 8 }}>
              Calculating New Plan
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>
              Please wait while we create your personalized training plan...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default YourPlan;