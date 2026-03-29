import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Image, InteractionManager } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import LogoHeader from '../components/LogoHeader';

export default function Progress() {
  const navigation = useNavigation<any>();
  const { profile, ageGroup, isPremium, trainingPlan } = useAppStore();
  const { userStats, workoutHistory, initialize } = useTrainingStore();
  const { isDarkMode } = useDarkModeStore();

  useFocusEffect(React.useCallback(() => {
    // Don't run any heavy operations - let the UI be completely responsive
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

  const getDayName = () => {
    // Use short day names to keep the layout tight in the "Day" card
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[new Date().getDay()];
  };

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

  // Activity icon (waveform/pulse) for Recent Activity card
  const ActivityIcon = ({ size = 28, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M2 12h4l2-6 4 12 2-6h6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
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
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, textAlign: 'center' }}>{getDayName()}</Text>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center', marginTop: 4 }}>Day</Text>
        </View>
      </View>
    </View>
  );

  const GoalProgress = () => {
    // All available goals to browse
    const goals = [
      { id: 'improve_shooting', label: 'Shooting' },
      { id: 'better_layups', label: 'Layups' },
      { id: 'develop_stepback', label: 'Stepback' },
      { id: 'improve_ball_handling', label: 'Ball Handling' },
      { id: 'improve_defense', label: 'Defense' },
      { id: 'become_more_athletic', label: 'Athleticism' },
    ];

    // Ensure the user's current plan goal is shown first and selected by default
    const orderedGoals = React.useMemo(() => {
      if (!profile?.goal) return goals;
      const idx = goals.findIndex(g => g.id === profile.goal);
      if (idx <= 0) return goals;
      const copy = [...goals];
      const [current] = copy.splice(idx, 1);
      return [current, ...copy];
    }, [profile?.goal]);

    const [selectedGoal, setSelectedGoal] = React.useState<string>(profile?.goal || goals[0].id);

    const getGoalTitle = (goal?: string) => {
      const g = goal || selectedGoal;
      switch(g) {
        case 'improve_shooting': return 'Shooting Consistency';
        case 'better_layups': return 'Layups & Finishing';
        case 'develop_stepback': return 'Stepback Jumper';
        case 'improve_ball_handling': return 'Ball Handling';
        case 'improve_defense': return 'Defense Skills';
        case 'become_more_athletic': return 'Athleticism';
        default: return 'Your Basketball Goal';
      }
    };

    const getGoalColor = (goal?: string) => {
      const g = goal || selectedGoal;
      switch(g) {
        case 'improve_shooting': return '#D4AF37';
        case 'better_layups': return '#F59E0B';
        case 'develop_stepback': return '#EF4444';
        case 'improve_ball_handling': return '#8B5CF6';
        case 'improve_defense': return '#10B981';
        case 'become_more_athletic': return '#3B82F6';
        default: return '#D4AF37';
      }
    };

    // Calculate progress identical to Analytics.tsx Goals tab
    const calculateProgress = (goal: string) => {
      if (!userStats || !profile || !trainingPlan) {
        return { percentage: 0, completed: 0, total: 0 };
      }

      const currentGoal = goal || profile.goal;
      if (!currentGoal) {
        return { percentage: 0, completed: 0, total: 0 };
      }

      // Count workouts from workoutHistory filtered by goalId
      const goalWorkouts = workoutHistory.filter(w => w.goalId === currentGoal);
      const goalWorkoutCount = goalWorkouts.length;

      // weeklyTarget based on user's commitment (same logic as Analytics.tsx)
      let weeklyTarget: number;
      switch (profile?.commitmentPerWeek) {
        case '1-2':
          weeklyTarget = 1.5;
          break;
        case '3-4':
          weeklyTarget = 3.5;
          break;
        case '5+':
          weeklyTarget = 5.5;
          break;
        default:
          weeklyTarget = 3.5;
      }

      // Long-term target (~1 year) with per-goal multipliers
      const multipliers: Record<string, number> = {
        improve_defense: 1.4,
        become_more_athletic: 1.3,
        improve_ball_handling: 1.2,
        develop_stepback: 1.1,
        improve_shooting: 1.0,
        better_layups: 0.9,
      };

      const longTermTarget = Math.round(
        weeklyTarget * 52 * (multipliers[currentGoal] || 1)
      );

      // Prefer per-goal workout count from stats when available
      const perGoalCount =
        (userStats as any)?.workoutsByGoal?.[currentGoal] != null
          ? Math.max(
              0,
              parseInt(
                String((userStats as any).workoutsByGoal[currentGoal]),
                10
              )
            )
          : goalWorkoutCount;

      const currentProgress = perGoalCount;
      const percentage = longTermTarget
        ? Math.min(Math.round((currentProgress / longTermTarget) * 100), 100)
        : 0;

      return {
        percentage,
        completed: currentProgress,
        total: longTermTarget,
      };
    };

    const progress = calculateProgress(selectedGoal);

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 12 }}>Goal Progress</Text>

        {/* Goal selector chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 4, paddingHorizontal: 2, marginBottom: 12 }}>
          {orderedGoals.map(g => {
            const active = selectedGoal === g.id;
            const color = getGoalColor(g.id);
            return (
              <TouchableOpacity
                key={g.id}
                onPress={() => setSelectedGoal(g.id)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 16,
                  marginRight: 8,
                  backgroundColor: active ? color + '20' : colors.cardBackground,
                  borderWidth: 1,
                  borderColor: active ? color : colors.border
                }}
              >
                <Text allowFontScaling={false} style={{ color: active ? color : colors.secondaryText, fontWeight: active ? '700' : '500', fontSize: 13 }}>{g.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: '#D4AF37' }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 8 }}>{getGoalTitle(selectedGoal)}</Text>
          
          <View style={{ backgroundColor: colors.border, borderRadius: 8, height: 8, marginBottom: 12 }}>
            <View style={{ 
              backgroundColor: progress.percentage >= 100 ? getGoalColor(selectedGoal) : getGoalColor(selectedGoal) + '80', 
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
              {progress.completed}/{progress.total}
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

  const ActivityAndActions = () => {
    const recentWorkouts = workoutHistory.slice(0, 3);
    
    // Goal mapping for Recent Activity
    const goalMap: Record<string, string> = {
      improve_shooting: 'Shooting',
      better_layups: 'Layups',
      develop_stepback: 'Stepback',
      improve_ball_handling: 'Ball Handling',
      improve_defense: 'Defense',
      become_more_athletic: 'Athleticism'
    };
    
    return (
      <View style={{ marginHorizontal: 24, marginBottom: 32 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 12 }}>Activity & Stats</Text>
        
        {/* Recent Activity - same as Analytics */}
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 2, borderColor: '#D4AF37', shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 16, textAlign: 'center' }}>
            Recent Activity
          </Text>
          {workoutHistory && workoutHistory.length > 0 ? (
            (() => {
              const workout = workoutHistory[0] as any;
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
        
        <View style={{ flexDirection: 'row' }}>
          {/* View Stats Card */}
          <TouchableOpacity 
            onPress={() => navigation.navigate('Analytics')}
            style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 16, padding: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: '#D4AF37' }}
          >
            <ChartIcon size={28} color={colors.accent} />
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '800', fontSize: 16, marginTop: 8, textAlign: 'center' }}>View Stats</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4, textAlign: 'center' }}>Deep dive into your progress</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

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
        <ActivityAndActions />
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
