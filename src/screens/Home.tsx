import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Image, Alert, Animated, Modal, InteractionManager, Dimensions } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { firebaseAuth, db } from '../utils/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import LogoHeader from '../components/LogoHeader';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import AchievementIcon from '../../assets/icons/achievement.svg';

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

export default function Home() {
  const navigation = useNavigation<any>();
  const { userStats, initialize, calculateStreak } = useTrainingStore();
  const { profile, trainingPlan, streak, xp, isPremium, restDays, getWorkoutStatus, updateWorkoutSchedule, setTrainingPlan, loadUserData, setProfile, setAgeGroup } = useAppStore();
  const { isDarkMode } = useDarkModeStore();
  
  // State for interactive date selection
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [showOptions, setShowOptions] = React.useState(false);
  const [optionsPosition, setOptionsPosition] = React.useState({ x: 0, y: 0 });
  const [forceUpdate, setForceUpdate] = React.useState(0);
  const [localSchedule, setLocalSchedule] = React.useState<{[key: string]: 'workout' | 'rest' | 'missed' | 'completed'}>({});
  const [tempWeekSchedule, setTempWeekSchedule] = React.useState<{[key: string]: 'workout' | 'rest' | 'missed' | 'completed'}>({});
  const [initialWeekSchedule, setInitialWeekSchedule] = React.useState<{[key: string]: 'workout' | 'rest' | 'missed' | 'completed'}>({});
  const [showScheduleEditor, setShowScheduleEditor] = React.useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  // Keep horizontal scroll position stable when opening options
  const scrollViewRef = React.useRef<ScrollView>(null);
  const scrollOffsetXRef = React.useRef(0);
  
  // Cache the current week dates once so they don't change/flicker on re-renders
  const [weekDates] = React.useState<Date[]>(() => {
    const today = new Date();
    const todayDay = today.getDay(); // 0 = Sunday
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - todayDay); // Sunday of this week
    
    const arr: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      arr.push(date);
    }
    return arr;
  });
  
  // Cache today's meta data (used for highlight & scroll logic)
  const [weekMeta] = React.useState(() => {
    const today = new Date();
    const todayDay = today.getDay();
    return { today, todayDay };
  });
  
  // State for achievements modal
  const [showAchievementsModal, setShowAchievementsModal] = React.useState(false);
  // State for rest day activities modal
  const [showRestDayModal, setShowRestDayModal] = React.useState(false);
  // State for test streak toggle
  const [testStreakToggle, setTestStreakToggle] = React.useState(false);
  
  useFocusEffect(
    React.useCallback(() => {
      const initializeHome = async () => {
        try {
          // 1) Load local schedule from storage
          await loadLocalSchedule();

          // 2) Reload user data to get latest workout status from Firebase
          if (firebaseAuth.currentUser) {
            try {
              await loadUserData(firebaseAuth.currentUser.uid);
            } catch {
              // Silently fail if offline
            }
          }

          // 3) Update streak based on workout history
          const updateStreakFromWorkouts = () => {
            const newStreak = calculateStreak();
            if (newStreak !== (userStats?.currentStreak || 1)) {
              if (firebaseAuth.currentUser) {
                updateDoc(doc(db, 'users', firebaseAuth.currentUser.uid), {
                  currentStreak: newStreak
                });
              }
            }
          };

          updateStreakFromWorkouts();

          // 4) Also update streak based on daily login (lastOpenDate)
          await updateStreak();

          // Force a single re-render after all data is ready
          setForceUpdate(prev => prev + 1);
        } catch (error) {
          console.error('Error initializing Home screen:', error);
        }
      };

      // Fire and forget – the UI stays responsive while data loads
      initializeHome();
    }, [calculateStreak, loadUserData, userStats?.currentStreak])
  );

  // Force re-render when training plan changes
  React.useEffect(() => {
    console.log('🔄 Training plan changed, forcing re-render');
    setForceUpdate(prev => prev + 1);
  }, [trainingPlan]);

  const loadLocalSchedule = async () => {
    try {
      const saved = await AsyncStorage.getItem('localSchedule');
      if (saved) {
        const parsed = JSON.parse(saved);
        setLocalSchedule(parsed);
      }
    } catch (error) {
      console.error('Error loading local schedule:', error);
    }
  };

  const saveLocalSchedule = async (schedule: {[key: string]: 'workout' | 'rest' | 'missed' | 'completed'}) => {
    try {
      await AsyncStorage.setItem('localSchedule', JSON.stringify(schedule));
    } catch (error) {
      console.error('Error saving local schedule:', error);
    }
  };


  const updateStreak = async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) return;

      const currentStats = useTrainingStore.getState().userStats;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const lastOpen = currentStats?.lastOpenDate ? new Date(currentStats.lastOpenDate) : null;
      if (lastOpen) lastOpen.setHours(0, 0, 0, 0);

      // If already counted for today, do nothing
      if (lastOpen && lastOpen.getTime() === today.getTime()) {
        return;
      }

      let newStreak = currentStats?.currentStreak || 1;
      let reset = false;

      if (!lastOpen) {
        // First time opening the app - start with streak of 1
        newStreak = 1;
      } else {
        const diffDays = Math.floor((today.getTime() - lastOpen.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          // Consecutive day → increment streak
          newStreak = (currentStats?.currentStreak || 0) + 1;
        } else if (diffDays > 1) {
          // Missed a day → reset to 1
          newStreak = 1;
          reset = true;
        } else if (diffDays === 0) {
          // Same day - keep current streak (shouldn't happen due to early return, but just in case)
          newStreak = currentStats?.currentStreak || 1;
        }
      }

      // Always update lastOpenDate to today
      await updateDoc(doc(db, 'users', user.uid), {
        currentStreak: newStreak,
        longestStreak: Math.max(currentStats?.longestStreak || 0, newStreak),
        lastOpenDate: new Date()
      });

      // Reload user stats to reflect changes
      await useTrainingStore.getState().loadUserStats();

      // Show streak reset message if reset happened
      if (reset) {
        Alert.alert(
          'Streak Reset! 🔥',
          'You missed a day, but don\'t worry! Your streak has been reset to 1. Keep going to build it back up!',
          [{ text: 'Got it!', style: 'default' }]
        );
      }
    } catch (error) {
      console.error('Error updating streak:', error);
    }
  };

  const showRestDayActivities = () => {
    setShowRestDayModal(true);
  };

  const handleTestOnboarding = async () => {
    try {
      console.log('🧪 Starting test onboarding simulation...');
      
      // Toggle streak between 1 and 13
      setTestStreakToggle(!testStreakToggle);
      const newStreak = testStreakToggle ? 1 : 13;
      
      Alert.alert('Test Started', `Generating test data...\nStreak: ${newStreak}`);
      
      // Generate random test data
      const testGoals = ['improve_shooting', 'better_layups', 'develop_stepback', 'improve_ball_handling', 'improve_defense', 'become_more_athletic'];
      const testPositions = ['guard', 'forward', 'center'];
      const testCommitments = ['1-2', '3-4', '5+'];
      const testAgeGroups = ['U12', 'A13_16', 'A17_25', 'A26_PLUS'];
      const testHeightRanges = ['5_4_to_5_8', '5_8_to_6_2', '6_2_to_6_6', '6_6_plus'];
      const testWeightRanges = ['120_to_160', '160_to_200', '200_to_240', '240_plus'];
      const testPainPoints = ['miss_open_shots', 'struggle_with_layups', 'poor_ball_handling', 'weak_defense', 'lack_athleticism'];
      
      // Randomly select test values
      const randomGoal = testGoals[Math.floor(Math.random() * testGoals.length)];
      const randomPosition = testPositions[Math.floor(Math.random() * testPositions.length)];
      const randomCommitment = testCommitments[Math.floor(Math.random() * testCommitments.length)];
      const randomAgeGroup = testAgeGroups[Math.floor(Math.random() * testAgeGroups.length)];
      const randomHeightRange = testHeightRanges[Math.floor(Math.random() * testHeightRanges.length)];
      const randomWeightRange = testWeightRanges[Math.floor(Math.random() * testWeightRanges.length)];
      const randomPainPoint = testPainPoints[Math.floor(Math.random() * testPainPoints.length)];
      
      console.log('🧪 Test data:', {
        goal: randomGoal,
        position: randomPosition,
        commitment: randomCommitment,
        ageGroup: randomAgeGroup,
        heightRange: randomHeightRange,
        weightRange: randomWeightRange,
        painPoint: randomPainPoint
      });
      
      // Update the store with test data
      await setProfile({
        goal: randomGoal as any,
        position: randomPosition as any,
        commitmentPerWeek: randomCommitment as any,
        heightRange: randomHeightRange as any,
        weightRange: randomWeightRange as any,
        painPoint: randomPainPoint as any,
        ageRange: '13-16' as any,
        level: 'beginner' as any,
        createdAt: new Date().toISOString()
      });
      
      await setAgeGroup(randomAgeGroup as any);
      
      // Generate and set the training plan
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      const testProfile = {
        goal: randomGoal,
        position: randomPosition,
        commitmentPerWeek: randomCommitment,
        ageGroup: randomAgeGroup,
        heightRange: randomHeightRange,
        weightRange: randomWeightRange,
        painPoint: randomPainPoint,
        obstacle: 'motivation'
      };
      
      const testPlan = generatePersonalizedPlan(testProfile);
      await setTrainingPlan(testPlan);
      
      // Set some test user stats
      const testUserStats = {
        currentStreak: Math.floor(Math.random() * 10) + 1,
        longestStreak: Math.floor(Math.random() * 20) + 5,
        totalWorkouts: Math.floor(Math.random() * 50) + 10,
        totalTimeSpent: Math.floor(Math.random() * 2000) + 500,
        totalPoints: Math.floor(Math.random() * 5000) + 1000,
        lastWorkoutDate: new Date().toISOString(),
        completedShootingDrills: Math.floor(Math.random() * 20),
        completedDribblingDrills: Math.floor(Math.random() * 15),
        completedDefenseDrills: Math.floor(Math.random() * 10)
      };
      
      // Update user stats in Firebase if user is logged in and online
      if (firebaseAuth.currentUser) {
        try {
          await updateDoc(doc(db, 'users', firebaseAuth.currentUser.uid), {
            ...testUserStats,
            profile: testProfile,
            trainingPlan: testPlan
          });
          console.log('🧪 Test data saved to Firebase');
        } catch (firebaseError) {
          console.warn('🧪 Firebase offline - test data saved locally only:', firebaseError);
        }
      }
      
      console.log('🧪 Test onboarding completed! Generated plan:', testPlan);
      
      // Get workout days for display
      const workoutDays = testPlan.weeklySchedule.filter((d: any) => d.type === 'workout');
      const restDays = testPlan.weeklySchedule.filter((d: any) => d.type === 'rest');
      
      // Format focus areas
      const focusAreas = Object.entries(testPlan.focus)
        .filter(([key, value]) => (value as number) > 0)
        .map(([key, value]) => `${key}: ${value}%`)
        .join(', ');
      
      // Format weekly schedule
      const weeklySchedule = testPlan.weeklySchedule.map((day: any, index: number) => {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const emoji = day.type === 'workout' ? '🏃‍♂️' : '😴';
        return `${dayNames[index]}: ${emoji} ${day.type}`;
      }).join('\n');
      
      // Show detailed success message
      Alert.alert(
        'Test Plan Generated! 🧪',
        `🎯 GOAL: ${randomGoal.replace(/_/g, ' ').toUpperCase()}\n` +
        `🏀 POSITION: ${randomPosition.toUpperCase()}\n` +
        `📅 COMMITMENT: ${randomCommitment} days/week\n` +
        `👤 AGE: ${randomAgeGroup.replace('_', '-')}\n` +
        `⏱️ DURATION: ${testPlan.duration} minutes\n` +
        `💪 INTENSITY: ${testPlan.intensity}\n\n` +
        `📊 FOCUS AREAS:\n${focusAreas}\n\n` +
        `📅 WEEKLY SCHEDULE:\n${weeklySchedule}\n\n` +
        `🏃‍♂️ WORKOUT DAYS: ${workoutDays.length}\n` +
        `😴 REST DAYS: ${restDays.length}`,
        [{ text: 'Amazing! Let\'s Train! 🚀', style: 'default' }]
      );
      
      console.log('🧪 Test completed successfully!');
      
    } catch (error) {
      console.error('Error in test onboarding:', error);
      Alert.alert('Error', 'Failed to load test data. Please try again.');
    }
  };

  const Header = () => (
    <LogoHeader 
      title="Court AI"
      rightElement={
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity 
            onPress={() => setShowAchievementsModal(true)}
            style={{ 
              backgroundColor: colors.accent, 
              borderRadius: 16, 
              paddingHorizontal: 3, 
              paddingVertical: 0, 
              flexDirection: 'row', 
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
              elevation: 2,
              marginRight: 8,
              minWidth: 20
            }}
          >
            <AchievementIcon size={34} color="#F59E0B" />
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 14, marginLeft: 4, marginTop: 6, textAlign: 'left', position: 'relative', left: -6 }}>
              {testStreakToggle ? 13 : (userStats?.currentStreak || streak || 1)}
            </Text>
        </TouchableOpacity>
          
          
        </View>
      }
    />
  );

  const DateSelector = () => {
    const { today, todayDay } = weekMeta;
    const dates = weekDates;

    // Calculate item width so that exactly 5 days are fully visible on screen
    const screenWidth = Dimensions.get('window').width;
    const containerHorizontalPadding = 24; // padding of outer container View
    const visibleWidth = screenWidth - containerHorizontalPadding * 2;
    const dayItemWidth = visibleWidth / 5;

    // Initial horizontal offset so that:
    // - Sunday–Thursday: show Sunday–Thursday (x=0)
    // - Friday/Saturday: start from Tuesday–Saturday (scroll right by 2 days)
    const initialScrollX = (todayDay === 5 || todayDay === 6) ? 2 * dayItemWidth : 0;
    const hasSetInitialOffsetRef = React.useRef(false);
    
    // We only want to apply the initial offset on the very first render of this
    // component. On subsequent re-renders (for example when opening the
    // Workout/Rest picker), we keep the user's current scroll position.
    const scrollViewProps: any = {
      ref: scrollViewRef,
      horizontal: true,
      showsHorizontalScrollIndicator: false,
      contentContainerStyle: { paddingHorizontal: 0 },
      scrollEventThrottle: 16,
      onScroll: (event: any) => {
        scrollOffsetXRef.current = event.nativeEvent.contentOffset.x;
      }
    };
    
    if (!hasSetInitialOffsetRef.current) {
      scrollViewProps.contentOffset = { x: initialScrollX, y: 0 };
      hasSetInitialOffsetRef.current = true;
    }
    
    return (
      <View style={{ paddingHorizontal: 24, marginBottom: 8 }}>
        <ScrollView {...scrollViewProps}>
          {dates.map((date, index) => {
            const isToday = date.toDateString() === today.toDateString();
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const dayName = dayNames[date.getDay()];
            const workoutStatus = getLocalWorkoutStatus(date);
            const statusColor = getWorkoutStatusColor(workoutStatus);
            const dayNumber = date.getDate();
            
            return (
              <TouchableOpacity 
                key={index} 
                style={{ alignItems: 'center', width: dayItemWidth }}
                onPress={(event) => handleDatePress(date, event)}
              >
                {/* Outer golden border for today */}
                <View style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  borderWidth: isToday ? 2.5 : 0,
                  borderColor: isToday ? colors.accent : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 4
                }}>
                  <View style={{ 
                    width: 50, 
                    height: 50, 
                    borderRadius: 25, 
                    backgroundColor: workoutStatus !== 'completed' && workoutStatus !== 'workout' && workoutStatus !== 'rest' && workoutStatus !== 'missed'
                        ? (isToday ? '#FFFFFF' : 'transparent')
                        : statusColor,
                    borderWidth: isToday ? 3 : 1,
                    borderColor: isToday ? statusColor : colors.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: isToday ? statusColor : 'transparent',
                    shadowOffset: { width: 0, height: isToday ? 4 : 2 },
                    shadowOpacity: isToday ? 0.5 : 0,
                    shadowRadius: isToday ? 8 : 4,
                    elevation: isToday ? 8 : 0
                  }}>
                    {/* Day number - main display */}
                    <Text allowFontScaling={false} style={{ 
                      color: (isToday || workoutStatus === 'completed' || workoutStatus === 'workout' || workoutStatus === 'rest' || workoutStatus === 'missed')
                        ? '#FFFFFF'
                        : '#1A1A1A', 
                      fontWeight: '700', 
                      fontSize: 18 
                    }}>
                      {dayNumber}
                    </Text>
                    {/* Day name - smaller text below */}
                    <Text allowFontScaling={false} style={{ 
                      color: (isToday || workoutStatus === 'completed' || workoutStatus === 'workout' || workoutStatus === 'rest' || workoutStatus === 'missed')
                        ? '#FFFFFF'
                        : '#1A1A1A', 
                      fontWeight: '500', 
                      fontSize: 9,
                      marginTop: -2
                    }}>
                      {dayName}
                    </Text>
                  </View>
                </View>
                {/* Workout status indicator */}
                <View style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: statusColor,
                  marginTop: 2
                }} />
                <Text allowFontScaling={false} style={{
                  color: statusColor,
                  fontSize: 10,
                  fontWeight: '500',
                  marginTop: 2
                }}>
                  {getWorkoutStatusText(workoutStatus)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };


  const StreakMotivationCard = () => {
    const currentStreak = testStreakToggle ? 13 : (userStats?.currentStreak || streak || 1);
    
    const motivationalQuotes = [
      "Every champion was once a contender who refused to give up.",
      "The only impossible journey is the one you never begin.",
      "Success is not final, failure is not fatal: it is the courage to continue that counts.",
      "Champions keep playing until they get it right.",
      "The difference between ordinary and extraordinary is that little extra.",
      "You miss 100% of the shots you don't take.",
      "Hard work beats talent when talent doesn't work hard.",
      "The only way to do great work is to love what you do.",
      "Basketball is a game of inches, and every inch matters.",
      "The court doesn't care about your excuses, only your effort.",
      "Every shot you take is a chance to improve.",
      "Great players are made in the off-season, not during the game.",
      "The ball doesn't lie - it shows your true commitment.",
      "Every practice session is a step closer to your goals.",
      "The best players are the ones who never stop learning.",
      "Your competition is working while you're sleeping.",
      "The court is your canvas, paint your masterpiece.",
      "Every missed shot is a lesson, every made shot is progress.",
      "The only bad workout is the one that didn't happen.",
      "Champions are made when nobody's watching.",
      "The ball is always in your court - make it count.",
      "Every day you don't practice, someone else is getting better.",
      "The court doesn't discriminate - it rewards hard work.",
      "Your biggest competition is the person you were yesterday.",
      "The ball doesn't care about your mood, only your skill.",
      "Every drill you skip is a skill you're not developing.",
      "The court is your teacher, listen to its lessons.",
      "Greatness is not given, it's earned through dedication.",
      "The ball is round, but your determination should be unbreakable.",
      "Every practice is an investment in your future self."
    ];
    
    // Get quote based on current date for consistency
      const today = new Date();
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((today.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
    const randomQuote = motivationalQuotes[dayOfYear % motivationalQuotes.length];

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
        <View style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 16,
          padding: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4,
          borderWidth: 2,
          borderColor: colors.accent
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 }}>
            <View style={{ marginRight: 16, marginTop: 4 }}>
              <WorkoutIcon size={24} color="#D4AF37" />
            </View>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 16, lineHeight: 22, marginBottom: 12, fontWeight: '500' }}>
                {randomQuote}
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <TouchableOpacity
                  onPress={() => setShowAchievementsModal(true)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: 'rgba(245, 158, 11, 0.3)'
                  }}
                  activeOpacity={0.7}
                >
                  <AchievementIcon size={24} color="#F59E0B" />
                  <Text allowFontScaling={false} style={{ color: '#F59E0B', fontSize: 14, fontWeight: '700', marginLeft: 6 }}>
                    {currentStreak} day streak
                  </Text>
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Image 
                    source={require('../../assets/ball_small.png')} 
                    style={{ width: 20, height: 20, marginRight: 8 }} 
                    resizeMode="contain"
                  />
                  <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
                    Court AI
              </Text>
            </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const TodaysScheduleCard = () => {
    const today = new Date();
    // Always use today's date for the schedule, but check if user changed today's schedule
    const targetDate = new Date();
    
    // Get workout schedule from store to trigger re-render when it changes
    const workoutSchedule = useAppStore((state) => state.workoutSchedule);
    
    // Check store status first to get the most up-to-date completed status
    let storeStatus: 'workout' | 'rest' | 'missed' | 'completed' | null = null;
    try {
      storeStatus = useAppStore.getState().getWorkoutStatus(targetDate);
    } catch {}
    
    // Only get schedule if profile is loaded
    const schedule = profile ? getTodaysScheduleForDate(targetDate) : {
      type: 'workout',
      duration: 60,
      description: 'General basketball training'
    };
    
    // Override with store status if it's 'completed' (most important)
    const finalSchedule = storeStatus === 'completed' ? {
      type: 'completed' as const,
      duration: trainingPlan?.duration || 60,
      description: 'Great job! You completed your workout!'
    } : schedule;
    
    const isWorkoutDay = finalSchedule.type === 'workout';
    const isRestDay = finalSchedule.type === 'rest';
    const isCompletedDay = finalSchedule.type === 'completed';

    return (
      <View style={{ marginHorizontal: 20, marginBottom: 24 }}>
          <View style={{ 
            backgroundColor: colors.cardBackground, 
          borderRadius: 20, 
          padding: 24, 
            shadowColor: '#000', 
          shadowOffset: { width: 0, height: 6 }, 
          shadowOpacity: 0.2, 
          shadowRadius: 12, 
          elevation: 6,
          borderWidth: 3,
          borderColor: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent
        }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 22, marginBottom: 4 }}>
                Today's Schedule
            </Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 15, marginLeft: 14 }}>
                {targetDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </Text>
            </View>
            <View style={{ 
              width: 60, 
              height: 60, 
              borderRadius: 30, 
              backgroundColor: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent,
              alignItems: 'center', 
              justifyContent: 'center', 
              shadowColor: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 5,
              borderWidth: 2,
              borderColor: 'rgba(255, 255, 255, 0.2)'
            }}>
              {isWorkoutDay ? (
                <WorkoutIcon size={28} color="#FFFFFF" />
              ) : isRestDay ? (
                <RestIcon size={28} color="#FFFFFF" />
              ) : isCompletedDay ? (
                <TrophyIcon size={28} color="#FFFFFF" />
              ) : (
                <WorkoutIcon size={28} color="#FFFFFF" />
              )}
            </View>
          </View>
          
          {/* Schedule Type */}
          <View style={{ 
            backgroundColor: isWorkoutDay ? '#3B82F620' : isRestDay ? '#10B98120' : isCompletedDay ? '#8B5CF620' : colors.accent + '20',
            borderRadius: 16,
            padding: 20,
            marginBottom: 12,
            borderWidth: 2,
            borderColor: isWorkoutDay ? '#3B82F640' : isRestDay ? '#10B98140' : isCompletedDay ? '#8B5CF640' : colors.accent + '40',
            position: 'relative'
          }}>
            {/* Decorative corner elements */}
            <View style={{ 
              position: 'absolute',
              top: 8,
              right: 8,
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent,
              opacity: 0.3
            }} />
            <View style={{
              position: 'absolute',
              bottom: 8,
              left: 8,
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent,
              opacity: 0.2
            }} />
            
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <View style={{ 
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent,
                marginRight: 10
              }} />
            <Text allowFontScaling={false} style={{ 
              color: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent, 
              fontWeight: '800', 
              fontSize: 18 
            }}>
              {isWorkoutDay ? 'Workout Day' : isRestDay ? 'Rest Day' : isCompletedDay ? 'Completed!' : 'Training Day'}
            </Text>
          </View>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 16, lineHeight: 22, marginBottom: 12, fontWeight: '600' }}>
            {finalSchedule.description}
          </Text>
            {(isWorkoutDay || isCompletedDay) && (
            <View style={{ 
                flexDirection: 'row', 
              alignItems: 'center', 
                marginTop: 12,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8
              }}>
                <ClockIcon size={16} color={colors.secondaryText} />
                <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginLeft: 8, fontWeight: '700' }}>
                  Duration: {formatDuration(finalSchedule.duration)}
                </Text>
            </View>
            )}
          </View>

          {/* Action Button - Central and Prominent */}
        <TouchableOpacity
            onPress={() => {
              if (isWorkoutDay) {
                navigation.navigate('Training');
              } else if (isRestDay) {
                // Show rest day activities instead of navigating to RestDays
                showRestDayActivities();
              } else if (isCompletedDay) {
                // Show completed message or navigate to progress
                navigation.navigate('Progress');
              } else {
                navigation.navigate('YourPlan');
              }
            }}
          style={{
              backgroundColor: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent,
              borderRadius: 16,
              paddingVertical: 16,
              paddingHorizontal: 24,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              shadowColor: isWorkoutDay ? '#3B82F6' : isRestDay ? '#10B981' : isCompletedDay ? '#8B5CF6' : colors.accent,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 6,
              borderWidth: 2,
              borderColor: 'rgba(255, 255, 255, 0.2)',
              position: 'relative'
            }}
          >
            {/* Decorative elements */}
            <View style={{
              position: 'absolute',
              top: 4,
              left: 12,
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: 'rgba(255, 255, 255, 0.3)'
            }} />
            <View style={{
              position: 'absolute',
              bottom: 4,
              right: 12,
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.2)'
            }} />
            
            <Text allowFontScaling={false} style={{ 
              color: '#FFFFFF', 
              fontWeight: '800', 
              fontSize: 18, 
              marginRight: 10 
            }}>
              {isWorkoutDay ? 'Start Workout' : isRestDay ? 'Rest Day Activities' : isCompletedDay ? 'View Progress' : 'View Plan'}
            </Text>
            <Text allowFontScaling={false} style={{ 
              color: '#FFFFFF', 
              fontSize: 18,
              fontWeight: '800'
            }}>→</Text>
      </TouchableOpacity>
        </View>
    </View>
  );
  };


  const BottomNavigation = () => (
    <View style={{ backgroundColor: colors.cardBackground, paddingHorizontal: 24, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity style={{ alignItems: 'center', flex: 1 }}>
          <HomeIcon size={20} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Progress')} style={{ alignItems: 'center', flex: 1 }}>
          <ChartIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Progress</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('YourPlan')} style={{ alignItems: 'center', flex: 1 }}>
          <PlanIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Your Plan</Text>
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

  const getThemeColors = () => {
    return isDarkMode ? {
      background: '#1A1A1A',
      cardBackground: '#2A2A2A',
      text: '#FFFFFF',
      secondaryText: '#B8860B',
      border: '#404040',
      accent: '#D4AF37',
      accentSecondary: '#F59E0B'
    } : {
      background: '#1A1A1A',
      cardBackground: '#2A2A2A',
      text: '#FFFFFF',
      secondaryText: '#B8860B',
      border: '#404040',
      accent: '#D4AF37',
      accentSecondary: '#F59E0B'
    };
  };


  const getLocalWorkoutStatus = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    
    // ALWAYS check store status FIRST - 'completed' should override everything
    try {
      const storeStatus = useAppStore.getState().getWorkoutStatus(date);
      if (storeStatus === 'completed') {
        return 'completed';
      }
    } catch {}
    
    // Then check local state (but 'completed' from store already handled above)
    if (localSchedule[dateString]) {
      return localSchedule[dateString];
    }
    
    // Check if it's a rest day based on the updated restDays
    const dayIndex = date.getDay();
    if (restDays.includes(dayIndex)) {
      return 'rest';
    }
    
    // Check if we have a training plan
    if (trainingPlan && trainingPlan.weeklySchedule) {
      const planDay = trainingPlan.weeklySchedule[dayIndex];
      if (planDay) {
        return planDay.type === 'workout' ? 'workout' : 'rest';
      }
    }
    
    // If no training plan, generate one to get the correct schedule
    if (profile) {
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      const currentTrainingPlan = generatePersonalizedPlan(profile);
      if (currentTrainingPlan && currentTrainingPlan.weeklySchedule) {
        const planDay = currentTrainingPlan.weeklySchedule[dayIndex];
        if (planDay) {
          return planDay.type === 'workout' ? 'workout' : 'rest';
        }
      }
    }
    
    // Fall back to store
    return getWorkoutStatus(date);
  };

  const getTodaysScheduleForDate = (targetDate: Date) => {
    if (!profile || !profile.goal || !profile.position) {
      return {
        type: 'workout',
        duration: 60,
        description: 'General basketball training'
      };
    }
    
    // If store marks today as completed, reflect completed
    try {
      const storeStatus = useAppStore.getState().getWorkoutStatus(targetDate);
      if (storeStatus === 'completed') {
        return {
          type: 'completed',
          duration: trainingPlan?.duration || 60,
          description: 'One Step Closer!'
        };
      }
    } catch {}

    // Use stored training plan or generate new one
    let currentTrainingPlan = trainingPlan;
    if (!currentTrainingPlan && profile) {
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      currentTrainingPlan = generatePersonalizedPlan(profile);
      // Store the generated plan asynchronously to avoid setState during render
      React.useEffect(() => {
        setTrainingPlan(currentTrainingPlan);
      }, []);
    }
    
    if (!currentTrainingPlan || !currentTrainingPlan.weeklySchedule) {
      return {
        type: 'workout',
        duration: 60,
        description: 'General basketball training'
      };
    }
    
    // Get the workout for the target date
    const targetDayIndex = targetDate.getDay();
    const targetWorkout = currentTrainingPlan.weeklySchedule[targetDayIndex];
    
    // Check if user manually changed the schedule for this specific date
    // BUT: 'completed' from store always overrides localSchedule
    const dateString = targetDate.toISOString().split('T')[0];
    const localStatus = localSchedule[dateString];
    
    // Only use localStatus if store doesn't say 'completed'
    // (store status already checked above, so if we're here, it's not 'completed' from store)
    if (localStatus && localStatus !== 'completed') {
      // User manually changed this specific date (but not to completed - that comes from store)
      if (localStatus === 'rest') {
        return {
          type: 'rest',
          duration: 0,
          description: 'Recovery and relaxation'
        };
      } else if (localStatus === 'workout') {
        // Get the original workout from plan
        if (targetWorkout?.type === 'workout' && targetWorkout.workout) {
          return {
            type: 'workout',
            duration: currentTrainingPlan.duration || 60,
            description: targetWorkout.workout.description || 'Focused training session'
          };
        } else {
          return {
            type: 'workout',
            duration: currentTrainingPlan.duration || 60,
            description: 'One day closer to NBA'
          };
        }
      }
    }
    
    // Use plan schedule
    if (targetWorkout?.type === 'rest') {
      return {
        type: 'rest',
        duration: 0,
        description: 'Rest day - recovery and relaxation'
      };
    }
    
    if (targetWorkout?.type === 'workout' && targetWorkout.workout) {
      return {
        type: 'workout',
        duration: currentTrainingPlan.duration || 60,
        description: targetWorkout.workout.description || 'Focused training session'
      };
    }
    
    // Fallback - use the plan's duration
    return {
      type: 'workout',
      duration: currentTrainingPlan.duration || 60,
      description: 'General basketball training'
    };
  };

  const getWorkoutStatusColor = (status: 'workout' | 'rest' | 'missed' | 'completed') => {
    switch (status) {
      case 'completed':
        return '#8B5CF6'; // Purple for completed
      case 'rest':
        return '#10B981'; // Green for rest
      case 'missed':
        return '#EF4444'; // Red
      case 'workout':
      default:
        return '#3B82F6'; // Blue
    }
  };

  const getWorkoutStatusText = (status: 'workout' | 'rest' | 'missed' | 'completed') => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'rest':
        return 'Rest';
      case 'missed':
        return 'Missed';
      case 'workout':
      default:
        return 'Workout';
    }
  };


  const handleDatePress = (date: Date, event: any) => {
    // Tapping a day in the weekly schedule no longer opens the inline
    // Workout/Rest picker. The weekly strip is purely for display.
    return;
  };

  // Helper: update a specific date's status (workout/rest) without impacting scroll
  const updateDaySchedule = async (dateOrKey: Date | string, option: 'workout' | 'rest') => {
    const dateString = typeof dateOrKey === 'string'
      ? dateOrKey
      : dateOrKey.toISOString().split('T')[0];
    
    const newSchedule = {
      ...localSchedule,
      [dateString]: option
    };
    setLocalSchedule(newSchedule);
    await saveLocalSchedule(newSchedule);
    // For now we rely on localSchedule for visual overrides; the global
    // workoutSchedule in the store is updated by the workout flow itself.
  };

  // Prepare temporary week schedule when user opens the editor
  const openScheduleEditor = () => {
    const initial: {[key: string]: 'workout' | 'rest' | 'missed' | 'completed'} = {};
    const temp: {[key: string]: 'workout' | 'rest' | 'missed' | 'completed'} = {};
    
    weekDates.forEach((date) => {
      const key = date.toISOString().split('T')[0];
      const status = getLocalWorkoutStatus(date);
      initial[key] = status;
      temp[key] = status;
    });

    setInitialWeekSchedule(initial);
    setTempWeekSchedule(temp);
    setShowScheduleEditor(true);
  };

  const handleOptionSelect = async (option: 'workout' | 'rest') => {
    if (!selectedDate) return;
    
    // Close dropdown immediately
    setShowOptions(false);
    const date = selectedDate;
    setSelectedDate(null);
    
    // Apply change using shared helper
    await updateDaySchedule(date, option);
  };

  const closeOptions = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 0,
        tension: 200,
        friction: 10,
        useNativeDriver: true,
      })
    ]).start(() => {
      setShowOptions(false);
      setSelectedDate(null);
    });
  };

  const colors = getThemeColors();

  // SVG Icon Components
  const FireIcon = ({ size = 18, color = "#1A1A1A" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color}/>
      <Path d="M12 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#FF6B35"/>
    </Svg>
  );

  // Achievement Icon - PNG image
  const AchievementIcon = ({ size = 32, color = "#F59E0B" }) => (
    <Image 
      source={require('../../assets/achievement_icon.png')} 
      style={{ 
        width: size, 
        height: size,
        backgroundColor: 'transparent'
      }}
      resizeMode="cover"
    />
  );

  const BasketballIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" fill={color}/>
      <Path d="M12 2v20M2 12h20" stroke="#1A1A1A" strokeWidth="1.5"/>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="#1A1A1A" strokeWidth="0.5"/>
      <Path d="M6 6l12 12M18 6L6 18" stroke="#1A1A1A" strokeWidth="0.5"/>
    </Svg>
  );

  const WorkoutIcon = ({ size = 24, color = "#FFFFFF" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill={color}/>
    </Svg>
  );

  const RestDayIcon = ({ size = 24, color = "#FFFFFF" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill={color}/>
      <Path d="M8 12h8M12 8v8" stroke="#1A1A1A" strokeWidth="2"/>
    </Svg>
  );

  const RelaxIcon = ({ size = 24, color = "#FFFFFF" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill={color}/>
      <Path d="M8 12h8M12 8v8" stroke="#1A1A1A" strokeWidth="2"/>
      <Path d="M9 9h6M9 15h6" stroke="#1A1A1A" strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill="#1A1A1A"/>
    </Svg>
  );

  const RestIcon = ({ size = 24, color = "#FFFFFF" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill={color}/>
      <Path d="M8 12h8M12 8v8" stroke="#1A1A1A" strokeWidth="2"/>
      <Path d="M9 9h6M9 15h6" stroke="#1A1A1A" strokeWidth="1.5"/>
      <Path d="M10 10h4M10 14h4" stroke="#1A1A1A" strokeWidth="1"/>
    </Svg>
  );

  const TargetIcon = ({ size = 12, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const LightningIcon = ({ size = 12, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill={color}/>
    </Svg>
  );

  const ShieldIcon = ({ size = 12, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill={color}/>
    </Svg>
  );

  const TrophyIcon = ({ size = 16, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" stroke={color} strokeWidth="2"/>
      <Path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M4 11h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3z" stroke={color} strokeWidth="2"/>
      <Path d="M10 14v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );


  const CalendarIcon = ({ size = 24, color = "#FFFFFF" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z" fill={color}/>
      <Path d="M7 10h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z" fill="#1A1A1A"/>
    </Svg>
  );

  const ClockIcon = ({ size = 16, color = "#10B981" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 6v6l4 2" stroke={color} strokeWidth="2"/>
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

  // Rest Day Activity Icons
  const BookIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M8 7h6M8 11h4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </Svg>
  );

  const ProgressChartIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 3v18h18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M7 16l4-4 4 4 6-6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Circle cx="7" cy="16" r="2" fill={color}/>
      <Circle cx="11" cy="12" r="2" fill={color}/>
      <Circle cx="15" cy="16" r="2" fill={color}/>
      <Circle cx="21" cy="10" r="2" fill={color}/>
    </Svg>
  );

  const RestDayModal = () => {
    const activities = [
      {
        title: 'Watch Training Videos',
        icon: <BookIcon size={24} color={colors.accent} />,
        onPress: () => {
          setShowRestDayModal(false);
          navigation.navigate('Exercises');
        }
      },
      {
        title: 'Review Progress',
        icon: <ProgressChartIcon size={24} color={colors.accent} />,
        onPress: () => {
          setShowRestDayModal(false);
          navigation.navigate('Progress');
        }
      }
    ];

    return (
      <Modal
        transparent={true}
        visible={showRestDayModal}
        animationType="fade"
        onRequestClose={() => setShowRestDayModal(false)}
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
            borderColor: '#10B981'
          }}>
            {/* Header */}
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <View style={{ 
                width: 60, 
                height: 60, 
                borderRadius: 30, 
                backgroundColor: '#10B981',
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: 16,
                shadowColor: '#10B981',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4
              }}>
                <RestIcon size={28} color="#FFFFFF" />
              </View>
              
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8, textAlign: 'center' }}>
                Rest Day Activities
              </Text>
              
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, textAlign: 'center', lineHeight: 22 }}>
                Choose what you'd like to do on your rest day
              </Text>
            </View>

            {/* Activity Buttons */}
            <View style={{ gap: 12, marginBottom: 20 }}>
              {activities.map((activity, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={activity.onPress}
                  style={{
                    backgroundColor: colors.border,
                    borderRadius: 16,
                    paddingVertical: 16,
                    paddingHorizontal: 20,
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 2,
                    borderColor: colors.border,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    elevation: 2
                  }}
                >
                  <View style={{ marginRight: 16, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
                    {activity.icon}
                  </View>
                  <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16, flex: 1 }}>
                    {activity.title}
                  </Text>
                  <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 18, fontWeight: '600' }}>
                    →
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Cancel Button */}
            <TouchableOpacity
              onPress={() => setShowRestDayModal(false)}
              style={{
                backgroundColor: 'transparent',
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                borderWidth: 2,
                borderColor: colors.border
              }}
            >
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontWeight: '600', fontSize: 16 }}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  // New: Weekly Schedule Editor – overlay inside Home (not a native Modal),
  // so it can never "freeze" touches after it closes.
  const ScheduleEditorOverlay = () => {
    if (!showScheduleEditor) return null;

    const recommendedWorkoutsPerWeek =
      trainingPlan?.weeklySchedule && Array.isArray(trainingPlan.weeklySchedule)
        ? trainingPlan.weeklySchedule.filter((d: any) => d.type === 'workout').length
        : 3;

    const fullDayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    return (
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Backdrop */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={async () => {
            // Apply all changes in one merged schedule when tapping outside
            const mergedSchedule: {[key: string]: 'workout' | 'rest' | 'missed' | 'completed'} = {
              ...localSchedule,
            };
            let hasChanges = false;
            for (const dateKey of Object.keys(tempWeekSchedule)) {
              const original = initialWeekSchedule[dateKey];
              const updated = tempWeekSchedule[dateKey];
              if (!updated || updated === original) continue;
              if (updated === 'completed' || updated === 'missed') continue;
              mergedSchedule[dateKey] = updated;
              hasChanges = true;
            }
            if (hasChanges) {
              setLocalSchedule(mergedSchedule);
              await saveLocalSchedule(mergedSchedule);
            }
            setShowScheduleEditor(false);
          }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.55)',
          }}
        />

        {/* Card */}
          <View
            style={{
              backgroundColor: colors.cardBackground,
              borderRadius: 20,
              paddingVertical: 16,
              paddingHorizontal: 18,
              width: '88%',
              maxWidth: 420,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 12,
              borderWidth: 2,
              borderColor: colors.accent,
            }}
          >
          <Text
            allowFontScaling={false}
            style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 4 }}
          >
            Edit Weekly Schedule
          </Text>
          <Text
            allowFontScaling={false}
            style={{
              color: colors.secondaryText,
              fontSize: 13,
              fontWeight: '700',
              marginBottom: 14
            }}
          >
            Recommended: {recommendedWorkoutsPerWeek} workouts per week.
          </Text>

          {weekDates.map((date, index) => {
            const key = date.toISOString().split('T')[0];
            const status = tempWeekSchedule[key] || getLocalWorkoutStatus(date);
            const isCompleted = status === 'completed';
            const isRest = status === 'rest';
            const isWorkout = status === 'workout';
            const dayIndex = date.getDay();

            return (
              <View
                key={index}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 6,
                  borderBottomWidth: index === weekDates.length - 1 ? 0 : 1,
                  borderBottomColor: colors.border,
                }}
              >
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text
                    allowFontScaling={false}
                    style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}
                  >
                    {fullDayNames[dayIndex]} {date.getDate()}
                  </Text>
                  {/* Status pill – בולט בצבע חזק לפי הסטטוס */}
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      marginTop: 4,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: 999,
                      backgroundColor:
                        status === 'completed'
                          ? '#8B5CF6'
                          : status === 'rest'
                            ? '#10B981'
                            : status === 'workout'
                              ? '#3B82F6'
                              : colors.border
                    }}
                  >
                    <Text
                      allowFontScaling={false}
                      style={{
                        color: '#FFFFFF',
                        fontSize: 11,
                        fontWeight: '700',
                        letterSpacing: 0.3,
                        textTransform: 'uppercase'
                      }}
                    >
                      {status === 'completed'
                        ? 'Completed'
                        : status === 'rest'
                          ? 'Rest Day'
                          : status === 'workout'
                            ? 'Workout Day'
                            : getWorkoutStatusText(status)}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row' }}>
                  <TouchableOpacity
                    disabled={isCompleted}
                    onPress={() => {
                      const key = date.toISOString().split('T')[0];
                      setTempWeekSchedule(prev => ({
                        ...prev,
                        [key]: 'workout'
                      }));
                    }}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: '#3B82F6',
                      backgroundColor: isWorkout ? '#3B82F6' : 'transparent',
                      opacity: isCompleted ? 0.3 : 1,
                      marginRight: 6,
                    }}
                  >
                    <Text
                      allowFontScaling={false}
                      style={{
                        color: isWorkout ? '#FFFFFF' : '#3B82F6',
                        fontSize: 11,
                        fontWeight: '700'
                      }}
                    >
                      Workout
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    disabled={isCompleted}
                    onPress={() => {
                      const key = date.toISOString().split('T')[0];
                      setTempWeekSchedule(prev => ({
                        ...prev,
                        [key]: 'rest'
                      }));
                    }}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: '#10B981',
                      backgroundColor: isRest ? '#10B981' : 'transparent',
                      opacity: isCompleted ? 0.3 : 1,
                    }}
                  >
                    <Text
                      allowFontScaling={false}
                      style={{
                        color: isRest ? '#FFFFFF' : '#10B981',
                        fontSize: 11,
                        fontWeight: '700'
                      }}
                    >
                      Rest
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          <TouchableOpacity
            onPress={async () => {
              // Apply all changes in one merged schedule when pressing Done
              const mergedSchedule: {[key: string]: 'workout' | 'rest' | 'missed' | 'completed'} = {
                ...localSchedule,
              };
              let hasChanges = false;
              for (const dateKey of Object.keys(tempWeekSchedule)) {
                const original = initialWeekSchedule[dateKey];
                const updated = tempWeekSchedule[dateKey];
                // Skip if nothing changed or if completed/missed
                if (!updated || updated === original) continue;
                if (updated === 'completed' || updated === 'missed') continue;
                mergedSchedule[dateKey] = updated;
                hasChanges = true;
              }
              if (hasChanges) {
                setLocalSchedule(mergedSchedule);
                await saveLocalSchedule(mergedSchedule);
              }
              setShowScheduleEditor(false);
            }}
            style={{
              marginTop: 12,
              alignItems: 'center',
              paddingVertical: 8,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text
              allowFontScaling={false}
              style={{ color: colors.secondaryText, fontWeight: '600', fontSize: 13 }}
            >
              Done
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const AchievementsModal = () => {
    const currentStreak = userStats?.currentStreak || streak || 1;
    
    const getStreakCalendar = () => {
      const today = new Date();
      const calendar = [];
      
      // Start from Sunday of current week
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay()); // Start from Sunday
      
      // Get 7 days starting from Sunday
      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        const dayName = dayNames[date.getDay()];
        
        // Check if this day had a workout (simplified logic)
        const hasWorkout = date.toDateString() === today.toDateString(); // Today has workout for demo
        
        calendar.push({
          day: dayName,
          hasWorkout,
          isToday: date.toDateString() === today.toDateString()
        });
      }
      
      return calendar;
    };

    const calendar = getStreakCalendar();
    
    return (
      <Modal
        transparent={true}
        visible={showAchievementsModal}
        animationType="fade"
        onRequestClose={() => setShowAchievementsModal(false)}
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
            elevation: 12
          }}>
            {/* Header */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Image 
                  source={require('../../assets/ball_small.png')} 
                  style={{ width: 32, height: 32, marginRight: 12 }} 
                  resizeMode="contain"
                />
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>Court AI</Text>
              </View>
              <View style={{ 
                backgroundColor: '#F59E0B', 
                borderRadius: 18, 
                paddingHorizontal: 14, 
                paddingVertical: 8, 
                flexDirection: 'row', 
                alignItems: 'center' 
              }}>
                <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>
                  {currentStreak}
                </Text>
              </View>
            </View>

            {/* Streak Visual */}
            <View style={{ alignItems: 'center', marginBottom: 28 }}>
              <View style={{ 
                width: 120, 
                height: 120, 
                borderRadius: 60, 
                backgroundColor: '#F59E0B',
                alignItems: 'center', 
                justifyContent: 'center',
                shadowColor: '#F59E0B',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.4,
                shadowRadius: 12,
                elevation: 8,
                marginBottom: 20
              }}>
                <AchievementIcon size={80} color="#FFFFFF" />
              </View>
              
              <Text allowFontScaling={false} style={{ color: '#F59E0B', fontWeight: '900', fontSize: 32, marginBottom: 12 }}>
                {currentStreak} Day streak
              </Text>
              
              {/* Calendar */}
              <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 20 }}>
                {calendar.map((day, index) => (
                  <View key={index} style={{ 
                    width: 36, 
                    height: 36, 
                    borderRadius: 18, 
                    backgroundColor: day.hasWorkout ? '#F59E0B' : colors.border,
                    alignItems: 'center', 
                    justifyContent: 'center',
                    marginHorizontal: 3
                  }}>
                    <Text allowFontScaling={false} style={{ 
                      color: day.hasWorkout ? '#FFFFFF' : colors.secondaryText, 
                      fontWeight: '600', 
                      fontSize: 14 
                    }}>
                      {day.hasWorkout ? '✓' : day.day}
                    </Text>
                  </View>
                ))}
              </View>
              
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 18, textAlign: 'center', lineHeight: 26 }}>
                You're on fire! Every day matters for hitting your goal!
              </Text>
            </View>

            {/* Action Button */}
            <TouchableOpacity
              onPress={() => setShowAchievementsModal(false)}
              style={{
                backgroundColor: '#1A1A1A',
                borderRadius: 16,
                paddingVertical: 18,
                alignItems: 'center'
              }}
            >
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 18 }}>
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const OptionsOverlay = () => {
    // Inline options picker is no longer used for changing days – we keep the
    // component defined for now but never show it.
    if (!showOptions || !selectedDate) return null;

    return (
      <Modal
        transparent={true}
        visible={showOptions}
        animationType="none"
        onRequestClose={closeOptions}
      >
        <TouchableOpacity 
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' }}
          activeOpacity={1}
          onPress={closeOptions}
        >
          <Animated.View
            style={{
              position: 'absolute',
              left: optionsPosition.x,
              top: optionsPosition.y,
              backgroundColor: colors.cardBackground,
              borderRadius: 8,
              padding: 8,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 4,
              elevation: 4,
              minWidth: 100,
              opacity: fadeAnim,
              transform: [
                {
                  scale: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.3, 1],
                  })
                },
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-10, 0],
                  })
                }
              ]
            }}
          >
            <TouchableOpacity
              onPress={() => handleOptionSelect('workout')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 8,
                backgroundColor: '#3B82F6' + '20',
                marginBottom: 4,
                borderWidth: 1,
                borderColor: '#3B82F6' + '40'
              }}
            >
              <View style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: '#3B82F6',
                marginRight: 10
              }} />
              <Text allowFontScaling={false} style={{ color: '#3B82F6', fontWeight: '600', fontSize: 14 }}>
                Workout
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleOptionSelect('rest')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 8,
                backgroundColor: '#10B981' + '20',
                borderWidth: 1,
                borderColor: '#10B981' + '40'
              }}
            >
              <View style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: '#10B981',
                marginRight: 10
              }} />
              <Text allowFontScaling={false} style={{ color: '#10B981', fontWeight: '600', fontSize: 14 }}>
                Rest
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />

      {/* Weekly schedule header + edit action */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 24,
          marginTop: 8,
          marginBottom: 4
        }}
      >
        <Text
          allowFontScaling={false}
          style={{
            color: colors.text,
            fontWeight: '800',
            fontSize: 16
          }}
        >
          Weekly Schedule
        </Text>
        <TouchableOpacity
          onPress={openScheduleEditor}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4
          }}
        >
          <CalendarIcon size={14} color={colors.secondaryText} />
          <Text
            allowFontScaling={false}
            style={{
              color: colors.secondaryText,
              fontSize: 11,
              fontWeight: '600'
            }}
          >
            Edit
          </Text>
        </TouchableOpacity>
      </View>

      <DateSelector />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <TodaysScheduleCard key={`${selectedDate?.toDateString() || 'today'}-${Object.keys(localSchedule).length}-${forceUpdate}`} />
        <StreakMotivationCard />
      </ScrollView>
      
      <BottomNavigation />
      <OptionsOverlay />
      <RestDayModal />
      <ScheduleEditorOverlay />
      <AchievementsModal />
    </View>
  );
} 