// R2/Cloudflare Video Configuration (Client-side)
export const VIDEO_CONFIG = {
  VIDEO_BASE_PATH: 'videos',
  THUMBNAIL_BASE_PATH: 'thumbnails',
};

// מחזיר *נתיב* של הווידאו (לא URL מלא)
export const getExerciseVideoPath = (exercise: any) => {
  return exercise.videoPath; // למשל 'shooting/form-shooting.mp4'
};

// שמור את זה אם אתה צריך נתיב לתמונה (בשלב מאוחר נחליט אם גם חתום)
export const getExerciseThumbnailPath = (exercise: any) => {
  return exercise.thumbnailPath; // למשל 'shooting/form-shooting.jpg'
};

// Video categories and their exercise data
export const EXERCISE_CATEGORIES = {
  'improve_shooting': {
    title: 'Shooting Mastery',
    description: 'Perfect your shooting form and accuracy',
    exercises: [
      {
        id: 'form_shooting',
        title: 'Form Shooting',
        description: 'Master the fundamentals of shooting form',
        duration: '5 min',
        difficulty: 'Beginner',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/form-shooting.mp4',
        thumbnailPath: 'shooting/form-shooting.jpg',
        instructions: [
          'Stand with feet shoulder-width apart',
          'Hold the ball with proper grip',
          'Follow through with your shooting hand',
          'Keep your elbow aligned with the basket'
        ],
        tips: [
          'Focus on consistency over speed',
          'Practice close to the basket first',
          'Use your legs for power, not just your arms'
        ]
      },
      {
        id: 'free_throw_practice',
        title: 'Free Throw Practice',
        description: 'Master the free throw line technique',
        duration: '10 min',
        difficulty: 'Beginner',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/free-throw.mp4',
        thumbnailPath: 'shooting/free-throw.jpg',
        instructions: [
          'Develop a consistent routine',
          'Focus on the back of the rim',
          'Use the same form every time',
          'Follow through completely'
        ],
        tips: [
          'Practice the same routine every time',
          'Stay relaxed and confident',
          'Visualize the ball going in'
        ]
      },
      {
        id: 'spot_shooting',
        title: 'Spot Shooting',
        description: 'Shoot from different spots on the court',
        duration: '15 min',
        difficulty: 'Intermediate',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/spot-shooting.mp4',
        thumbnailPath: 'shooting/spot-shooting.jpg',
        instructions: [
          'Start from 5 different spots',
          'Make 5 shots from each spot',
          'Move to the next spot after making all 5',
          'Focus on consistent form'
        ],
        tips: [
          'Start close and work your way out',
          'Use the same shooting form from all spots',
          'Practice game-like situations'
        ]
      }
    ]
  },
  
  'improve_ball_handling': {
    title: 'Ball Control',
    description: 'Improve your dribbling and ball handling skills',
    exercises: [
      {
        id: 'stationary_dribbling',
        title: 'Stationary Dribbling',
        description: 'Master basic dribbling fundamentals',
        duration: '5 min',
        difficulty: 'Beginner',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/stationary-dribbling.mp4',
        thumbnailPath: 'ball-handling/stationary-dribbling.jpg',
        instructions: [
          'Keep your head up while dribbling',
          'Use your fingertips, not your palm',
          'Keep the ball low and controlled',
          'Practice with both hands equally'
        ],
        tips: [
          'Start slow and build speed gradually',
          'Keep your body low and balanced',
          'Practice in different stances'
        ]
      },
      {
        id: 'crossover_dribbles',
        title: 'Crossover Dribbles',
        description: 'Learn the crossover move',
        duration: '8 min',
        difficulty: 'Beginner',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/crossover.mp4',
        thumbnailPath: 'ball-handling/crossover.jpg',
        instructions: [
          'Start with basic crossover',
          'Keep the ball low during the move',
          'Use your body to protect the ball',
          'Practice both directions'
        ],
        tips: [
          'Keep your head up throughout',
          'Use your off-hand to protect',
          'Practice at game speed'
        ]
      },
      {
        id: 'behind_the_back',
        title: 'Behind the Back',
        description: 'Advanced ball handling technique',
        duration: '10 min',
        difficulty: 'Intermediate',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/behind-back.mp4',
        thumbnailPath: 'ball-handling/behind-back.jpg',
        instructions: [
          'Start with the ball in your strong hand',
          'Bring the ball behind your back',
          'Catch with your weak hand',
          'Keep your body between the ball and defender'
        ],
        tips: [
          'Practice slowly at first',
          'Use your body to shield the ball',
          'Keep your head up'
        ]
      }
    ]
  },
  
  'develop_stepback': {
    title: 'Stepback Jumper',
    description: 'Create space and master the stepback move',
    exercises: [
      {
        id: 'basic_stepback',
        title: 'Basic Stepback',
        description: 'Learn the fundamental stepback move',
        duration: '10 min',
        difficulty: 'Intermediate',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/basic-stepback.mp4',
        thumbnailPath: 'stepback/basic-stepback.jpg',
        instructions: [
          'Start in triple threat position',
          'Step back with your shooting foot',
          'Create space from the defender',
          'Rise up for the shot'
        ],
        tips: [
          'Use your body to create space',
          'Keep your balance throughout',
          'Practice both directions'
        ]
      },
      {
        id: 'stepback_three_pointer',
        title: 'Stepback Three-Pointer',
        description: 'Stepback from three-point range',
        duration: '15 min',
        difficulty: 'Advanced',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/stepback-three.mp4',
        thumbnailPath: 'stepback/stepback-three.jpg',
        instructions: [
          'Start from three-point range',
          'Execute the stepback move',
          'Maintain proper shooting form',
          'Follow through completely'
        ],
        tips: [
          'Practice from different angles',
          'Focus on balance and form',
          'Use your legs for power'
        ]
      }
    ]
  }
};

// Get exercises for a specific category
export const getExercisesForCategory = (categoryId: string) => {
  return EXERCISE_CATEGORIES[categoryId as keyof typeof EXERCISE_CATEGORIES]?.exercises || [];
};

// Get exercise by ID
export const getExerciseById = (exerciseId: string) => {
  for (const category of Object.values(EXERCISE_CATEGORIES)) {
    const exercise = category.exercises.find(ex => ex.id === exerciseId);
    if (exercise) return exercise;
  }
  return null;
};
