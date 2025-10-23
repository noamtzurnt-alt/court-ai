// Achievement system for basketball training app
// Tracks user progress and unlocks achievements

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'workout' | 'streak' | 'skill' | 'milestone' | 'special';
  requirement: {
    type: 'workouts_completed' | 'streak_days' | 'total_time' | 'points_earned' | 'skill_level' | 'custom';
    value: number;
    description: string;
  };
  points: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlocked: boolean;
  unlockedAt?: Date;
  progress: number; // 0-100
}

export const ACHIEVEMENTS: Achievement[] = [
  // WORKOUT ACHIEVEMENTS
  {
    id: 'first_workout',
    name: 'First Steps',
    description: 'Complete your first workout',
    icon: '🎯',
    category: 'workout',
    requirement: {
      type: 'workouts_completed',
      value: 1,
      description: 'Complete 1 workout'
    },
    points: 50,
    rarity: 'common',
    unlocked: false,
    progress: 0
  },
  {
    id: 'workout_warrior',
    name: 'Workout Warrior',
    description: 'Complete 10 workouts',
    icon: '💪',
    category: 'workout',
    requirement: {
      type: 'workouts_completed',
      value: 10,
      description: 'Complete 10 workouts'
    },
    points: 200,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'workout_master',
    name: 'Workout Master',
    description: 'Complete 50 workouts',
    icon: '🏆',
    category: 'workout',
    requirement: {
      type: 'workouts_completed',
      value: 50,
      description: 'Complete 50 workouts'
    },
    points: 500,
    rarity: 'epic',
    unlocked: false,
    progress: 0
  },
  {
    id: 'workout_legend',
    name: 'Workout Legend',
    description: 'Complete 100 workouts',
    icon: '👑',
    category: 'workout',
    requirement: {
      type: 'workouts_completed',
      value: 100,
      description: 'Complete 100 workouts'
    },
    points: 1000,
    rarity: 'legendary',
    unlocked: false,
    progress: 0
  },

  // STREAK ACHIEVEMENTS
  {
    id: 'streak_starter',
    name: 'Streak Starter',
    description: 'Maintain a 3-day streak',
    icon: '🔥',
    category: 'streak',
    requirement: {
      type: 'streak_days',
      value: 3,
      description: 'Maintain a 3-day streak'
    },
    points: 100,
    rarity: 'common',
    unlocked: false,
    progress: 0
  },
  {
    id: 'streak_master',
    name: 'Streak Master',
    description: 'Maintain a 7-day streak',
    icon: '🔥🔥',
    category: 'streak',
    requirement: {
      type: 'streak_days',
      value: 7,
      description: 'Maintain a 7-day streak'
    },
    points: 300,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'streak_legend',
    name: 'Streak Legend',
    description: 'Maintain a 30-day streak',
    icon: '🔥🔥🔥',
    category: 'streak',
    requirement: {
      type: 'streak_days',
      value: 30,
      description: 'Maintain a 30-day streak'
    },
    points: 1000,
    rarity: 'legendary',
    unlocked: false,
    progress: 0
  },

  // TIME ACHIEVEMENTS
  {
    id: 'time_investor',
    name: 'Time Investor',
    description: 'Spend 5 hours training',
    icon: '⏰',
    category: 'milestone',
    requirement: {
      type: 'total_time',
      value: 300, // 5 hours in minutes
      description: 'Spend 5 hours training'
    },
    points: 250,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'time_master',
    name: 'Time Master',
    description: 'Spend 25 hours training',
    icon: '⏰⏰',
    category: 'milestone',
    requirement: {
      type: 'total_time',
      value: 1500, // 25 hours in minutes
      description: 'Spend 25 hours training'
    },
    points: 750,
    rarity: 'epic',
    unlocked: false,
    progress: 0
  },
  {
    id: 'time_legend',
    name: 'Time Legend',
    description: 'Spend 100 hours training',
    icon: '⏰⏰⏰',
    category: 'milestone',
    requirement: {
      type: 'total_time',
      value: 6000, // 100 hours in minutes
      description: 'Spend 100 hours training'
    },
    points: 2000,
    rarity: 'legendary',
    unlocked: false,
    progress: 0
  },

  // POINTS ACHIEVEMENTS
  {
    id: 'point_collector',
    name: 'Point Collector',
    description: 'Earn 500 points',
    icon: '⭐',
    category: 'milestone',
    requirement: {
      type: 'points_earned',
      value: 500,
      description: 'Earn 500 points'
    },
    points: 100,
    rarity: 'common',
    unlocked: false,
    progress: 0
  },
  {
    id: 'point_master',
    name: 'Point Master',
    description: 'Earn 2000 points',
    icon: '⭐⭐',
    category: 'milestone',
    requirement: {
      type: 'points_earned',
      value: 2000,
      description: 'Earn 2000 points'
    },
    points: 400,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'point_legend',
    name: 'Point Legend',
    description: 'Earn 10000 points',
    icon: '⭐⭐⭐',
    category: 'milestone',
    requirement: {
      type: 'points_earned',
      value: 10000,
      description: 'Earn 10000 points'
    },
    points: 1500,
    rarity: 'legendary',
    unlocked: false,
    progress: 0
  },

  // SKILL ACHIEVEMENTS
  {
    id: 'shooting_star',
    name: 'Shooting Star',
    description: 'Complete 10 shooting workouts',
    icon: '🎯',
    category: 'skill',
    requirement: {
      type: 'custom',
      value: 10,
      description: 'Complete 10 shooting workouts'
    },
    points: 300,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'ball_handler',
    name: 'Ball Handler',
    description: 'Complete 10 ball handling workouts',
    icon: '🔄',
    category: 'skill',
    requirement: {
      type: 'custom',
      value: 10,
      description: 'Complete 10 ball handling workouts'
    },
    points: 300,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'defensive_stopper',
    name: 'Defensive Stopper',
    description: 'Complete 10 defensive workouts',
    icon: '🛡️',
    category: 'skill',
    requirement: {
      type: 'custom',
      value: 10,
      description: 'Complete 10 defensive workouts'
    },
    points: 300,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'athletic_beast',
    name: 'Athletic Beast',
    description: 'Complete 10 athletic workouts',
    icon: '💪',
    category: 'skill',
    requirement: {
      type: 'custom',
      value: 10,
      description: 'Complete 10 athletic workouts'
    },
    points: 300,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },

  // SPECIAL ACHIEVEMENTS
  {
    id: 'early_bird',
    name: 'Early Bird',
    description: 'Complete a workout before 7 AM',
    icon: '🌅',
    category: 'special',
    requirement: {
      type: 'custom',
      value: 1,
      description: 'Complete a workout before 7 AM'
    },
    points: 100,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'night_owl',
    name: 'Night Owl',
    description: 'Complete a workout after 10 PM',
    icon: '🦉',
    category: 'special',
    requirement: {
      type: 'custom',
      value: 1,
      description: 'Complete a workout after 10 PM'
    },
    points: 100,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  },
  {
    id: 'weekend_warrior',
    name: 'Weekend Warrior',
    description: 'Complete workouts on both weekend days',
    icon: '🏈',
    category: 'special',
    requirement: {
      type: 'custom',
      value: 1,
      description: 'Complete workouts on both weekend days'
    },
    points: 150,
    rarity: 'rare',
    unlocked: false,
    progress: 0
  }
];

