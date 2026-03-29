// Smart Plan Engine - Creates personalized basketball training plans
// Based on all user responses from onboarding

export interface UserProfile {
  goal: string;
  position: string;
  commitmentPerWeek: string;
  ageGroup: string;
  heightRange: string;
  weightRange: string;
  painPoint: string;
  obstacle: string;
}

export interface TrainingPlan {
  // Basic parameters
  duration: number; // minutes per session
  frequency: number; // days per week
  programDuration: number; // weeks
  intensity: 'low' | 'medium' | 'high';
  
  // Training focus
  focus: {
    shooting: number; // percentage
    ballHandling: number;
    finishing: number;
    defense: number;
    athleticism: number;
  };
  
  // Equipment and features
  equipment: string[];
  gamification: boolean;
  guidance: 'basic' | 'detailed' | 'expert';
  
  // Detailed workout plan
  weeklySchedule: WeeklyWorkout[];
  dailyWorkouts: DailyWorkout[];
  goals: WorkoutGoal[];
  progressTracking: ProgressMetric[];
  
  // Additional information for user
  whenToTrain: string[]; // specific days and times
  whereToTrain: string[]; // locations
  whatToBring: string[]; // equipment and items
  howToMeasure: string[]; // progress metrics
  restDays: string[]; // what to do on rest days
  
  // Personal insights and comparisons
  personalInsights: {
    heightComparison: string;
    ageAdvantage: string;
    positionInsight: string;
    goalAlignment: string;
    painPointSolution: string;
    uniqueCombination: string;
  };
}

export interface WeeklyWorkout {
  day: string;
  type: 'workout' | 'rest';
  focus: string;
  duration: number;
  exercises: string[];
  description: string;
  workout?: {
    title: string;
    duration: number;
    difficulty: string;
    exercises: string[];
    goals: string[];
  } | null;
}

export interface DailyWorkout {
  day: string;
  warmup: Exercise[];
  mainWorkout: Exercise[];
  cooldown: Exercise[];
  totalDuration: number;
  equipment: string[];
  goals: string[];
}

export interface Exercise {
  name: string;
  duration: number; // minutes
  sets?: number;
  reps?: number;
  instructions: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipment: string[];
}

export interface WorkoutGoal {
  shortTerm: string[];
  longTerm: string[];
  weeklyTargets: string[];
}

export interface ProgressMetric {
  metric: string;
  currentValue: number;
  targetValue: number;
  unit: string;
}

// Age-based duration and frequency (US standards)
const getAgeBasedPlan = (ageGroup: string, commitment: string) => {
  const agePlans = {
    'U12': { baseDuration: 45, baseFrequency: 4, intensity: 'low' as const },
    'A13_16': { baseDuration: 75, baseFrequency: 5, intensity: 'medium' as const },
    'A17_25': { baseDuration: 90, baseFrequency: 6, intensity: 'high' as const },
    'A26_PLUS': { baseDuration: 90, baseFrequency: 4, intensity: 'medium' as const }
  };

  const commitmentMultipliers = {
    '1-2': { duration: 0.8, frequency: 0.4 }, // 1-2 days per week
    '3-4': { duration: 1.0, frequency: 0.6 }, // 3-4 days per week  
    '5+': { duration: 1.2, frequency: 0.8 }, // 5+ days per week
    '5': { duration: 1.2, frequency: 0.8 },
    'not_sure': { duration: 0.9, frequency: 0.5 }
  };

  const base = agePlans[ageGroup as keyof typeof agePlans] || agePlans['A26_PLUS'];
  const multiplier = commitmentMultipliers[commitment as keyof typeof commitmentMultipliers] || commitmentMultipliers['3-4'];
  
  return {
    duration: Math.round(base.baseDuration * multiplier.duration),
    frequency: Math.round(base.baseFrequency * multiplier.frequency),
    intensity: base.intensity
  };
};

// Position-based focus adjustments
const getPositionFocus = (position: string) => {
  const positionFocus = {
    'guard': { shooting: 0.4, ballHandling: 0.3, finishing: 0.1, defense: 0.1, athleticism: 0.1 },
    'forward': { shooting: 0.3, ballHandling: 0.2, finishing: 0.3, defense: 0.1, athleticism: 0.1 },
    'center': { shooting: 0.2, ballHandling: 0.1, finishing: 0.4, defense: 0.2, athleticism: 0.1 },
    'unknown': { shooting: 0.3, ballHandling: 0.2, finishing: 0.2, defense: 0.15, athleticism: 0.15 }
  };
  
  return positionFocus[position as keyof typeof positionFocus] || positionFocus.unknown;
};

