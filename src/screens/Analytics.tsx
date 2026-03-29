import React, { useState } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

const { width } = Dimensions.get('window');

export default function Analytics() {
  const navigation = useNavigation<any>();
  const { isDarkMode } = useDarkModeStore();
  const { userStats, workoutHistory } = useTrainingStore();
  const { profile, trainingPlan, restDays, getWorkoutStatus } = useAppStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'progress' | 'goals'>('overview');
  const [localSchedule, setLocalSchedule] = useState<{[date: string]: 'workout' | 'rest' | 'missed' | 'completed'}>({});

  useFocusEffect(React.useCallback(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('localSchedule');
        if (saved) setLocalSchedule(JSON.parse(saved));
      } catch {}
    })();
    return undefined;
  }, []));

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

  // Helpers to match Home.tsx schedule logic
  const getLocalWorkoutStatus = (date: Date): 'workout' | 'rest' | 'missed' | 'completed' => {
    const dateString = date.toISOString().split('T')[0];
    // Local override first
    if (localSchedule[dateString]) {
      return localSchedule[dateString];
    }
    // Completed in store overrides
    try {
      const status = getWorkoutStatus(date);
      if (status === 'completed') return 'completed';
    } catch {}
    // Rest day from store restDays
    const dayIndex = date.getDay();
    if (restDays?.includes(dayIndex)) return 'rest';
    // Plan mapping
    if (trainingPlan && trainingPlan.weeklySchedule) {
      const planDay = trainingPlan.weeklySchedule[dayIndex];
      if (planDay) return planDay.type === 'workout' ? 'workout' : 'rest';
    }
    return 'workout';
  };

  const getWorkoutStatusColor = (status: 'workout' | 'rest' | 'missed' | 'completed') => {
    switch (status) {
      case 'completed':
        return '#8B5CF6'; // Purple for completed
      case 'rest':
        return '#10B981';
      case 'missed':
        return '#EF4444';
      case 'workout':
      default:
        return '#3B82F6';
    }
  };

  const getWorkoutStatusText = (status: 'workout' | 'rest' | 'missed' | 'completed') => {
    switch (status) {
      case 'completed':
        // Shorter label so it doesn't wrap under the circle
        return 'Complete';
      case 'rest':
        return 'Rest';
      case 'missed':
        return 'Missed';
      case 'workout':
      default:
        return 'Workout';
    }
  };

  // All available goals in the app
  const getAllGoals = () => [
    { id: 'improve_shooting', name: 'Shooting', color: '#D4AF37', description: 'Improve accuracy and form' },
    { id: 'better_layups', name: 'Layups', color: '#F59E0B', description: 'Master the art of layups' },
    { id: 'develop_stepback', name: 'Stepback', color: '#EF4444', description: 'Create space and score' },
    { id: 'improve_ball_handling', name: 'Ball Handling', color: '#8B5CF6', description: 'Control the ball better' },
    { id: 'improve_defense', name: 'Defense', color: '#10B981', description: 'Lock down opponents' },
    { id: 'become_more_athletic', name: 'Athleticism', color: '#3B82F6', description: 'Build speed and power' }
  ];

  // Simple analytics calculations using real data
  const getCurrentWeekStats = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    const weekWorkouts = workoutHistory?.filter(workout => {
      const workoutDate = new Date(workout.completedAt);
      return workoutDate >= startOfWeek;
    }) || [];
    
    return {
      workouts: weekWorkouts.length,
      totalTime: weekWorkouts.reduce((total, workout) => total + (workout.duration || 0), 0),
      days: Math.ceil((today.getTime() - startOfWeek.getTime()) / (1000 * 60 * 60 * 24))
    };
  };

  const getCurrentMonthStats = () => {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    const monthWorkouts = workoutHistory?.filter(workout => {
      const workoutDate = new Date(workout.completedAt);
      return workoutDate >= startOfMonth;
    }) || [];
    
    return {
      workouts: monthWorkouts.length,
      totalTime: monthWorkouts.reduce((total, workout) => total + (workout.duration || 0), 0),
      days: Math.ceil((today.getTime() - startOfMonth.getTime()) / (1000 * 60 * 60 * 24))
    };
  };

  const getGoalProgress = (goalId?: string) => {
    const currentGoal = goalId || profile?.goal;
    if (!currentGoal || !trainingPlan) return null;
    
    // Count workouts from workoutHistory filtered by goalId
    const goalWorkouts = workoutHistory.filter(w => w.goalId === currentGoal);
    const goalWorkoutCount = goalWorkouts.length;
    
    // Calculate realistic goal targets based on commitment
    let weeklyTarget: number;
    switch (profile?.commitmentPerWeek) {
      case '1-2':
        weeklyTarget = 1.5; // Average of 1-2 days
        break;
      case '3-4':
        weeklyTarget = 3.5; // Average of 3-4 days
        break;
      case '5+':
        weeklyTarget = 5.5; // Average of 5+ days
        break;
      default:
        weeklyTarget = 3.5;
    }
    
    // Set realistic long-term targets (~1 year = 52 weeks), with per-goal multipliers
    const multipliers: Record<string, number> = {
      improve_defense: 1.4,
      become_more_athletic: 1.3,
      improve_ball_handling: 1.2,
      develop_stepback: 1.1,
      improve_shooting: 1.0,
      better_layups: 0.9
    };
    const longTermTarget = Math.round(weeklyTarget * 52 * (multipliers[currentGoal] || 1));
    // Prefer per-goal workout count if available, otherwise use filtered workoutHistory
    const perGoalCount = (userStats as any)?.workoutsByGoal?.[currentGoal] ? Math.max(0, parseInt(String((userStats as any).workoutsByGoal[currentGoal]), 10)) : goalWorkoutCount;
    const currentProgress = perGoalCount;
    const percentage = Math.min(Math.round((currentProgress / longTermTarget) * 100), 100);
    
    const goalNames = {
      'improve_shooting': 'Shooting',
      'better_layups': 'Layups',
      'develop_stepback': 'Stepback',
      'improve_ball_handling': 'Ball Handling',
      'improve_defense': 'Defense',
      'become_more_athletic': 'Athleticism'
    };
    
    return {
      goal: goalNames[currentGoal as keyof typeof goalNames] || 'Basketball',
      target: longTermTarget,
      current: currentProgress,
      percentage
    };
  };

  const getAllGoalsProgress = () => {
    const allGoals = getAllGoals();
    return allGoals.map(goal => {
      const progress = getGoalProgress(goal.id);
      return {
        ...goal,
        progress: progress || { goal: goal.name, target: 0, current: 0, percentage: 0 }
      };
    });
  };

  const getWeeklyChart = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    const weekData: { day: string; status: 'workout' | 'rest' | 'missed' | 'completed'; isToday: boolean }[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const status = getLocalWorkoutStatus(date);
      weekData.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        status,
        isToday: date.toDateString() === today.toDateString()
      });
    }
    
    return weekData;
  };

  // SVG Icons
  const ChartIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 20V10" stroke={color} strokeWidth="2"/>
      <Path d="M12 20V4" stroke={color} strokeWidth="2"/>
      <Path d="M6 20v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const TargetIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const FireIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color}/>
      <Path d="M12 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#FF6B35"/>
    </Svg>
  );

  const ClockIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2"/>
      <Path d="M12 7v5l4 2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );

  const TrophyIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" stroke={color} strokeWidth="2"/>
      <Path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M4 11h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3z" stroke={color} strokeWidth="2"/>
      <Path d="M10 14v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const Header = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Analytics</Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const TabNavigation = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', backgroundColor: colors.border, borderRadius: 12, padding: 4 }}>
        {[
          { key: 'overview', label: 'Overview', icon: ChartIcon },
          { key: 'progress', label: 'Progress', icon: FireIcon },
          { key: 'goals', label: 'Goals', icon: TargetIcon }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key as any)}
            style={{
              flex: 1,
              backgroundColor: activeTab === tab.key ? colors.accent : 'transparent',
              borderRadius: 8,
              paddingVertical: 12,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center'
            }}
          >
            <tab.icon size={16} color={activeTab === tab.key ? '#1A1A1A' : colors.text} />
            <Text allowFontScaling={false} style={{ 
              color: activeTab === tab.key ? '#1A1A1A' : colors.text, 
              fontWeight: '600', 
              fontSize: 12,
              marginLeft: 6
            }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const OverviewTab = () => {
    const weekStats = getCurrentWeekStats();
    const monthStats = getCurrentMonthStats();
    
    return (
      <View style={{ marginHorizontal: 24 }}>
        {/* Key Stats Cards */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
          <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginRight: 8, borderWidth: 2, borderColor: '#3B82F6', shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <TrophyIcon size={20} color={'#3B82F6'} />
              <Text allowFontScaling={false} style={{ color: '#3B82F6', fontSize: 14, fontWeight: '700', marginLeft: 8 }}>Total Workouts</Text>
            </View>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 28, fontWeight: '900' }}>
              {userStats?.totalWorkouts || 0}
            </Text>
          </View>
          
          <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginLeft: 8, borderWidth: 2, borderColor: colors.accent, shadowColor: colors.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <ClockIcon size={20} color={colors.accent} />
              <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 14, fontWeight: '700', marginLeft: 8 }}>Today</Text>
            </View>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 28, fontWeight: '900' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short' })}
            </Text>
          </View>
        </View>

        {/* Streak Card */}
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 2, borderColor: '#F59E0B', shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <FireIcon size={20} color={'#F59E0B'} />
            <Text allowFontScaling={false} style={{ color: '#F59E0B', fontSize: 14, fontWeight: '700', marginLeft: 8 }}>Current Streak</Text>
          </View>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 32, fontWeight: '900' }}>
            {userStats?.currentStreak || 0} days
          </Text>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>
            Keep it up! 🔥
          </Text>
        </View>

        {/* This Week Chart */}
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, borderWidth: 2, borderColor: '#D4AF37', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 16, textAlign: 'center' }}>
            This Week
          </Text>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 100, marginBottom: 16 }}>
            {getWeeklyChart().map((day, index) => (
              <View key={index} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ 
                  height: 24, 
                  width: 24, 
                  backgroundColor: day.status === 'completed'
                    ? getWorkoutStatusColor('completed')
                    : (day.isToday ? colors.accent : getWorkoutStatusColor(day.status)), 
                  borderRadius: 12,
                  marginBottom: 6,
                  borderWidth: 2,
                  borderColor: day.status === 'completed'
                    ? getWorkoutStatusColor('completed')
                    : (day.isToday ? colors.accent : getWorkoutStatusColor(day.status))
                }} />
                <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 10, fontWeight: '600' }}>{day.day}</Text>
                <Text allowFontScaling={false} style={{ color: getWorkoutStatusColor(day.status), fontSize: 8 }}>{getWorkoutStatusText(day.status)}</Text>
              </View>
            ))}
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 20, fontWeight: '900' }}>{weekStats.workouts}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Workouts</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 20, fontWeight: '900' }}>{Math.floor(weekStats.totalTime / 60)}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Minutes</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const ProgressTab = () => {
    const weekStats = getCurrentWeekStats();
    const monthStats = getCurrentMonthStats();
    
    // Consistency score blends recent streak and weekly adherence
    const currentStreak = userStats?.currentStreak || 0;
    const weeklyTarget = profile?.commitmentPerWeek === '1-2' ? 1.5 : profile?.commitmentPerWeek === '3-4' ? 3.5 : 5.5;
    const adherence = Math.min(weekStats.workouts / Math.max(weeklyTarget, 1), 1);
    const streakFactor = Math.min(currentStreak / 14, 1); // cap at 2 weeks
    const consistencyScore = Math.min(Math.round((streakFactor * 50) + (adherence * 50)), 100);
    
    return (
      <View style={{ marginHorizontal: 24 }}>
        {/* Consistency Score */}
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 2, borderColor: '#10B981', shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <FireIcon size={20} color={'#10B981'} />
            <Text allowFontScaling={false} style={{ color: '#10B981', fontSize: 18, fontWeight: '800', marginLeft: 8 }}>
              Consistency Score
            </Text>
          </View>
          
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 32, fontWeight: '900' }}>
              {consistencyScore}%
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>
              Based on your actual progress
            </Text>
          </View>
          
          <View style={{ backgroundColor: colors.border, borderRadius: 8, height: 12, marginBottom: 16 }}>
            <View style={{ 
              backgroundColor: consistencyScore >= 80 ? '#10B981' : consistencyScore >= 60 ? '#F59E0B' : '#EF4444', 
              borderRadius: 8, 
              height: 12, 
              width: `${consistencyScore}%` 
            }} />
          </View>
          
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center' }}>
            {consistencyScore >= 80 ? 'Excellent consistency!' : consistencyScore >= 60 ? 'Good progress!' : 'Keep pushing!'}
          </Text>
        </View>

        {/* Workout Frequency */}
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 2, borderColor: '#8B5CF6', shadowColor: '#8B5CF6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <ChartIcon size={20} color={'#8B5CF6'} />
            <Text allowFontScaling={false} style={{ color: '#8B5CF6', fontSize: 18, fontWeight: '800', marginLeft: 8 }}>
              Workout Frequency
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>
                {weekStats.workouts}
              </Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
                This Week
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>
                {monthStats.workouts}
              </Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
                This Month
              </Text>
            </View>
          </View>
          
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center' }}>
            Target: {profile?.commitmentPerWeek === '1-2' ? '1-2' : profile?.commitmentPerWeek === '3-4' ? '3-4' : '5+'} days per week
          </Text>
        </View>

        {/* Recent Activity (most recent only with category and day) */}
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, borderWidth: 2, borderColor: '#D4AF37', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 16, textAlign: 'center' }}>
            Recent Activity
          </Text>
          {workoutHistory && workoutHistory.length > 0 ? (
            (() => {
              const workout = workoutHistory[0] as any;
              const goalMap: Record<string, string> = {
                improve_shooting: 'Shooting',
                better_layups: 'Layups',
                develop_stepback: 'Stepback',
                improve_ball_handling: 'Ball Handling',
                improve_defense: 'Defense',
                become_more_athletic: 'Athleticism'
              };
              const category = goalMap[workout.goalId] || goalMap[profile?.goal || ''] || 'Basketball';
              const day = new Date(workout.completedAt).toLocaleDateString('en-US', { weekday: 'long' });
              return (
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.border, borderRadius: 8, padding: 12 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent, marginRight: 12 }} />
                  <View style={{ flex: 1 }}>
                    <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{workout.title} • {category}</Text>
                    <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
                      {day} • {new Date(workout.completedAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              );
            })()
          ) : (
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center', paddingVertical: 20 }}>
              No workouts completed yet
            </Text>
          )}
        </View>
      </View>
    );
  };

  const GoalsTab = () => {
    const allGoalsProgress = getAllGoalsProgress();
    const currentGoalProgress = getGoalProgress();
    
    return (
      <View style={{ marginHorizontal: 24 }}>
        {/* Current Goal Progress */}
        {currentGoalProgress ? (
          <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 2, borderColor: '#D4AF37', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <TargetIcon size={20} color={'#D4AF37'} />
              <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 18, fontWeight: '800', marginLeft: 8 }}>
                Current Goal: {currentGoalProgress.goal}
              </Text>
            </View>
            
            <View style={{ alignItems: 'center', marginBottom: 16 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 32, fontWeight: '900' }}>
                {currentGoalProgress.percentage}%
              </Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>
                {currentGoalProgress.current} / {currentGoalProgress.target} workouts
              </Text>
            </View>
            
            <View style={{ backgroundColor: colors.border, borderRadius: 8, height: 12, marginBottom: 16 }}>
              <View style={{ 
                backgroundColor: currentGoalProgress.percentage >= 100 ? '#10B981' : '#D4AF37', 
                borderRadius: 8, 
                height: 12, 
                width: `${currentGoalProgress.percentage}%` 
              }} />
            </View>
            
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center' }}>
              {currentGoalProgress.percentage >= 100 ? 'Goal achieved! 🎉' : 'Keep going to reach your goal!'}
            </Text>
          </View>
        ) : (
          <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 2, borderColor: '#D4AF37', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <TargetIcon size={20} color={'#D4AF37'} />
              <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 18, fontWeight: '800', marginLeft: 8 }}>
                Current Goal: {profile?.goal ? (() => {
                  const goalNames: Record<string, string> = {
                    'improve_shooting': 'Shooting',
                    'better_layups': 'Layups',
                    'develop_stepback': 'Stepback',
                    'improve_ball_handling': 'Ball Handling',
                    'improve_defense': 'Defense',
                    'become_more_athletic': 'Athleticism'
                  };
                  return goalNames[profile.goal] || profile.goal;
                })() : 'Not Set'}
              </Text>
            </View>
            {profile?.goal ? (
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>
                Track your progress for this goal
              </Text>
            ) : (
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>
                Set a goal in Your Plan to track your progress
              </Text>
            )}
          </View>
        )}

        {/* All Goals Overview */}
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, borderWidth: 2, borderColor: '#8B5CF6', shadowColor: '#8B5CF6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 16, textAlign: 'center' }}>
            All Goals Overview
          </Text>
          
          {allGoalsProgress.map((goal, index) => (
            <View key={goal.id} style={{ 
              marginBottom: 12, 
              padding: 12, 
              backgroundColor: colors.border, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: goal.id === profile?.goal ? goal.color : colors.border
            }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: 4, 
                    backgroundColor: goal.color, 
                    marginRight: 8 
                  }} />
                  <Text allowFontScaling={false} style={{ 
                    color: colors.text, 
                    fontSize: 14, 
                    fontWeight: '600' 
                  }}>
                    {goal.name}
                    {goal.id === profile?.goal && ' (Current)'}
                  </Text>
                </View>
                <Text allowFontScaling={false} style={{ 
                  color: goal.color, 
                  fontSize: 14, 
                  fontWeight: '700' 
                }}>
                  {goal.progress.percentage}%
                </Text>
              </View>
              
              <View style={{ backgroundColor: colors.background, borderRadius: 4, height: 6, marginBottom: 4 }}>
                <View style={{ 
                  backgroundColor: goal.color, 
                  borderRadius: 4, 
                  height: 6, 
                  width: `${goal.progress.percentage}%` 
                }} />
              </View>
              
              <Text allowFontScaling={false} style={{ 
                color: colors.secondaryText, 
                fontSize: 11, 
                textAlign: 'center' 
              }}>
                {goal.progress.current} / {goal.progress.target} workouts
              </Text>
            </View>
          ))}
        </View>

        {/* Removed Current Goal Breakdown section as requested */}
      </View>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'progress':
        return <ProgressTab />;
      case 'goals':
        return <GoalsTab />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      <TabNavigation />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {renderTabContent()}
      </ScrollView>
    </View>
  );
}