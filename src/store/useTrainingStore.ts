import { create } from 'zustand';
import { firebaseAuth } from '../utils/firebase';
import { doc, setDoc, getDoc, collection, addDoc, query, where, orderBy, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAppStore } from './useAppStore';

export interface Workout {
  id: string;
  userId: string;
  type: 'shooting' | 'dribbling' | 'defense' | 'athletic' | 'personalized';
  title: string;
  duration: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  drills: string[];
  completedAt: Date;
  points: number;
  status: 'completed' | 'in_progress' | 'cancelled';
  goalId?: string; // The goal this workout is for (e.g., 'improve_shooting', 'better_layups')
}

export interface DrillProgress {
  id: string;
  userId: string;
  drillName: string;
  category: string;
  timesCompleted: number;
  bestScore: number;
  averageScore: number;
  lastCompleted: Date;
  totalTimeSpent: number; // in minutes
}

export interface UserStats {
  userId: string;
  totalWorkouts: number;
  totalTimeSpent: number; // in minutes
  currentStreak: number;
  longestStreak: number;
  totalPoints: number;
  level: number;
  achievements: string[];
  lastWorkoutDate: Date | null;
  lastOpenDate: Date | null;
  weeklyGoal: number; // workouts per week
  weeklyProgress: number; // current week workouts
  completedShootingDrills: number;
  completedDribblingDrills: number;
  completedDefenseDrills: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt: Date | null;
}

export type TrainingState = {
  // Current workout
  currentWorkout: Workout | null;
  isWorkoutActive: boolean;
  
  // User stats
  userStats: UserStats | null;
  
  // Progress data
  workoutHistory: Workout[];
  drillProgress: DrillProgress[];
  achievements: Achievement[];
  
  // Actions
  startWorkout: (workout: Omit<Workout, 'id' | 'userId' | 'completedAt' | 'points' | 'status'>) => Promise<void>;
  completeWorkout: (points: number) => Promise<void>;
  cancelWorkout: () => void;
  
  // Data fetching
  loadUserStats: () => Promise<void>;
  loadWorkoutHistory: () => Promise<void>;
  loadDrillProgress: () => Promise<void>;
  loadAchievements: () => Promise<void>;
  
  // Progress tracking
  updateDrillProgress: (drillName: string, category: string, score: number, timeSpent: number) => Promise<void>;
  checkAchievements: () => Promise<void>;
  
  // Initialize
  initialize: () => Promise<void>;
  
  // Calculate streak
  calculateStreak: () => number;
  
  // Reset all data
  reset: () => void;
};

const defaultUserStats: UserStats = {
  userId: '',
  totalWorkouts: 0,
  totalTimeSpent: 0,
  currentStreak: 1,
  longestStreak: 0,
  totalPoints: 0,
  level: 1,
  achievements: [],
  lastWorkoutDate: null,
  lastOpenDate: null,
  weeklyGoal: 3,
  weeklyProgress: 0,
  completedShootingDrills: 0,
  completedDribblingDrills: 0,
  completedDefenseDrills: 0
};

