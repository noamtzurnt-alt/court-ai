import React, { useState, useEffect } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Animated, Dimensions } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';
import { 
  ACHIEVEMENTS, 
  getAchievementsByCategory, 
  getAchievementsByRarity, 
  getUnlockedAchievements, 
  getLockedAchievements,
  calculateAchievementProgress 
} from '../utils/achievements';

const { width } = Dimensions.get('window');

export default function Achievements() {
  const navigation = useNavigation<any>();
  const { isDarkMode } = useDarkModeStore();
  const { userStats } = useTrainingStore();
  const { profile } = useAppStore();

  const [activeTab, setActiveTab] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [activeCategory, setActiveCategory] = useState<'all' | 'workout' | 'streak' | 'skill' | 'milestone' | 'special'>('all');
  const [achievements, setAchievements] = useState(ACHIEVEMENTS);

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Achievements');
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

  // SVG Icon Components
  const TrophyIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" stroke={color} strokeWidth="2"/>
      <Path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M4 11h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3z" stroke={color} strokeWidth="2"/>
      <Path d="M10 14v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return '#10B981';
      case 'rare': return '#3B82F6';
      case 'epic': return '#8B5CF6';
      case 'legendary': return '#F59E0B';
      default: return colors.border;
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return '🥉';
      case 'rare': return '🥈';
      case 'epic': return '🥇';
      case 'legendary': return '👑';
      default: return <TrophyIcon size={20} color={colors.accent} />;
    }
  };

  const getCurrentValue = (achievement: any) => {
    // Get the user's training plan to calculate plan-specific achievements
    const { generatePersonalizedPlan } = require('../utils/planEngine');
    const trainingPlan = generatePersonalizedPlan(profile);
    
    switch (achievement.requirement.type) {
      case 'workouts_completed':
        return userStats?.totalWorkouts || 0;
      case 'streak_days':
        return userStats?.currentStreak || 0;
      case 'total_time':
        return Math.floor((userStats?.totalTimeSpent || 0) / 60); // Convert seconds to minutes
      case 'points_earned':
        return userStats?.totalPoints || 0;
      case 'plan_adherence':
        // Calculate plan adherence based on completed workouts vs planned workouts
        if (trainingPlan && trainingPlan.weeklySchedule) {
          const workoutDays = trainingPlan.weeklySchedule.filter((day: any) => day.type === 'workout').length;
          const weeksCompleted = Math.floor((userStats?.totalWorkouts || 0) / workoutDays);
          return weeksCompleted;
        }
        return 0;
      case 'goal_specific':
        // Calculate goal-specific progress
        if (profile?.goal && trainingPlan) {
          const goalProgress = userStats?.totalWorkouts || 0;
          return goalProgress;
        }
        return 0;
      default:
        return 0;
    }
  };

  const updateAchievements = () => {
    const updatedAchievements = achievements.map(achievement => {
      const currentValue = getCurrentValue(achievement);
      const progress = calculateAchievementProgress(achievement, currentValue);
      const unlocked = currentValue >= achievement.requirement.value;
      
      return {
        ...achievement,
        progress,
        unlocked,
        unlockedAt: unlocked && !achievement.unlocked ? new Date() : achievement.unlockedAt
      };
    });
    
    setAchievements(updatedAchievements);
  };

  useEffect(() => {
    updateAchievements();
  }, [userStats]);

  const filteredAchievements = achievements.filter(achievement => {
    if (activeTab === 'unlocked') return achievement.unlocked;
    if (activeTab === 'locked') return !achievement.unlocked;
    if (activeCategory !== 'all') return achievement.category === activeCategory;
    return true;
  });

  const Header = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Achievements</Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const StatsCard = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Your Progress</Text>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>
              {achievements.filter(a => a.unlocked).length}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Unlocked</Text>
          </View>
          <View style={{ width: 1, height: 40, backgroundColor: colors.border }} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>
              {achievements.length}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Total</Text>
          </View>
        </View>
        
        <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' }}>
          <View 
            style={{ 
              height: '100%', 
              backgroundColor: colors.accent, 
              width: `${(achievements.filter(a => a.unlocked).length / achievements.length) * 100}%`,
              borderRadius: 4
            }} 
          />
        </View>
      </View>
    </View>
  );

  const TabNavigation = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', backgroundColor: colors.border, borderRadius: 12, padding: 4 }}>
        {[
          { key: 'all', label: 'All' },
          { key: 'unlocked', label: 'Unlocked' },
          { key: 'locked', label: 'Locked' }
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
            <Text allowFontScaling={false} style={{ 
              color: activeTab === tab.key ? '#1A1A1A' : colors.text, 
              fontWeight: '600', 
              fontSize: 14 
            }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const CategoryFilter = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            { key: 'all', label: 'All' },
            { key: 'workout', label: 'Workout' },
            { key: 'streak', label: 'Streak' },
            { key: 'skill', label: 'Skill' },
            { key: 'milestone', label: 'Milestone' },
            { key: 'special', label: 'Special' }
          ].map((category) => (
            <TouchableOpacity
              key={category.key}
              onPress={() => setActiveCategory(category.key as any)}
              style={{
                backgroundColor: activeCategory === category.key ? colors.accent : colors.border,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20
              }}
            >
              <Text allowFontScaling={false} style={{ 
                color: activeCategory === category.key ? '#1A1A1A' : colors.text, 
                fontWeight: '600', 
                fontSize: 12 
              }}>
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const AchievementCard = ({ achievement }: { achievement: any }) => {
    const currentValue = getCurrentValue(achievement);
    const progress = calculateAchievementProgress(achievement, currentValue);
    
    const shareAchievement = () => {
      if (achievement.unlocked) {
        navigation.navigate('ShareAchievement', {
          achievement: {
            name: achievement.name,
            description: achievement.description,
            icon: achievement.icon,
            rarity: achievement.rarity,
            points: achievement.points,
            unlockedAt: achievement.unlockedAt
          }
        });
      }
    };
    
    return (
      <View style={{ 
        marginHorizontal: 24, 
        marginBottom: 16,
        backgroundColor: colors.cardBackground, 
        borderRadius: 16, 
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        opacity: achievement.unlocked ? 1 : 0.7
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <Text allowFontScaling={false} style={{ fontSize: 32, marginRight: 12 }}>
            {achievement.unlocked ? achievement.icon : '🔒'}
          </Text>
          <View style={{ flex: 1 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 16, marginBottom: 4 }}>
              {achievement.name}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
              {achievement.description}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <View style={{ 
              backgroundColor: getRarityColor(achievement.rarity), 
              paddingHorizontal: 8, 
              paddingVertical: 4, 
              borderRadius: 12,
              marginBottom: 4
            }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '600' }}>
                {getRarityIcon(achievement.rarity)} {achievement.rarity.toUpperCase()}
              </Text>
            </View>
            <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>
              {achievement.points} pts
            </Text>
          </View>
        </View>
        
        {!achievement.unlocked && (
          <View style={{ marginTop: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 12, fontWeight: '600' }}>
                Progress: {currentValue} / {achievement.requirement.value}
              </Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
                {progress}%
              </Text>
            </View>
            <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' }}>
              <View 
                style={{ 
                  height: '100%', 
                  backgroundColor: colors.accent, 
                  width: `${progress}%`,
                  borderRadius: 3
                }} 
              />
            </View>
          </View>
        )}
        
        {achievement.unlocked && achievement.unlockedAt && (
          <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>
                ✓ Unlocked {achievement.unlockedAt.toLocaleDateString()}
              </Text>
              <TouchableOpacity
                onPress={shareAchievement}
                style={{
                  backgroundColor: colors.accent,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 8
                }}
              >
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 10, fontWeight: '600' }}>
                  Share
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      <StatsCard />
      <TabNavigation />
      <CategoryFilter />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {filteredAchievements.map((achievement, index) => (
          <AchievementCard key={achievement.id} achievement={achievement} />
        ))}
        
        {filteredAchievements.length === 0 && (
          <View style={{ alignItems: 'center', paddingVertical: 40 }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16 }}>
              No achievements found
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
