import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Image } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import LogoHeader from '../components/LogoHeader';

export default function Progress() {
  const navigation = useNavigation<any>();
  const { profile, ageGroup, isPremium } = useAppStore();
  const { userStats, workoutHistory, initialize } = useTrainingStore();
  const { isDarkMode } = useDarkModeStore();

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Progress');
    
    initialize();
    return undefined;
  }, [initialize]));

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

  // SVG Icon Components
  const ChartIcon = ({ size = 18, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 20V10" stroke={color} strokeWidth="2"/>
      <Path d="M12 20V4" stroke={color} strokeWidth="2"/>
      <Path d="M6 20v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const BasketballIcon = ({ size = 16, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill={color}/>
      <Path d="M12 2v20M2 12h20" stroke="#1A1A1A" strokeWidth="1"/>
    </Svg>
  );

  const HomeIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke={color} strokeWidth="2"/>
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth="2"/>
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

  const Header = () => (
    <LogoHeader 
      title="Court AI"
      showBackButton={true}
      onBackPress={() => navigation.navigate('Home')}
    />
  );

  const PersonalStats = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: '#D4AF37' }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Your Basketball Profile</Text>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Position</Text>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{profile?.position || 'Not set'}</Text>
        </View>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Age Group</Text>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{ageGroup || 'Not set'}</Text>
        </View>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Height</Text>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{profile?.heightRange || 'Not set'}</Text>
        </View>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Main Goal</Text>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{profile?.goal || 'Not set'}</Text>
        </View>

        <TouchableOpacity style={{ backgroundColor: colors.border, borderRadius: 8, padding: 12, alignItems: 'center' }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>Edit Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const ProgressStats = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Your Progress</Text>
      
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
        <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, marginRight: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, borderWidth: 2, borderColor: '#D4AF37' }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, textAlign: 'center' }}>{userStats?.currentStreak || 0}</Text>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center', marginTop: 4 }}>Day Streak</Text>
        </View>
        
        <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, marginHorizontal: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, borderWidth: 2, borderColor: '#D4AF37' }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, textAlign: 'center' }}>{userStats?.totalWorkouts || 0}</Text>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center', marginTop: 4 }}>Sessions</Text>
        </View>
        
        <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, marginLeft: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, borderWidth: 2, borderColor: '#D4AF37' }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, textAlign: 'center' }}>{Math.round((userStats?.totalTimeSpent || 0) / 60 * 10) / 10}h</Text>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center', marginTop: 4 }}>Total Time</Text>
        </View>
      </View>
    </View>
  );

  const GoalProgress = () => {
    const getGoalTitle = () => {
      switch(profile?.goal) {
        case 'improve_shooting': return 'Shooting Consistency';
        case 'better_layups': return 'Layups & Finishing';
        case 'develop_stepback': return 'Stepback Jumper';
        case 'improve_ball_handling': return 'Ball Handling';
        case 'improve_defense': return 'Defense Skills';
        case 'become_more_athletic': return 'Athleticism';
        default: return 'Your Basketball Goal';
      }
    };

    const getGoalColor = () => {
      switch(profile?.goal) {
        case 'improve_shooting': return '#10B981';
        case 'better_layups': return '#3B82F6';
        case 'develop_stepback': return '#F59E0B';
        case 'improve_ball_handling': return '#8B5CF6';
        case 'improve_defense': return '#EF4444';
        case 'become_more_athletic': return '#06B6D4';
        default: return '#D4AF37';
      }
    };

    // Calculate progress based on user's training plan
    const calculateProgress = () => {
      if (!userStats || !profile?.goal) return { percentage: 0, completed: 0, total: 100 };
      
      // Get the user's training plan to calculate realistic targets
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      const trainingPlan = generatePersonalizedPlan(profile);
      
      if (!trainingPlan || !trainingPlan.weeklySchedule) {
        // Fallback to basic calculation
        const goalTargets = {
          'improve_shooting': { total: 100, completed: userStats.totalWorkouts * 2 },
          'better_layups': { total: 80, completed: userStats.totalWorkouts * 1.5 },
          'develop_stepback': { total: 120, completed: userStats.totalWorkouts * 2.5 },
          'improve_ball_handling': { total: 60, completed: userStats.totalWorkouts * 1.2 },
          'improve_defense': { total: 90, completed: userStats.totalWorkouts * 1.8 },
          'become_more_athletic': { total: 150, completed: userStats.totalWorkouts * 3 }
        };

        const target = goalTargets[profile.goal as keyof typeof goalTargets] || { total: 100, completed: 0 };
        const percentage = Math.min(Math.round((target.completed / target.total) * 100), 100);
        
        return {
          percentage,
          completed: Math.round(target.completed),
          total: target.total
        };
      }
      
      // Calculate based on the training plan
      const workoutDays = trainingPlan.weeklySchedule.filter((day: any) => day.type === 'workout').length;
      const weeklyTarget = workoutDays * 10; // 10 points per workout
      const monthlyTarget = weeklyTarget * 4; // 4 weeks
      
      const completed = userStats.totalWorkouts * 10; // 10 points per workout
      const percentage = Math.min(Math.round((completed / monthlyTarget) * 100), 100);
      
      return {
        percentage,
        completed: Math.round(completed),
        total: monthlyTarget
      };
    };

    const progress = calculateProgress();

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Goal Progress</Text>
        
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: '#D4AF37' }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 8 }}>{getGoalTitle()}</Text>
          
          <View style={{ backgroundColor: colors.border, borderRadius: 8, height: 8, marginBottom: 12 }}>
            <View style={{ 
              backgroundColor: progress.percentage >= 100 ? getGoalColor() : getGoalColor() + '80', 
              borderRadius: 8, 
              height: 8, 
              width: `${progress.percentage}%` 
            }} />
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>
              {progress.percentage}% Complete
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
              {progress.completed}/{progress.total} points
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
            <View>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{userStats?.totalWorkouts || 0}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Workouts Completed</Text>
            </View>
            <View>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{userStats?.currentStreak || 0} days</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Current Streak</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const RecentActivity = () => {
    const recentWorkouts = workoutHistory.slice(0, 2);
    
    return (
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Recent Activity</Text>
        
        {recentWorkouts.length > 0 ? (
          <View style={{ backgroundColor: colors.cardBackground, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, borderWidth: 2, borderColor: '#D4AF37' }}>
            {recentWorkouts.map((workout, index) => (
              <View key={workout.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#DCFCE7', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <BasketballIcon size={16} color={colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{workout.title}</Text>
                    <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 2 }}>
                      Completed {Math.floor((Date.now() - workout.completedAt.getTime()) / (1000 * 60 * 60))} hours ago
                    </Text>
                  </View>
                  <Text allowFontScaling={false} style={{ color: '#10B981', fontWeight: '600', fontSize: 12 }}>+{workout.points} pts</Text>
                </View>
                {index < recentWorkouts.length - 1 && (
                  <View style={{ height: 1, backgroundColor: '#F3F4F6', marginHorizontal: 20 }} />
                )}
              </View>
            ))}
          </View>
        ) : (
          <View style={{ backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, borderWidth: 2, borderColor: '#D4AF37' }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>No workouts completed yet</Text>
          </View>
        )}
      </View>
    );
  };

  const QuickActions = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 40 }}>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Quick Actions</Text>
      
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Training')}
          style={{ flex: 1, backgroundColor: colors.border, borderRadius: 12, padding: 16, marginRight: 8, alignItems: 'center' }}
        >
          <BasketballIcon size={24} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14, textAlign: 'center' }}>Start Training</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => navigation.navigate('Analytics')}
          style={{ flex: 1, backgroundColor: colors.border, borderRadius: 12, padding: 16, marginLeft: 8, alignItems: 'center' }}
        >
          <ChartIcon size={24} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14, textAlign: 'center' }}>View Stats</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const BottomNavigation = () => (
    <View style={{ backgroundColor: colors.cardBackground, paddingHorizontal: 24, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ alignItems: 'center', flex: 1 }}>
          <HomeIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={{ alignItems: 'center', flex: 1 }}>
          <ChartIcon size={20} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Progress</Text>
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

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <ProgressStats />
        <GoalProgress />
        <RecentActivity />
        <QuickActions />
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