export const useTrainingStore = create<TrainingState>((set, get) => ({
  // Initial state
  currentWorkout: null,
  isWorkoutActive: false,
  userStats: null,
  workoutHistory: [],
  drillProgress: [],
  achievements: [],

  // Start a new workout
  startWorkout: async (workoutData) => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) throw new Error('User not authenticated');

      const workout: Workout = {
        ...workoutData,
        id: '', // Will be set by Firestore
        userId: user.uid,
        completedAt: new Date(),
        points: 0,
        status: 'in_progress',
        // If goalId not provided, use profile goal as fallback
        goalId: workoutData.goalId || useAppStore.getState().profile?.goal || undefined
      };

      set({ currentWorkout: workout, isWorkoutActive: true });
    } catch (error) {
      console.error('Error starting workout:', error);
      throw error;
    }
  },

  // Complete current workout
  completeWorkout: async (points: number) => {
    try {
      const { currentWorkout } = get();
      if (!currentWorkout) throw new Error('No active workout');

      const user = firebaseAuth.currentUser;
      if (!user) throw new Error('User not authenticated');

      // Add workout to Firestore (include userId and goalId for analytics/category)
      // Use goalId from workout if available, otherwise fallback to profile goal
      const workoutGoalId = currentWorkout.goalId || useAppStore.getState().profile?.goal || null;
      const workoutRef = await addDoc(collection(db, 'workouts'), {
        ...currentWorkout,
        userId: user.uid,
        goalId: workoutGoalId,
        points,
        status: 'completed',
        completedAt: new Date()
      });

      // Update user stats
      const currentStats = get().userStats;
      // Determine goal for this workout - use goalId from workout, not profile
      let goalId: string | undefined = workoutGoalId || undefined;
      // Fetch current workoutsByGoal from Firestore to avoid type constraints on local state
      let workoutsByGoal: any = {};
      try {
        const userDocSnap = await getDoc(doc(db, 'users', user.uid));
        if (userDocSnap.exists()) {
          const data = userDocSnap.data() as any;
          workoutsByGoal = data && data.workoutsByGoal ? { ...data.workoutsByGoal } : {};
        }
      } catch {}
      if (goalId) {
        const prev = parseInt(String(workoutsByGoal[goalId] || 0), 10);
        workoutsByGoal[goalId] = prev + 1;
      }
      
      // Count completed drills by category
      let shootingDrills = 0;
      let dribblingDrills = 0;
      let defenseDrills = 0;
      
      if (currentWorkout.drills) {
        currentWorkout.drills.forEach((drill: string) => {
          // This is a simplified categorization - in a real app, you'd have a proper drill database
          if (drill.toLowerCase().includes('shoot') || drill.toLowerCase().includes('shot')) {
            shootingDrills++;
          } else if (drill.toLowerCase().includes('dribble') || drill.toLowerCase().includes('ball')) {
            dribblingDrills++;
          } else if (drill.toLowerCase().includes('defense') || drill.toLowerCase().includes('guard')) {
            defenseDrills++;
          }
        });
      }

      // Calculate streak
      const newStreak = get().calculateStreak();
      
      await updateDoc(doc(db, 'users', user.uid), {
        totalWorkouts: currentStats?.totalWorkouts ? currentStats.totalWorkouts + 1 : 1,
        totalTimeSpent: currentStats?.totalTimeSpent ? currentStats.totalTimeSpent + currentWorkout.duration : currentWorkout.duration,
        totalPoints: currentStats?.totalPoints ? currentStats.totalPoints + points : points,
        lastWorkoutDate: new Date(),
        currentStreak: newStreak,
        longestStreak: Math.max(currentStats?.longestStreak || 0, newStreak),
        completedShootingDrills: (currentStats?.completedShootingDrills || 0) + shootingDrills,
        completedDribblingDrills: (currentStats?.completedDribblingDrills || 0) + dribblingDrills,
        completedDefenseDrills: (currentStats?.completedDefenseDrills || 0) + defenseDrills,
        // per-goal workout counters
        workoutsByGoal
      });

      // Reload data
      await get().loadUserStats();
      await get().loadWorkoutHistory();
      await get().checkAchievements();

      // Notifications disabled after workout completion per product decision
      // await notificationService.sendMotivationalMessage();

      set({ currentWorkout: null, isWorkoutActive: false });
    } catch (error) {
      console.error('Error completing workout:', error);
      throw error;
    }
  },

  // Cancel current workout
  cancelWorkout: () => {
    set({ currentWorkout: null, isWorkoutActive: false });
  },

  // Load user stats
  loadUserStats: async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) {
        console.log('🔥 useTrainingStore: No user authenticated, skipping user stats load');
        return;
      }

      console.log('🔥 useTrainingStore: Loading user stats for userId:', user.uid);
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        set({ userStats: { 
          ...defaultUserStats, 
          ...data, 
          userId: user.uid,
          // Normalize Firestore Timestamp fields if present
          lastWorkoutDate: data.lastWorkoutDate ? data.lastWorkoutDate.toDate?.() ?? data.lastWorkoutDate : null,
          lastOpenDate: data.lastOpenDate ? data.lastOpenDate.toDate?.() ?? data.lastOpenDate : null
        } });
        console.log('🔥 useTrainingStore: User stats loaded from Firebase:', {
          totalWorkouts: data.totalWorkouts || 0,
          currentStreak: data.currentStreak || 0,
          isPremium: data.isPremium || false,
          totalTimeSpent: data.totalTimeSpent || 0,
          totalPoints: data.totalPoints || 0
        });
      } else {
        console.log('🔥 useTrainingStore: User document does not exist, creating new user stats...');
        // Create new user document
        await setDoc(doc(db, 'users', user.uid), defaultUserStats);
        set({ userStats: { ...defaultUserStats, userId: user.uid } });
        console.log('🔥 useTrainingStore: New user stats document created in Firebase');
      }
    } catch (error) {
      console.error('🔥 useTrainingStore: Error loading user stats:', error);
    }
  },

  // Load workout history
  loadWorkoutHistory: async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) {
        console.log('🔥 useTrainingStore: No user authenticated, skipping workout history load');
        return;
      }

      console.log('🔥 useTrainingStore: Loading workout history for userId:', user.uid);
      const workoutsQuery = query(
        collection(db, 'workouts'),
        where('userId', '==', user.uid)
      );
      
      const querySnapshot = await getDocs(workoutsQuery);
      const workouts: Workout[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        completedAt: doc.data().completedAt.toDate()
      } as Workout));

      // Sort by completedAt in descending order (most recent first)
      workouts.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());

      set({ workoutHistory: workouts });
      console.log('🔥 useTrainingStore: Workout history loaded from Firebase:', {
        workoutCount: workouts.length,
        recentWorkouts: workouts.slice(0, 3).map(w => ({ title: w.title, completedAt: w.completedAt }))
      });
    } catch (error) {
      console.error('🔥 useTrainingStore: Error loading workout history:', error);
    }
  },

  // Load drill progress
  loadDrillProgress: async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) {
        console.log('🔥 useTrainingStore: No user authenticated, skipping drill progress load');
        return;
      }

      console.log('🔥 useTrainingStore: Loading drill progress for userId:', user.uid);
      const drillsQuery = query(
        collection(db, 'drillProgress'),
        where('userId', '==', user.uid)
      );
      
      const querySnapshot = await getDocs(drillsQuery);
      const drillProgress: DrillProgress[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastCompleted: doc.data().lastCompleted.toDate()
      } as DrillProgress));

      set({ drillProgress });
      console.log('🔥 useTrainingStore: Drill progress loaded from Firebase:', {
        drillCount: drillProgress.length,
        drills: drillProgress.map(d => ({ drillName: d.drillName, timesCompleted: d.timesCompleted }))
      });
    } catch (error) {
      console.error('🔥 useTrainingStore: Error loading drill progress:', error);
    }
  },

  // Load achievements
  loadAchievements: async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) {
        console.log('🔥 useTrainingStore: No user authenticated, skipping achievements load');
        return;
      }

      console.log('🔥 useTrainingStore: Loading achievements for userId:', user.uid);
      const achievementsQuery = query(collection(db, 'achievements'));
      const querySnapshot = await getDocs(achievementsQuery);
      const achievements: Achievement[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        unlockedAt: doc.data().unlockedAt ? doc.data().unlockedAt.toDate() : null
      } as Achievement));

      set({ achievements });
      console.log('🔥 useTrainingStore: Achievements loaded from Firebase:', {
        achievementCount: achievements.length,
        unlockedAchievements: achievements.filter(a => a.unlockedAt).length
      });
    } catch (error) {
      console.error('🔥 useTrainingStore: Error loading achievements:', error);
    }
  },

  // Update drill progress
  updateDrillProgress: async (drillName: string, category: string, score: number, timeSpent: number) => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) throw new Error('User not authenticated');

      const drillRef = doc(db, 'drillProgress', `${user.uid}_${drillName}`);
      const drillDoc = await getDoc(drillRef);

      if (drillDoc.exists()) {
        const currentData = drillDoc.data();
        await updateDoc(drillRef, {
          timesCompleted: currentData.timesCompleted + 1,
          bestScore: Math.max(currentData.bestScore, score),
          averageScore: (currentData.averageScore * currentData.timesCompleted + score) / (currentData.timesCompleted + 1),
          lastCompleted: new Date(),
          totalTimeSpent: currentData.totalTimeSpent + timeSpent
        });
      } else {
        await setDoc(drillRef, {
          userId: user.uid,
          drillName,
          category,
          timesCompleted: 1,
          bestScore: score,
          averageScore: score,
          lastCompleted: new Date(),
          totalTimeSpent: timeSpent
        });
      }

      // Reload drill progress
      await get().loadDrillProgress();
    } catch (error) {
      console.error('Error updating drill progress:', error);
      throw error;
    }
  },

  // Check for new achievements
  checkAchievements: async () => {
    try {
      const { userStats } = get();
      if (!userStats) return;

      const user = firebaseAuth.currentUser;
      if (!user) return;

      const newAchievements: string[] = [];

      // Check for streak achievements
      if (userStats.currentStreak >= 7 && !userStats.achievements.includes('week_streak')) {
        newAchievements.push('week_streak');
      }
      if (userStats.currentStreak >= 30 && !userStats.achievements.includes('month_streak')) {
        newAchievements.push('month_streak');
      }

      // Check for workout count achievements
      if (userStats.totalWorkouts >= 10 && !userStats.achievements.includes('first_10')) {
        newAchievements.push('first_10');
      }
      if (userStats.totalWorkouts >= 50 && !userStats.achievements.includes('dedicated_50')) {
        newAchievements.push('dedicated_50');
      }

      // Check for time achievements
      if (userStats.totalTimeSpent >= 300 && !userStats.achievements.includes('5_hours')) {
        newAchievements.push('5_hours');
      }
      if (userStats.totalTimeSpent >= 1200 && !userStats.achievements.includes('20_hours')) {
        newAchievements.push('20_hours');
      }

      // Update achievements if any new ones (no push notifications – in-app only)
      if (newAchievements.length > 0) {
        const updatedAchievements = [...userStats.achievements, ...newAchievements];
        await updateDoc(doc(db, 'users', user.uid), {
          achievements: updatedAchievements
        });
        
        set({ userStats: { ...userStats, achievements: updatedAchievements } });
      }
    } catch (error) {
      console.error('Error checking achievements:', error);
    }
  },

  // Calculate streak
  calculateStreak: () => {
    const { workoutHistory, userStats } = get();
    
    if (!workoutHistory || workoutHistory.length === 0) {
      return 1; // Start with 1 day streak
    }

    // Sort workouts by completion date (most recent first)
    const sortedWorkouts = [...workoutHistory].sort((a, b) => 
      b.completedAt.getTime() - a.completedAt.getTime()
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let streak = 0;
    let currentDate = new Date(today);
    
    // Check if there's a workout today
    const hasWorkoutToday = sortedWorkouts.some(workout => {
      const workoutDate = new Date(workout.completedAt);
      workoutDate.setHours(0, 0, 0, 0);
      return workoutDate.getTime() === currentDate.getTime();
    });
    
    if (hasWorkoutToday) {
      streak = 1;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      // No workout today, check if we missed a day
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      const hasWorkoutYesterday = sortedWorkouts.some(workout => {
        const workoutDate = new Date(workout.completedAt);
        workoutDate.setHours(0, 0, 0, 0);
        return workoutDate.getTime() === yesterday.getTime();
      });
      
      if (hasWorkoutYesterday) {
        // User missed today but had workout yesterday, reset streak
        return 1;
      } else {
        // Check consecutive days backwards
        while (currentDate >= new Date('2020-01-01')) { // Reasonable start date
          const hasWorkoutOnDate = sortedWorkouts.some(workout => {
            const workoutDate = new Date(workout.completedAt);
            workoutDate.setHours(0, 0, 0, 0);
            return workoutDate.getTime() === currentDate.getTime();
          });
          
          if (hasWorkoutOnDate) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
          } else {
            break;
          }
        }
        
        // If we found consecutive days, add 1 for today
        if (streak > 0) {
          streak++;
        } else {
          streak = 1; // Start fresh
        }
      }
    }
    
    return Math.max(streak, 1); // Always return at least 1
  },

  // Initialize all data
  initialize: async () => {
    try {
      await Promise.all([
        get().loadUserStats(),
        get().loadWorkoutHistory(),
        get().loadDrillProgress(),
        get().loadAchievements()
      ]);
    } catch (error) {
      console.error('Error initializing training store:', error);
    }
  },

  // Reset all training data
  reset: () => {
    set({
      userStats: defaultUserStats,
      workoutHistory: [],
      drillProgress: [],
      achievements: []
    });
  }
}));
