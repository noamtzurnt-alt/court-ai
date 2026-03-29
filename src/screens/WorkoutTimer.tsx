import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { View, Text, StatusBar, TouchableOpacity, Alert, Animated, Dimensions, Image, Modal, FlatList, ScrollView, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import * as Haptics from 'expo-haptics';
import LogoHeader from '../components/LogoHeader';
import { EXERCISE_CATEGORIES } from '../utils/videoConfig';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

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

interface TrainingVideosListProps {
  colors: {
    background: string;
    cardBackground: string;
    text: string;
    secondaryText: string;
    border: string;
    accent: string;
    accentSecondary: string;
  };
  categoryExercises: any[];
  navigation: any;
}

const TrainingVideosList = memo(function TrainingVideosList({
  colors,
  categoryExercises,
  navigation,
}: TrainingVideosListProps) {
  const [showExercises, setShowExercises] = useState(true);
  const ITEM_HEIGHT = 64;
  const GAP = 6;
  const CONTAINER_HEIGHT = ITEM_HEIGHT * 3 + GAP * 2;

  const VideoIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5" width="14" height="14" rx="3" stroke={color} strokeWidth="2" />
      <Path d="M10 9v6l4-3z" fill={color} />
      <Circle cx="19" cy="9" r="2" stroke={color} strokeWidth="2" />
    </Svg>
  );

  return (
    <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 12, padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: colors.accent }}>
        <TouchableOpacity 
          onPress={() => setShowExercises(!showExercises)} 
          style={{ marginBottom: 12, flexDirection: 'row', alignItems: 'center' }}
          activeOpacity={0.8}
        >
          <VideoIcon size={20} color={colors.accent} />
          <Text
            allowFontScaling={false}
            style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginLeft: 8 }}
          >
            Training Videos
          </Text>
        </TouchableOpacity>
        {showExercises && (
          <View>
            {/* Fixed-height list: always show ~3 items with inner scroll for the rest */}
            <View style={{ height: CONTAINER_HEIGHT, overflow: 'hidden' }}>
              <ScrollView 
                nestedScrollEnabled 
                showsVerticalScrollIndicator={false}
              >
                {categoryExercises.map((item: any, index: number) => {
                  const code = (item as any)?.difficultyCode as ('B'|'I'|'A'|undefined);
                  const difficultyLabel = code === 'B' ? 'Easy' : code === 'A' ? 'Hard' : (item?.difficulty || 'Medium');
                  const shortDesc = (item as any)?.shortDescription || (item?.description ? String(item.description).split(' ').slice(0,5).join(' ') : '');
                  return (
                    <TouchableOpacity
                      key={`${item?.title || 'ex'}-${index}`}
                      onPress={() => navigation.navigate('ExerciseDetail', { exerciseData: item })}
                      activeOpacity={0.8}
                    >
                      <View 
                        style={{
                          backgroundColor: colors.cardBackground,
                          borderWidth: 1,
                          borderColor: colors.border,
                          borderRadius: 8,
                          padding: 8,
                          marginBottom: GAP,
                          minHeight: ITEM_HEIGHT,
                          justifyContent: 'center'
                        }}
                      >
                        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '800', fontSize: 13, marginBottom: 2 }} numberOfLines={1}>
                          {item.title}
                        </Text>
                        {!!shortDesc && (
                          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 11 }} numberOfLines={1}>
                            {shortDesc}
                          </Text>
                        )}
                        <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 11 }} numberOfLines={1}>
                            {difficultyLabel}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
            {categoryExercises.length > 3 && (
              <View style={{ alignItems: 'center', marginTop: 6 }}>
                <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 11 }}>Scroll for more</Text>
                <Svg width={16} height={10} viewBox="0 0 24 24" fill="none">
                  <Path d="M6 9l6 6 6-6" stroke={colors.secondaryText} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
});

