import { create } from 'zustand';
import { firebaseAuth } from '../utils/firebase';
import { doc, setDoc, getDoc, collection, addDoc, query, where, orderBy, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { notificationService } from '../utils/notifications';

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
  
  // Reset all data
  reset: () => void;
};

const defaultUserStats: UserStats = {
  userId: '',
  totalWorkouts: 0,
  totalTimeSpent: 0,
  currentStreak: 0,
  longestStreak: 0,
  totalPoints: 0,
  level: 1,
  achievements: [],
  lastWorkoutDate: null,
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
        status: 'in_progress'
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

      // Add workout to Firestore
      const workoutRef = await addDoc(collection(db, 'workouts'), {
        ...currentWorkout,
        points,
        status: 'completed',
        completedAt: new Date()
      });

      // Update user stats
      const currentStats = get().userStats;
      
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
      
      await updateDoc(doc(db, 'users', user.uid), {
        totalWorkouts: currentStats?.totalWorkouts ? currentStats.totalWorkouts + 1 : 1,
        totalTimeSpent: currentStats?.totalTimeSpent ? currentStats.totalTimeSpent + currentWorkout.duration : currentWorkout.duration,
        totalPoints: currentStats?.totalPoints ? currentStats.totalPoints + points : points,
        lastWorkoutDate: new Date(),
        completedShootingDrills: (currentStats?.completedShootingDrills || 0) + shootingDrills,
        completedDribblingDrills: (currentStats?.completedDribblingDrills || 0) + dribblingDrills,
        completedDefenseDrills: (currentStats?.completedDefenseDrills || 0) + defenseDrills
      });

      // Reload data
      await get().loadUserStats();
      await get().loadWorkoutHistory();
      await get().checkAchievements();

      // Send motivational notification
      await notificationService.sendMotivationalMessage();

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
      if (!user) return;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        set({ userStats: { ...defaultUserStats, ...data, userId: user.uid } });
      } else {
        // Create new user document
        await setDoc(doc(db, 'users', user.uid), defaultUserStats);
        set({ userStats: { ...defaultUserStats, userId: user.uid } });
      }
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  },

  // Load workout history
  loadWorkoutHistory: async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) return;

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
    } catch (error) {
      console.error('Error loading workout history:', error);
    }
  },

  // Load drill progress
  loadDrillProgress: async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) return;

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
    } catch (error) {
      console.error('Error loading drill progress:', error);
    }
  },

  // Load achievements
  loadAchievements: async () => {
    try {
      const user = firebaseAuth.currentUser;
      if (!user) return;

      const achievementsQuery = query(collection(db, 'achievements'));
      const querySnapshot = await getDocs(achievementsQuery);
      const achievements: Achievement[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        unlockedAt: doc.data().unlockedAt ? doc.data().unlockedAt.toDate() : null
      } as Achievement));

      set({ achievements });
    } catch (error) {
      console.error('Error loading achievements:', error);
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

      // Update achievements if any new ones
      if (newAchievements.length > 0) {
        const updatedAchievements = [...userStats.achievements, ...newAchievements];
        await updateDoc(doc(db, 'users', user.uid), {
          achievements: updatedAchievements
        });
        
        set({ userStats: { ...userStats, achievements: updatedAchievements } });
        
        // Send achievement notifications
        for (const achievement of newAchievements) {
          await notificationService.sendAchievementNotification(achievement);
        }
      }
    } catch (error) {
      console.error('Error checking achievements:', error);
    }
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
