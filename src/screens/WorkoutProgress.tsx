import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Animated, Dimensions, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

interface ExerciseProgress {
  name: string;
  duration: number;
  sets: number;
  reps: number;
  currentSet: number;
  currentRep: number;
  completed: boolean;
  timeSpent: number;
  instructions: string;
  tips: string[];
  commonMistakes: string[];
}

interface WorkoutProgressData {
  title: string;
  totalDuration: number;
  exercises: ExerciseProgress[];
  currentExerciseIndex: number;
  startTime: Date;
  totalTimeSpent: number;
  goals: string[];
}

export default function WorkoutProgress() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { completeWorkout, startWorkout, currentWorkout, isWorkoutActive } = useTrainingStore();
  const { profile } = useAppStore();
  const { isDarkMode } = useDarkModeStore();

  // Workout data from route params
  const workoutData: WorkoutProgressData = route.params?.workoutData || {
    title: 'Shooting Mastery',
    totalDuration: 90 * 60, // 90 minutes default
    exercises: [
      {
        name: 'Form Shooting',
        duration: 300,
        sets: 3,
        reps: 10,
        currentSet: 1,
        currentRep: 1,
        completed: false,
        timeSpent: 0,
        instructions: 'Focus on perfect shooting form. Start close to the basket and gradually move back.',
        tips: ['Keep your shooting elbow aligned with the basket', 'Follow through with your wrist'],
        commonMistakes: ['Not following through completely', 'Inconsistent arc on shots']
      }
    ],
    currentExerciseIndex: 0,
    startTime: new Date(),
    totalTimeSpent: 0,
    goals: ['Improve shooting accuracy', 'Build muscle memory']
  };

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(workoutData.currentExerciseIndex);
  const [currentSet, setCurrentSet] = useState(workoutData.exercises[0]?.currentSet || 1);
  const [currentRep, setCurrentRep] = useState(workoutData.exercises[0]?.currentRep || 1);
  const [isResting, setIsResting] = useState(false);
  const [restTimeRemaining, setRestTimeRemaining] = useState(0);
  const [showInstructions, setShowInstructions] = useState(true);
  const [showTips, setShowTips] = useState(false);
  const [showMistakes, setShowMistakes] = useState(false);
  const [workoutStartTime] = useState(new Date());

  // Animation refs
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      })
    ]).start();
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

  const currentExercise = workoutData.exercises[currentExerciseIndex];
  const totalExercises = workoutData.exercises.length;
  const progress = ((currentExerciseIndex + 1) / totalExercises) * 100;

  const nextRep = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (currentRep < (currentExercise?.reps || 0)) {
      setCurrentRep(prev => prev + 1);
    } else if (currentSet < (currentExercise?.sets || 0)) {
      setCurrentSet(prev => prev + 1);
      setCurrentRep(1);
      // Start rest period
      setIsResting(true);
      setRestTimeRemaining(60); // 1 minute rest
    } else {
      // Exercise completed
      completeExercise();
    }
  };

  const completeExercise = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
      setCurrentSet(1);
      setCurrentRep(1);
      setIsResting(false);
    } else {
      // All exercises completed
      completeWorkoutSession();
    }
  };

  const completeWorkoutSession = async () => {
    try {
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - workoutStartTime.getTime()) / 1000);
      
      // Get the user's training plan to calculate appropriate points
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      const trainingPlan = profile ? generatePersonalizedPlan(profile) : null;
      
      let points = Math.floor(duration / 60) * 10; // Base points
      let planAdherence = false;
      
      // Bonus points based on plan adherence
      if (trainingPlan && trainingPlan.weeklySchedule) {
        const today = new Date();
        const todayIndex = today.getDay();
        const todayWorkout = trainingPlan.weeklySchedule[todayIndex];
        
        if (todayWorkout && todayWorkout.type === 'workout' && todayWorkout.workout) {
          // Bonus for completing the planned workout
          points += 50;
          planAdherence = true;
          
          // Additional bonus for completing all exercises
          if (currentExerciseIndex === totalExercises - 1) {
            points += 25;
          }
          
          // Bonus based on plan duration
          const planDuration = todayWorkout.workout.duration || trainingPlan.duration;
          if (duration >= (planDuration * 60 * 0.8)) { // 80% of planned duration
            points += 30;
          }
        }
      }
      
      // Ensure a workout is active in the store before completing
      if (!isWorkoutActive || !currentWorkout) {
        await startWorkout({
          title: workoutData.title,
          duration: workoutData.totalDuration, // keep consistent with timer usage (seconds)
          difficulty: 'intermediate',
          type: 'personalized',
          drills: (workoutData.exercises || []).map(ex => ex?.name || 'Exercise')
        });
      }

      await completeWorkout(points);
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      navigation.navigate('WorkoutComplete', {
        workoutData: {
          title: workoutData.title,
          goals: workoutData.goals
        },
        duration,
        points,
        exercisesCompleted: totalExercises,
        planAdherence: planAdherence
      });
    } catch (error) {
      console.error('Error completing workout:', error);
      Alert.alert('Error', 'Failed to complete workout. Please try again.');
    }
  };

  const skipRest = () => {
    setIsResting(false);
    setRestTimeRemaining(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const Header = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Workout Progress</Text>
      <TouchableOpacity onPress={() => setShowInstructions(!showInstructions)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>ℹ️</Text>
      </TouchableOpacity>
    </View>
  );

  const ProgressBar = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>Progress</Text>
        <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
          {currentExerciseIndex + 1} of {totalExercises}
        </Text>
      </View>
      
      <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' }}>
        <Animated.View 
          style={{ 
            height: '100%', 
            backgroundColor: colors.accent, 
            width: `${progress}%`,
            borderRadius: 4
          }} 
        />
      </View>
    </View>
  );

  const ExerciseCard = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 20,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 8 }}>
          {currentExercise?.name || 'Exercise'}
        </Text>
        
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ backgroundColor: colors.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginRight: 12 }}>
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600' }}>
              Set {currentSet} of {currentExercise?.sets || 0}
            </Text>
          </View>
          <View style={{ backgroundColor: colors.border, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 12, fontWeight: '600' }}>
              Rep {currentRep} of {currentExercise?.reps || 0}
            </Text>
          </View>
        </View>

        {showInstructions && (
          <View style={{ marginBottom: 16 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, lineHeight: 20 }}>
              {currentExercise?.instructions || 'Follow proper form'}
            </Text>
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          <TouchableOpacity
            onPress={() => setShowTips(!showTips)}
            style={{
              backgroundColor: showTips ? colors.accent : colors.border,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 12
            }}
          >
            <Text allowFontScaling={false} style={{ color: showTips ? '#1A1A1A' : colors.text, fontSize: 12, fontWeight: '600' }}>
              Tips
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setShowMistakes(!showMistakes)}
            style={{
              backgroundColor: showMistakes ? colors.accent : colors.border,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 12
            }}
          >
            <Text allowFontScaling={false} style={{ color: showMistakes ? '#1A1A1A' : colors.text, fontSize: 12, fontWeight: '600' }}>
              Mistakes
            </Text>
          </TouchableOpacity>
        </View>

        {showTips && (
          <View style={{ marginBottom: 16 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14, marginBottom: 8 }}>Pro Tips:</Text>
            {(currentExercise?.tips || []).map((tip, index) => (
              <Text allowFontScaling={false} key={index} style={{ color: colors.secondaryText, fontSize: 12, marginBottom: 4 }}>
                • {tip}
              </Text>
            ))}
          </View>
        )}

        {showMistakes && (
          <View style={{ marginBottom: 16 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14, marginBottom: 8 }}>Avoid:</Text>
            {(currentExercise?.commonMistakes || []).map((mistake, index) => (
              <Text allowFontScaling={false} key={index} style={{ color: '#EF4444', fontSize: 12, marginBottom: 4 }}>
                • {mistake}
              </Text>
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );

  const RestCard = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 20,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>⏱️</Text>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 8 }}>
            Rest Time
          </Text>
          <Text style={{ color: colors.secondaryText, fontSize: 14, marginBottom: 16 }}>
            Take a break before your next set
          </Text>
          
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              onPress={skipRest}
              style={{
                backgroundColor: colors.accent,
                paddingHorizontal: 20,
                paddingVertical: 12,
                borderRadius: 12
              }}
            >
              <Text style={{ color: '#1A1A1A', fontWeight: '600', fontSize: 14 }}>Skip Rest</Text>
            </TouchableOpacity>
          </View>
        </View>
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
      {isResting ? (
        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: colors.text, fontSize: 16, marginBottom: 8 }}>
            Rest for {restTimeRemaining} seconds
          </Text>
          <TouchableOpacity
            onPress={skipRest}
            style={{
              backgroundColor: colors.accent,
              borderRadius: 12,
              paddingHorizontal: 40,
              paddingVertical: 16,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Text style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 18 }}>Skip Rest</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          onPress={nextRep}
          style={{
            backgroundColor: colors.accent,
            borderRadius: 12,
            padding: 20,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: colors.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8
          }}
        >
          <Text style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 18 }}>
            Complete Rep
          </Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      <ProgressBar />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {isResting ? <RestCard /> : <ExerciseCard />}
        <ActionButtons />
      </ScrollView>
    </View>
  );
}