export default function WorkoutTimer() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { startWorkout, completeWorkout, cancelWorkout, currentWorkout, isWorkoutActive } = useTrainingStore();
  const { profile } = useAppStore();
  const { isDarkMode } = useDarkModeStore();
  const { user } = useAuthStore();

  // Workout data from route params or default
  const workoutData: WorkoutData & { goalId?: string } = route.params?.workoutData || {
    title: 'Shooting Mastery',
    totalDuration: 90 * 60, // 90 minutes in seconds
    goalId: profile?.goal || 'improve_shooting', // Default to profile goal or shooting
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

  // Compute initial planned/saved duration (seconds) synchronously to avoid 0:00 flash
  const computeInitialPlanSeconds = () => {
    // Prefer saved state passed from Training when resuming (return only, no side effects here)
    const resume = route.params?.resume;
    const savedTimeRemaining = route.params?.savedTimeRemaining;
    const savedTotal = route.params?.savedTotal;
    if (resume && typeof savedTimeRemaining === 'number' && savedTimeRemaining > 0) {
      return savedTimeRemaining;
    }
    try {
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      const trainingPlan = profile ? generatePersonalizedPlan(profile) : null;
      const todayIdx = new Date().getDay();
      if (trainingPlan) {
        if (trainingPlan.weeklySchedule && trainingPlan.weeklySchedule[todayIdx] && trainingPlan.weeklySchedule[todayIdx].workout && trainingPlan.weeklySchedule[todayIdx].workout.duration) {
          return (trainingPlan.weeklySchedule[todayIdx].workout.duration || trainingPlan.duration || 90) * 60;
        }
        if (trainingPlan.duration) {
          return trainingPlan.duration * 60;
        }
      }
    } catch {}
    return workoutData.totalDuration;
  };
  const initialPlanSeconds = computeInitialPlanSeconds();

  // Timer state
  const [timeRemaining, setTimeRemaining] = useState(initialPlanSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [workoutStartTime, setWorkoutStartTime] = useState<Date | null>(null);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [workoutCompleted, setWorkoutCompleted] = useState(false);
  const [showStopConfirmation, setShowStopConfirmation] = useState(false);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [postCompletion, setPostCompletion] = useState(false);
  const [showCompleteConfirmation, setShowCompleteConfirmation] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [sessionTotalDuration, setSessionTotalDuration] = useState<number>(initialPlanSeconds);
  const initialDurationRef = useRef<number>(initialPlanSeconds);
  const [exercises, setExercises] = useState<WorkoutExercise[]>(workoutData.exercises || []);
  // Persist by user to avoid cross-user leakage
  const TIMER_STATE_KEY = `workoutTimerState_${user?.uid || 'anon'}`;
  const [categoryExercises, setCategoryExercises] = useState<any[]>([]);
  const restoredFromStorageRef = useRef<boolean>(false);
  const [showExitConfirmation, setShowExitConfirmation] = useState(false);
  const allowLeaveRef = useRef<boolean>(false);
  const prevWasRunningRef = useRef<boolean>(false);
  const [hasSavedState, setHasSavedState] = useState<boolean>(false);

  // If navigated with resume params, seed state once after refs/states exist
  useEffect(() => {
    const resume = route.params?.resume;
    const savedTimeRemaining = route.params?.savedTimeRemaining;
    const savedTotal = route.params?.savedTotal;
    if (resume && typeof savedTimeRemaining === 'number' && savedTimeRemaining > 0) {
      const total = typeof savedTotal === 'number' && savedTotal > 0 ? savedTotal : savedTimeRemaining;
      initialDurationRef.current = total;
      setSessionTotalDuration(total);
      setTimeRemaining(savedTimeRemaining);
      setHasSavedState(true);
      setIsRunning(false);
      setIsPaused(true);
      restoredFromStorageRef.current = true;
    }
  }, []);

  const mapGoalToCategory = (goal?: string): string => {
    switch (goal) {
      case 'improve_shooting':
        return 'shooting';
      case 'better_layups':
        return 'layups';
      case 'develop_stepback':
        return 'step_back';
      case 'improve_ball_handling':
        return 'ball_handling';
      case 'improve_defense':
        return 'defense';
      case 'become_more_athletic':
        return 'athletic';
      default:
        return 'shooting';
    }
  };
  
  const resetTodayToWorkout = () => {
    try {
      const { updateWorkoutSchedule } = useAppStore.getState();
      const today = new Date();
      const dateString = today.toISOString().split('T')[0];
      updateWorkoutSchedule(dateString, 'workout');
      // Reset local UI state to pre-workout
      setPostCompletion(false);
      setIsRunning(false);
      setIsPaused(false);
      setWorkoutCompleted(false);
      setTimeRemaining(initialDurationRef.current);
    } catch (e) {
      console.error('Failed to reset today to workout status:', e);
    }
  };

  // Animation refs
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Timer interval
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && !isPaused) {
      timerRef.current = setInterval(() => {
          setTimeRemaining(prev => {
            if (prev <= 1) {
            // Freeze at 0 without switching UI to Start state
            if (timerRef.current) {
              clearInterval(timerRef.current);
            }
            setIsPaused(true);
            setIsRunning(false);
            setWorkoutCompleted(true);
              return 0;
            }
            return prev - 1;
          });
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
  }, [isRunning, isPaused]);

  // Persist timer state across navigation
  useEffect(() => {
    const persist = async () => {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        await AsyncStorage.setItem(
          TIMER_STATE_KEY,
          JSON.stringify({
            userId: user?.uid || null,
            date: todayStr,
            timeRemaining,
            isRunning,
            isPaused,
            savedAt: Date.now(),
            total: sessionTotalDuration
          })
        );
      } catch {}
    };
    persist();
  }, [timeRemaining, isRunning, isPaused, sessionTotalDuration, user?.uid]);

  // Update progress animation
  useEffect(() => {
    const progress = (sessionTotalDuration - timeRemaining) / Math.max(sessionTotalDuration, 1);
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 100,
        useNativeDriver: false,
      }).start();
  }, [timeRemaining, workoutData.totalDuration]);

  // Removed pulse animation to prevent visual issues

  // Removed handleExerciseComplete - not needed for single timer

  const ensureActiveWorkout = async () => {
    try {
      if (isWorkoutActive && currentWorkout) return;
      const drillsList = (exercises || []).map(ex => ex?.name || 'Exercise');
      const minutes = Math.max(1, Math.round((sessionTotalDuration || workoutData.totalDuration || 60) / 60));
      await startWorkout({
        title: workoutData.title,
        duration: minutes,
        difficulty: 'intermediate',
        type: 'personalized',
        drills: drillsList,
        goalId: workoutData.goalId || profile?.goal || undefined // Pass goalId from workout data
      });
    } catch (e) {
      console.error('Error ensuring active workout:', e);
    }
  };

  const handleWorkoutComplete = async () => {
    try {
      // Stop timer first
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setIsRunning(false);
      setIsPaused(true);
      
      const endTime = new Date();
      const duration = workoutStartTime ? Math.floor((endTime.getTime() - workoutStartTime.getTime()) / 1000) : totalTimeSpent;
      
      // Calculate points based on completion
      const points = Math.floor(duration / 60) * 10; // 10 points per minute
      
      await ensureActiveWorkout();
      await completeWorkout(points);
      
      // Update user stats and mark today as completed
      const { updateWorkoutSchedule } = useAppStore.getState();
      const today = new Date();
      const dateString = today.toISOString().split('T')[0];
      updateWorkoutSchedule(dateString, 'completed');
      
      setWorkoutCompleted(true);
      // Hide loading and show modal
      setIsCompleting(false);
      setShowSummaryModal(true);
      
      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error completing workout:', error);
      Alert.alert('Error', 'Failed to complete workout. Please try again.');
    }
  };

  const handleStopWorkout = async () => {
    try {
      const endTime = new Date();
      const duration = workoutStartTime ? Math.floor((endTime.getTime() - workoutStartTime.getTime()) / 1000) : totalTimeSpent;
      
      // Calculate points based on partial completion
      const points = Math.floor(duration / 60) * 5; // 5 points per minute for partial completion
      
      await ensureActiveWorkout();
      await completeWorkout(points);
      
      setWorkoutCompleted(false);
      setShowSummaryModal(false);
      
      // No extra notifications/haptics for stop
    } catch (error) {
      console.error('Error stopping workout:', error);
      Alert.alert('Error', 'Failed to stop workout. Please try again.');
    }
  };

  const startWorkoutSession = async () => {
    try {
      // Get the user's actual training plan to ensure we're starting the right workout
      const { generatePersonalizedPlan } = require('../utils/planEngine');
      const trainingPlan = profile ? generatePersonalizedPlan(profile) : null;
      
      if (!trainingPlan || !trainingPlan.weeklySchedule) {
        Alert.alert('Error', 'No training plan found. Please complete your profile setup.');
        return;
      }
      
      // Check if today is marked as workout by the user
      const { getWorkoutStatus } = useAppStore.getState();
      const todayStatus = getWorkoutStatus(new Date());
      
      // If user marked today as rest, missed, or completed, block start
      if (todayStatus === 'completed') {
        Alert.alert('Workout Completed', 'You have already completed today\'s workout. Come back tomorrow!');
        return;
      }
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
        drills: (workoutDataFromPlan.exercises || []).map((ex: any) => ex?.name || 'Exercise'),
        goalId: workoutData.goalId || profile?.goal || undefined // Pass goalId from workout data
      });
      
      setWorkoutStartTime(new Date());
      setIsRunning(true);
      
      // Set initial time to total workout duration from plan/fallback
      setTimeRemaining(workoutDataFromPlan.totalDuration);
      initialDurationRef.current = workoutDataFromPlan.totalDuration;
      setSessionTotalDuration(workoutDataFromPlan.totalDuration);
      // Reflect exercises to UI
      setExercises(workoutDataFromPlan.exercises || []);
      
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
    // Pause and freeze timer immediately to avoid flicker
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsPaused(true);
    if (isRunning || isPaused) {
      setShowStopConfirmation(true);
    } else {
                navigation.goBack();
    }
  };

  const confirmStopWorkout = async () => {
    setShowStopConfirmation(false);
    setIsRunning(false);
    setIsPaused(false);
    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    await handleStopWorkout();
  };

  const completeWorkoutAction = () => {
    handleWorkoutComplete();
  };

  const resetTimerToOriginal = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    // Simulate timer reaching 0:00:00 - set to 0 so Complete button becomes active
    // Keep isRunning as true so buttons (pause/complete/reset) remain visible
    setTimeRemaining(0);
    setWorkoutCompleted(false);
    setIsPaused(true);
    setIsRunning(true); // Keep running state so buttons don't disappear
    // Keep sessionTotalDuration as is so buttons remain the same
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
    const trainingPlan = profile ? generatePersonalizedPlan(profile) : null;
    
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

  // Back press: show confirmation if active
  const handleBackPress = useCallback(() => {
    // If workout already completed or in post-completion flow, leave immediately
    if (workoutCompleted || postCompletion || showSummaryModal || timeRemaining === 0) {
      setShowExitConfirmation(false);
      navigation.goBack();
      return;
    }
    // Always ask to save & exit even if user didn't press Start yet
    prevWasRunningRef.current = isRunning && !isPaused;
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsPaused(true);
    setShowExitConfirmation(true);
  }, [navigation, isRunning, isPaused, workoutCompleted, postCompletion, showSummaryModal, timeRemaining]);

  // Exit Confirmation Modal (Back button)
  const ExitConfirmationModal = () => (
    <Modal
      transparent={true}
      visible={showExitConfirmation && !workoutCompleted && !postCompletion && !showSummaryModal}
      animationType="fade"
      onRequestClose={() => setShowExitConfirmation(false)}
    >
      <View style={{ 
        flex: 1, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        justifyContent: 'center', 
        alignItems: 'center',
        paddingHorizontal: 24
      }}>
        <View style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 20,
          padding: 28,
          width: '100%',
          maxWidth: 400,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.3,
          shadowRadius: 16,
          elevation: 12,
          borderWidth: 3,
          borderColor: colors.accent
        }}>
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <View style={{ 
              width: 60, 
              height: 60, 
              borderRadius: 30, 
              backgroundColor: colors.accent,
              alignItems: 'center', 
              justifyContent: 'center',
              marginBottom: 16
            }}>
              {/* Premium back arrow icon (SVG) */}
              <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                <Path d="M15 19l-7-7 7-7" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M8 12h12" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            </View>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 22, marginBottom: 8, textAlign: 'center' }}>
              Leave Workout?
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, textAlign: 'center', lineHeight: 22 }}>
              Are you sure you want to exit mid‑workout? Your current time will be saved.
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <TouchableOpacity
              onPress={() => {
                // Close modal; if timer was running before, resume
                setShowExitConfirmation(false);
                if (prevWasRunningRef.current) {
                  setIsPaused(false);
                  setIsRunning(true);
                }
              }}
              style={{
                flex: 1,
                backgroundColor: colors.border,
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                borderWidth: 2,
                borderColor: colors.border
              }}
            >
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                Stay
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={async () => {
                // Save current state and pause, keep session available for resume
                if (timerRef.current) {
                  clearInterval(timerRef.current);
                }
                setIsPaused(true);
                setIsRunning(false);
                setHasSavedState(true);
                setShowExitConfirmation(false);
                allowLeaveRef.current = true;
                // Persist exact state immediately before leaving
                try {
                  await AsyncStorage.setItem(
                    TIMER_STATE_KEY,
                    JSON.stringify({
                      timeRemaining,
                      isRunning: false,
                      isPaused: true,
                      savedAt: Date.now(),
                      total: sessionTotalDuration
                    })
                  );
                } catch {}
                navigation.goBack();
              }}
              style={{
                flex: 1,
                backgroundColor: colors.accent,
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                borderWidth: 2,
                borderColor: colors.accent,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4
              }}
            >
              <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                Exit & Save
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // On focus, load saved state first; if none, fall back to plan defaults
  useFocusEffect(React.useCallback(() => {
    let isActive = true;
    (async () => {
      try {
        // Clean any legacy key to avoid cross-user carryover
        try { await AsyncStorage.removeItem('workoutTimerState'); } catch {}

        const { getWorkoutStatus } = useAppStore.getState();
        const status = getWorkoutStatus(new Date());
        if (!isActive) return;

        if (status === 'completed') {
          if (timerRef.current) clearInterval(timerRef.current);
          setTimeRemaining(0);
          setWorkoutCompleted(true);
          setIsRunning(true);
          setIsPaused(true);
          setPostCompletion(true);
        } else {
          // Try to restore persisted state FIRST
          let restored = false;
          try {
            const raw = await AsyncStorage.getItem(TIMER_STATE_KEY);
            if (raw) {
              const s = JSON.parse(raw);
              const todayStr = new Date().toISOString().split('T')[0];
              const sameUser = !s.userId || s.userId === (user?.uid || null);
              const sameDay = s.date === todayStr;
              if (sameUser && sameDay) {
                let remaining = parseInt(String(s.timeRemaining || 0), 10);
                if (s.isRunning && !s.isPaused) {
                  const elapsed = Math.floor((Date.now() - (s.savedAt || Date.now())) / 1000);
                  remaining = Math.max(remaining - elapsed, 0);
                }
                if (!isActive) return;
                setTimeRemaining(remaining);
                setIsRunning(!!s.isRunning);
                setIsPaused(!!s.isPaused || remaining === 0);
                if (s.total && typeof s.total === 'number') {
                  initialDurationRef.current = s.total;
                  setSessionTotalDuration(s.total);
                }
                restoredFromStorageRef.current = true;
                setHasSavedState(true);
                restored = true;
              } else {
                // Different day or different user → reset to today's original duration
                await AsyncStorage.removeItem(TIMER_STATE_KEY);
              }
            }
          } catch {}

          // Prepare exercises list and plan timing
          const { generatePersonalizedPlan } = require('../utils/planEngine');
          const trainingPlan = profile ? generatePersonalizedPlan(profile) : null;
          if (trainingPlan && trainingPlan.weeklySchedule) {
            const today = new Date();
            const w = trainingPlan.weeklySchedule[today.getDay()];
            if (w && w.type === 'workout' && w.workout) {
              const exs = (w.workout.exercises || []).map((ex: any) => ({
                name: ex?.name || 'Exercise',
                duration: (ex?.duration || 5) * 60,
                sets: ex?.sets || 1,
                reps: ex?.reps || 10,
                instructions: ex?.instructions || 'Follow proper form',
                difficulty: ex?.difficulty || 'intermediate',
                equipment: ex?.equipment || ['basketball'],
                restTime: ex?.restTime || 30
              }));
              if (exs.length && isActive) setExercises(exs);
              // Only set plan total if we didn't restore from storage
              if (!restored) {
                const planTotal = (w.workout.duration ? w.workout.duration * 60 : (trainingPlan.duration ? trainingPlan.duration * 60 : sessionTotalDuration));
                if (isActive) {
                  initialDurationRef.current = planTotal;
                  setSessionTotalDuration(planTotal);
                  setTimeRemaining(planTotal);
                }
              }
            }
          }
        }

        // Load entire category exercises for Training Videos (always, including completed days)
        const categoryId = mapGoalToCategory(profile?.goal);
        const category = (EXERCISE_CATEGORIES as any)[categoryId];
        if (category && category.exercises && isActive) {
          setCategoryExercises(category.exercises);
        }
      } catch {}
    })();
    return () => { isActive = false; };
  }, []));

  // Intercept any navigation away (header back, gesture) to confirm when active
  useEffect(() => {
    const beforeRemove = (e: any) => {
      if (allowLeaveRef.current) {
        return; // allow leaving
      }
      const isCompletedFlow = workoutCompleted || postCompletion || showSummaryModal || timeRemaining === 0;
      if (!isCompletedFlow) {
        e.preventDefault();
        // Pause immediately and show confirmation
        prevWasRunningRef.current = isRunning && !isPaused;
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        setIsPaused(true);
        setShowExitConfirmation(true);
      }
    };
    const unsubscribe = navigation.addListener('beforeRemove', beforeRemove);
    return unsubscribe;
  }, [navigation, isRunning, isPaused, workoutCompleted, postCompletion, showSummaryModal, timeRemaining]);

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
            {formatTime(timeRemaining)}
          </Text>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginTop: 4 }}>
            Workout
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

  const ControlButtons = () => {
    // Post-completion UI: show finished message and option to start another
    if (postCompletion) {
      return (
        <View style={{ paddingHorizontal: 24, gap: 16, alignItems: 'center' }}>
          <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 16, borderWidth: 2, borderColor: '#8B5CF6', width: '100%' }}>
            <Text allowFontScaling={false} style={{ color: '#8B5CF6', fontWeight: '900', fontSize: 16, textAlign: 'center', marginBottom: 6 }}>
              Workout completed - great job!
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>
              Want another workout today?
            </Text>
          </View>
                  <TouchableOpacity
            onPress={() => navigation.navigate('Progress')}
            style={{
              backgroundColor: colors.accent,
              borderRadius: 25,
              paddingHorizontal: 30,
              paddingVertical: 14,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: colors.accent,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8
            }}
          >
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 16 }}>View Progress</Text>
          </TouchableOpacity>

          {/* Test: Reset today to Workout (pretend no workout) */}
          <TouchableOpacity
            onPress={resetTodayToWorkout}
                    style={{
              marginTop: -10,
              backgroundColor: 'transparent',
              borderRadius: 25,
              paddingHorizontal: 30,
              paddingVertical: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
              borderWidth: 2,
              borderColor: colors.border
            }}
          >
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontWeight: '700', fontSize: 14 }}>REST</Text>
                  </TouchableOpacity>
      </View>
    );
    }

    return (
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 }}>
      {!isRunning ? (
          <>
        <TouchableOpacity
            onPress={() => {
              // If we have saved state (paused session), resume instead of starting a new one
              if ((hasSavedState || (timeRemaining > 0 && timeRemaining < sessionTotalDuration))) {
                setIsPaused(false);
                setIsRunning(true);
                setHasSavedState(false);
                return;
              }
              startWorkoutSession();
            }}
          style={{
            flex: 1,
            marginHorizontal: 6,
            backgroundColor: colors.accent,
            borderRadius: 20,
            paddingVertical: 14,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: colors.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8,
            borderWidth: 2,
            borderColor: colors.accent
          }}
        >
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 18 }}>Start</Text>
        </TouchableOpacity>
          </>
      ) : (
        <>
          <TouchableOpacity
            onPress={pauseWorkout}
            style={{
              flex: 1,
              marginHorizontal: 6,
              backgroundColor: isPaused ? '#10B981' : '#F59E0B',
              borderRadius: 20,
              paddingVertical: 14,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 2,
              borderColor: isPaused ? '#10B981' : '#F59E0B',
              shadowColor: isPaused ? '#10B981' : '#F59E0B',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 4
            }}
          >
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>
              {isPaused ? 'Resume' : 'Pause'}
            </Text>
          </TouchableOpacity>
          
          {/* Stop button removed per request */}

            {/* Complete button - always enabled */}
            <TouchableOpacity
              onPress={() => {
                // Stop timer immediately before showing confirmation, but keep buttons visible
                if (timerRef.current) {
                  clearInterval(timerRef.current);
                  timerRef.current = null;
                }
                // Pause timer but keep isRunning=true so Pause/Complete/Reset stay on screen
                setIsPaused(true);
                // Show confirmation modal
                setShowCompleteConfirmation(true);
              }}
              style={{
                flex: 1,
                marginHorizontal: 6,
                backgroundColor: '#8B5CF6',
                borderRadius: 20,
                paddingVertical: 14,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#8B5CF6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8
              }}
            >
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>Complete</Text>
            </TouchableOpacity>

            {/* Rest Timer button */}
            <TouchableOpacity
              onPress={resetTimerToOriginal}
              style={{
                flex: 1,
                marginHorizontal: 6,
                backgroundColor: '#8B5CF6',
                borderRadius: 20,
                paddingVertical: 14,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#8B5CF6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8
              }}
            >
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>Reset Timer</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
  };

  const ProgressInfo = () => {
    const progressPercentage = ((sessionTotalDuration - timeRemaining) / Math.max(sessionTotalDuration, 1)) * 100;
    
    return (
    <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 16 }}>Progress</Text>
        <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>
            {Math.round(progressPercentage)}%
        </Text>
      </View>
      
      <View style={{ height: 12, backgroundColor: colors.border, borderRadius: 6, overflow: 'hidden', borderWidth: 2, borderColor: colors.accent }}>
        <View 
          style={{ 
            height: '100%', 
            backgroundColor: colors.accent, 
              width: `${progressPercentage}%`,
            borderRadius: 4
          }} 
        />
      </View>
    </View>
  );
  };

  // Stop Confirmation Modal
  const StopConfirmationModal = () => (
    <Modal
      transparent={true}
      visible={showStopConfirmation}
      animationType="fade"
      onRequestClose={() => setShowStopConfirmation(false)}
    >
      <View style={{ 
        flex: 1, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        justifyContent: 'center', 
        alignItems: 'center',
        paddingHorizontal: 24
      }}>
        <View style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 20,
          padding: 28,
          width: '100%',
          maxWidth: 400,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.3,
          shadowRadius: 16,
          elevation: 12,
          borderWidth: 3,
          borderColor: '#EF4444'
        }}>
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <View style={{ 
              width: 60, 
              height: 60, 
              borderRadius: 30, 
              backgroundColor: '#EF4444',
              alignItems: 'center', 
              justifyContent: 'center',
              marginBottom: 16
            }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 24 }}>⚠️</Text>
            </View>
            
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8, textAlign: 'center' }}>
              Stop Workout?
            </Text>
            
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, textAlign: 'center', lineHeight: 22 }}>
              Are you sure you want to stop your workout? Your progress will be saved but you won't complete today's training.
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <TouchableOpacity
              onPress={() => setShowStopConfirmation(false)}
              style={{
                flex: 1,
                backgroundColor: colors.border,
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                borderWidth: 2,
                borderColor: colors.border
              }}
            >
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                Cancel
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={confirmStopWorkout}
              style={{
                flex: 1,
                backgroundColor: '#EF4444',
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                borderWidth: 2,
                borderColor: '#EF4444',
                shadowColor: '#EF4444',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4
              }}
            >
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                Stop Workout
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Workout Summary Modal
  // Trophy Icon SVG
  const TrophyIcon = ({ size = 32, color = '#FFFFFF' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M4 11h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M10 14v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M8 11V9M16 11V9" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );

  const CompleteConfirmationModal = () => {
    return (
      <Modal
        transparent={true}
        visible={showCompleteConfirmation}
        animationType="fade"
        onRequestClose={() => setShowCompleteConfirmation(false)}
      >
        <View style={{ 
          flex: 1, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          justifyContent: 'center', 
          alignItems: 'center',
          paddingHorizontal: 24
        }}>
          <View style={{
            backgroundColor: colors.cardBackground,
            borderRadius: 20,
            padding: 28,
            width: '100%',
            maxWidth: 400,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 12,
            borderWidth: 3,
            borderColor: '#8B5CF6'
          }}>
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <View style={{ 
                width: 60, 
                height: 60, 
                borderRadius: 30, 
                backgroundColor: '#8B5CF6',
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: 16,
                shadowColor: '#8B5CF6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4
              }}>
                <TrophyIcon size={32} color="#FFFFFF" />
              </View>
              
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8, textAlign: 'center' }}>
                Are You Sure?
              </Text>
              
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, textAlign: 'center', lineHeight: 22 }}>
                Did you complete your workout? This will mark your training session as finished.
              </Text>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <TouchableOpacity
                onPress={() => setShowCompleteConfirmation(false)}
                style={{
                  flex: 1,
                  backgroundColor: colors.border,
                  borderRadius: 16,
                  paddingVertical: 16,
                  alignItems: 'center',
                  borderWidth: 2,
                  borderColor: colors.border
                }}
              >
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                  No
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => {
                  setShowCompleteConfirmation(false);
                  // Stop timer immediately
                  if (timerRef.current) {
                    clearInterval(timerRef.current);
                    timerRef.current = null;
                  }
                  // Set states to stop timer
                  setIsRunning(false);
                  setIsPaused(true);
                  // Show loading animation
                  setIsCompleting(true);
                  // Then complete workout
                  completeWorkoutAction();
                }}
                style={{
                  flex: 1,
                  backgroundColor: '#8B5CF6',
                  borderRadius: 16,
                  paddingVertical: 16,
                  alignItems: 'center',
                  shadowColor: '#8B5CF6',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 4
                }}
              >
                <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                  Yes
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const WorkoutSummaryModal = () => {
    // Calculate actual workout duration: total duration minus remaining time
    const actualDuration = sessionTotalDuration - timeRemaining;
    const formatDurationText = () => {
      const hours = Math.floor(actualDuration / 3600);
      const minutes = Math.floor((actualDuration % 3600) / 60);
      const seconds = actualDuration % 60;
      if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`;
      }
      return `${minutes}m ${seconds}s`;
    };
    
    return (
      <Modal
        transparent={true}
        visible={showSummaryModal}
        animationType="fade"
        onRequestClose={() => {
          setShowSummaryModal(false);
          setPostCompletion(true);
        }}
      >
        <View style={{ 
          flex: 1, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          justifyContent: 'center', 
          alignItems: 'center',
          paddingHorizontal: 24
        }}>
          <View style={{
            backgroundColor: colors.cardBackground,
            borderRadius: 20,
            padding: 28,
            width: '100%',
            maxWidth: 400,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 12,
            borderWidth: 3,
            borderColor: '#8B5CF6'
          }}>
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <View style={{ 
                width: 60, 
                height: 60, 
                borderRadius: 30, 
                backgroundColor: '#8B5CF6',
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: 16,
                shadowColor: '#8B5CF6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4
              }}>
                <TrophyIcon size={32} color="#FFFFFF" />
              </View>
              
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8, textAlign: 'center' }}>
                Workout Completed!
              </Text>
              
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, textAlign: 'center', lineHeight: 22 }}>
                Great job! You completed your training session.
              </Text>
            </View>

            {/* Summary Stats */}
            <View style={{ backgroundColor: colors.border + '30', borderRadius: 12, padding: 16, marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>Duration</Text>
                <Text allowFontScaling={false} style={{ color: colors.accent, fontWeight: '700', fontSize: 14 }}>
                  {formatDurationText()}
                </Text>
              </View>
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>Workout</Text>
                <Text allowFontScaling={false} style={{ color: colors.accent, fontWeight: '700', fontSize: 14 }}>
                  {workoutData.title}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => {
                setShowSummaryModal(false);
                setPostCompletion(true);
                setIsCompleting(false);
              }}
              style={{
                backgroundColor: '#8B5CF6',
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                shadowColor: '#8B5CF6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4
              }}
            >
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      <LogoHeader 
        title="Court AI"
        showBackButton={true}
        onBackPress={handleBackPress}
      />
      <ScrollView 
        style={{ flex: 1 }} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
      >
        <ProgressInfo />
        <TimerDisplay />
        {!postCompletion && (
          <TrainingVideosList
            colors={colors}
            categoryExercises={categoryExercises}
            navigation={navigation}
          />
        )}
        <ControlButtons />
      </ScrollView>
      <StopConfirmationModal />
      <ExitConfirmationModal />
      <CompleteConfirmationModal />
      <WorkoutSummaryModal />
      
      {/* Loading Overlay */}
      {isCompleting && (
        <Modal
          transparent={true}
          visible={isCompleting}
          animationType="fade"
        >
          <View style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <View style={{
              backgroundColor: colors.cardBackground,
              borderRadius: 20,
              padding: 40,
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 8,
              borderWidth: 3,
              borderColor: '#8B5CF6'
            }}>
              <ActivityIndicator size="large" color="#8B5CF6" style={{ marginBottom: 20 }} />
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
                Completing Workout...
              </Text>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}