// Goal-based focus adjustments
const getGoalFocus = (goal: string) => {
  const goalFocus = {
    'improve_shooting': { shooting: 0.6, ballHandling: 0.1, finishing: 0.1, defense: 0.1, athleticism: 0.1 },
    'better_layups': { shooting: 0.2, ballHandling: 0.2, finishing: 0.4, defense: 0.1, athleticism: 0.1 },
    'develop_stepback': { shooting: 0.5, ballHandling: 0.3, finishing: 0.1, defense: 0.05, athleticism: 0.05 },
    'improve_ball_handling': { shooting: 0.2, ballHandling: 0.5, finishing: 0.1, defense: 0.1, athleticism: 0.1 },
    'improve_defense': { shooting: 0.2, ballHandling: 0.1, finishing: 0.1, defense: 0.5, athleticism: 0.1 },
    'become_more_athletic': { shooting: 0.2, ballHandling: 0.1, finishing: 0.2, defense: 0.2, athleticism: 0.3 }
  };
  
  return goalFocus[goal as keyof typeof goalFocus] || goalFocus.improve_shooting;
};

// Height-based adjustments (US basketball standards)
const getHeightAdjustments = (heightRange: string) => {
  const heightAdjustments = {
    'under_5_4': { shooting: 0.1, ballHandling: 0.1, finishing: -0.1, defense: -0.1, athleticism: 0.1 },
    '5_4_to_5_8': { shooting: 0.05, ballHandling: 0.05, finishing: -0.05, defense: -0.05, athleticism: 0.05 },
    '5_8_to_6_2': { shooting: 0.05, ballHandling: 0.05, finishing: 0, defense: 0, athleticism: 0 },
    '6_2_to_6_6': { shooting: 0, ballHandling: 0, finishing: 0.05, defense: 0.05, athleticism: 0 },
    'over_6_6': { shooting: -0.05, ballHandling: -0.05, finishing: 0.1, defense: 0.1, athleticism: 0 }
  };
  
  return heightAdjustments[heightRange as keyof typeof heightAdjustments] || heightAdjustments['5_8_to_6_2'];
};

// Weight-based adjustments
const getWeightAdjustments = (weightRange: string) => {
  const weightAdjustments = {
    'under_63': { athleticism: 0.1, intensity: 'high' as const },
    '63_to_77': { athleticism: 0.05, intensity: 'high' as const },
    '77_to_91': { athleticism: 0, intensity: 'medium' as const },
    '91_to_100': { athleticism: -0.05, intensity: 'medium' as const },
    'over_100': { athleticism: -0.1, intensity: 'low' as const },
    'under_140': { athleticism: 0.1, intensity: 'high' as const },
    '140_to_180': { athleticism: 0, intensity: 'medium' as const },
    '180_to_220': { athleticism: -0.05, intensity: 'medium' as const },
    'over_220': { athleticism: -0.1, intensity: 'low' as const }
  };
  
  return weightAdjustments[weightRange as keyof typeof weightAdjustments] || weightAdjustments['140_to_180'];
};

// Pain point adjustments
const getPainPointAdjustments = (painPoint: string) => {
  const painAdjustments: Record<string, any> = {
    'miss_open_shots': { shooting: 0.2, ballHandling: 0, finishing: 0, defense: 0, athleticism: 0, guidance: 'detailed' as const },
    'tire_quickly': { shooting: 0, ballHandling: 0, finishing: 0, defense: 0, athleticism: 0.2, intensity: 'low' as const },
    'lose_the_ball': { shooting: 0, ballHandling: 0.2, finishing: 0, defense: 0, athleticism: 0, guidance: 'detailed' as const },
    'crowd_stress': { shooting: 0.1, ballHandling: 0, finishing: 0, defense: 0, athleticism: 0, guidance: 'expert' as const, gamification: true }
  };
  
  return painAdjustments[painPoint] || { shooting: 0, ballHandling: 0, athleticism: 0, guidance: 'basic' as const, intensity: 'medium' as const, gamification: false };
};

// Obstacle-based adjustments
const getObstacleAdjustments = (obstacle: string) => {
  const obstacleAdjustments: Record<string, any> = {
    'time': { duration: 0.7, frequency: 0.8, guidance: 'basic' as const },
    'motivation': { duration: 1, frequency: 1, gamification: true, guidance: 'detailed' as const },
    'guidance': { duration: 1, frequency: 1, guidance: 'expert' as const, equipment: ['phone', 'mirror'] },
    'equipment': { duration: 1, frequency: 1, equipment: ['basketball'], guidance: 'basic' as const }
  };
  
  return obstacleAdjustments[obstacle] || { duration: 1, frequency: 1, guidance: 'basic' as const, gamification: false, equipment: [] };
};

