import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StatusBar, Alert, ActivityIndicator, Animated } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { useAuthStore } from '../store/useAuthStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { generatePersonalizedPlan, getPlanDescription, UserProfile, TrainingPlan, WeeklyWorkout } from '../utils/planEngine';
import { db } from '../utils/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import LogoHeader from '../components/LogoHeader';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

const YourPlan = () => {
  const navigation = useNavigation<any>();
  const { profile, ageGroup, isPremium, setGoal, setPosition, setHeightRange, setGender, setCommitmentPerWeek, loadUserData } = useAppStore();
  const { isDarkMode } = useDarkModeStore();
  const { user } = useAuthStore();
  const { userStats } = useTrainingStore();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGoalAnim] = useState(new Animated.Value(1));
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [currentRecommendation, setCurrentRecommendation] = useState<any>(null);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [modalAnim] = useState(new Animated.Value(0));
  
  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(30)).current;
  const [generatedPlan, setGeneratedPlan] = useState<TrainingPlan | null>(null);

  useFocusEffect(React.useCallback(() => {
    console.log('✅ YourPlan');
    
    // Load user data from Firebase if user is logged in
    if (user?.uid) {
      loadUserData(user.uid);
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
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [user?.uid, loadUserData]));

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
      <Path d="M9 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-4" stroke={color} strokeWidth="2"/>
      <Path d="M9 7l3-3 3 3" stroke={color} strokeWidth="2"/>
      <Path d="M12 4v8" stroke={color} strokeWidth="2"/>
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
    const currentPlan = generatedPlan || (profile ? generatePersonalizedPlan({
      goal: profile.goal,
      position: profile.position,
      commitmentPerWeek: profile.commitmentPerWeek,
      ageGroup: ageGroup || 'A17_25',
      heightRange: profile.heightRange,
      weightRange: profile.weightRange,
      painPoint: profile.painPoint,
      obstacle: ''
    }) : null);
    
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
                <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>
                  {ageGroup === 'U12' ? '12' :
                   ageGroup === 'A13_16' ? '15' :
                   ageGroup === 'A17_25' ? '21' :
                   ageGroup === 'A26_PLUS' ? '30' : '?'}
                </Text>
              </View>
              <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                Age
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
                <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>
                  {profile?.commitmentPerWeek === '1-2' ? '2' :
                   profile?.commitmentPerWeek === '3-4' ? '4' :
                   profile?.commitmentPerWeek === '5+' ? '6' : '?'}
                </Text>
              </View>
              <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                Days/Week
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
                <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>
                  {currentPlan ? (currentPlan.duration >= 60 ? `${Math.floor(currentPlan.duration / 60)}h` : `${currentPlan.duration}m`) : '90m'}
                </Text>
              </View>
              <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                Duration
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
                <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800' }}>
                  {currentPlan ? currentPlan.intensity.charAt(0).toUpperCase() : 'I'}
                </Text>
              </View>
              <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                Level
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  const VisualPlanOverview = () => {
    const currentPlan = generatedPlan || (profile ? generatePersonalizedPlan({
      goal: profile.goal,
      position: profile.position,
      commitmentPerWeek: profile.commitmentPerWeek,
      ageGroup: ageGroup || 'A17_25',
      heightRange: profile.heightRange,
      weightRange: profile.weightRange,
      painPoint: profile.painPoint,
      obstacle: ''
    }) : null);
    
    if (!currentPlan) return null;
    
    const workoutDays = currentPlan.weeklySchedule.filter((day: any) => day.type === 'workout').length;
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
          <View style={{ alignItems: 'center', width: 80 }}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center', marginBottom: 8, shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '900' }}>{workoutDays}</Text>
            </View>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>Workout Days</Text>
          </View>
          
          <View style={{ alignItems: 'center', width: 80 }}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center', marginBottom: 8, shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '900' }}>{currentPlan.duration}</Text>
            </View>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>Workout Time</Text>
          </View>
          
          <View style={{ alignItems: 'center', width: 80 }}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center', marginBottom: 8, shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '900' }}>{restDays}</Text>
            </View>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>Workout Days</Text>
          </View>
        </View>
      </Animated.View>
    );
  };

  const TrainingFocus = () => {
    const currentPlan = generatedPlan || (profile ? generatePersonalizedPlan({
      goal: profile.goal,
      position: profile.position,
      commitmentPerWeek: profile.commitmentPerWeek,
      ageGroup: ageGroup || 'A17_25',
      heightRange: profile.heightRange,
      weightRange: profile.weightRange,
      painPoint: profile.painPoint,
      obstacle: ''
    }) : null);
    
    if (!currentPlan || !profile) return null;
    
    const getGoalIcon = (goal: string) => {
      switch (goal) {
        case 'improve_shooting': return '🎯';
        case 'better_layups': return '🏀';
        case 'develop_stepback': return '⚡';
        case 'improve_ballHandling': return '🤾';
        case 'improve_defense': return '🛡️';
        case 'more_athletic': return '💪';
        default: return '🤾';
      }
    };

    const getGoalTitle = (goal: string) => {
      switch (goal) {
        case 'improve_shooting': return 'Improve Shooting';
        case 'better_layups': return 'Better Layups';
        case 'develop_stepback': return 'Develop Stepback';
        case 'improve_ballHandling': return 'Improve Ball Handling';
        case 'improve_defense': return 'Improve Defense';
        case 'more_athletic': return 'More Athletic';
        default: return 'Improve Ball Handling';
      }
    };

    const focus = {
      id: profile.goal,
      title: getGoalTitle(profile.goal),
      color: '#D4AF37',
      icon: getGoalIcon(profile.goal)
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
        { name: 'Ball Handling', progress: Math.round((focusData.ballHandling / maxValue) * 80) + 20, color: '#F59E0B', icon: '🤾' },
        { name: 'Defense', progress: Math.round((focusData.defense / maxValue) * 80) + 20, color: '#EF4444', icon: '🛡️' },
        { name: 'Athleticism', progress: Math.round((focusData.athleticism / maxValue) * 80) + 20, color: '#10B981', icon: '💪' },
        { name: 'Finishing', progress: Math.round(((focusData.finishing || 0) / maxValue) * 80) + 20, color: '#8B5CF6', icon: '🏃' }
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
            <Text allowFontScaling={false} style={{ fontSize: 32, marginRight: 12 }}>{focus.icon}</Text>
            <Text allowFontScaling={false} style={{ color: focus.color, fontSize: 18, fontWeight: '800' }}>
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
                <Text allowFontScaling={false} style={{ fontSize: 20, marginRight: 8 }}>{area.icon}</Text>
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
    const currentPlan = generatedPlan || (profile ? generatePersonalizedPlan({
      goal: profile.goal,
      position: profile.position,
      commitmentPerWeek: profile.commitmentPerWeek,
      ageGroup: ageGroup || 'A17_25',
      heightRange: profile.heightRange,
      weightRange: profile.weightRange,
      painPoint: profile.painPoint,
      obstacle: ''
    }) : null);
    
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
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 24, textAlign: 'center', marginBottom: 4 }}>🏀</Text>
            <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Height</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{currentPlan.personalInsights.heightComparison}</Text>
          </View>
          
          {/* Age Card */}
          <View style={{ width: '48%', backgroundColor: '#F59E0B', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: '#D97706', shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 24, textAlign: 'center', marginBottom: 4 }}>⚡</Text>
            <Text allowFontScaling={false} style={{ color: '#FEF3C7', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Age</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{currentPlan.personalInsights.ageAdvantage}</Text>
          </View>
          
          {/* Position Card */}
          <View style={{ width: '48%', backgroundColor: '#10B981', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: '#059669', shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 24, textAlign: 'center', marginBottom: 4 }}>🎯</Text>
            <Text allowFontScaling={false} style={{ color: '#D1FAE5', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Position</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{currentPlan.personalInsights.positionInsight}</Text>
          </View>
          
          {/* Goal Card */}
          <View style={{ width: '48%', backgroundColor: '#8B5CF6', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: '#7C3AED', shadowColor: '#8B5CF6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 24, textAlign: 'center', marginBottom: 4 }}>🎯</Text>
            <Text allowFontScaling={false} style={{ color: '#E0E7FF', fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 4 }}>Goal</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center', lineHeight: 14 }}>{currentPlan.personalInsights.goalAlignment}</Text>
          </View>
        </View>
        
        {/* Unique Combination - Highlighted */}
        <View style={{ backgroundColor: '#D4AF37', borderRadius: 12, padding: 16, borderWidth: 2, borderColor: '#B8860B' }}>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 16, fontWeight: '800', textAlign: 'center', marginBottom: 4 }}>🔥 1 in 1,000</Text>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600', textAlign: 'center' }}>This plan is literally built for YOU!</Text>
        </View>
      </Animated.View>
    );
  };

  const GoalSelector = () => {
    const goals = [
      { id: 'improve_shooting', title: 'Improve Shooting', color: '#D4AF37', description: 'Better accuracy and form', icon: '🎯' },
      { id: 'better_layups', title: 'Better Layups', color: '#F59E0B', description: 'Master the art of layups', icon: '🏀' },
      { id: 'develop_stepback', title: 'Develop Stepback', color: '#EF4444', description: 'Create space and score', icon: '⚡' },
      { id: 'improve_ballHandling', title: 'Improve Ball Handling', color: '#8B5CF6', description: 'Control the ball better', icon: '🤾' },
      { id: 'improve_defense', title: 'Improve Defense', color: '#10B981', description: 'Lock down opponents', icon: '🛡️' },
      { id: 'more_athletic', title: 'More Athletic', color: '#3B82F6', description: 'Build speed and power', icon: '💪' }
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
                  const getProgressRecommendation = () => {
                    if (!profile?.goal) return {
                      title: 'Change Your Focus',
                      message: `You're about to change your focus to ${goal.title}. This will create a new personalized training plan.`,
                      recommendation: 'Ready to start a new journey!'
                    };

                    const { generatePersonalizedPlan } = require('../utils/planEngine');
                    const currentPlan = generatePersonalizedPlan(profile);
                    
                    let currentGoalProgress = 0;
                    if (currentPlan && currentPlan.weeklySchedule) {
                      const workoutDaysPerWeek = currentPlan.weeklySchedule.filter((day: any) => day.type === 'workout').length;
                      const totalPossibleWorkouts = workoutDaysPerWeek * 4; // 4 weeks target
                      currentGoalProgress = Math.min(Math.round((userStats?.totalWorkouts || 0) / totalPossibleWorkouts * 100), 100);
                    } else {
                      currentGoalProgress = Math.min(Math.round((userStats?.totalWorkouts || 0) * 5), 100); // Fallback
                    }
                    
                    const currentGoalTitle = profile.goal.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
                    const newGoalTitle = goal.title;
                    
                    if (currentGoalProgress < 50) {
                      return {
                        title: 'Keep Building',
                        message: `You're ${currentGoalProgress}% through ${currentGoalTitle}`,
                        recommendation: `Complete ${currentGoalTitle} first for better results`
                      };
                    } else if (currentGoalProgress < 80) {
                      return {
                        title: 'Great Progress',
                        message: `You're ${currentGoalProgress}% through ${currentGoalTitle}`,
                        recommendation: `Finish ${currentGoalTitle} to maximize your gains`
                      };
                    } else if (currentGoalProgress < 100) {
                      return {
                        title: 'Almost Mastery',
                        message: `You're ${currentGoalProgress}% through ${currentGoalTitle}`,
                        recommendation: `Complete the final push for mastery`
                      };
                    } else {
                      return {
                        title: 'Goal Achieved',
                        message: `You've mastered ${currentGoalTitle}`,
                        recommendation: `Ready for your next challenge`
                      };
                    }
                  };

                  const recommendation = getProgressRecommendation();
                  
                  // Show custom modal instead of Alert
                  setShowRecommendationModal(true);
                  setCurrentRecommendation(recommendation);
                  setSelectedGoal(goal);
                  
                  // Animate modal in
                  Animated.parallel([
                    Animated.timing(modalAnim, {
                      toValue: 1,
                      duration: 300,
                      useNativeDriver: true,
                    }),
                    Animated.spring(modalAnim, {
                      toValue: 1,
                      tension: 100,
                      friction: 8,
                      useNativeDriver: true,
                    })
                  ]).start();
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
                transform: goal.id === profile?.goal ? [{ scale: 1.03 }] : [{ scale: 1 }]
              }}
            >
              <Text allowFontScaling={false} style={{ fontSize: 32, textAlign: 'center', marginBottom: 14 }}>
                {goal.icon}
              </Text>
              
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

  const RecommendationModal = () => {
    if (!showRecommendationModal || !currentRecommendation || !selectedGoal) return null;

    const getModalIcon = () => {
      if (currentRecommendation.title.includes('Keep Building')) return <ProgressIcon size={48} color={colors.accent} />;
      if (currentRecommendation.title.includes('Great Progress')) return <TargetIcon size={48} color={colors.accent} />;
      if (currentRecommendation.title.includes('Almost Mastery')) return <TrophyIcon size={48} color={colors.accent} />;
      if (currentRecommendation.title.includes('Goal Achieved')) return <RocketIcon size={48} color={colors.accent} />;
      return <ProgressIcon size={48} color={colors.accent} />;
    };

    const getModalColors = () => {
      return { 
        primary: colors.accent, 
        secondary: colors.accent + '20',
        background: colors.accent + '10'
      };
    };

    const modalColors = getModalColors();

    const handleConfirm = async () => {
      // Animate modal out
      Animated.timing(modalAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        setShowRecommendationModal(false);
      });
      try {
        setIsLoading(true);
        
        // Update local store with ALL onboarding data
        setGoal(selectedGoal.id);
        setPosition(profile?.position || '');
        setHeightRange(profile?.heightRange || '');
        setGender('');
        setCommitmentPerWeek(profile?.commitmentPerWeek || '');

        // Update Firebase with ALL onboarding data
        if (user) {
          const userRef = doc(db, 'users', user.uid);
          await updateDoc(userRef, {
            goal: selectedGoal.id,
            position: profile?.position || '',
            heightRange: profile?.heightRange || '',
            gender: '',
            commitmentPerWeek: profile?.commitmentPerWeek || '',
            ageGroup: ageGroup || '',
            weightRange: profile?.weightRange || '',
            painPoint: profile?.painPoint || '',
            obstacle: ''
          });
        }

        // Simulate loading time for better UX
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Generate new plan with updated profile - using ALL onboarding data
        const userProfile: UserProfile = {
          goal: selectedGoal.id,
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
        
        setIsLoading(false);
        
        Alert.alert('Success', 'Your new plan has been loaded successfully!');
      } catch (error) {
        setIsLoading(false);
        Alert.alert('Error', 'Failed to update your plan. Please try again.');
      }
    };

    return (
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        paddingHorizontal: 24
      }}>
        <Animated.View style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 32,
          padding: 40,
          width: '100%',
          maxWidth: 380,
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.4,
          shadowRadius: 24,
          elevation: 12,
          borderWidth: 2,
          borderColor: modalColors.primary,
          opacity: modalAnim,
          transform: [
            {
              scale: modalAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1],
              })
            },
            {
              translateY: modalAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              })
            }
          ]
        }}>
          {/* Animated Icon */}
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <Animated.View style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: modalColors.background,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20,
              borderWidth: 3,
              borderColor: modalColors.primary,
              shadowColor: modalColors.primary,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 8
            }}>
              {getModalIcon()}
            </Animated.View>
          </View>

          {/* Title - Bigger and more prominent */}
          <Text allowFontScaling={false} style={{
            color: colors.text,
            fontSize: 28,
            fontWeight: '900',
            textAlign: 'center',
            marginBottom: 12
          }}>
            {currentRecommendation.title}
          </Text>

          {/* Progress Bar Visual */}
          <View style={{
            backgroundColor: colors.border,
            borderRadius: 12,
            height: 8,
            marginBottom: 24,
            overflow: 'hidden'
          }}>
            <Animated.View style={{
              height: '100%',
              backgroundColor: modalColors.primary,
              borderRadius: 12,
              width: '70%' // Visual progress indicator
            }} />
        </View>
        
          {/* Recommendation - More visual */}
          <View style={{
            backgroundColor: modalColors.background,
            borderRadius: 20,
            padding: 20,
            marginBottom: 32,
            borderWidth: 2,
            borderColor: modalColors.primary + '30',
            alignItems: 'center'
          }}>
            <Text allowFontScaling={false} style={{
              color: modalColors.primary,
              fontSize: 18,
              fontWeight: '800',
              textAlign: 'center',
              lineHeight: 24
            }}>
              {currentRecommendation.recommendation}
            </Text>
          </View>

          {/* Buttons - Smaller and more balanced */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              onPress={() => {
                // Animate modal out
                Animated.timing(modalAnim, {
                  toValue: 0,
                  duration: 200,
                  useNativeDriver: true,
                }).start(() => {
                  setShowRecommendationModal(false);
                });
              }}
              style={{
                flex: 1,
                backgroundColor: colors.border,
                borderRadius: 16,
                padding: 12,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: colors.border
              }}
            >
              <Text allowFontScaling={false} style={{ 
                color: colors.text,
                fontSize: 14,
                fontWeight: '700'
              }}>
                Stay Focused
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleConfirm}
              style={{
                flex: 1,
                backgroundColor: modalColors.primary,
                borderRadius: 16,
                padding: 12,
                alignItems: 'center',
                shadowColor: modalColors.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
                borderWidth: 1,
                borderColor: modalColors.primary
              }}
            >
              <Text allowFontScaling={false} style={{
                color: '#1A1A1A',
                fontSize: 14,
                fontWeight: '700'
              }}>
                Continue
              </Text>
              </TouchableOpacity>
            </View>
        </Animated.View>
      </View>
    );
  };

  const BottomNavigation = () => (
    <View style={{ backgroundColor: colors.cardBackground, paddingHorizontal: 24, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ alignItems: 'center', flex: 1 }}>
          <HomeIcon size={20} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Progress')} style={{ alignItems: 'center', flex: 1 }}>
          <ChartIcon size={20} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Progress</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={{ alignItems: 'center', flex: 1 }}>
          <PlanIcon size={20} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Your Plan</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ alignItems: 'center', flex: 1 }}>
          <SettingsIcon size={20} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Settings</Text>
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
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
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