import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Achievement, Plan, Profile, WorkoutLog, AgeGroup } from '../types';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
// import { generateWeeklyPlan } from '../utils/planEngine';

export type AppState = {
  profile: Profile | null;
  plan: Plan | null;
  trainingPlan: any | null; // Store the generated training plan
  workoutLogs: WorkoutLog[];
  streak: number;
  xp: number;
  achievements: Achievement[];
  // Premium gating
  isPremium: boolean;
  freeWorkoutUsed: boolean;
  // Preferences
  notificationsEnabled: boolean;
  notificationHour: number; // 0-23
  notificationMinute: number; // 0-59
  marketingOptIn: boolean;
  // Onboarding selections
  ageGroup?: AgeGroup | null;
  // User preferences
  userName: string;
  userImage: string | null;
  // Rest days and workout scheduling
  restDays: number[]; // Array of day numbers (0=Sunday, 1=Monday, etc.)
  missedWorkouts: string[]; // Array of dates that were missed
  workoutSchedule: { [key: string]: 'workout' | 'rest' | 'missed' | 'completed' };
  // actions
  setProfile: (profile: Profile) => void;
  setTrainingPlan: (plan: any) => void;
  regeneratePlan: () => void;
  completeDay: (dayIndex: number, perceivedDifficulty?: number) => void;
  purchasePremium: () => void;
  useFreeWorkout: () => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setNotificationTime: (hour: number, minute: number) => void;
  setMarketingOptIn: (optIn: boolean) => void;
  setAgeGroup: (age: AgeGroup) => void;
  setPosition: (position: string) => void;
  setGoal: (goal: string) => void;
  setHeightRange: (heightRange: string) => void;
  setGender: (gender: string) => void;
  setCommitmentPerWeek: (commitment: string) => void;
  setPainPoint: (painPoint: string) => void;
  setUserName: (name: string) => void;
  setUserImage: (image: string | null) => void;
  createProfile: () => void;
  loadUserData: (userId: string) => Promise<void>;
  saveUserData: (userId: string) => Promise<void>;
  // Rest days and workout scheduling actions
  setRestDays: (restDays: number[]) => void;
  addMissedWorkout: (date: string) => void;
  removeMissedWorkout: (date: string) => void;
  updateWorkoutSchedule: (date: string, status: 'workout' | 'rest' | 'missed' | 'completed') => void;
  getWorkoutStatus: (date: Date) => 'workout' | 'rest' | 'missed' | 'completed';
  // Missed workout handling
  checkForMissedWorkouts: () => void;
  markWorkoutAsMissed: (date: string) => void;
  getMissedWorkoutsCount: () => number;
  getRecentMissedWorkouts: () => string[];
  reset: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: null,
      plan: null,
      trainingPlan: null,
      workoutLogs: [],
      streak: 0,
      xp: 0,
      achievements: [],
      isPremium: false,
      freeWorkoutUsed: false,
      notificationsEnabled: true,
      notificationHour: 18,
      notificationMinute: 0,
      marketingOptIn: false,
      ageGroup: null,
      userName: 'Your name',
      userImage: null,
      restDays: [], // Default: no rest days
      missedWorkouts: [],
      workoutSchedule: {},
      setProfile: (profile) => {
        set({ profile });
        // const plan = generateWeeklyPlan(profile);
        // set({ plan });
      },
      setTrainingPlan: (plan) => {
        set({ trainingPlan: plan });
      },
      regeneratePlan: () => {
        const profile = get().profile;
        if (!profile) return;
        // const plan = generateWeeklyPlan(profile);
        // set({ plan });
      },
      completeDay: (dayIndex, perceivedDifficulty) => {
        const plan = get().plan;
        if (!plan) return;
        const today = new Date();
        const log: WorkoutLog = {
          planId: plan.id,
          dayIndex,
          completedAt: today.toISOString(),
          perceivedDifficulty,
        };
        const workoutLogs = [...get().workoutLogs, log];
        // Simple streak logic: if completed within last 36h of previous, streak++ else reset to 1
        const prev = workoutLogs[workoutLogs.length - 2];
        let streak = get().streak;
        if (!prev) streak = 1;
        else {
          const prevTime = new Date(prev.completedAt).getTime();
          const diffH = (today.getTime() - prevTime) / (1000 * 60 * 60);
          streak = diffH <= 36 ? streak + 1 : 1;
        }
        const xp = get().xp + 10; // award base XP per completion
        // First badge example
        const achievements = [...get().achievements];
        if (!achievements.find(a => a.id === 'first-workout')) {
          achievements.push({ id: 'first-workout', title: 'First Workout!', earnedAt: today.toISOString() });
        }
        set({ workoutLogs, streak, xp, achievements });
      },
      purchasePremium: () => set({ isPremium: true }),
      useFreeWorkout: () => set({ freeWorkoutUsed: true }),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      setNotificationTime: (hour, minute) => set({ notificationHour: hour, notificationMinute: minute }),
      setMarketingOptIn: (optIn) => set({ marketingOptIn: optIn }),
      setAgeGroup: (age) => {
        set({ ageGroup: age });
        const currentProfile = get().profile;
        if (currentProfile) {
          set({ profile: { ...currentProfile, ageGroup: age } });
        }
      },
      setPosition: (position) => {
        const currentProfile = get().profile;
        if (currentProfile) {
          set({ profile: { ...currentProfile, position: position as any } });
        } else {
          // Create a new profile if none exists
          const newProfile: Profile = {
            ageRange: '13-16' as any,
            heightRange: 'under_170' as any,
            weightRange: 'under_63' as any,
            position: position as any,
            level: 'beginner' as any,
            goal: 'improve_shooting' as any,
            painPoint: 'miss_open_shots' as any,
            commitmentPerWeek: '3-4' as any,
            createdAt: new Date().toISOString()
          };
          set({ profile: newProfile });
        }
      },
      setGoal: (goal) => {
        const currentProfile = get().profile;
        if (currentProfile) {
          set({ profile: { ...currentProfile, goal: goal as any } });
        } else {
          // Create a new profile if none exists
          const newProfile: Profile = {
            ageRange: '13-16' as any,
            heightRange: 'under_170' as any,
            weightRange: 'under_63' as any,
            position: 'pg' as any,
            level: 'beginner' as any,
            goal: goal as any,
            painPoint: 'miss_open_shots' as any,
            commitmentPerWeek: '3-4' as any,
            createdAt: new Date().toISOString()
          };
          set({ profile: newProfile });
        }
      },
      setHeightRange: (heightRange) => {
        const currentProfile = get().profile;
        if (currentProfile) {
          set({ profile: { ...currentProfile, heightRange: heightRange as any } });
        } else {
          // Create a new profile if none exists
          const newProfile: Profile = {
            ageRange: '13-16' as any,
            heightRange: heightRange as any,
            weightRange: 'under_63' as any,
            position: 'pg' as any,
            level: 'beginner' as any,
            goal: 'improve_shooting' as any,
            painPoint: 'miss_open_shots' as any,
            commitmentPerWeek: '3-4' as any,
            createdAt: new Date().toISOString()
          };
          set({ profile: newProfile });
        }
      },
      setGender: (gender) => {
        // Gender is not stored in Profile type, so we'll just log it for now
        console.log('Gender set to:', gender);
      },
      setCommitmentPerWeek: (commitment) => {
        const state = get();
        if (state.profile) {
          const newProfile = { ...state.profile, commitmentPerWeek: commitment as any };
          set({ profile: newProfile });
        }
      },
      setPainPoint: (painPoint) => {
        const state = get();
        if (state.profile) {
          const newProfile = { ...state.profile, painPoint: painPoint as any };
          set({ profile: newProfile });
        }
      },
      setUserName: (name) => {
        set({ userName: name });
      },
      setUserImage: (image) => {
        set({ userImage: image });
      },
      loadUserData: async (userId: string) => {
        try {
          const userRef = doc(db, 'users', userId);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists()) {
            const userData = userSnap.data();
            set({
              userName: userData.userName || 'Your name',
              userImage: userData.userImage || null
            });
          } else {
            // Create default user data for new users
            await setDoc(userRef, {
              userName: 'Your name',
              userImage: null,
              createdAt: new Date().toISOString()
            });
            set({
              userName: 'Your name',
              userImage: null
            });
          }
        } catch (error) {
          console.error('Error loading user data:', error);
          // Set defaults on error
          set({
            userName: 'Your name',
            userImage: null
          });
        }
      },
      saveUserData: async (userId: string) => {
        try {
          const state = get();
          const userRef = doc(db, 'users', userId);
          await updateDoc(userRef, {
            userName: state.userName,
            userImage: state.userImage,
            updatedAt: new Date().toISOString()
          });
        } catch (error) {
          console.error('Error saving user data:', error);
        }
      },
      createProfile: () => {
        const newProfile: Profile = {
          ageRange: '13-16' as any,
          heightRange: 'under_170' as any,
          weightRange: 'under_63' as any,
          position: 'pg' as any,
          level: 'beginner' as any,
          goal: 'improve_shooting' as any,
          painPoint: 'miss_open_shots' as any,
          commitmentPerWeek: '3-4' as any,
          createdAt: new Date().toISOString()
        };
        set({ profile: newProfile });
      },
      setRestDays: (restDays) => set({ restDays }),
      addMissedWorkout: (date) => {
        const missedWorkouts = [...get().missedWorkouts];
        if (!missedWorkouts.includes(date)) {
          missedWorkouts.push(date);
          set({ missedWorkouts });
        }
      },
      removeMissedWorkout: (date) => {
        const missedWorkouts = get().missedWorkouts.filter(d => d !== date);
        set({ missedWorkouts });
      },
      updateWorkoutSchedule: (date, status) => {
        const workoutSchedule = { ...get().workoutSchedule };
        workoutSchedule[date] = status;
        set({ workoutSchedule });
      },
      getWorkoutStatus: (date) => {
        const state = get();
        const dateString = date.toISOString().split('T')[0];
        const dayOfWeek = date.getDay();
        
        // Check if it's a scheduled rest day
        if (state.restDays.includes(dayOfWeek)) {
          return 'rest';
        }
        
        // Check if it's in missed workouts
        if (state.missedWorkouts.includes(dateString)) {
          return 'missed';
        }
        
        // Check if it's completed
        if (state.workoutSchedule[dateString] === 'completed') {
          return 'completed';
        }
        
        // Check if it's a scheduled workout day
        if (state.workoutSchedule[dateString] === 'workout') {
          return 'workout';
        }
        
        // Default: it's a workout day (if not a rest day)
        return 'workout';
      },
      checkForMissedWorkouts: () => {
        const state = get();
        const today = new Date();
        const missedWorkouts = [...state.missedWorkouts];
        
        // Check last 7 days for missed workouts
        for (let i = 1; i <= 7; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(today.getDate() - i);
          const dateString = checkDate.toISOString().split('T')[0];
          const dayOfWeek = checkDate.getDay();
          
          // Skip if it's a rest day
          if (state.restDays.includes(dayOfWeek)) continue;
          
          // Skip if already marked as missed or completed
          if (missedWorkouts.includes(dateString)) continue;
          if (state.workoutSchedule[dateString] === 'completed') continue;
          
          // Check if workout was supposed to happen but didn't
          const workoutLogs = state.workoutLogs.filter(log => {
            const logDate = new Date(log.completedAt).toISOString().split('T')[0];
            return logDate === dateString;
          });
          
          // If no workout was completed on this day, mark as missed
          if (workoutLogs.length === 0) {
            if (!missedWorkouts.includes(dateString)) {
              missedWorkouts.push(dateString);
            }
          }
        }
        
        if (missedWorkouts.length !== state.missedWorkouts.length) {
          set({ missedWorkouts });
        }
      },
      markWorkoutAsMissed: (date) => {
        const missedWorkouts = [...get().missedWorkouts];
        if (!missedWorkouts.includes(date)) {
          missedWorkouts.push(date);
          set({ missedWorkouts });
        }
      },
      getMissedWorkoutsCount: () => {
        return get().missedWorkouts.length;
      },
      getRecentMissedWorkouts: () => {
        const missedWorkouts = get().missedWorkouts;
        const today = new Date();
        
        // Return missed workouts from last 7 days
        return missedWorkouts.filter(dateString => {
          const date = new Date(dateString);
          const diffTime = today.getTime() - date.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          return diffDays <= 7;
        });
      },
      reset: () => set({ profile: null, plan: null, trainingPlan: null, workoutLogs: [], streak: 0, xp: 0, achievements: [], isPremium: false, freeWorkoutUsed: false, notificationsEnabled: true, notificationHour: 18, notificationMinute: 0, marketingOptIn: false, ageGroup: null, restDays: [], missedWorkouts: [], workoutSchedule: {} }),
    }),
    {
      name: 'court-ai-app',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        profile: state.profile,
        plan: state.plan,
        trainingPlan: state.trainingPlan,
        workoutLogs: state.workoutLogs,
        streak: state.streak,
        xp: state.xp,
        achievements: state.achievements,
        isPremium: state.isPremium,
        freeWorkoutUsed: state.freeWorkoutUsed,
        notificationsEnabled: state.notificationsEnabled,
        notificationHour: state.notificationHour,
        notificationMinute: state.notificationMinute,
        marketingOptIn: state.marketingOptIn,
        ageGroup: state.ageGroup,
        userName: state.userName,
        userImage: state.userImage,
        restDays: state.restDays,
        missedWorkouts: state.missedWorkouts,
        workoutSchedule: state.workoutSchedule,
      }),
    }
  )
); 