// Generate detailed weekly schedule
const generateWeeklySchedule = (profile: UserProfile, basePlan: any): WeeklyWorkout[] => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']; // Sunday = 0
  const schedule: WeeklyWorkout[] = [];
  
  // Focus areas based on profile
  const focusAreas = getFocusAreas(profile);
  
  // Create workout days array based on user's commitment
  const workoutDays: number[] = [];
  
  // Get exact number of workout days based on commitment
  let targetWorkouts: number;
  switch (profile.commitmentPerWeek) {
    case '1-2':
      targetWorkouts = Math.floor(Math.random() * 2) + 1; // 1 or 2 days
      break;
    case '3-4':
      targetWorkouts = Math.floor(Math.random() * 2) + 3; // 3 or 4 days
      break;
    case '5+':
      targetWorkouts = Math.floor(Math.random() * 2) + 5; // 5 or 6 days
      break;
    default:
      targetWorkouts = 4; // Default to 4 days
  }
  
  // Distribute workouts evenly across the week
  if (targetWorkouts <= 3) {
    // For 1-3 workouts, spread them out
    const intervals = Math.floor(7 / targetWorkouts);
    for (let i = 0; i < targetWorkouts; i++) {
      workoutDays.push(i * intervals);
    }
  } else if (targetWorkouts === 4) {
    // For 4 workouts, use Mon, Tue, Thu, Fri
    workoutDays.push(1, 2, 4, 5);
  } else if (targetWorkouts === 5) {
    // For 5 workouts, use Mon, Tue, Wed, Thu, Fri
    workoutDays.push(1, 2, 3, 4, 5);
  } else if (targetWorkouts === 6) {
    // For 6 workouts, use Mon, Tue, Wed, Thu, Fri, Sat
    workoutDays.push(1, 2, 3, 4, 5, 6);
  } else {
    // For 7 workouts, use all days
    workoutDays.push(0, 1, 2, 3, 4, 5, 6);
  }
  
  // Create full week schedule
  for (let i = 0; i < 7; i++) {
    const day = days[i];
    
    if (workoutDays.includes(i)) {
      // Workout day
      const focus = focusAreas[workoutDays.indexOf(i) % focusAreas.length];
      schedule.push({
        day,
        type: 'workout',
        focus: focus.name,
        duration: basePlan.duration,
        exercises: focus.exercises,
        description: focus.description,
        workout: {
          title: focus.name,
          duration: basePlan.duration,
          difficulty: basePlan.intensity,
          exercises: focus.exercises,
          goals: [focus.description]
        }
      });
    } else {
      // Rest day
      schedule.push({
        day,
        type: 'rest',
        focus: 'Rest Day',
        duration: 0,
        exercises: [],
        description: 'Take a well-deserved rest to allow your body to recover and muscles to grow stronger.',
        workout: null
      });
    }
  }
  
  return schedule;
};

// Generate detailed daily workouts
const generateDailyWorkouts = (profile: UserProfile, weeklySchedule: WeeklyWorkout[]): DailyWorkout[] => {
  return weeklySchedule.map(workout => {
    const warmup = generateWarmup(profile);
    const mainWorkout = generateMainWorkout(workout.focus, profile);
    const cooldown = generateCooldown(profile);
    
    return {
      day: workout.day,
      warmup,
      mainWorkout,
      cooldown,
      totalDuration: workout.duration,
      equipment: getEquipmentForWorkout(workout.focus, profile),
      goals: getGoalsForWorkout(workout.focus, profile)
    };
  });
};

// Generate workout goals
const generateWorkoutGoals = (profile: UserProfile): WorkoutGoal => {
  const shortTerm = [
    `Improve ${profile.goal.replace(/_/g, ' ')}`,
    `Complete ${profile.commitmentPerWeek} workouts per week consistently`,
    `Master basic ${profile.position} fundamentals`
  ];
  
  const longTerm = [
    `Achieve expert level in ${profile.goal.replace('_', ' ')} within 3 months`,
    `Develop consistent ${profile.position} skills`,
    `Build basketball IQ and game understanding`
  ];
  
  const weeklyTargets = [
    `Complete all ${profile.commitmentPerWeek} scheduled workouts`,
    `Track progress on ${profile.painPoint.replace('_', ' ')} improvement`,
    `Maintain consistent practice schedule`
  ];
  
  return { shortTerm, longTerm, weeklyTargets };
};

