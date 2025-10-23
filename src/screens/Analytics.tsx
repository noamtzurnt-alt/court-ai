import React, { useState, useEffect } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';

const { width } = Dimensions.get('window');

export default function Analytics() {
  const navigation = useNavigation<any>();
  const { isDarkMode } = useDarkModeStore();
  const { userStats, workoutHistory } = useTrainingStore();
  const { profile } = useAppStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'weekly' | 'monthly' | 'goals'>('overview');

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Analytics');
    return undefined;
  }, []));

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

  const colors = getThemeColors();

  const getWeeklyData = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    const weekData = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const dayWorkouts = workoutHistory?.filter(workout => {
        const workoutDate = new Date(workout.completedAt);
        return workoutDate.toDateString() === date.toDateString();
      }) || [];
      
      weekData.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        date: date.getDate(),
        workouts: dayWorkouts.length,
        duration: dayWorkouts.reduce((sum, workout) => sum + (workout.duration || 0), 0),
        points: dayWorkouts.reduce((sum, workout) => sum + (workout.points || 0), 0)
      });
    }
    
    return weekData;
  };

  const getMonthlyData = () => {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    const monthData = [];
    for (let i = 1; i <= endOfMonth.getDate(); i++) {
      const date = new Date(today.getFullYear(), today.getMonth(), i);
      const dayWorkouts = workoutHistory?.filter(workout => {
        const workoutDate = new Date(workout.completedAt);
        return workoutDate.getDate() === i && workoutDate.getMonth() === today.getMonth();
      }) || [];
      
      monthData.push({
        day: i,
        workouts: dayWorkouts.length,
        duration: dayWorkouts.reduce((sum, workout) => sum + (workout.duration || 0), 0),
        points: dayWorkouts.reduce((sum, workout) => sum + (workout.points || 0), 0)
      });
    }
    
    return monthData;
  };

  const getGoalProgress = () => {
    if (!profile?.goal) return null;
    
    // Get the user's training plan to calculate realistic targets
    const { generatePersonalizedPlan } = require('../utils/planEngine');
    const trainingPlan = generatePersonalizedPlan(profile);
    
    if (!trainingPlan || !trainingPlan.weeklySchedule) {
      // Fallback to basic calculation
      const goalMap = {
        'improve_shooting': { target: 20, current: 8, description: 'Shooting workouts completed' },
        'better_layups': { target: 15, current: 5, description: 'Layup workouts completed' },
        'develop_stepback': { target: 18, current: 3, description: 'Stepback workouts completed' },
        'improve_ball_handling': { target: 25, current: 12, description: 'Ball handling workouts completed' },
        'improve_defense': { target: 20, current: 7, description: 'Defensive workouts completed' },
        'become_more_athletic': { target: 30, current: 15, description: 'Athletic workouts completed' }
      };
      
      return goalMap[profile.goal as keyof typeof goalMap] || { target: 20, current: 8, description: 'Workouts completed' };
    }
    
    // Calculate realistic targets based on the user's actual training plan
    const workoutDaysPerWeek = trainingPlan.weeklySchedule.filter((day: any) => day.type === 'workout').length;
    const monthlyTarget = Math.ceil(workoutDaysPerWeek * 4.3); // 4.3 weeks per month
    const currentProgress = userStats?.totalWorkouts || 0;
    
    const goalDescriptions = {
      'improve_shooting': 'Shooting-focused workouts completed',
      'better_layups': 'Layup-focused workouts completed', 
      'develop_stepback': 'Stepback-focused workouts completed',
      'improve_ball_handling': 'Ball handling workouts completed',
      'improve_defense': 'Defensive workouts completed',
      'become_more_athletic': 'Athletic workouts completed'
    };
    
    return {
      target: monthlyTarget,
      current: Math.min(currentProgress, monthlyTarget),
      description: goalDescriptions[profile.goal as keyof typeof goalDescriptions] || 'Workouts completed'
    };
  };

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
          { key: 'overview', label: 'Overview' },
          { key: 'weekly', label: 'Weekly' },
          { key: 'monthly', label: 'Monthly' },
          { key: 'goals', label: 'Goals' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key as any)}
            style={{
              flex: 1,
              backgroundColor: activeTab === tab.key ? colors.accent : 'transparent',
              borderRadius: 8,
              paddingVertical: 12,
              alignItems: 'center'
            }}
          >
            <Text style={{ 
              color: activeTab === tab.key ? '#1A1A1A' : colors.text, 
              fontWeight: '600', 
              fontSize: 12 
            }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const OverviewTab = () => (
    <View style={{ marginHorizontal: 24 }}>
      {/* Key Stats */}
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Key Statistics</Text>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>
              {userStats?.totalWorkouts || 0}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Total Workouts</Text>
          </View>
          <View style={{ width: 1, height: 40, backgroundColor: colors.border }} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>
              {Math.floor((userStats?.totalTimeSpent || 0) / 60)}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Hours Trained</Text>
          </View>
        </View>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>
              {userStats?.currentStreak || 0}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Day Streak</Text>
          </View>
          <View style={{ width: 1, height: 40, backgroundColor: colors.border }} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>
              {userStats?.totalPoints || 0}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Total Points</Text>
          </View>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Recent Activity</Text>
        
        {workoutHistory?.slice(0, 5).map((workout, index) => (
          <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent, marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{workout.title}</Text>
              <Text style={{ color: colors.secondaryText, fontSize: 12 }}>
                {new Date(workout.completedAt).toLocaleDateString()} • {workout.points} points
              </Text>
            </View>
          </View>
        )) || (
          <Text style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center', paddingVertical: 20 }}>
            No workouts completed yet
          </Text>
        )}
      </View>
    </View>
  );

  const WeeklyTab = () => {
    const weekData = getWeeklyData();
    const maxWorkouts = Math.max(...weekData.map(day => day.workouts));
    
    return (
      <View style={{ marginHorizontal: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>This Week</Text>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 }}>
            {weekData.map((day, index) => (
              <View key={index} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ 
                  height: day.workouts > 0 ? (day.workouts / maxWorkouts) * 80 : 4, 
                  width: 20, 
                  backgroundColor: colors.accent, 
                  borderRadius: 10,
                  marginBottom: 8
                }} />
                <Text style={{ color: colors.text, fontSize: 10, fontWeight: '600' }}>{day.day}</Text>
                <Text style={{ color: colors.secondaryText, fontSize: 8 }}>{day.workouts}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Weekly Summary</Text>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Total Workouts</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {weekData.reduce((sum, day) => sum + day.workouts, 0)}
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Total Time</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {Math.floor(weekData.reduce((sum, day) => sum + day.duration, 0) / 60)} min
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Total Points</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {weekData.reduce((sum, day) => sum + day.points, 0)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const MonthlyTab = () => {
    const monthData = getMonthlyData();
    const maxWorkouts = Math.max(...monthData.map(day => day.workouts));
    
    return (
      <View style={{ marginHorizontal: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>This Month</Text>
          
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {monthData.map((day, index) => (
              <View key={index} style={{ 
                width: (width - 80) / 7, 
                height: 30, 
                backgroundColor: day.workouts > 0 ? colors.accent : colors.border, 
                borderRadius: 4, 
                marginBottom: 4,
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Text style={{ 
                  color: day.workouts > 0 ? '#1A1A1A' : colors.text, 
                  fontSize: 10, 
                  fontWeight: '600' 
                }}>
                  {day.day}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Monthly Summary</Text>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Total Workouts</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {monthData.reduce((sum, day) => sum + day.workouts, 0)}
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Total Time</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {Math.floor(monthData.reduce((sum, day) => sum + day.duration, 0) / 60)} min
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Total Points</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {monthData.reduce((sum, day) => sum + day.points, 0)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const GoalsTab = () => {
    const goalProgress = getGoalProgress();
    
    return (
      <View style={{ marginHorizontal: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Goal Progress</Text>
          
          {goalProgress && (
            <>
              <Text style={{ color: colors.text, fontSize: 16, marginBottom: 8 }}>
                {goalProgress.description}
              </Text>
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={{ color: colors.text, fontSize: 14 }}>Progress</Text>
                <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
                  {goalProgress.current} / {goalProgress.target}
                </Text>
              </View>
              
              <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' }}>
                <View 
                  style={{ 
                    height: '100%', 
                    backgroundColor: colors.accent, 
                    width: `${(goalProgress.current / goalProgress.target) * 100}%`,
                    borderRadius: 4
                  }} 
                />
              </View>
              
              <Text style={{ color: colors.secondaryText, fontSize: 12, marginTop: 8, textAlign: 'center' }}>
                {Math.floor((goalProgress.current / goalProgress.target) * 100)}% Complete
              </Text>
            </>
          )}
        </View>

        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Achievements</Text>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Level</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {userStats?.level || 1}
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Longest Streak</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {userStats?.longestStreak || 0} days
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>Weekly Goal</Text>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
              {userStats?.weeklyProgress || 0} / {userStats?.weeklyGoal || 3}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'weekly':
        return <WeeklyTab />;
      case 'monthly':
        return <MonthlyTab />;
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
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {renderTabContent()}
      </ScrollView>
    </View>
  );
}
