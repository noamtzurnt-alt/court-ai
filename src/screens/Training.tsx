import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Image, Animated } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { getExercisesByGoal } from '../utils/exercises';
import LogoHeader from '../components/LogoHeader';

export default function Training() {
  const navigation = useNavigation<any>();
  const { profile, ageGroup, isPremium, updateWorkoutSchedule, removeMissedWorkout } = useAppStore();
  const { userStats } = useTrainingStore();
  const { isDarkMode } = useDarkModeStore();
  
  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(30)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Training');
    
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
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      })
    ]).start();
    
    return undefined;
  }, [fadeAnim, slideAnim, scaleAnim]));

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
  const TargetIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const BasketballIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill={color}/>
      <Path d="M12 2v20M2 12h20" stroke="#1A1A1A" strokeWidth="1"/>
    </Svg>
  );

  const LightningIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill={color}/>
    </Svg>
  );

  const RefreshIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M23 4v6h-6" stroke={color} strokeWidth="2"/>
      <Path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const ShieldIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill={color}/>
    </Svg>
  );

  const MuscleIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M17 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M7 8H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" stroke={color} strokeWidth="2"/>
      <Path d="M12 2v20" stroke={color} strokeWidth="2"/>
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

  const markWorkoutAsCompleted = () => {
    const today = new Date();
    const dateString = today.toISOString().split('T')[0];
    
    // Mark as completed
    updateWorkoutSchedule(dateString, 'completed');
    
    // Remove from missed workouts if it was there
    removeMissedWorkout(dateString);
    
    console.log('✅ Workout marked as completed for', dateString);
  };

  const Header = () => (
    <LogoHeader 
      title="Court AI"
      showBackButton={true}
      onBackPress={() => navigation.navigate('Home')}
    />
  );

  const getPersonalizedWorkout = () => {
    // Get the user's actual training plan
    const { generatePersonalizedPlan } = require('../utils/planEngine');
    const trainingPlan = generatePersonalizedPlan(profile);
    
    if (!trainingPlan || !trainingPlan.weeklySchedule) {
      // Fallback to basic exercises if no plan
      const exercises = getExercisesByGoal(profile?.goal || 'improve_shooting');
      const selectedExercises = exercises.slice(0, 3);
      
      // Get duration from training plan or use default
      const planDuration = trainingPlan?.duration || 90;
      
      return {
        title: 'Personalized Workout',
        duration: `${planDuration} min`,
        difficulty: 'Intermediate',
        drills: selectedExercises.map(exercise => exercise?.name || 'Exercise'),
        exercises: selectedExercises,
        color: '#FEF3C7',
        icon: <BasketballIcon size={24} color={colors.accent} />
      };
    }

    // Get today's workout from the plan
    const today = new Date();
    const todayIndex = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Check if today is a workout day by looking at the user's schedule
    const { getWorkoutStatus } = useAppStore.getState();
    const todayStatus = getWorkoutStatus(today);
    
    // If today is marked as rest or missed, show rest day
    if (todayStatus === 'rest' || todayStatus === 'missed') {
      return {
        title: 'Rest Day',
        duration: '0 min',
        difficulty: 'Rest',
        drills: ['Take a well-deserved rest!'],
        exercises: [],
        color: '#E5E7EB',
        icon: <BasketballIcon size={24} color={colors.border} />
      };
    }
    
    // If today is marked as workout or completed, show workout
    if (todayStatus === 'workout' || todayStatus === 'completed') {
      // Continue to show the workout from the plan
    }
    
    const todayWorkout = trainingPlan.weeklySchedule[todayIndex];
    
    if (!todayWorkout || todayWorkout.type !== 'workout' || !todayWorkout.workout) {
      // If user marked today as workout but no plan workout, show fallback workout
      if (todayStatus === 'workout' || todayStatus === 'completed') {
        const exercises = getExercisesByGoal(profile?.goal || 'improve_shooting');
        const selectedExercises = exercises.slice(0, 3);
        
        // Get duration from training plan or use default
        const planDuration = trainingPlan?.duration || 90;
        
        return {
          title: 'Personalized Workout',
          duration: `${planDuration} min`,
          difficulty: 'Intermediate',
          drills: selectedExercises.map(exercise => exercise?.name || 'Exercise'),
          exercises: selectedExercises,
          color: '#FEF3C7',
          icon: <BasketballIcon size={24} color={colors.accent} />
        };
      }
      
      // No workout scheduled for today
      return {
        title: 'Rest Day',
        duration: '0 min',
        difficulty: 'Rest',
        drills: ['Take a well-deserved rest!'],
        exercises: [],
        color: '#E5E7EB',
        icon: <BasketballIcon size={24} color={colors.border} />
      };
    }

    const workout = todayWorkout.workout;
    const exercises = (workout.exercises || []).filter((ex: any) => ex && ex.name); // Filter out invalid exercises
    
    const workoutTitles = {
      'improve_shooting': 'Shooting Mastery',
      'better_layups': 'Layup & Finishing',
      'develop_stepback': 'Stepback Jumper',
      'improve_ball_handling': 'Ball Control',
      'improve_defense': 'Defensive Skills',
      'become_more_athletic': 'Athletic Training'
    };
    
    const workoutIcons = {
      'improve_shooting': <TargetIcon size={24} color={colors.accent} />,
      'better_layups': <BasketballIcon size={24} color={colors.accent} />,
      'develop_stepback': <LightningIcon size={24} color={colors.accent} />,
      'improve_ball_handling': <RefreshIcon size={24} color={colors.accent} />,
      'improve_defense': <ShieldIcon size={24} color={colors.accent} />,
      'become_more_athletic': <MuscleIcon size={24} color={colors.accent} />
    };
    
    const totalDuration = workout.duration || trainingPlan.duration || 90;
    const difficultyLevel = workout.difficulty || trainingPlan.intensity || 'Intermediate';
    
    return {
      title: workoutTitles[profile?.goal as keyof typeof workoutTitles] || workout.title || 'Personalized Workout',
      duration: `${totalDuration} min`,
      difficulty: difficultyLevel,
      drills: exercises.map((exercise: any) => exercise?.name || 'Exercise'),
      exercises: exercises,
      color: '#FEF3C7',
      icon: workoutIcons[profile?.goal as keyof typeof workoutIcons] || <BasketballIcon size={24} color={colors.accent} />
    };
  };

  const PersonalizedWorkout = () => {
    const workout = getPersonalizedWorkout();
    
    // Get user's progress for this workout type
    const getWorkoutProgress = () => {
      if (!userStats) return { completed: 0, total: workout.drills.length };
      
      // Calculate progress based on completed drills for today's workout type
      const today = new Date();
      const todayIndex = today.getDay();
      
      // Get today's workout from the plan
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      const trainingPlan = generatePersonalizedPlan(profile);
      
      if (!trainingPlan || !trainingPlan.weeklySchedule || !trainingPlan.weeklySchedule[todayIndex]) {
        return { completed: 0, total: workout.drills.length };
      }
      
      const todayWorkout = trainingPlan.weeklySchedule[todayIndex];
      if (todayWorkout.type !== 'workout' || !todayWorkout.workout) {
        return { completed: 0, total: workout.drills.length };
      }
      
      // Check if user has completed today's workout
      const lastWorkoutDate = userStats.lastWorkoutDate;
      const isTodayCompleted = lastWorkoutDate && 
        new Date(lastWorkoutDate).toDateString() === today.toDateString();
      
      return { 
        completed: isTodayCompleted ? workout.drills.length : 0, 
        total: workout.drills.length 
      };
    };

    const progress = getWorkoutProgress();
    
    return (
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Your Personalized Workout</Text>
        
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: colors.accent }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: workout.color, alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>
              <Text allowFontScaling={false} style={{ fontSize: 24 }}>{workout.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{workout.title}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginTop: 2 }}>{workout.duration} • {workout.difficulty}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 2 }}>
                {progress.completed}/{progress.total} drills completed
              </Text>
            </View>
          </View>
          
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginBottom: 12 }}>Today's drills:</Text>
          {workout.drills.map((drill: any, index: number) => (
            <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Text allowFontScaling={false} style={{ color: index < progress.completed ? '#10B981' : colors.text, fontSize: 16, marginRight: 8 }}>
                {index < progress.completed ? '✓' : '•'}
              </Text>
              <Text allowFontScaling={false} style={{ 
                color: index < progress.completed ? '#10B981' : colors.text, 
                fontSize: 14,
                textDecorationLine: index < progress.completed ? 'line-through' : 'none'
              }}>
                {drill}
              </Text>
            </View>
          ))}
          
          <TouchableOpacity 
            onPress={() => {
              // Navigate to workout timer with workout data
              const workoutData = {
                title: workout.title,
                totalDuration: parseInt(workout.duration) * 60, // Convert minutes to seconds
                exercises: (workout.exercises || []).filter((ex: any) => ex && ex.name).map((exercise: any) => ({
                  name: exercise?.name || 'Exercise',
                  duration: (exercise?.duration || 5) * 60, // Convert minutes to seconds
                  sets: exercise?.sets || 1,
                  reps: exercise?.reps || 10,
                  instructions: exercise?.instructions || 'Follow proper form',
                  difficulty: exercise?.difficulty || 'intermediate',
                  equipment: exercise?.equipment || ['basketball'],
                  restTime: exercise?.restTime || 30,
                  tips: exercise?.tips || [],
                  commonMistakes: exercise?.commonMistakes || [],
                  goals: exercise?.goals || []
                })),
                goals: [
                  `Complete ${workout.duration} of focused training`,
                  'Maintain proper form throughout',
                  'Build muscle memory and consistency'
                ]
              };
              
              navigation.navigate('WorkoutTimer', { workoutData });
            }}
            style={{ backgroundColor: colors.accent, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16 }}
          >
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 16 }}>Start Workout</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const ExerciseLibrary = () => {
    // Get current goal and create personalized text
    const getGoalText = () => {
      if (!profile?.goal) return "Prepare for your training";
      
      const goalTexts = {
        'improve_shooting': 'Shooting exercises for your training',
        'better_layups': 'Layup exercises for your training', 
        'develop_stepback': 'Stepback exercises for your training',
        'improve_ball_handling': 'Ball handling exercises for your training',
        'improve_defense': 'Defense exercises for your training',
        'become_more_athletic': 'Athletic exercises for your training'
      };
      
      return goalTexts[profile.goal as keyof typeof goalTexts] || "Prepare for your training";
    };

    const LibraryIcon = ({ size = 24, color = colors.accent }) => (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke={color} strokeWidth="2"/>
        <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke={color} strokeWidth="2"/>
        <Path d="M8 7h8M8 11h8M8 15h4" stroke={color} strokeWidth="2"/>
      </Svg>
    );

    return (
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        marginHorizontal: 24,
        marginBottom: 16
      }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 12 }}>
          Exercise Library
        </Text>
        
        <TouchableOpacity 
          onPress={() => navigation.navigate('Exercises')}
          style={{ 
            backgroundColor: colors.cardBackground, 
            borderRadius: 16, 
            padding: 20, 
            shadowColor: '#000', 
            shadowOffset: { width: 0, height: 4 }, 
            shadowOpacity: 0.1, 
            shadowRadius: 8, 
            elevation: 4,
            borderWidth: 2,
            borderColor: colors.accent
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ 
              width: 50, 
              height: 50, 
              borderRadius: 25, 
              backgroundColor: colors.accent, 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginRight: 16 
            }}>
              <LibraryIcon size={24} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 18, marginBottom: 4 }}>
                {getGoalText()}
              </Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginBottom: 8 }}>
                Master your skills with targeted exercises
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
                  View Exercises
                </Text>
                <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 16, marginLeft: 8 }}>→</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const AllExercises = () => {
    const AllExercisesIcon = ({ size = 24, color = colors.accent }) => (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke={color} strokeWidth="2"/>
        <Path d="M8 12l2 2 4-4" stroke={color} strokeWidth="2"/>
      </Svg>
    );

    return (
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        marginHorizontal: 24,
        marginBottom: 24
      }}>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Exercises')}
          style={{ 
            backgroundColor: colors.cardBackground, 
            borderRadius: 16, 
            padding: 20, 
            shadowColor: '#000', 
            shadowOffset: { width: 0, height: 4 }, 
            shadowOpacity: 0.1, 
            shadowRadius: 8, 
            elevation: 4,
            borderWidth: 2,
            borderColor: colors.accent
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ 
              width: 50, 
              height: 50, 
              borderRadius: 25, 
              backgroundColor: colors.accent, 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginRight: 16 
            }}>
              <AllExercisesIcon size={24} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 18, marginBottom: 4 }}>
                All Exercises
              </Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginBottom: 8 }}>
                Complete library of basketball exercises
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
                  Browse All
                </Text>
                <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 16, marginLeft: 8 }}>→</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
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
        
        <TouchableOpacity onPress={() => navigation.navigate('YourPlan')} style={{ alignItems: 'center', flex: 1 }}>
          <PlanIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Your Plan</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ alignItems: 'center', flex: 1 }}>
          <SettingsIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Settings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 16 }}>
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
        <PersonalizedWorkout />
        <ExerciseLibrary />
        <AllExercises />
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