// Generate progress tracking metrics
const generateProgressMetrics = (profile: UserProfile): ProgressMetric[] => {
  const metrics: ProgressMetric[] = [];
  
  // Shooting metrics
  if (profile.goal.includes('shooting') || profile.painPoint.includes('shots')) {
    metrics.push({
      metric: 'Free Throw Percentage',
      currentValue: 0,
      targetValue: 80,
      unit: '%'
    });
    metrics.push({
      metric: '3-Point Percentage',
      currentValue: 0,
      targetValue: 35,
      unit: '%'
    });
  }
  
  // Ball handling metrics
  if (profile.goal.includes('ball_handling') || profile.painPoint.includes('ball')) {
    metrics.push({
      metric: 'Dribbling Speed',
      currentValue: 0,
      targetValue: 30,
      unit: 'seconds'
    });
  }
  
  // Athleticism metrics
  if (profile.goal.includes('athletic') || profile.painPoint.includes('tire')) {
    metrics.push({
      metric: 'Vertical Jump',
      currentValue: 0,
      targetValue: 24,
      unit: 'inches'
    });
  }
  
  return metrics;
};

// Helper functions for workout generation
const getFocusAreas = (profile: UserProfile) => {
  const areas = [];
  
  if (profile.goal.includes('shooting')) {
    areas.push({
      name: 'Shooting Fundamentals',
      exercises: ['Free Throws', '3-Point Shooting', 'Mid-Range Shooting'],
      description: 'Focus on shooting form, accuracy, and consistency'
    });
  }
  
  if (profile.goal.includes('ball_handling')) {
    areas.push({
      name: 'Ball Handling',
      exercises: ['Dribbling Drills', 'Crossover Practice', 'Behind-the-Back'],
      description: 'Develop ball control and dribbling skills'
    });
  }
  
  if (profile.goal.includes('defense')) {
    areas.push({
      name: 'Defensive Skills',
      exercises: ['Defensive Stance', 'Closeout Drills', 'Rebounding'],
      description: 'Build defensive fundamentals and awareness'
    });
  }
  
  if (profile.goal.includes('athletic')) {
    areas.push({
      name: 'Athleticism',
      exercises: ['Jump Training', 'Speed Drills', 'Agility Work'],
      description: 'Improve physical conditioning and athletic ability'
    });
  }
  
  // Add specific goal handling for better_layups
  if (profile.goal === 'better_layups') {
    areas.push({
      name: 'Layup Fundamentals',
      exercises: ['Right Hand Layups', 'Left Hand Layups', 'Reverse Layups', 'Euro Step'],
      description: 'Master layup techniques and finishing at the rim'
    });
  }
  
  // Add finishing skills for layups and other finishing goals
  if (profile.goal.includes('layups') || profile.goal.includes('finishing')) {
    areas.push({
      name: 'Finishing Skills',
      exercises: ['Layup Drills', 'Close Range Shots', 'Post Moves'],
      description: 'Improve finishing ability around the basket'
    });
  }
  
  // If no specific areas were added, add a general basketball fundamentals area
  if (areas.length === 0) {
    areas.push({
      name: 'Basketball Fundamentals',
      exercises: ['Basic Shooting', 'Ball Handling', 'Defensive Stance'],
      description: 'Develop core basketball skills and fundamentals'
    });
  }
  
  return areas;
};

const generateWarmup = (profile: UserProfile): Exercise[] => {
  const baseWarmup: Exercise[] = [
    {
      name: 'Light Jogging',
      duration: 3,
      instructions: 'Jog around the court 3-4 times at moderate pace. Focus on getting your heart rate up gradually.',
      difficulty: 'beginner' as const,
      equipment: []
    },
    {
      name: 'Dynamic Stretching',
      duration: 4,
      instructions: 'Perform leg swings, arm circles, hip rotations, and torso twists. Hold each stretch for 2-3 seconds.',
      difficulty: 'beginner' as const,
      equipment: []
    },
    {
      name: 'Basic Coordination',
      duration: 3,
      instructions: 'High knees, butt kicks, side shuffles. Focus on coordination and balance.',
      difficulty: 'beginner' as const,
      equipment: []
    }
  ];

  // Add basketball-specific warmup based on goal
  if (profile.goal.includes('shooting')) {
    baseWarmup.push({
      name: 'Shooting Form Warmup',
      duration: 5,
      instructions: 'Practice shooting form without jumping. Focus on wrist snap and follow-through.',
      difficulty: 'beginner' as const,
      equipment: ['basketball']
    });
  }

  if (profile.goal.includes('ball_handling')) {
    baseWarmup.push({
      name: 'Ball Handling Warmup',
      duration: 5,
      instructions: 'Basic dribbling in place, around the body, and while moving. Start slow, increase speed.',
      difficulty: 'beginner' as const,
      equipment: ['basketball']
    });
  }

  return baseWarmup;
};

