import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StatusBar, TouchableOpacity, Alert, Animated, Dimensions, Image } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import * as Haptics from 'expo-haptics';
import LogoHeader from '../components/LogoHeader';

const { width, height } = Dimensions.get('window');

interface WorkoutExercise {
  name: string;
  duration: number; // seconds
  sets?: number;
  reps?: number;
  instructions: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipment: string[];
  restTime?: number; // seconds between sets
}

interface WorkoutData {
  title: string;
  totalDuration: number;
  exercises: WorkoutExercise[];
  goals: string[];
}

export default function WorkoutTimer() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { startWorkout, completeWorkout, cancelWorkout, currentWorkout, isWorkoutActive } = useTrainingStore();
  const { profile } = useAppStore();
  const { isDarkMode } = useDarkModeStore();

  // Workout data from route params or default
  const workoutData: WorkoutData = route.params?.workoutData || {
    title: 'Shooting Mastery',
    totalDuration: 90 * 60, // 90 minutes in seconds
    exercises: [
      {
        name: 'Form Shooting',
        duration: 300, // 5 minutes
        sets: 3,
        reps: 10,
        instructions: 'Focus on perfect shooting form. Start close to the basket and gradually move back.',
        difficulty: 'beginner',
        equipment: ['basketball'],
        restTime: 60
      },
      {
        name: 'Free Throws',
        duration: 600, // 10 minutes
        sets: 5,
        reps: 10,
        instructions: 'Practice free throws with consistent routine. Aim for 80% accuracy.',
        difficulty: 'beginner',
        equipment: ['basketball'],
        restTime: 30
      },
      {
        name: '3-Point Practice',
        duration: 600, // 10 minutes
        sets: 4,
        reps: 5,
        instructions: 'Practice 3-point shots from different spots around the arc.',
        difficulty: 'intermediate',
        equipment: ['basketball'],
        restTime: 45
      }
    ],
    goals: ['Improve shooting accuracy', 'Build muscle memory', 'Increase range']
  };

  // Timer state
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(workoutData.totalDuration);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSet, setCurrentSet] = useState(1);
  const [totalSets, setTotalSets] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [restTimeRemaining, setRestTimeRemaining] = useState(0);
  const [workoutStartTime, setWorkoutStartTime] = useState<Date | null>(null);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);

  // Animation refs
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Timer interval
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && !isPaused) {
      timerRef.current = setInterval(() => {
        if (isResting) {
          setRestTimeRemaining(prev => {
            if (prev <= 1) {
              setIsResting(false);
              setCurrentSet(prev => prev + 1);
              return 0;
            }
            return prev - 1;
          });
        } else {
          setTimeRemaining(prev => {
            if (prev <= 1) {
              // Exercise completed
              handleExerciseComplete();
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, isPaused, isResting]);

  // Update progress animation
  useEffect(() => {
    const currentExercise = workoutData.exercises?.[currentExerciseIndex];
    if (currentExercise) {
      const progress = (currentExercise.duration - timeRemaining) / currentExercise.duration;
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 100,
        useNativeDriver: false,
      }).start();
    }
  }, [timeRemaining, currentExerciseIndex]);

  // Removed pulse animation to prevent visual issues

  const handleExerciseComplete = () => {
    const currentExercise = workoutData.exercises?.[currentExerciseIndex];
    
    if (currentExercise.restTime && currentSet < (currentExercise.sets || 1)) {
      // Start rest period
      setIsResting(true);
      setRestTimeRemaining(currentExercise.restTime);
      setCurrentSet(prev => prev + 1);
      // Set time for next set (equal duration)
      const setDuration = getSetDuration(1);
      setTimeRemaining(setDuration);
    } else if (currentExerciseIndex < workoutData.exercises?.length || 0 - 1) {
      // Move to next exercise
      setCurrentExerciseIndex(prev => prev + 1);
      const setDuration = getSetDuration(1);
      setTimeRemaining(setDuration);
      setCurrentSet(1);
      setIsResting(false);
    } else {
      // Workout completed
      handleWorkoutComplete();
    }
  };

  const handleWorkoutComplete = async () => {
    try {
      const endTime = new Date();
      const duration = workoutStartTime ? Math.floor((endTime.getTime() - workoutStartTime.getTime()) / 1000) : totalTimeSpent;
      
      // Calculate points based on completion
      const points = Math.floor(duration / 60) * 10; // 10 points per minute
      
      await completeWorkout(points);
      
      // Haptic feedback
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Navigate to completion screen
      navigation.navigate('WorkoutComplete', {
        workoutData,
        duration,
        points,
        exercisesCompleted: workoutData.exercises?.length || 0
      });
    } catch (error) {
      console.error('Error completing workout:', error);
      Alert.alert('Error', 'Failed to complete workout. Please try again.');
    }
  };

  const startWorkoutSession = async () => {
    try {
      // Get the user's actual training plan to ensure we're starting the right workout
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      const trainingPlan = generatePersonalizedPlan(profile);
      
      if (!trainingPlan || !trainingPlan.weeklySchedule) {
        Alert.alert('Error', 'No training plan found. Please complete your profile setup.');
        return;
      }
      
      // Check if today is marked as workout by the user
      const { getWorkoutStatus } = useAppStore.getState();
      const todayStatus = getWorkoutStatus(new Date());
      
      // If user marked today as rest or missed, show rest day alert
      if (todayStatus === 'rest' || todayStatus === 'missed') {
        Alert.alert('Rest Day', 'Today is a rest day according to your training plan. Take some time to recover!');
        return;
      }
      
      // If user marked today as workout, allow the workout to proceed
      // even if there's no specific plan workout for today
      
      // Try to get workout from plan, but fallback to provided workout data
      const today = new Date();
      const todayIndex = today.getDay();
      const todayWorkout = trainingPlan.weeklySchedule[todayIndex];
      
      let workoutDataFromPlan;
      
      if (todayWorkout && todayWorkout.type === 'workout' && todayWorkout.workout) {
        // Use the workout data from the plan
        const planWorkout = todayWorkout.workout;
        workoutDataFromPlan = {
          title: planWorkout.title || workoutData.title,
          totalDuration: planWorkout.duration * 60 || workoutData.totalDuration, // Convert minutes to seconds
          exercises: (planWorkout.exercises || []).map((ex: any) => ({
            name: ex?.name || 'Exercise',
            duration: (ex?.duration || 5) * 60,
            sets: ex?.sets || 1,
            reps: ex?.reps || 10,
            instructions: ex?.instructions || 'Follow proper form',
            difficulty: ex?.difficulty || 'intermediate',
            equipment: ex?.equipment || ['basketball'],
            restTime: ex?.restTime || 30,
            tips: ex?.tips || [],
            commonMistakes: ex?.commonMistakes || [],
            goals: ex?.goals || []
          })),
          goals: planWorkout.goals || workoutData.goals
        };
      } else {
        // Use the provided workout data (fallback)
        workoutDataFromPlan = {
          title: workoutData.title,
          totalDuration: workoutData.totalDuration,
          exercises: (workoutData.exercises || []).map((ex: any) => ({
            name: ex?.name || 'Exercise',
            duration: (ex?.duration || 5) * 60,
            sets: ex?.sets || 1,
            reps: ex?.reps || 10,
            instructions: ex?.instructions || 'Follow proper form',
            difficulty: ex?.difficulty || 'intermediate',
            equipment: ex?.equipment || ['basketball'],
            restTime: ex?.restTime || 30,
            tips: ex?.tips || [],
            commonMistakes: ex?.commonMistakes || [],
            goals: ex?.goals || []
          })),
          goals: workoutData.goals
        };
      }
      
      await startWorkout({
        title: workoutDataFromPlan.title,
        duration: workoutDataFromPlan.totalDuration,
        difficulty: 'intermediate',
        type: 'personalized',
        drills: (workoutDataFromPlan.exercises || []).map((ex: any) => ex?.name || 'Exercise')
      });
      
      setWorkoutStartTime(new Date());
      setIsRunning(true);
      
      // Set initial time to total workout duration
      setTimeRemaining(workoutData.totalDuration);
      
      // Stay on current screen - no navigation needed
      // The workout timer will handle everything on this screen
      
      // Haptic feedback
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.error('Error starting workout:', error);
      Alert.alert('Error', 'Failed to start workout. Please try again.');
    }
  };

  const pauseWorkout = () => {
    setIsPaused(!isPaused);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const stopWorkout = () => {
    // Only show alert if workout is actually running
    if (isRunning || isPaused) {
      Alert.alert(
        'Stop Workout',
        'Are you sure you want to stop this workout? Your progress will be lost.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Stop',
            style: 'destructive',
            onPress: async () => {
              try {
                await cancelWorkout();
                navigation.goBack();
              } catch (error) {
                console.error('Error stopping workout:', error);
              }
            }
          }
        ]
      );
    } else {
      // If workout hasn't started, just go back
      navigation.goBack();
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  };

  // Get duration for each set based on the user's training plan - EQUAL DISTRIBUTION
  const getSetDuration = (setNumber: number) => {
    // Get the user's actual training plan
    const { generatePersonalizedPlan } = require('../utils/planEngine');
    const trainingPlan = generatePersonalizedPlan(profile);
    
    let totalDuration = workoutData.totalDuration; // Default from workout data
    
    if (trainingPlan && trainingPlan.weeklySchedule) {
      // Get today's workout from the plan
      const today = new Date();
      const todayIndex = today.getDay();
      const todayWorkout = trainingPlan.weeklySchedule[todayIndex];
      
      if (todayWorkout && todayWorkout.type === 'workout' && todayWorkout.workout) {
        const planWorkout = todayWorkout.workout;
        totalDuration = planWorkout.duration * 60; // Convert minutes to seconds
      } else if (trainingPlan.duration) {
        totalDuration = trainingPlan.duration * 60; // Use plan duration
      }
    }
    
    // EQUAL DISTRIBUTION: Divide total duration equally among 3 sets
    const setDuration = Math.floor(totalDuration / 3);
    return setDuration;
  };

  // Get set description based on workout type and set number
  const getSetDescription = (setNumber: number) => {
    const goal = profile?.goal || 'improve_shooting';
    
    const setDescriptions = {
      'improve_shooting': [
        'Practice right hand layups - Focus on form and consistency',
        'Practice left hand layups - Build muscle memory on weak side', 
        'Practice reverse layups - Advanced finishing moves'
      ],
      'better_layups': [
        'Right hand layups - Master the basics',
        'Left hand layups - Develop weak hand strength',
        'Reverse layups - Advanced finishing techniques'
      ],
      'develop_stepback': [
        'Stepback fundamentals - Basic footwork and balance',
        'Stepback with defense - Game-like situations',
        'Stepback variations - Advanced moves and counters'
      ],
      'improve_ball_handling': [
        'Basic dribbling - Control and rhythm',
        'Advanced moves - Crossovers and behind-the-back',
        'Game situations - Pressure and decision making'
      ],
      'improve_defense': [
        'Defensive stance - Fundamentals and positioning',
        'Closeout technique - Contesting shots effectively',
        'Help defense - Team defense concepts'
      ],
      'become_more_athletic': [
        'Speed and agility - Quick movements and direction changes',
        'Vertical training - Jump height and explosiveness',
        'Endurance - Sustained athletic performance'
      ]
    };
    
    const descriptions = setDescriptions[goal as keyof typeof setDescriptions] || setDescriptions['improve_shooting'];
    return descriptions[setNumber - 1] || descriptions[0];
  };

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
  const currentExercise = workoutData.exercises?.[currentExerciseIndex];
  const progress = currentExercise ? (currentExercise.duration - timeRemaining) / currentExercise.duration : 0;

  const Header = () => (
    <LogoHeader 
      title="Court AI"
      showBackButton={true}
      onBackPress={stopWorkout}
    />
  );

  const TimerDisplay = () => (
    <View style={{ alignItems: 'center', marginVertical: 40 }}>
      <View>
        <View style={{ 
          width: 200, 
          height: 200, 
          borderRadius: 100, 
          backgroundColor: colors.cardBackground, 
          alignItems: 'center', 
          justifyContent: 'center',
          borderWidth: 4,
          borderColor: colors.accent,
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8
        }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 32 }}>
            {isResting ? formatTime(restTimeRemaining) : formatTime(timeRemaining)}
          </Text>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginTop: 4 }}>
            {isResting ? 'Rest' : 'Exercise'}
          </Text>
        </View>
      </View>
      
      {/* Progress Ring */}
      <View style={{ position: 'absolute', width: 200, height: 200 }}>
        <Animated.View
          style={{
            position: 'absolute',
            width: 200,
            height: 200,
            borderRadius: 100,
            borderWidth: 8,
            borderColor: colors.accent,
            borderTopColor: 'transparent',
            borderRightColor: 'transparent',
            transform: [
              {
                rotate: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          }}
        />
      </View>
    </View>
  );

  const ExerciseInfo = () => {
    const currentExercise = workoutData.exercises[currentExerciseIndex];
    const totalSets = currentExercise?.sets || 1;
    
    return (
      <View style={{ marginHorizontal: 24, marginBottom: 30 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 8 }}>
            {currentExercise?.name || 'Exercise'}
          </Text>
          
          {currentExercise?.sets && (
            <View style={{ marginBottom: 16 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginBottom: 8 }}>
                Set {currentSet} of {totalSets}
              </Text>
              
              {/* Sets Progress */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                {Array.from({ length: totalSets }, (_, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => {
                      setCurrentSet(index + 1);
                      // Update time based on set - all sets have equal duration
                      const setDuration = getSetDuration(1); // All sets are equal
                      setTimeRemaining(setDuration);
                    }}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: index + 1 === currentSet ? colors.accent : colors.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 0
                    }}
                  >
                    <Text allowFontScaling={false} style={{ 
                      color: index + 1 === currentSet ? '#1A1A1A' : colors.text, 
                      fontWeight: '600', 
                      fontSize: 14 
                    }}>
                      {index + 1}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 12, textAlign: 'center' }}>
                Tap a set number to switch
              </Text>
            </View>
          )}
          
          {/* Set Description */}
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 16, fontWeight: '600', marginBottom: 12, textAlign: 'center' }}>
            {getSetDescription(currentSet)}
          </Text>
          
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, lineHeight: 20, marginBottom: 12 }}>
            {currentExercise?.instructions}
          </Text>
          
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {currentExercise?.equipment.map((item, index) => (
              <View key={index} style={{ backgroundColor: colors.accent, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 }}>
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600' }}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const ControlButtons = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, gap: 20 }}>
      {!isRunning ? (
        <TouchableOpacity
          onPress={startWorkoutSession}
          style={{
            backgroundColor: colors.accent,
            borderRadius: 30,
            paddingHorizontal: 40,
            paddingVertical: 16,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: colors.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8
          }}
        >
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 18 }}>Start Workout</Text>
        </TouchableOpacity>
      ) : (
        <>
          <TouchableOpacity
            onPress={pauseWorkout}
            style={{
              backgroundColor: colors.border,
              borderRadius: 25,
              paddingHorizontal: 30,
              paddingVertical: 16,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>
              {isPaused ? 'Resume' : 'Pause'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={stopWorkout}
            style={{
              backgroundColor: '#EF4444',
              borderRadius: 25,
              paddingHorizontal: 30,
              paddingVertical: 16,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>Stop</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  const ProgressInfo = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 16 }}>Progress</Text>
        <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>
          {currentExerciseIndex + 1} of {workoutData.exercises?.length || 0}
        </Text>
      </View>
      
      <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' }}>
        <View 
          style={{ 
            height: '100%', 
            backgroundColor: colors.accent, 
            width: `${((currentExerciseIndex + 1) / workoutData.exercises?.length || 0) * 100}%`,
            borderRadius: 4
          }} 
        />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      <ProgressInfo />
      <TimerDisplay />
      <ExerciseInfo />
      <ControlButtons />
    </View>
  );
}
