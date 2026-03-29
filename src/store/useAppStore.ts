import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Achievement, Plan, Profile, WorkoutLog, AgeGroup } from '../types';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuthStore } from './useAuthStore';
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
  savePlanAfterSignup: (userId: string, plan: any, profile: any, ageGroup: any) => Promise<void>;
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
      setProfile: async (profile) => {
        set({ profile });
        // Save profile to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              profile: profile,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Profile saved to Firebase');
          } catch (error) {
            console.error('Error saving profile to Firebase:', error);
          }
        }
        // const plan = generateWeeklyPlan(profile);
        // set({ plan });
      },
      setTrainingPlan: async (plan) => {
        set({ trainingPlan: plan });
        
        // Update rest days based on the plan's weekly schedule
        if (plan && plan.weeklySchedule) {
          const restDays: number[] = [];
          plan.weeklySchedule.forEach((day: any, index: number) => {
            if (day.type === 'rest') {
              restDays.push(index);
            }
          });
          set({ restDays });
          console.log('✅ Rest days updated based on plan:', restDays);
          console.log('✅ Weekly schedule:', plan.weeklySchedule.map((d: any, i: number) => `${i}: ${d.type}`));
        }
        
        // Save training plan to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              trainingPlan: plan,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Training plan saved to Firebase');
          } catch (error) {
            console.error('Error saving training plan to Firebase:', error);
          }
        }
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
      purchasePremium: async () => {
        set({ isPremium: true });
        // Save premium status to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              isPremium: true,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Premium status saved to Firebase');
          } catch (error) {
            console.error('Error saving premium status to Firebase:', error);
          }
        }
      },
      useFreeWorkout: () => set({ freeWorkoutUsed: true }),
      setNotificationsEnabled: async (enabled) => {
        set({ notificationsEnabled: enabled });
        // Save notification settings to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              notificationsEnabled: enabled,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Notification settings saved to Firebase');
          } catch (error) {
            console.error('Error saving notification settings to Firebase:', error);
          }
        }
      },
      setNotificationTime: async (hour, minute) => {
        set({ notificationHour: hour, notificationMinute: minute });
        // Save notification time to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              notificationHour: hour,
              notificationMinute: minute,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Notification time saved to Firebase');
          } catch (error) {
            console.error('Error saving notification time to Firebase:', error);
          }
        }
      },
      setMarketingOptIn: async (optIn) => {
        set({ marketingOptIn: optIn });
        // Save marketing opt-in to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              marketingOptIn: optIn,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Marketing opt-in saved to Firebase');
          } catch (error) {
            console.error('Error saving marketing opt-in to Firebase:', error);
          }
        }
      },
      setAgeGroup: async (age) => {
        set({ ageGroup: age });
        const currentProfile = get().profile;
        if (currentProfile) {
          set({ profile: { ...currentProfile, ageGroup: age } });
        }
        // Save ageGroup to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              ageGroup: age,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ AgeGroup saved to Firebase');
          } catch (error) {
            console.error('Error saving ageGroup to Firebase:', error);
          }
        }
      },
      setPosition: async (position) => {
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
        // Save position to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              position: position,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Position saved to Firebase');
          } catch (error) {
            console.error('Error saving position to Firebase:', error);
          }
        }
      },
      setGoal: async (goal) => {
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
        // Save goal to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            const stateProfile = get().profile;
            await updateDoc(userRef, {
              goal: goal,
              // keep nested profile in sync so loaders relying on profile don't revert
              profile: stateProfile ? { ...stateProfile, goal } : { goal },
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Goal saved to Firebase');
          } catch (error) {
            console.error('Error saving goal to Firebase:', error);
          }
        }
      },
      setHeightRange: async (heightRange) => {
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
        // Save heightRange to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              heightRange: heightRange,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ HeightRange saved to Firebase');
          } catch (error) {
            console.error('Error saving heightRange to Firebase:', error);
          }
        }
      },
      setGender: async (gender) => {
        // Gender is not stored in Profile type, so we'll just log it for now
        console.log('Gender set to:', gender);
        // Save gender to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              gender: gender,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Gender saved to Firebase');
          } catch (error) {
            console.error('Error saving gender to Firebase:', error);
          }
        }
      },
      setCommitmentPerWeek: async (commitment) => {
        const state = get();
        if (state.profile) {
          const newProfile = { ...state.profile, commitmentPerWeek: commitment as any };
          set({ profile: newProfile });
        }
        // Save commitmentPerWeek to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              commitmentPerWeek: commitment,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ CommitmentPerWeek saved to Firebase');
          } catch (error) {
            console.error('Error saving commitmentPerWeek to Firebase:', error);
          }
        }
      },
      setPainPoint: async (painPoint) => {
        const state = get();
        if (state.profile) {
          const newProfile = { ...state.profile, painPoint: painPoint as any };
          set({ profile: newProfile });
        }
        // Save painPoint to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              painPoint: painPoint,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ PainPoint saved to Firebase');
          } catch (error) {
            console.error('Error saving painPoint to Firebase:', error);
          }
        }
      },
      setUserName: async (name) => {
        set({ userName: name });
        // Save user name to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              userName: name,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ User name saved to Firebase');
          } catch (error) {
            console.error('Error saving user name to Firebase:', error);
          }
        }
      },
      setUserImage: async (image) => {
        set({ userImage: image });
        // Save user image to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              userImage: image,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ User image saved to Firebase');
          } catch (error) {
            console.error('Error saving user image to Firebase:', error);
          }
        }
      },
      loadUserData: async (userId: string) => {
        try {
          console.log('🔥 useAppStore: Loading user data for userId:', userId);
          const userRef = doc(db, 'users', userId);
          
          // Add timeout to Firebase operations
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Firebase operation timeout')), 10000)
          );
          
          const userSnap = await Promise.race([
            getDoc(userRef),
            timeoutPromise
          ]) as any;
          
          if (userSnap.exists()) {
            const userData = userSnap.data();
            console.log('🔥 useAppStore: User document exists, loading data...');
            set({
              userName: userData.userName || 'Your name',
              userImage: userData.userImage || null,
              profile: userData.profile || null,
              ageGroup: userData.ageGroup || null,
              trainingPlan: userData.trainingPlan || null,
              isPremium: userData.isPremium || false,
              restDays: userData.restDays || [],
              missedWorkouts: userData.missedWorkouts || [],
              workoutSchedule: userData.workoutSchedule || {},
              notificationsEnabled: userData.notificationsEnabled || false,
              notificationHour: userData.notificationHour || 18,
              notificationMinute: userData.notificationMinute || 0,
              marketingOptIn: userData.marketingOptIn || false
            });
            console.log('🔥 useAppStore: User data loaded from Firebase:', { 
              userName: userData.userName, 
              hasProfile: !!userData.profile,
              profileGoal: userData.profile?.goal,
              ageGroup: userData.ageGroup,
              isPremium: userData.isPremium,
              hasTrainingPlan: !!userData.trainingPlan,
              restDaysCount: userData.restDays?.length || 0,
              missedWorkoutsCount: userData.missedWorkouts?.length || 0
            });
          } else {
            console.log('🔥 useAppStore: User document does not exist, creating new user...');
            // Create default user data for new users
            await setDoc(userRef, {
              userName: 'Your name',
              userImage: null,
              createdAt: new Date().toISOString()
            });
            set({
              userName: 'Your name',
              userImage: null,
              profile: null,
              ageGroup: null,
              trainingPlan: null,
              isPremium: false,
              restDays: [],
              missedWorkouts: [],
              workoutSchedule: {},
              notificationsEnabled: false,
              notificationHour: 18,
              notificationMinute: 0,
              marketingOptIn: false
            });
            console.log('🔥 useAppStore: New user document created in Firebase');
          }
        } catch (error: any) {
          console.error('🔥 useAppStore: Error loading user data:', error);
          
          // Check if it's an offline error
          if (error.code === 'unavailable' || error.message?.includes('offline')) {
            console.log('🔥 useAppStore: Firebase offline, using cached/default values');
          }
          
          // Set defaults on error
          set({
            userName: 'Your name',
            userImage: null,
            profile: null,
            ageGroup: null,
            trainingPlan: null,
            isPremium: false,
            restDays: [],
            missedWorkouts: [],
            workoutSchedule: {},
            notificationsEnabled: false,
            notificationHour: 18,
            notificationMinute: 0,
            marketingOptIn: false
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
      savePlanAfterSignup: async (userId: string, plan: any, profile: any, ageGroup: any) => {
        try {
          console.log('🎯 Saving plan after signup for user:', userId);
          const userRef = doc(db, 'users', userId);
          await setDoc(userRef, {
            trainingPlan: plan,
            profile: profile,
            ageGroup: ageGroup,
            isPremium: false,
            restDays: [],
            missedWorkouts: [],
            workoutSchedule: {},
            notificationsEnabled: false,
            notificationHour: 18,
            notificationMinute: 0,
            marketingOptIn: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }, { merge: true });
          console.log('🎯 Plan saved after signup successfully');
        } catch (error) {
          console.error('🎯 Error saving plan after signup:', error);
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
      setRestDays: async (restDays) => {
        set({ restDays });
        // Save rest days to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              restDays: restDays,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Rest days saved to Firebase');
          } catch (error) {
            console.error('Error saving rest days to Firebase:', error);
          }
        }
      },
      addMissedWorkout: async (date) => {
        const missedWorkouts = [...get().missedWorkouts];
        if (!missedWorkouts.includes(date)) {
          missedWorkouts.push(date);
          set({ missedWorkouts });
          // Save missed workouts to Firebase if user is logged in
          const { user } = useAuthStore.getState();
          if (user?.uid) {
            try {
              const userRef = doc(db, 'users', user.uid);
              await updateDoc(userRef, {
                missedWorkouts: missedWorkouts,
                updatedAt: new Date().toISOString()
              });
              console.log('✅ Missed workouts saved to Firebase');
            } catch (error) {
              console.error('Error saving missed workouts to Firebase:', error);
            }
          }
        }
      },
      removeMissedWorkout: async (date) => {
        const missedWorkouts = get().missedWorkouts.filter(d => d !== date);
        set({ missedWorkouts });
        // Save missed workouts to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              missedWorkouts: missedWorkouts,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Missed workouts updated in Firebase');
          } catch (error) {
            console.error('Error updating missed workouts in Firebase:', error);
          }
        }
      },
      updateWorkoutSchedule: async (date, status) => {
        const workoutSchedule = { ...get().workoutSchedule };
        workoutSchedule[date] = status;
        set({ workoutSchedule });
        // Save workout schedule to Firebase if user is logged in
        const { user } = useAuthStore.getState();
        if (user?.uid) {
          try {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              workoutSchedule: workoutSchedule,
              updatedAt: new Date().toISOString()
            });
            console.log('✅ Workout schedule saved to Firebase');
          } catch (error) {
            console.error('Error saving workout schedule to Firebase:', error);
          }
        }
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
      reset: () => set({ 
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
        // Ensure per-user identity visuals reset on logout/switch
        userName: 'Your name', 
        userImage: null, 
        restDays: [], 
        missedWorkouts: [], 
        workoutSchedule: {} 
      }),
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