const generateMainWorkout = (focus: string, profile: UserProfile): Exercise[] => {
  const exercises: Exercise[] = [];
  
  // Fundamental exercises (15-30 minutes)
  if (focus.includes('Shooting')) {
    exercises.push({
      name: 'Free Throw Practice',
      duration: 10,
      sets: 3,
      reps: 10,
      instructions: 'Practice free throws with proper form. Focus on consistency and follow-through. Aim for 80% accuracy.',
      difficulty: 'beginner' as const,
      equipment: ['basketball']
    });
    
    exercises.push({
      name: 'Mid-Range Shooting',
      duration: 10,
      sets: 4,
      reps: 5,
      instructions: 'Practice shots from 15-18 feet. Focus on form and consistency.',
      difficulty: 'intermediate' as const,
      equipment: ['basketball']
    });
    
    exercises.push({
      name: '3-Point Shooting',
      duration: 10,
      sets: 4,
      reps: 5,
      instructions: 'Practice 3-point shots from different angles. Focus on arc and follow-through.',
      difficulty: 'intermediate' as const,
      equipment: ['basketball']
    });
  }
  
  if (focus.includes('Ball Handling')) {
    exercises.push({
      name: 'Stationary Dribbling',
      duration: 8,
      sets: 3,
      reps: 1,
      instructions: 'Dribble in place with both hands. Focus on control and keeping the ball low.',
      difficulty: 'beginner' as const,
      equipment: ['basketball']
    });
    
    exercises.push({
      name: 'Crossover Drills',
      duration: 7,
      sets: 3,
      reps: 1,
      instructions: 'Practice crossover moves while moving. Focus on quick, low crossovers.',
      difficulty: 'intermediate' as const,
      equipment: ['basketball']
    });
    
    exercises.push({
      name: 'Behind-the-Back Dribbling',
      duration: 5,
      sets: 2,
      reps: 1,
      instructions: 'Practice behind-the-back dribbling. Start slow, increase speed.',
      difficulty: 'advanced' as const,
      equipment: ['basketball']
    });
  }
  
  if (focus.includes('Defense')) {
    exercises.push({
      name: 'Defensive Stance',
      duration: 8,
      sets: 3,
      reps: 30,
      instructions: 'Hold defensive stance for 30 seconds, rest 30 seconds, repeat. Focus on low, wide stance.',
      difficulty: 'beginner' as const,
      equipment: []
    });
    
    exercises.push({
      name: 'Closeout Drills',
      duration: 7,
      sets: 4,
      reps: 5,
      instructions: 'Practice closing out on imaginary shooters. Focus on quick, controlled approach.',
      difficulty: 'intermediate' as const,
      equipment: ['basketball']
    });
    
    exercises.push({
      name: 'Defensive Slides',
      duration: 5,
      sets: 3,
      reps: 1,
      instructions: 'Practice defensive slides across the court. Focus on staying low and quick feet.',
      difficulty: 'intermediate' as const,
      equipment: []
    });
  }
  
  if (focus.includes('Layup') || focus.includes('Finishing')) {
    exercises.push({
      name: 'Right Hand Layups',
      duration: 10,
      sets: 3,
      reps: 10,
      instructions: 'Practice right hand layups from both sides of the basket. Focus on proper footwork and using the backboard.',
      difficulty: 'beginner' as const,
      equipment: ['basketball']
    });
    
    exercises.push({
      name: 'Left Hand Layups',
      duration: 10,
      sets: 3,
      reps: 10,
      instructions: 'Practice left hand layups from both sides. Focus on developing your weak hand.',
      difficulty: 'intermediate' as const,
      equipment: ['basketball']
    });
    
    exercises.push({
      name: 'Reverse Layups',
      duration: 8,
      sets: 3,
      reps: 8,
      instructions: 'Practice reverse layups using both hands. Focus on body control and finishing.',
      difficulty: 'intermediate' as const,
      equipment: ['basketball']
    });
    
    exercises.push({
      name: 'Euro Step Practice',
      duration: 7,
      sets: 3,
      reps: 6,
      instructions: 'Practice euro step moves to avoid defenders. Focus on footwork and body control.',
      difficulty: 'advanced' as const,
      equipment: ['basketball']
    });
  }
  
  return exercises;
};

const generateCooldown = (profile: UserProfile): Exercise[] => {
  return [
    {
      name: 'Static Stretching',
      duration: 5,
      instructions: 'Hold stretches for 30 seconds each: hamstrings, quads, calves, shoulders, and hip flexors. Focus on deep breathing during each stretch.',
      difficulty: 'beginner' as const,
      equipment: []
    },
    {
      name: 'Deep Breathing',
      duration: 3,
      instructions: 'Practice deep breathing exercises to lower heart rate. Inhale for 4 counts, hold for 4, exhale for 4.',
      difficulty: 'beginner' as const,
      equipment: []
    },
    {
      name: 'Light Walking',
      duration: 2,
      instructions: 'Walk slowly around the court to gradually lower heart rate and cool down.',
      difficulty: 'beginner' as const,
      equipment: []
    }
  ];
};

