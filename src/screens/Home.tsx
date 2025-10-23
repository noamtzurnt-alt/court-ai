import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Image, Alert, Animated, Modal } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { notificationService } from '../utils/notifications';
import LogoHeader from '../components/LogoHeader';

export default function Home() {
  const navigation = useNavigation<any>();
  const { userStats, initialize } = useTrainingStore();
  const { profile, trainingPlan, streak, xp, isPremium, restDays, getWorkoutStatus, updateWorkoutSchedule, setTrainingPlan } = useAppStore();
  const { isDarkMode } = useDarkModeStore();
  
  // State for interactive date selection
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [showOptions, setShowOptions] = React.useState(false);
  const [optionsPosition, setOptionsPosition] = React.useState({ x: 0, y: 0 });
  const [forceUpdate, setForceUpdate] = React.useState(0);
  const [localSchedule, setLocalSchedule] = React.useState<{[key: string]: 'workout' | 'rest' | 'missed' | 'completed'}>({});
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  
  useFocusEffect(React.useCallback(() => {
    console.log('✅ Home');
    
    // Initialize with error handling
    const initializeWithErrorHandling = async () => {
      try {
        await initialize();
      } catch (error) {
        console.warn('Failed to initialize training store (offline mode):', error);
        // Continue with app even if Firebase is offline
      }
    };
    
    initializeWithErrorHandling();
    checkStreakProtection();
    return undefined;
  }, [initialize]));

  const checkStreakProtection = async () => {
    try {
      if (userStats?.lastWorkoutDate) {
        const lastWorkout = new Date(userStats.lastWorkoutDate);
        const hoursSinceLastWorkout = (Date.now() - lastWorkout.getTime()) / (1000 * 60 * 60);
        
        // If more than 20 hours since last workout and has a streak, send reminder
        if (hoursSinceLastWorkout > 20 && userStats.currentStreak > 0) {
          await notificationService.scheduleStreakProtection();
        }
      }
    } catch (error) {
      console.error('Error checking streak protection:', error);
    }
  };

  const Header = () => (
    <LogoHeader 
      title="Court AI"
      rightElement={
        <TouchableOpacity 
          onPress={() => navigation.navigate('Achievements')}
          style={{ backgroundColor: colors.accent, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, flexDirection: 'row', alignItems: 'center' }}
        >
          <FireIcon size={16} color="#1A1A1A" />
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '600', fontSize: 14 }}>{userStats?.currentStreak || streak || 0}</Text>
        </TouchableOpacity>
      }
    />
  );

  const DateSelector = () => {
    const today = new Date();
    const dates = [];
    
    // Always show 7 days with today as the first from left (index 0)
    for (let i = 0; i <= 6; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }

    return (
      <View style={{ paddingHorizontal: 24, marginBottom: 20 }}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={{ paddingHorizontal: 8 }}
          scrollEventThrottle={16}
          decelerationRate="fast"
        >
          {dates.map((date, index) => {
            const isToday = date.toDateString() === today.toDateString();
            const isSelected = selectedDate && selectedDate.toDateString() === date.toDateString();
            const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
            const dayName = dayNames[date.getDay()];
            const workoutStatus = getLocalWorkoutStatus(date);
            const statusColor = getWorkoutStatusColor(workoutStatus);
            
            return (
              <TouchableOpacity 
                key={index} 
                style={{ alignItems: 'center', marginHorizontal: 8, minWidth: 50 }}
                onPress={(event) => handleDatePress(date, event)}
              >
                <View style={{ 
                  width: 40, 
                  height: 40, 
                  borderRadius: 20, 
                  backgroundColor: isSelected 
                    ? statusColor 
                    : workoutStatus !== 'completed' && workoutStatus !== 'workout' && workoutStatus !== 'rest' && workoutStatus !== 'missed'
                      ? (isToday ? '#FFFFFF' : 'transparent')
                      : statusColor,
                  borderWidth: isSelected ? 0 : (isToday ? 3 : 1),
                  borderColor: isSelected ? statusColor : (isToday ? '#3B82F6' : colors.border),
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 4,
                  shadowColor: isSelected ? statusColor : (isToday ? '#3B82F6' : 'transparent'),
                  shadowOffset: { width: 0, height: isToday ? 4 : 2 },
                  shadowOpacity: isSelected ? 0.3 : (isToday ? 0.5 : 0),
                  shadowRadius: isToday ? 8 : 4,
                  elevation: isSelected ? 4 : (isToday ? 8 : 0)
                }}>
                  <Text allowFontScaling={false} style={{ 
                    color: isSelected 
                      ? '#FFFFFF' 
                      : '#FFFFFF', 
                    fontWeight: '600', 
                    fontSize: 16 
                  }}>
                    {dayName}
                  </Text>
                </View>
                <Text allowFontScaling={false} style={{ 
                  color: isToday ? colors.text : colors.secondaryText, 
                  fontSize: 12, 
                  fontWeight: '500' 
                }}>
                  {date.getDate()}.{date.getMonth() + 1}
                </Text>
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


  const MainStatsCard = () => {
    // Calculate daily goal based on user's actual training plan
    const getDailyGoal = () => {
      if (!profile?.goal || !profile?.position) return 90; // Default 90 minutes
      
      // Use stored training plan or generate new one
      let currentTrainingPlan = trainingPlan;
      if (!currentTrainingPlan) {
        const { generatePersonalizedPlan } = require('../utils/planEngine');
        currentTrainingPlan = generatePersonalizedPlan(profile);
        // Store the generated plan asynchronously to avoid setState during render
        React.useEffect(() => {
          setTrainingPlan(currentTrainingPlan);
        }, []);
      }
      
      if (!currentTrainingPlan) return 90;
      
      // Get today's workout duration from the plan
      const today = new Date();
      const todayIndex = today.getDay();
      
      // Check if today is a workout day in the plan
      if (currentTrainingPlan.weeklySchedule && currentTrainingPlan.weeklySchedule[todayIndex]) {
        const todayWorkout = currentTrainingPlan.weeklySchedule[todayIndex];
        if (todayWorkout.type === 'workout' && todayWorkout.workout) {
          return todayWorkout.workout.duration || currentTrainingPlan.duration || 90;
        }
      }
      
      // If today is not a workout day, return 0 (rest day)
      if (currentTrainingPlan.weeklySchedule && currentTrainingPlan.weeklySchedule[todayIndex]?.type === 'rest') {
        return 0;
      }
      
      // If no specific workout for today, get the average workout duration
      if (currentTrainingPlan.weeklySchedule) {
        const workoutDurations = currentTrainingPlan.weeklySchedule
          .filter((day: any) => day.type === 'workout' && day.workout)
          .map((day: any) => day.workout.duration || currentTrainingPlan.duration || 90);
        
        if (workoutDurations.length > 0) {
          const averageDuration = workoutDurations.reduce((sum: number, duration: number) => sum + duration, 0) / workoutDurations.length;
          return Math.round(averageDuration);
        }
      }
      
      // Fallback to plan duration
      return currentTrainingPlan.duration || 90;
    };

    // Calculate minutes completed today
    const getMinutesCompletedToday = () => {
      if (!userStats?.lastWorkoutDate) return 0;
      
      const today = new Date();
      const lastWorkout = new Date(userStats.lastWorkoutDate);
      
      // Check if last workout was today
      if (lastWorkout.toDateString() === today.toDateString()) {
        return userStats.totalTimeSpent || 0; // Return total time spent today
      }
      
      return 0; // No workout today
    };

    const dailyGoal = getDailyGoal();
    const minutesCompleted = getMinutesCompletedToday();
    
    // If no workout completed today, show full workout duration
    // If workout partially completed, show remaining time
    const minutesLeft = minutesCompleted === 0 ? dailyGoal : Math.max(0, dailyGoal - minutesCompleted);
    
    const goalText = profile?.goal ? 
      profile.goal.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 
      'Training';

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: '#D4AF37' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 32 }}>{minutesLeft}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginTop: 4 }}>Minutes left today</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 2 }}>
                Goal: {dailyGoal} min • Completed: {minutesCompleted} min
              </Text>
            </View>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}>
              <BasketballIcon size={24} color={colors.accent} />
            </View>
          </View>
        </View>
      </View>
    );
  };

  const SkillCards = () => {
    // Calculate drills completed vs remaining based on user's actual training plan and goal
    const getDrillProgress = () => {
      if (!profile?.goal || !profile?.position) {
        return { 
          primary: { completed: 0, total: 0, remaining: 0, label: 'Drills', color: '#3B82F6' },
          secondary: { completed: 0, total: 0, remaining: 0, label: 'Skills', color: '#10B981' },
          tertiary: { completed: 0, total: 0, remaining: 0, label: 'Training', color: '#F59E0B' }
        };
      }

      // Use stored training plan or generate new one
      let currentTrainingPlan = trainingPlan;
      if (!currentTrainingPlan) {
        const { generatePersonalizedPlan } = require('../utils/planEngine');
        currentTrainingPlan = generatePersonalizedPlan(profile);
        // Store the generated plan asynchronously to avoid setState during render
        React.useEffect(() => {
          setTrainingPlan(currentTrainingPlan);
        }, []);
      }
      
      if (!currentTrainingPlan || !currentTrainingPlan.weeklySchedule) {
        return { 
          primary: { completed: 0, total: 0, remaining: 0, label: 'Drills', color: '#3B82F6' },
          secondary: { completed: 0, total: 0, remaining: 0, label: 'Skills', color: '#10B981' },
          tertiary: { completed: 0, total: 0, remaining: 0, label: 'Training', color: '#F59E0B' }
        };
      }

      // Get focus areas based on the user's goal
      const getFocusAreas = (goal: string) => {
        switch (goal) {
          case 'improve_shooting':
            return {
              primary: { label: 'Shooting', color: '#10B981' },
              secondary: { label: 'Form', color: '#3B82F6' },
              tertiary: { label: 'Accuracy', color: '#F59E0B' }
            };
          case 'better_layups':
            return {
              primary: { label: 'Layups', color: '#3B82F6' },
              secondary: { label: 'Finishing', color: '#10B981' },
              tertiary: { label: 'Footwork', color: '#F59E0B' }
            };
          case 'develop_stepback':
            return {
              primary: { label: 'Stepback', color: '#F59E0B' },
              secondary: { label: 'Space', color: '#3B82F6' },
              tertiary: { label: 'Balance', color: '#10B981' }
            };
          case 'improve_ball_handling':
            return {
              primary: { label: 'Dribbling', color: '#8B5CF6' },
              secondary: { label: 'Control', color: '#3B82F6' },
              tertiary: { label: 'Speed', color: '#F59E0B' }
            };
          case 'improve_defense':
            return {
              primary: { label: 'Defense', color: '#EF4444' },
              secondary: { label: 'Stance', color: '#3B82F6' },
              tertiary: { label: 'Movement', color: '#10B981' }
            };
          case 'become_more_athletic':
            return {
              primary: { label: 'Athleticism', color: '#06B6D4' },
              secondary: { label: 'Speed', color: '#3B82F6' },
              tertiary: { label: 'Agility', color: '#10B981' }
            };
          default:
            return {
              primary: { label: 'Training', color: '#3B82F6' },
              secondary: { label: 'Skills', color: '#10B981' },
              tertiary: { label: 'Drills', color: '#F59E0B' }
            };
        }
      };

      const focusAreas = getFocusAreas(profile.goal);

      // Calculate total drills from the plan based on the user's goal
      let totalPrimary = 0;
      let totalSecondary = 0;
      let totalTertiary = 0;
      
      currentTrainingPlan.weeklySchedule.forEach((day: any) => {
        if (day.type === 'workout' && day.workout && day.workout.exercises) {
          day.workout.exercises.forEach((exercise: any) => {
            const exerciseName = exercise.name?.toLowerCase() || '';
            
            // Categorize exercises based on the user's goal
            if (profile.goal === 'improve_shooting') {
              if (exerciseName.includes('shoot') || exerciseName.includes('shot') || 
                  exerciseName.includes('free throw') || exerciseName.includes('3-point')) {
                totalPrimary += 1;
              } else if (exerciseName.includes('form') || exerciseName.includes('technique')) {
                totalSecondary += 1;
              } else if (exerciseName.includes('accuracy') || exerciseName.includes('precision')) {
                totalTertiary += 1;
              } else {
                totalPrimary += 1; // Default to primary focus
              }
            } else if (profile.goal === 'better_layups') {
              if (exerciseName.includes('layup') || exerciseName.includes('finish')) {
                totalPrimary += 1;
              } else if (exerciseName.includes('finishing') || exerciseName.includes('rim')) {
                totalSecondary += 1;
              } else if (exerciseName.includes('footwork') || exerciseName.includes('step')) {
                totalTertiary += 1;
              } else {
                totalPrimary += 1;
              }
            } else if (profile.goal === 'develop_stepback') {
              if (exerciseName.includes('stepback') || exerciseName.includes('step back')) {
                totalPrimary += 1;
              } else if (exerciseName.includes('space') || exerciseName.includes('create')) {
                totalSecondary += 1;
              } else if (exerciseName.includes('balance') || exerciseName.includes('stability')) {
                totalTertiary += 1;
              } else {
                totalPrimary += 1;
              }
            } else if (profile.goal === 'improve_ball_handling') {
              if (exerciseName.includes('dribble') || exerciseName.includes('ball handling')) {
                totalPrimary += 1;
              } else if (exerciseName.includes('control') || exerciseName.includes('handle')) {
                totalSecondary += 1;
              } else if (exerciseName.includes('speed') || exerciseName.includes('quick')) {
                totalTertiary += 1;
              } else {
                totalPrimary += 1;
              }
            } else if (profile.goal === 'improve_defense') {
              if (exerciseName.includes('defense') || exerciseName.includes('defensive')) {
                totalPrimary += 1;
              } else if (exerciseName.includes('stance') || exerciseName.includes('position')) {
                totalSecondary += 1;
              } else if (exerciseName.includes('movement') || exerciseName.includes('slide')) {
                totalTertiary += 1;
              } else {
                totalPrimary += 1;
              }
            } else if (profile.goal === 'become_more_athletic') {
              if (exerciseName.includes('athletic') || exerciseName.includes('conditioning')) {
                totalPrimary += 1;
              } else if (exerciseName.includes('speed') || exerciseName.includes('sprint')) {
                totalSecondary += 1;
              } else if (exerciseName.includes('agility') || exerciseName.includes('quick')) {
                totalTertiary += 1;
              } else {
                totalPrimary += 1;
              }
            } else {
              // Default categorization
              if (exerciseName.includes('shoot') || exerciseName.includes('shot')) {
                totalPrimary += 1;
              } else if (exerciseName.includes('dribble') || exerciseName.includes('ball')) {
                totalSecondary += 1;
              } else if (exerciseName.includes('defense') || exerciseName.includes('defensive')) {
                totalTertiary += 1;
              } else {
                totalPrimary += 1;
              }
            }
          });
        }
      });

      // Get completed drills from user stats (using existing properties)
      const completedPrimary = userStats?.completedShootingDrills || 0;
      const completedSecondary = userStats?.completedDribblingDrills || 0;
      const completedTertiary = userStats?.completedDefenseDrills || 0;

      return {
        primary: { 
          completed: completedPrimary, 
          total: totalPrimary, 
          remaining: Math.max(0, totalPrimary - completedPrimary),
          label: focusAreas.primary.label,
          color: focusAreas.primary.color
        },
        secondary: { 
          completed: completedSecondary, 
          total: totalSecondary, 
          remaining: Math.max(0, totalSecondary - completedSecondary),
          label: focusAreas.secondary.label,
          color: focusAreas.secondary.color
        },
        tertiary: { 
          completed: completedTertiary, 
          total: totalTertiary, 
          remaining: Math.max(0, totalTertiary - completedTertiary),
          label: focusAreas.tertiary.label,
          color: focusAreas.tertiary.color
        }
      };
    };

    const drillProgress = getDrillProgress();

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 12 }}>Today's Focus</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ 
            flex: 1, 
            backgroundColor: colors.cardBackground, 
            borderRadius: 12, 
            padding: 16, 
            marginRight: 8, 
            shadowColor: '#000', 
            shadowOffset: { width: 0, height: 1 }, 
            shadowOpacity: 0.05, 
            shadowRadius: 4, 
            elevation: 2,
            borderWidth: 2,
            borderColor: '#D4AF37'
          }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{drillProgress.primary.remaining}</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>{drillProgress.primary.label} drills left</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 10, marginTop: 2 }}>
              {drillProgress.primary.completed}/{drillProgress.primary.total} completed
            </Text>
            <View style={{ 
              width: 24, 
              height: 24, 
              borderRadius: 12, 
              backgroundColor: drillProgress.primary.color + '20', 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginTop: 8 
            }}>
              <TargetIcon size={12} color={drillProgress.primary.color} />
            </View>
          </View>
          
          <View style={{ 
            flex: 1, 
            backgroundColor: colors.cardBackground, 
            borderRadius: 12, 
            padding: 16, 
            marginHorizontal: 4, 
            shadowColor: '#000', 
            shadowOffset: { width: 0, height: 1 }, 
            shadowOpacity: 0.05, 
            shadowRadius: 4, 
            elevation: 2,
            borderWidth: 2,
            borderColor: '#D4AF37'
          }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{drillProgress.secondary.remaining}</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>{drillProgress.secondary.label} drills left</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 10, marginTop: 2 }}>
              {drillProgress.secondary.completed}/{drillProgress.secondary.total} completed
            </Text>
            <View style={{ 
              width: 24, 
              height: 24, 
              borderRadius: 12, 
              backgroundColor: drillProgress.secondary.color + '20', 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginTop: 8 
            }}>
              <LightningIcon size={12} color={drillProgress.secondary.color} />
            </View>
          </View>
          
          <View style={{ 
            flex: 1, 
            backgroundColor: colors.cardBackground, 
            borderRadius: 12, 
            padding: 16, 
            marginLeft: 8, 
            shadowColor: '#000', 
            shadowOffset: { width: 0, height: 1 }, 
            shadowOpacity: 0.05, 
            shadowRadius: 4, 
            elevation: 2,
            borderWidth: 2,
            borderColor: '#D4AF37'
          }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{drillProgress.tertiary.remaining}</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>{drillProgress.tertiary.label} drills left</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 10, marginTop: 2 }}>
              {drillProgress.tertiary.completed}/{drillProgress.tertiary.total} completed
            </Text>
            <View style={{ 
              width: 24, 
              height: 24, 
              borderRadius: 12, 
              backgroundColor: drillProgress.tertiary.color + '20', 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginTop: 8 
            }}>
              <ShieldIcon size={12} color={drillProgress.tertiary.color} />
            </View>
          </View>
        </View>
      </View>
    );
  };



  const ExercisesCard = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>Exercise Library</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Exercises')}
          style={{
            backgroundColor: colors.accent,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8
          }}
        >
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600' }}>View All</Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity 
        onPress={() => navigation.navigate('Exercises')}
        style={{ backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <BasketballIcon size={16} color={colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>Browse Exercises</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 2 }}>Explore all available exercises by category</Text>
          </View>
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 16 }}>→</Text>
        </View>
      </TouchableOpacity>
    </View>
  );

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
    
    // Check local state first
    if (localSchedule[dateString]) {
      return localSchedule[dateString];
    }
    
    // Check if we have a training plan
    if (trainingPlan && trainingPlan.weeklySchedule) {
      const dayIndex = date.getDay();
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
        const dayIndex = date.getDay();
        const planDay = currentTrainingPlan.weeklySchedule[dayIndex];
        if (planDay) {
          return planDay.type === 'workout' ? 'workout' : 'rest';
        }
      }
    }
    
    // Fall back to store
    return getWorkoutStatus(date);
  };

  const getWorkoutStatusColor = (status: 'workout' | 'rest' | 'missed' | 'completed') => {
    switch (status) {
      case 'completed':
        return '#10B981'; // Green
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

  const getWeeklyWorkoutCount = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Start from Sunday
    
    let workoutCount = 0;
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const status = getWorkoutStatus(date);
      if (status === 'workout' || status === 'completed') {
        workoutCount++;
      }
    }
    return workoutCount;
  };

  const getRecommendedWorkouts = () => {
    // Based on user's commitment level from profile
    if (!profile?.commitmentPerWeek) return 3; // Default
    
    const commitmentMap = {
      '1-2': 2, // Use the higher end of the range for warnings
      '3-4': 4, // Use the higher end of the range for warnings
      '5+': 6   // Use a reasonable upper limit
    };
    
    return commitmentMap[profile.commitmentPerWeek as keyof typeof commitmentMap] || 3;
  };

  const getWeeklyRestDaysCount = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    let restDaysCount = 0;
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const status = getLocalWorkoutStatus(date);
      if (status === 'rest') {
        restDaysCount++;
      }
    }
    return restDaysCount;
  };

  const handleDatePress = (date: Date, event: any) => {
    setSelectedDate(date);
    
    // Get position of the pressed element
    event.target.measure((x: number, y: number, width: number, height: number, pageX: number, pageY: number) => {
      setOptionsPosition({
        x: pageX + width / 2 - 65, // Move options more to the left
        y: pageY + height + 20 // More space below the date
      });
    });
    
    setShowOptions(true);
    
    // Animate in with scale and fade
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(fadeAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      })
    ]).start();
  };

  const handleOptionSelect = (option: 'workout' | 'rest' | 'missed') => {
    if (!selectedDate) return;
    
    const dateString = selectedDate.toISOString().split('T')[0];
    const previousStatus = getWorkoutStatus(selectedDate);
    
    // Close options immediately
    setShowOptions(false);
    setSelectedDate(null);
    
    // Check for workout count warnings BEFORE making any changes
    const currentWorkouts = getWeeklyWorkoutCount();
    const recommendedWorkouts = getRecommendedWorkouts();
    
    // Calculate what the new workout count would be after this change
    let newWorkoutCount = currentWorkouts;
    
    if (option === 'workout' && previousStatus !== 'workout') {
      newWorkoutCount = currentWorkouts + 1;
    } else if (option !== 'workout' && previousStatus === 'workout') {
      newWorkoutCount = currentWorkouts - 1;
    }
    
    if (option === 'workout') {
      if (newWorkoutCount > recommendedWorkouts) {
        const extraWorkouts = newWorkoutCount - recommendedWorkouts;
        const workoutText = extraWorkouts === 1 ? 'workout' : 'workouts';
        
        // Get the correct recommendation text based on user's plan
        let recommendationText = '';
        if (profile?.commitmentPerWeek === '1-2') {
          recommendationText = '1-2 workouts per week';
        } else if (profile?.commitmentPerWeek === '3-4') {
          recommendationText = '3-4 workouts per week';
        } else if (profile?.commitmentPerWeek === '5+') {
          recommendationText = '5+ workouts per week';
        } else {
          recommendationText = `${recommendedWorkouts} workouts per week`;
        }
        
        Alert.alert(
          'More Workouts Than Recommended',
          `Your plan recommends ${recommendationText}, but you're planning ${newWorkoutCount}. You have ${extraWorkouts} extra ${workoutText}. Are you sure you want more workouts?`,
          [
            { 
              text: 'Yes, Continue', 
              style: 'default',
              onPress: () => {
                // Apply the change only after confirmation
                setLocalSchedule(prev => ({
                  ...prev,
                  [dateString]: option
                }));
                setForceUpdate(prev => prev + 1);
                updateWorkoutSchedule(dateString, option);
              }
            },
            { 
              text: 'Cancel', 
              style: 'cancel',
              onPress: () => {
                // Do nothing - no change was made yet
              }
            }
          ]
        );
      } else {
        // No warning needed, apply change immediately
        setLocalSchedule(prev => ({
          ...prev,
          [dateString]: option
        }));
        setForceUpdate(prev => prev + 1);
        updateWorkoutSchedule(dateString, option);
      }
    } else if (option === 'rest') {
      // Check if user is adding more rest days than allowed
      const currentRestDays = getWeeklyRestDaysCount();
      const maxRestDays = 7 - getRecommendedWorkouts(); // Calculate max rest days
      
      if (currentRestDays >= maxRestDays) {
        const extraRestDays = (currentRestDays + 1) - maxRestDays;
        const restText = extraRestDays === 1 ? 'rest day' : 'rest days';
        Alert.alert(
          'Too Many Rest Days',
          `Your plan allows ${maxRestDays} rest days per week, but you're planning ${currentRestDays + 1}. You have ${extraRestDays} extra ${restText}. Are you sure you want more rest days?`,
          [
            { 
              text: 'Yes, Continue', 
              style: 'default',
              onPress: () => {
                // Apply the change only after confirmation
                setLocalSchedule(prev => ({
                  ...prev,
                  [dateString]: option
                }));
                setForceUpdate(prev => prev + 1);
                updateWorkoutSchedule(dateString, option);
              }
            },
            { 
              text: 'Cancel', 
              style: 'cancel',
              onPress: () => {
                // Do nothing - no change was made yet
              }
            }
          ]
        );
      } else {
        // No warning needed, apply change immediately
        setLocalSchedule(prev => ({
          ...prev,
          [dateString]: option
        }));
        setForceUpdate(prev => prev + 1);
        updateWorkoutSchedule(dateString, option);
      }
    } else {
      // For missed, no warnings needed, apply change immediately
      setLocalSchedule(prev => ({
        ...prev,
        [dateString]: option
      }));
      setForceUpdate(prev => prev + 1);
      updateWorkoutSchedule(dateString, option);
    }
  };

  const closeOptions = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.spring(fadeAnim, {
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
  const FireIcon = ({ size = 16, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color}/>
      <Path d="M12 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#FF6B35"/>
    </Svg>
  );

  const BasketballIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" fill={color}/>
      <Path d="M12 2v20M2 12h20" stroke="#1A1A1A" strokeWidth="1.5"/>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="#1A1A1A" strokeWidth="0.5"/>
      <Path d="M6 6l12 12M18 6L6 18" stroke="#1A1A1A" strokeWidth="0.5"/>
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

  const OptionsOverlay = () => {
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
                marginBottom: 4,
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

            <TouchableOpacity
              onPress={() => handleOptionSelect('missed')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 8,
                backgroundColor: '#EF4444' + '20',
                borderWidth: 1,
                borderColor: '#EF4444' + '40'
              }}
            >
              <View style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: '#EF4444',
                marginRight: 10
              }} />
              <Text allowFontScaling={false} style={{ color: '#EF4444', fontWeight: '600', fontSize: 14 }}>
                Missed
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
      <DateSelector />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <MainStatsCard />
        <SkillCards />
        <ExercisesCard />
      </ScrollView>
      
      <BottomNavigation />
      <OptionsOverlay />
    </View>
  );
} 