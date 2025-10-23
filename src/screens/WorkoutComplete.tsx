import React, { useEffect, useRef } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Animated, Dimensions } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTrainingStore } from '../store/useTrainingStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

interface WorkoutCompleteData {
  workoutData: any;
  duration: number;
  points: number;
  exercisesCompleted: number;
  planAdherence?: boolean;
}

export default function WorkoutComplete() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { userStats } = useTrainingStore();
  const { isDarkMode } = useDarkModeStore();

  const data: WorkoutCompleteData = route.params;

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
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
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      })
    ]).start();

    // Haptic feedback for completion
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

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
  const PartyIcon = ({ size = 64, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill={color}/>
      <Circle cx="8" cy="8" r="2" fill="#FF6B35"/>
      <Circle cx="16" cy="8" r="2" fill="#FF6B35"/>
      <Circle cx="12" cy="16" r="2" fill="#FF6B35"/>
    </Svg>
  );

  const TargetIcon = ({ size = 16, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const ShareIcon = ({ size = 16, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" stroke={color} strokeWidth="2"/>
      <Path d="M16 6l-4-4-4 4" stroke={color} strokeWidth="2"/>
      <Path d="M12 2v13" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const getMotivationalMessage = () => {
    // Check if this workout was from the user's plan
    const planAdherence = data.planAdherence || false;
    
    if (planAdherence) {
      const planMessages = [
        "Perfect! You're following your training plan! 🎯",
        "Excellent! You're staying on track with your goals! 🏀",
        "Outstanding! Your plan adherence is paying off! ⭐",
        "Fantastic! You're building consistency with your plan! 💪",
        "Amazing! You're executing your plan perfectly! 🏆"
      ];
      return planMessages[Math.floor(Math.random() * planMessages.length)];
    } else {
      const messages = [
        "Great job! You're getting stronger every day! 💪",
        "Excellent work! Consistency is key to success! 🏀",
        "Amazing! You're building the foundation for greatness! ⭐",
        "Outstanding! Every workout brings you closer to your goals! 🎯",
        "Fantastic! You're developing the skills of a champion! 🏆"
      ];
      return messages[Math.floor(Math.random() * messages.length)];
    }
  };

  const Header = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <View style={{ width: 40 }} />
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Workout Complete!</Text>
      <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>✓</Text>
      </TouchableOpacity>
    </View>
  );

  const CompletionCard = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
      }}
    >
      <View style={{ 
        backgroundColor: colors.cardBackground, 
        borderRadius: 20, 
        padding: 24, 
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8
      }}>
        <PartyIcon size={64} color={colors.accent} />
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8 }}>
          Workout Complete!
        </Text>
        <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, textAlign: 'center', marginBottom: 20 }}>
          {getMotivationalMessage()}
        </Text>
        
        <View style={{ 
          backgroundColor: colors.accent, 
          borderRadius: 16, 
          padding: 16, 
          width: '100%',
          alignItems: 'center'
        }}>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 18, marginBottom: 4 }}>
            {data.workoutData.title}
          </Text>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 14 }}>
            {formatDuration(data.duration)}
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const StatsCard = () => {
    // Get plan adherence info
    const planAdherence = data.planAdherence || false;
    
    return (
      <Animated.View 
        style={{ 
          marginHorizontal: 24, 
          marginBottom: 24,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }}
      >
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Workout Stats</Text>
        
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>{formatDuration(data.duration)}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Duration</Text>
            </View>
            <View style={{ width: 1, height: 40, backgroundColor: colors.border }} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>{data.points}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Points Earned</Text>
            </View>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>{data.exercisesCompleted}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Exercises</Text>
            </View>
            <View style={{ width: 1, height: 40, backgroundColor: colors.border }} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>{userStats?.currentStreak || 0}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 4 }}>Day Streak</Text>
            </View>
          </View>
          
          {planAdherence && (
            <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <TargetIcon size={16} color={colors.accent} />
                <Text allowFontScaling={false} style={{ color: colors.accent, fontWeight: '600', fontSize: 14 }}>
                  Plan Adherence Bonus: +{data.points - Math.floor(data.duration / 60) * 10} points
                </Text>
              </View>
            </View>
          )}
        </View>
      </Animated.View>
    );
  };

  const GoalsCard = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Today's Goals</Text>
      
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        {data.workoutData.goals.map((goal: string, index: number) => (
          <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
              <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '700' }}>✓</Text>
            </View>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, flex: 1 }}>{goal}</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );

  const ActionButtons = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 40,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          style={{
            flex: 1,
            backgroundColor: colors.border,
            borderRadius: 12,
            padding: 16,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 16 }}>Back to Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={() => navigation.navigate('Training')}
          style={{
            flex: 1,
            backgroundColor: colors.accent,
            borderRadius: 12,
            padding: 16,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '600', fontSize: 16 }}>Another Workout</Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity
        onPress={() => navigation.navigate('ShareProgress', {
          shareData: {
            type: 'workout',
            title: 'Workout Complete!',
            description: `Just completed ${data.workoutData.title} with Court AI!`,
            stats: {
              workouts: 1,
              points: data.points,
              timeSpent: Math.floor(data.duration / 60)
            }
          }
        })}
        style={{
          backgroundColor: colors.accent,
          borderRadius: 12,
          padding: 16,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row'
        }}
      >
        <ShareIcon size={16} color={colors.accent} />
        <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '600', fontSize: 16 }}>Share Progress</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <CompletionCard />
        <StatsCard />
        <GoalsCard />
        <ActionButtons />
      </ScrollView>
    </View>
  );
}