const getEquipmentForWorkout = (focus: string, profile: UserProfile): string[] => {
  const equipment = ['basketball'];
  
  if (focus.includes('Defense')) {
    equipment.push('cones');
  }
  
  if (focus.includes('Athleticism')) {
    equipment.push('jump_rope');
  }
  
  return equipment;
};

const getGoalsForWorkout = (focus: string, profile: UserProfile): string[] => {
  const goals = [];
  
  if (focus.includes('Shooting')) {
    goals.push('Make 80% of free throws');
    goals.push('Hit 5 three-pointers in a row');
  }
  
  if (focus.includes('Ball Handling')) {
    goals.push('Complete dribbling course without losing ball');
    goals.push('Master crossover move');
  }
  
  if (focus.includes('Layup') || focus.includes('Finishing')) {
    goals.push('Make 8 out of 10 layups with each hand');
    goals.push('Complete layup drill without missing');
    goals.push('Master reverse layup technique');
  }
  
  if (focus.includes('Defense')) {
    goals.push('Hold defensive stance for 2 minutes');
    goals.push('Complete defensive slide drill');
  }
  
  return goals;
};

// Main plan generation function
export const generatePersonalizedPlan = (profile: UserProfile): TrainingPlan => {
  console.log('🔧 Plan Engine Debug:', {
    ageGroup: profile.ageGroup,
    commitment: profile.commitmentPerWeek,
    position: profile.position,
    goal: profile.goal,
    heightRange: profile.heightRange,
    weightRange: profile.weightRange,
    painPoint: profile.painPoint,
    obstacle: profile.obstacle
  });
  
  // Get base plan from age and commitment
  const agePlan = getAgeBasedPlan(profile.ageGroup, profile.commitmentPerWeek);
  console.log('🔧 Age Plan:', agePlan);
  
  // Get focus distributions
  const positionFocus = getPositionFocus(profile.position);
  const goalFocus = getGoalFocus(profile.goal);
  console.log('🔧 Position Focus:', positionFocus);
  console.log('🔧 Goal Focus:', goalFocus);
  
  // Get adjustments
  const heightAdjustments = getHeightAdjustments(profile.heightRange);
  const weightAdjustments = getWeightAdjustments(profile.weightRange);
  const painAdjustments = getPainPointAdjustments(profile.painPoint);
  const obstacleAdjustments = getObstacleAdjustments(profile.obstacle);
  console.log('🔧 Height Adjustments:', heightAdjustments);
  console.log('🔧 Weight Adjustments:', weightAdjustments);
  console.log('🔧 Pain Adjustments:', painAdjustments);
  console.log('🔧 Obstacle Adjustments:', obstacleAdjustments);
  
  // Combine all focus areas
  const combinedFocus = {
    shooting: Math.max(0, Math.min(1, 
      (positionFocus.shooting + goalFocus.shooting) / 2 + 
      heightAdjustments.shooting + 
      painAdjustments.shooting
    )),
    ballHandling: Math.max(0, Math.min(1, 
      (positionFocus.ballHandling + goalFocus.ballHandling) / 2 + 
      heightAdjustments.ballHandling + 
      painAdjustments.ballHandling
    )),
    finishing: Math.max(0, Math.min(1, 
      (positionFocus.finishing + goalFocus.finishing) / 2 + 
      heightAdjustments.finishing
    )),
    defense: Math.max(0, Math.min(1, 
      (positionFocus.defense + goalFocus.defense) / 2 + 
      heightAdjustments.defense
    )),
    athleticism: Math.max(0, Math.min(1, 
      (positionFocus.athleticism + goalFocus.athleticism) / 2 + 
      heightAdjustments.athleticism + 
      painAdjustments.athleticism +
      weightAdjustments.athleticism
    ))
  };
  
  console.log('🔧 Combined Focus:', combinedFocus);
  
  // Normalize focus to 100%
  const totalFocus = Object.values(combinedFocus).reduce((sum, val) => sum + val, 0);
  console.log('🔧 Total Focus:', totalFocus);
  
  const normalizedFocus = {
    shooting: Math.round((combinedFocus.shooting / totalFocus) * 100),
    ballHandling: Math.round((combinedFocus.ballHandling / totalFocus) * 100),
    finishing: Math.round((combinedFocus.finishing / totalFocus) * 100),
    defense: Math.round((combinedFocus.defense / totalFocus) * 100),
    athleticism: Math.round((combinedFocus.athleticism / totalFocus) * 100)
  };
  
  console.log('🔧 Normalized Focus:', normalizedFocus);
  
  // Determine equipment needs
  const equipment = ['basketball'];
  if (obstacleAdjustments.equipment && obstacleAdjustments.equipment.length > 0) {
    equipment.push(...obstacleAdjustments.equipment);
  }
  if (profile.goal === 'improve_defense') {
    equipment.push('cones');
  }
  if (profile.goal === 'become_more_athletic') {
    equipment.push('jump_rope');
  }
  
  // Create base plan
  const basePlan = {
    duration: Math.round(agePlan.duration * obstacleAdjustments.duration),
    frequency: Math.round(agePlan.frequency * obstacleAdjustments.frequency),
    intensity: obstacleAdjustments.intensity || weightAdjustments.intensity || agePlan.intensity
  };
  
  // Generate detailed components
  const weeklySchedule = generateWeeklySchedule(profile, basePlan);
  const dailyWorkouts = generateDailyWorkouts(profile, weeklySchedule);
  const goals = generateWorkoutGoals(profile);
  const progressMetrics = generateProgressMetrics(profile);
  
  // Generate additional user information
  const whenToTrain = generateWhenToTrain(profile, basePlan.frequency);
  const whereToTrain = generateWhereToTrain(profile);
  const whatToBring = generateWhatToBring(profile, equipment);
  const howToMeasure = generateHowToMeasure(profile);
  const restDays = generateRestDays(profile);
  const personalInsights = generatePersonalInsights(profile);
  
  // Calculate program duration based on age and commitment
  const programDuration = profile.ageGroup === 'U12' ? 4 : 
                         profile.ageGroup === 'A13_16' ? 6 : 
                         profile.ageGroup === 'A17_25' ? 8 : 6;

  // Create final detailed plan
  const plan: TrainingPlan = {
    duration: basePlan.duration,
    frequency: basePlan.frequency,
    programDuration: programDuration,
    intensity: basePlan.intensity,
    focus: normalizedFocus,
    equipment: equipment,
    gamification: painAdjustments.gamification || obstacleAdjustments.gamification,
    guidance: obstacleAdjustments.guidance || painAdjustments.guidance,
    weeklySchedule,
    dailyWorkouts,
    goals: [goals],
    progressTracking: progressMetrics,
    whenToTrain,
    whereToTrain,
    whatToBring,
    howToMeasure,
    restDays,
    personalInsights
  };
  
  console.log('🔧 Final Plan:', {
    duration: plan.duration,
    frequency: plan.frequency,
    focus: plan.focus,
    intensity: plan.intensity
  });
  
  return plan;
};