// Achievement checking functions
export const checkWorkoutAchievements = (workoutsCompleted: number): Achievement[] => {
  return ACHIEVEMENTS.filter(achievement => 
    achievement.requirement.type === 'workouts_completed' && 
    workoutsCompleted >= achievement.requirement.value &&
    !achievement.unlocked
  );
};

export const checkStreakAchievements = (streakDays: number): Achievement[] => {
  return ACHIEVEMENTS.filter(achievement => 
    achievement.requirement.type === 'streak_days' && 
    streakDays >= achievement.requirement.value &&
    !achievement.unlocked
  );
};

export const checkTimeAchievements = (totalTimeMinutes: number): Achievement[] => {
  return ACHIEVEMENTS.filter(achievement => 
    achievement.requirement.type === 'total_time' && 
    totalTimeMinutes >= achievement.requirement.value &&
    !achievement.unlocked
  );
};

export const checkPointsAchievements = (totalPoints: number): Achievement[] => {
  return ACHIEVEMENTS.filter(achievement => 
    achievement.requirement.type === 'points_earned' && 
    totalPoints >= achievement.requirement.value &&
    !achievement.unlocked
  );
};

// Calculate progress for achievements
export const calculateAchievementProgress = (achievement: Achievement, currentValue: number): number => {
  const maxValue = achievement.requirement.value;
  return Math.min(Math.floor((currentValue / maxValue) * 100), 100);
};

// Get achievements by category
export const getAchievementsByCategory = (category: string): Achievement[] => {
  return ACHIEVEMENTS.filter(achievement => achievement.category === category);
};

// Get achievements by rarity
export const getAchievementsByRarity = (rarity: string): Achievement[] => {
  return ACHIEVEMENTS.filter(achievement => achievement.rarity === rarity);
};

// Get unlocked achievements
export const getUnlockedAchievements = (): Achievement[] => {
  return ACHIEVEMENTS.filter(achievement => achievement.unlocked);
};

// Get locked achievements
export const getLockedAchievements = (): Achievement[] => {
  return ACHIEVEMENTS.filter(achievement => !achievement.unlocked);
};

// Get achievement by ID
export const getAchievementById = (id: string): Achievement | undefined => {
  return ACHIEVEMENTS.find(achievement => achievement.id === id);
};

// Get total points from all achievements
export const getTotalAchievementPoints = (): number => {
  return ACHIEVEMENTS.reduce((total, achievement) => total + achievement.points, 0);
};

// Get unlocked achievement points
export const getUnlockedAchievementPoints = (): number => {
  return ACHIEVEMENTS
    .filter(achievement => achievement.unlocked)
    .reduce((total, achievement) => total + achievement.points, 0);
};
