// Comprehensive exercise database for basketball training
// Organized by training goals and difficulty levels

export interface Exercise {
  id: string;
  name: string;
  category: 'shooting' | 'ball_handling' | 'defense' | 'athleticism' | 'finishing';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // minutes
  sets?: number;
  reps?: number;
  restTime?: number; // seconds
  equipment: string[];
  instructions: string;
  tips: string[];
  commonMistakes: string[];
  videoUrl?: string;
  imageUrl?: string;
  goals: string[];
}

export const EXERCISES: Exercise[] = [
  // SHOOTING EXERCISES
  {
    id: 'form_shooting',
    name: 'Form Shooting',
    category: 'shooting',
    difficulty: 'beginner',
    duration: 5,
    sets: 3,
    reps: 10,
    restTime: 60,
    equipment: ['basketball'],
    instructions: 'Start 2-3 feet from the basket. Focus on perfect shooting form: elbow in, follow through, consistent arc. Make 10 shots before moving back.',
    tips: [
      'Keep your shooting elbow aligned with the basket',
      'Follow through with your wrist snapping down',
      'Maintain consistent arc on every shot',
      'Start close and gradually increase distance'
    ],
    commonMistakes: [
      'Not following through completely',
      'Inconsistent arc on shots',
      'Rushing the shooting motion',
      'Not using legs for power'
    ],
    goals: ['Build muscle memory', 'Develop consistent form', 'Improve accuracy']
  },
  {
    id: 'free_throws',
    name: 'Free Throw Practice',
    category: 'shooting',
    difficulty: 'beginner',
    duration: 10,
    sets: 5,
    reps: 10,
    restTime: 30,
    equipment: ['basketball'],
    instructions: 'Practice free throws with a consistent routine. Aim for 80% accuracy. Use the same routine every time.',
    tips: [
      'Develop a consistent pre-shot routine',
      'Bounce the ball 2-3 times before shooting',
      'Keep your routine the same every time',
      'Focus on the back of the rim'
    ],
    commonMistakes: [
      'Changing routine between shots',
      'Rushing the shot',
      'Not following through',
      'Looking at the ball instead of the rim'
    ],
    goals: ['Improve free throw percentage', 'Build confidence', 'Develop routine']
  },
  {
    id: 'three_point_shooting',
    name: '3-Point Shooting',
    category: 'shooting',
    difficulty: 'intermediate',
    duration: 15,
    sets: 4,
    reps: 5,
    restTime: 45,
    equipment: ['basketball'],
    instructions: 'Practice 3-point shots from different spots around the arc. Focus on proper form and follow through.',
    tips: [
      'Use your legs for power',
      'Keep your shooting elbow in',
      'Follow through completely',
      'Practice from different spots'
    ],
    commonMistakes: [
      'Not using legs for power',
      'Shooting with flat arc',
      'Rushing the shot',
      'Not following through'
    ],
    goals: ['Increase range', 'Improve 3-point percentage', 'Build confidence']
  },
  {
    id: 'stepback_jumper',
    name: 'Stepback Jumper',
    category: 'shooting',
    difficulty: 'advanced',
    duration: 20,
    sets: 3,
    reps: 8,
    restTime: 60,
    equipment: ['basketball'],
    instructions: 'Practice stepback jumpers from different spots. Focus on creating space and maintaining shooting form.',
    tips: [
      'Create space with the stepback',
      'Maintain shooting form',
      'Use your legs for power',
      'Practice from different angles'
    ],
    commonMistakes: [
      'Not creating enough space',
      'Rushing the shot',
      'Poor footwork',
      'Not following through'
    ],
    goals: ['Develop stepback move', 'Create space', 'Improve shooting off the dribble']
  },

  // BALL HANDLING EXERCISES
  {
    id: 'stationary_dribbling',
    name: 'Stationary Dribbling',
    category: 'ball_handling',
    difficulty: 'beginner',
    duration: 5,
    sets: 3,
    reps: 30,
    restTime: 30,
    equipment: ['basketball'],
    instructions: 'Practice basic dribbling in place. Use both hands equally. Keep the ball low and controlled.',
    tips: [
      'Keep the ball low',
      'Use your fingertips, not your palm',
      'Keep your head up',
      'Practice with both hands'
    ],
    commonMistakes: [
      'Looking at the ball',
      'Using palm instead of fingertips',
      'Dribbling too high',
      'Not using both hands equally'
    ],
    goals: ['Develop ball control', 'Build confidence', 'Improve hand-eye coordination']
  },
  {
    id: 'crossover_dribble',
    name: 'Crossover Dribble',
    category: 'ball_handling',
    difficulty: 'intermediate',
    duration: 10,
    sets: 4,
    reps: 10,
    restTime: 45,
    equipment: ['basketball'],
    instructions: 'Practice crossover dribbles from right to left and left to right. Keep the ball low and quick.',
    tips: [
      'Keep the ball low',
      'Make it quick and sharp',
      'Use your body to protect the ball',
      'Practice both directions'
    ],
    commonMistakes: [
      'Dribbling too high',
      'Not being quick enough',
      'Not protecting the ball',
      'Looking at the ball'
    ],
    goals: ['Improve ball control', 'Develop crossover move', 'Build confidence']
  },
  {
    id: 'behind_the_back',
    name: 'Behind the Back Dribble',
    category: 'ball_handling',
    difficulty: 'advanced',
    duration: 15,
    sets: 3,
    reps: 8,
    restTime: 60,
    equipment: ['basketball'],
    instructions: 'Practice behind the back dribbles. Focus on smooth, controlled movements.',
    tips: [
      'Keep the ball low',
      'Make it smooth and controlled',
      'Use your body to protect the ball',
      'Practice both directions'
    ],
    commonMistakes: [
      'Dribbling too high',
      'Not being smooth',
      'Losing control',
      'Looking at the ball'
    ],
    goals: ['Develop advanced ball control', 'Improve ball handling', 'Build confidence']
  },

  // FINISHING EXERCISES
  {
    id: 'right_hand_layup',
    name: 'Right Hand Layup',
    category: 'finishing',
    difficulty: 'beginner',
    duration: 8,
    sets: 3,
    reps: 10,
    restTime: 45,
    equipment: ['basketball'],
    instructions: 'Practice right hand layups from the right side of the basket. Focus on proper footwork and finishing.',
    tips: [
      'Use proper footwork (right, left, jump)',
      'Keep the ball high',
      'Use the backboard',
      'Follow through with your right hand'
    ],
    commonMistakes: [
      'Poor footwork',
      'Not using the backboard',
      'Rushing the shot',
      'Not following through'
    ],
    goals: ['Develop layup technique', 'Improve finishing', 'Build confidence']
  },
  {
    id: 'left_hand_layup',
    name: 'Left Hand Layup',
    category: 'finishing',
    difficulty: 'beginner',
    duration: 8,
    sets: 3,
    reps: 10,
    restTime: 45,
    equipment: ['basketball'],
    instructions: 'Practice left hand layups from the left side of the basket. Focus on proper footwork and finishing.',
    tips: [
      'Use proper footwork (left, right, jump)',
      'Keep the ball high',
      'Use the backboard',
      'Follow through with your left hand'
    ],
    commonMistakes: [
      'Poor footwork',
      'Not using the backboard',
      'Rushing the shot',
      'Not following through'
    ],
    goals: ['Develop layup technique', 'Improve finishing', 'Build confidence']
  },
  {
    id: 'reverse_layup',
    name: 'Reverse Layup',
    category: 'finishing',
    difficulty: 'intermediate',
    duration: 10,
    sets: 3,
    reps: 8,
    restTime: 60,
    equipment: ['basketball'],
    instructions: 'Practice reverse layups from both sides. Focus on proper footwork and finishing around the basket.',
    tips: [
      'Use proper footwork',
      'Keep the ball high',
      'Use the backboard',
      'Practice both sides'
    ],
    commonMistakes: [
      'Poor footwork',
      'Not using the backboard',
      'Rushing the shot',
      'Not following through'
    ],
    goals: ['Develop reverse layup', 'Improve finishing', 'Build confidence']
  },
  {
    id: 'euro_step',
    name: 'Euro Step',
    category: 'finishing',
    difficulty: 'advanced',
    duration: 15,
    sets: 3,
    reps: 6,
    restTime: 90,
    equipment: ['basketball'],
    instructions: 'Practice euro step moves to the basket. Focus on proper footwork and finishing.',
    tips: [
      'Use proper footwork',
      'Keep the ball high',
      'Use your body to protect the ball',
      'Practice both directions'
    ],
    commonMistakes: [
      'Poor footwork',
      'Not protecting the ball',
      'Rushing the move',
      'Not following through'
    ],
    goals: ['Develop euro step', 'Improve finishing', 'Build confidence']
  },

  // DEFENSE EXERCISES
  {
    id: 'defensive_stance',
    name: 'Defensive Stance',
    category: 'defense',
    difficulty: 'beginner',
    duration: 5,
    sets: 3,
    reps: 30,
    restTime: 30,
    equipment: [],
    instructions: 'Practice defensive stance. Keep your feet shoulder-width apart, knees bent, hands up.',
    tips: [
      'Keep your feet shoulder-width apart',
      'Bend your knees',
      'Keep your hands up',
      'Stay balanced'
    ],
    commonMistakes: [
      'Standing too straight',
      'Not keeping hands up',
      'Poor balance',
      'Not staying low'
    ],
    goals: ['Develop defensive stance', 'Improve balance', 'Build defensive fundamentals']
  },
  {
    id: 'lateral_movement',
    name: 'Lateral Movement',
    category: 'defense',
    difficulty: 'intermediate',
    duration: 8,
    sets: 3,
    reps: 20,
    restTime: 45,
    equipment: [],
    instructions: 'Practice lateral movement in defensive stance. Focus on quick, controlled movements.',
    tips: [
      'Stay in defensive stance',
      'Keep your feet moving',
      'Stay balanced',
      'Practice both directions'
    ],
    commonMistakes: [
      'Not staying in stance',
      'Crossing feet',
      'Poor balance',
      'Not staying low'
    ],
    goals: ['Improve lateral quickness', 'Develop defensive movement', 'Build balance']
  },
  {
    id: 'closeout_drill',
    name: 'Closeout Drill',
    category: 'defense',
    difficulty: 'advanced',
    duration: 12,
    sets: 3,
    reps: 8,
    restTime: 60,
    equipment: ['basketball'],
    instructions: 'Practice closeout drills. Start from the paint and close out to the 3-point line.',
    tips: [
      'Start with a good closeout',
      'Stay balanced',
      'Keep your hands up',
      'Practice both directions'
    ],
    commonMistakes: [
      'Not closing out properly',
      'Poor balance',
      'Not keeping hands up',
      'Rushing the closeout'
    ],
    goals: ['Develop closeout technique', 'Improve defensive movement', 'Build balance']
  },

  // ATHLETICISM EXERCISES
  {
    id: 'jump_training',
    name: 'Jump Training',
    category: 'athleticism',
    difficulty: 'intermediate',
    duration: 10,
    sets: 3,
    reps: 10,
    restTime: 60,
    equipment: [],
    instructions: 'Practice vertical jump training. Focus on explosive movements and proper form.',
    tips: [
      'Use your legs for power',
      'Land softly',
      'Keep your knees aligned',
      'Practice proper form'
    ],
    commonMistakes: [
      'Not using legs for power',
      'Landing hard',
      'Poor form',
      'Not following through'
    ],
    goals: ['Improve vertical jump', 'Develop explosiveness', 'Build leg strength']
  },
  {
    id: 'speed_drills',
    name: 'Speed Drills',
    category: 'athleticism',
    difficulty: 'intermediate',
    duration: 8,
    sets: 4,
    reps: 5,
    restTime: 45,
    equipment: [],
    instructions: 'Practice speed drills. Focus on quick, explosive movements.',
    tips: [
      'Stay low',
      'Use your arms',
      'Stay balanced',
      'Practice proper form'
    ],
    commonMistakes: [
      'Not staying low',
      'Poor form',
      'Not using arms',
      'Not following through'
    ],
    goals: ['Improve speed', 'Develop explosiveness', 'Build athleticism']
  },
  {
    id: 'agility_ladder',
    name: 'Agility Ladder',
    category: 'athleticism',
    difficulty: 'advanced',
    duration: 15,
    sets: 3,
    reps: 5,
    restTime: 90,
    equipment: ['agility ladder'],
    instructions: 'Practice agility ladder drills. Focus on quick feet and coordination.',
    tips: [
      'Stay on your toes',
      'Keep your feet moving',
      'Stay balanced',
      'Practice different patterns'
    ],
    commonMistakes: [
      'Not staying on toes',
      'Poor coordination',
      'Not staying balanced',
      'Rushing the drills'
    ],
    goals: ['Improve agility', 'Develop coordination', 'Build foot speed']
  }
];

// Get exercises by category
export const getExercisesByCategory = (category: string): Exercise[] => {
  return EXERCISES.filter(exercise => exercise.category === category);
};

// Get exercises by difficulty
export const getExercisesByDifficulty = (difficulty: string): Exercise[] => {
  return EXERCISES.filter(exercise => exercise.difficulty === difficulty);
};

// Get exercises by goal
export const getExercisesByGoal = (goal: string): Exercise[] => {
  const goalMap: { [key: string]: string[] } = {
    'improve_shooting': ['shooting'],
    'better_layups': ['finishing'],
    'develop_stepback': ['shooting'],
    'improve_ball_handling': ['ball_handling'],
    'improve_defense': ['defense'],
    'become_more_athletic': ['athleticism']
  };
  
  const categories = goalMap[goal] || [];
  return EXERCISES.filter(exercise => categories.includes(exercise.category));
};

// Get random exercise
export const getRandomExercise = (): Exercise => {
  return EXERCISES[Math.floor(Math.random() * EXERCISES.length)];
};

// Get exercise by ID
export const getExerciseById = (id: string): Exercise | undefined => {
  return EXERCISES.find(exercise => exercise.id === id);
};