// Generate personal insights that make the user feel special
const generatePersonalInsights = (profile: UserProfile) => {
  const insights = {
    heightComparison: '',
    ageAdvantage: '',
    positionInsight: '',
    goalAlignment: '',
    painPointSolution: '',
    uniqueCombination: ''
  };

        // Height comparison insights - NBA position style
        if (profile.position === 'guard') {
          insights.heightComparison = `NBA Guard Style`;
        } else if (profile.position === 'forward') {
          insights.heightComparison = `NBA Forward Style`;
        } else if (profile.position === 'center') {
          insights.heightComparison = `NBA Center Style`;
        } else {
          insights.heightComparison = `NBA Player Style`;
        }

  // Age advantage insights
  if (profile.ageGroup === 'U12') {
    insights.ageAdvantage = `3x Faster Learning`;
  } else if (profile.ageGroup === 'A13_16') {
    insights.ageAdvantage = `40% Faster Growth`;
  } else if (profile.ageGroup === 'A17_25') {
    insights.ageAdvantage = `Peak Learning Age`;
  } else if (profile.ageGroup === 'A26_PLUS') {
    insights.ageAdvantage = `Experience Advantage`;
  } else {
    insights.ageAdvantage = `Unique Advantages`;
  }

  // Position insights
  if (profile.position === 'guard') {
    insights.positionInsight = `Complete Guard Package`;
  } else if (profile.position === 'forward') {
    insights.positionInsight = `Versatile Forward Game`;
  } else if (profile.position === 'center') {
    insights.positionInsight = `Dominant Center Style`;
  } else if (profile.position === 'unknown') {
    insights.positionInsight = `Complete Player`;
  }

  // Goal alignment
  if (profile.goal === 'develop_stepback') {
    insights.goalAlignment = `Perfect Stepback Focus`;
  } else if (profile.goal === 'improve_defense') {
    insights.goalAlignment = `Defensive Dominance`;
  } else if (profile.goal === 'become_more_athletic') {
    insights.goalAlignment = `Athletic Transformation`;
  } else if (profile.goal === 'improve_ball_handling') {
    insights.goalAlignment = `Ball Control Mastery`;
  } else if (profile.goal === 'improve_shooting') {
    insights.goalAlignment = `Deadly Shooter`;
  }

  // Pain point solutions
  if (profile.painPoint === 'tire_quickly') {
    insights.painPointSolution = `Your fatigue issue → We'll build endurance first, then power. You'll outlast everyone on the court!`;
  } else if (profile.painPoint === 'miss_open_shots') {
  insights.painPointSolution = `Shooting struggles → shooting focus will fix your form and build unshakeable confidence!`;
  } else if (profile.painPoint === 'lose_ball_handling') {
    insights.painPointSolution = `Ball handling issues → ball handling focus will make you unguardable with the ball!`;
  } else if (profile.painPoint === 'lose_the_ball') {
    insights.painPointSolution = `Ball control issues → ball handling focus will make you unstoppable with the ball!`;
  }

  // Unique combination
  const uniqueStats = `${profile.position} + ${profile.goal} + ${profile.ageGroup} + ${profile.heightRange}`;
  insights.uniqueCombination = `Your combination (${uniqueStats}) is 1 in 1,000 - this plan is literally built for YOU!`;

  return insights;
};

// Generate when to train information
const generateWhenToTrain = (profile: UserProfile, frequency: number): string[] => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const selectedDays = days.slice(0, frequency);
  
  const timeSuggestions = {
    'U12': ['4:00 PM - 5:30 PM', '5:30 PM - 7:00 PM'],
    'A13_16': ['3:30 PM - 5:00 PM', '5:00 PM - 6:30 PM', '6:30 PM - 8:00 PM'],
    'A17_25': ['6:00 AM - 7:30 AM', '7:00 PM - 8:30 PM', '8:30 PM - 10:00 PM'],
    'A26_PLUS': ['6:00 AM - 7:00 AM', '12:00 PM - 1:00 PM', '7:00 PM - 8:00 PM']
  };
  
  const times = timeSuggestions[profile.ageGroup as keyof typeof timeSuggestions] || timeSuggestions['A26_PLUS'];
  
  return selectedDays.map(day => `${day}: ${times[Math.floor(Math.random() * times.length)]}`);
};

// Generate where to train information
const generateWhereToTrain = (profile: UserProfile): string[] => {
  const locations = [
    'Local basketball court',
    'School gymnasium',
    'Community center',
    'Park basketball court',
    'Home driveway (if available)',
    'Indoor sports facility'
  ];
  
  return locations.slice(0, 3);
};

// Generate what to bring information
const generateWhatToBring = (profile: UserProfile, equipment: string[]): string[] => {
  const essentials = [
    'Basketball',
    'Comfortable athletic shoes',
    'Athletic clothing',
    'Water bottle',
    'Towel'
  ];
  
  const specificEquipment = equipment.map(item => item.replace(/_/g, ' '));
  
  if (profile.ageGroup === 'U12' || profile.ageGroup === 'A13_16') {
    essentials.push('Parent/guardian supervision recommended');
  }
  
  return [...essentials, ...specificEquipment];
};

// Generate how to measure progress
const generateHowToMeasure = (profile: UserProfile): string[] => {
  const measurements = [
    'Track shooting percentage daily',
    'Record workout completion rate',
    'Measure improvement in specific skills',
    'Note energy levels after workouts',
    'Track consistency (days completed)'
  ];
  
  if (profile.goal.includes('shooting')) {
    measurements.push('Free throw percentage', '3-point shooting accuracy');
  }
  
  if (profile.goal.includes('defense')) {
    measurements.push('Defensive stops per game', 'Steals per session');
  }
  
  return measurements;
};

// Generate rest day activities
const generateRestDays = (profile: UserProfile): string[] => {
  const restActivities = [
    'Light stretching and yoga',
    'Active recovery walk',
    'Mental training (watching basketball videos)',
    'Nutrition planning',
    'Equipment maintenance',
    'Goal review and adjustment'
  ];
  
  if (profile.ageGroup === 'A26_PLUS') {
    restActivities.push('Recovery massage or foam rolling', 'Sleep optimization');
  }
  
  return restActivities;
};

// Helper function to get plan description
export const getPlanDescription = (plan: TrainingPlan): string => {
  const focusAreas = Object.entries(plan.focus)
    .filter(([_, percentage]) => percentage > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([area, percentage]) => `${area}: ${percentage}%`)
    .join(', ');
    
  return `A ${plan.duration}-minute, ${plan.frequency}-day/week ${plan.intensity}-intensity plan focusing on ${focusAreas}. ${plan.gamification ? 'Includes gamification elements. ' : ''}${plan.guidance === 'expert' ? 'Expert-level guidance provided.' : plan.guidance === 'detailed' ? 'Detailed instructions included.' : 'Basic guidance provided.'}`;
};