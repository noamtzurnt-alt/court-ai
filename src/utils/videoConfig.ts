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

// Minimal live catalog: keep ONLY the 4 user-provided drills
export const EXERCISE_CATEGORIES = {
  'shooting': {
    title: 'Shooting',
    description: 'Master your shot from anywhere on the court',
    exercises: [
      {
        id: 'five_spot_shooting_drill',
        title: '5-Spot Shooting Drill',
        description: '5 spots • 3 makes each',
        shortDescription: 'Five spots – continuous',
        recommendedAges: '13–25',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '20 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/5%20Spot%20Shooting%20Drill.mp4',
        thumbnailPath: 'shooting/5-spot-shooting-drill.png'
      },
      {
        id: 'change_direction_shooting',
        title: 'Change-Direction Shooting',
        description: '10 makes right • 10 makes left',
        shortDescription: 'Change direction • on-spot',
        recommendedAges: '13–26+',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '20 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/Change-Direction%20Shooting.mp4',
        thumbnailPath: 'shooting/Change-Direction Shooting.png',
        instructions: [
          'Start at the three-point line',
          'Pick one move: crossover / hesitation / step-out',
          'Explode change of direction and shoot on the spot',
          '10 makes right • 10 makes left'
        ],
        tips: [
          'Keep game-speed rhythm',
          'Land balanced after the move',
          'Focus on a clean, repeatable release'
        ]
      },
      {
        id: 'in_out_crossover_pull_up',
        title: 'In-Out Crossover Pull-Up',
        description: '6 makes each side • 2 sets',
        shortDescription: 'In-out crossover pull-up',
        recommendedAges: '14–25',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/In-Out%20Crossover%20Pull-Up.mp4',
        thumbnailPath: 'shooting/In-Out Crossover Pull-Up.png',
        instructions: [
          'Start on the left wing (if right-handed)',
          'Dribble right hand, sell in-out to the middle',
          'Quick crossover left, small lateral step and pull-up',
          'Repeat to both sides • 6 makes per side × 2 sets'
        ],
        tips: [
          'Keep game-speed and tight control',
          'Stop balanced before the shot',
          'Soft, consistent release on every rep'
        ]
      },
      {
        id: 'close_rim_finishing',
        title: 'Close-Rim Finishing',
        description: '3 spots • 5 makes each • 3 sets',
        shortDescription: 'Close finishes around rim',
        recommendedAges: 'All ages',
        difficulty: 'Beginner',
        difficultyCode: 'B',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/Close-Rim%20Finishing.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/shooting/close-rim-finishing.png',
        instructions: [
          'Finish from right, middle and left (3 spots)',
          'Make 5 shots per spot',
          'Complete 3 total sets',
          'Focus on soft touch and balance'
        ],
        tips: [
          'Stay low and controlled',
          'Use the backboard when appropriate',
          'Don’t rush between attempts'
        ]
      },
      {
        id: 'smart_free_throw_circuit',
        title: 'Smart Free-Throw Circuit',
        description: '2 sets • play to 15 points',
        shortDescription: 'Free-throw decision circuit',
        recommendedAges: '11+',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/Smart%20Free-Throw%20Circuit.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/shooting/Smart%20Free-Throw%20Circuit.png',
        instructions: [
          'Shoot standard free throws—made shots are +1 point',
          'On a miss, rebound and choose: finish before bounce, finish after landing, or let the ball bounce then finish',
          'Makes on advanced finishes can add points; misses subtract points based on your circuit rules',
          'Play in 2 full sets until you reach 15 points each set'
        ],
        tips: [
          'Stay locked in at the free-throw line—same routine every time',
          'Decide quickly on your rebound option and commit',
          'Focus on soft touch through contact and quick second jumps for rebounds'
        ]
      },
      {
        id: 'two_foot_stop_jumper',
        title: 'Two-Foot Stop Jumper',
        description: '1 set • 20 makes',
        shortDescription: 'Two-foot stop and shoot',
        recommendedAges: '10+',
        difficulty: 'Beginner',
        difficultyCode: 'I',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/Two-Foot%20Stop%20Jumper.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/shooting/Two-Foot%20Stop%20Jumper.png',
        instructions: [
          'Throw the ball to yourself',
          'Stop on two feet',
          'Shoot cleanly from mid-range'
        ],
        tips: [
          'Improve stability and balance',
          'Focus on clean shot after stopping',
          'Stay balanced throughout the motion'
        ]
      },
      {
        id: 'high_glass_bank_shots',
        title: 'High-Glass Bank Shots',
        description: '2 sets • 5 makes right • 5 makes left',
        shortDescription: 'High-angle bank shots from baseline',
        recommendedAges: '10–Adult',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/High-Glass%20Bank%20Shots.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/shooting/High-Glass%20Bank%20Shots.png',
        instructions: [
          'Stand on the baseline, right or left side, right next to the corner of the backboard rectangle',
          'Shoot a sharp, high-angle shot over the backboard',
          'The ball should hit the top part of the backboard and go in',
          '5 makes from the right side • 5 makes from the left side • 2 sets total'
        ],
        tips: [
          'Generate strong touch and precise angle',
          'Focus on finishing difficult situations behind the rim',
          'Use high arc and backboard contact'
        ]
      },
      {
        id: 'spin_catch_pull_up',
        title: 'Spin-Catch Pull-Up',
        description: '2 sets • 10 makes per set',
        shortDescription: 'Spin 180° and shoot',
        recommendedAges: '12+',
        difficulty: 'Advanced',
        difficultyCode: 'I',
        duration: '20 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/Spin-Catch%20Pull-Up.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/shooting/Spin-Catch%20Pull-Up.png',
        instructions: [
          'Stand with your back to the basket',
          'Throw the ball to yourself',
          'Catch with both hands',
          'Spin 180° on both feet',
          'Shoot immediately and smoothly'
        ],
        tips: [
          'Mimics game situations of catching the ball by surprise',
          'Quick shot after the spin',
          'Stay balanced during the turn'
        ]
      },
      {
        id: 'baseline_wrap_finish',
        title: 'Baseline Wrap Finish',
        description: '2 sets each hand • 7 makes per set',
        shortDescription: 'Baseline fake → wrap → one-hand finish',
        recommendedAges: '12+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/Baseline%20Wrap%20Finish.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/shooting/Baseline%20Wrap%20Finish.png',
        instructions: [
          'Start from the baseline',
          'Fake toward the baseline',
          'Wrap move to change direction',
          'Finish with one hand'
        ],
        tips: [
          'Work on ball control and direction change',
          'Requires good ball control and body balance',
          'Focus on smooth wrap motion'
        ]
      },
      {
        id: 'touch_down_catch_shoot',
        title: 'Touch-Down Catch & Shoot',
        description: '1 set • 20 makes',
        shortDescription: 'Drop, catch, rise, and shoot',
        recommendedAges: '12+',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '20 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/shooting/Touch-Down%20Catch%20%26%20Shoot.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/shooting/Touch-Down%20Catch%20%26%20Shoot.png',
        instructions: [
          'Stand on the three-point arc',
          'Throw the ball forward to yourself',
          'While going down, touch the floor',
          'Catch the ball straight on the way up',
          'Shoot smoothly from mid-range'
        ],
        tips: [
          'Quick reaction, stability, and clean shot',
          'Also after going down and reloading the legs',
          'Focus on stability and concentration'
        ]
      }
    ]
  },
  'step_back': {
    title: 'Step Back',
    description: 'Create space and get your shot off',
    exercises: [
      {
        id: 'between_legs_pull_up',
        title: 'Between-Legs Pull-Up',
        description: '10 makes right • 10 makes left',
        shortDescription: 'Between-legs side hop',
        recommendedAges: '14–25',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '20 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/Between-Legs%20Pull-Up.mp4',
        thumbnailPath: 'stepback/between-legs-pull-up.png',
        instructions: [
          'Perform 2 between-the-legs dribbles in a row',
          'Small lateral hop to create space',
          'Stop balanced and shoot on the spot',
          '10 makes right • 10 makes left'
        ],
        tips: [
          'Keep your center of gravity low',
          'Shift weight before the shot',
          'Maintain steady tempo and clean release'
        ]
      },
      {
        id: 'stepback_footwork',
        title: 'Stepback Footwork',
        description: '1 set • 3 full-court reps',
        shortDescription: 'Stepback footwork only',
        recommendedAges: '12–Adult',
        difficulty: 'Beginner',
        difficultyCode: 'I',
        duration: '5 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/Alternative%20Stepback%20Footwork.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/Alternative%20Stepback%20Footwork.png',
        instructions: [
          'Start under the rim and walk or jog out toward the three-point line',
          'At your normal shooting range, perform a clean, sharp stepback—no shot, only footwork',
          'Return to the basket and repeat for 3 full-court reps'
        ],
        tips: [
          'Stay low and controlled as you step back',
          'Land balanced with feet set and chest up',
          'Focus on creating real game space from an imaginary defender'
        ]
      },
      {
        id: 'crossover_to_stepback',
        title: 'Crossover to Stepback',
        description: '2 sets • 10 reps per set',
        shortDescription: 'Crossover into stepback',
        recommendedAges: '12–Adult',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/Freestyle%20Crossover%20to%20Stepback.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/Freestyle%20Crossover%20to%20Stepback.png',
        instructions: [
          'Start under the basket and use any freestyle crossover or combo to create space',
          'Step out toward the perimeter and flow straight into a strong stepback to three-point range',
          'Complete 2 sets of 10 quality stepback reps'
        ],
        tips: [
          'Sell the crossover before you exit to the stepback',
          'Keep your balance and shot-ready posture after you land',
          'Work both sides of the floor for a complete game feel'
        ]
      },
      {
        id: 'dynamic_double_stepback',
        title: 'Dynamic Double Stepback',
        description: '1 set each side • 10 makes',
        shortDescription: 'Double stepback into shot',
        recommendedAges: '13+',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/Dynamic%20Double%20Stepback.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/Dynamic%20Double%20Stepback.png',
        instructions: [
          'Use a live dribble into a hard stepback',
          'Pump fake or shot fake, then flow into a second stepback and shoot',
          'Perform 10 made shots going right and 10 going left'
        ],
        tips: [
          'Keep your base strong through both stepbacks',
          'Do not travel—be precise with your footwork',
          'Stay under control so the final shot is clean and repeatable'
        ]
      },
      {
        id: 'board_catch_stepback',
        title: 'Board Catch Stepback',
        description: '1 set each side • 10 makes',
        shortDescription: 'Board catch into stepback',
        recommendedAges: '12+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/Board%20Catch%20Stepback.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/Board%20Catch%20Stepback.png',
        instructions: [
          'Stand near the basket, throw the ball off the backboard and catch it immediately',
          'Bounce out into a strong stepback and shoot in rhythm',
          'Make 10 shots from the right side and 10 from the left—one set per side'
        ],
        tips: [
          'Catch the ball clean and tight off the glass',
          'Stay low and strong in your legs as you step back',
          'Focus on quick reaction and balanced footwork into the shot'
        ]
      },
      {
        id: 'mid_range_stepback_toss',
        title: 'Mid-Range Stepback Toss',
        description: '1 set • 20 makes',
        shortDescription: 'Stepback mid-range',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/Mid-Range%20Stepback%20Toss.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/Mid-Range%20Stepback%20Toss.png',
        instructions: [
          'Throw the ball to yourself',
          'Catch it',
          'Step back (stepback)',
          'Shoot mid-range immediately'
        ],
        tips: [
          'Control rhythm and footwork',
          'Stay balanced after the stepback',
          'Quick release after catching'
        ]
      },
      {
        id: 'one_dribble_side_stepback',
        title: 'One Dribble Side Stepback',
        description: '1 set • 5 makes right • 5 makes left',
        shortDescription: 'One-dribble side stepback jumper',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/one%20dribble%20Side%20Stepback.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/One%20Dribble%20Side%20Stepback.png',
        instructions: [
          'Start on the wing with a live dribble',
          'Take one hard dribble toward the defender',
          'Step sideways into a strong stepback to create space',
          'Land balanced and rise into a clean jumper — 5 makes going right, 5 makes going left'
        ],
        tips: [
          'Stay low and explosive on the one dribble',
          'Create real lateral separation, not just backwards drift',
          'Control your footwork so you don’t travel',
          'Focus on a high, quick, repeatable release after the stepback'
        ]
      },
      {
        id: 'tween_side_stepback',
        title: 'Tween Side Stepback',
        description: '1 set • 5 makes right • 5 makes left',
        shortDescription: 'Tween dribble into side stepback',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/%20Tween%20Side%20Stepback.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/%20Tween%20Side%20Stepback.png',
        instructions: [
          'Start dribbling in place on the wing',
          'Use a sharp tween dribble (between the legs) to change direction and create separation',
          'Immediately flow into a strong side stepback away from the defender',
          'Land balanced and knock down a clean jumper — 5 makes going right, 5 makes going left'
        ],
        tips: [
          'Keep the tween low and tight to the body',
          'Sell the change of direction with your shoulders and hips',
          'Use the side stepback to create real space before rising up',
          'Control your balance so the release stays smooth and repeatable'
        ]
      },
      {
        id: 'tween_behind_stepback',
        title: 'Tween-Behind Stepback',
        description: '1 set each hand • 5 makes right • 5 makes left',
        shortDescription: 'Tween → behind-the-back → stepback jumper',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/Tween%20Side%20Stepback.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/Tween-Behind%20Stepback.png',
        instructions: [
          'Start from a stable stance with knees bent and eyes up',
          'Attack with a quick tween dribble (between the legs) in the chosen direction',
          'Immediately go into a behind-the-back dribble to change direction again and protect the ball',
          'Push off into a strong stepback with the opposite leg to create space from the imaginary defender',
          'Stop on two feet, stabilize your body and rise into a smooth, clean jumper — 5 makes right, 5 makes left'
        ],
        tips: [
          'Keep both the tween and behind-the-back low, quick and under control',
          'Sell every change of direction with your shoulders and hips, not just the ball',
          'Use the stepback to create real separation, not just drift backwards',
          'Focus on balance at the end of the move so your shot stays stable and repeatable'
        ]
      },
      {
        id: 'sprint_into_side_stepback',
        title: 'Sprint Into Side Stepback',
        description: '1 set • 5 makes right • 5 makes left',
        shortDescription: 'Full-speed sprint into side stepback jumper',
        recommendedAges: '14–30',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '15–20 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/stepback/Sprint%20Into%20Side%20Stepback.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/stepback/Sprint%20Into%20Side%20Stepback.png',
        instructions: [
          'Sprint at full speed, then turn sharply to line up your body for the shot',
          'Flow directly into a strong side stepback to create space from the imaginary defender',
          'Rise up into a smooth jumper, landing balanced after the release',
          'Complete 5 made shots going right and 5 going left—only makes count'
        ],
        tips: [
          'Stay low as you come out of the sprint so you can control the turn and stepback',
          'Use sharp, efficient footwork to avoid traveling',
          'Focus on balance first, then shot elevation and quick release',
          'Treat every rep like a real game shot after a hard sprint'
        ]
      }
    ]
  },
  'ball_handling': {
    title: 'Ball Handling',
    description: 'Quick hands, tight control',
    exercises: [
      {
        id: 'tight_crossovers',
        title: '100 Tight Crossovers',
        description: '100 crossovers • short rests',
        shortDescription: 'Fast, tight, stay in control',
        recommendedAges: '13+',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '5 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/100%20tight%20crossovers.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/tight%20crossovers.png',
        instructions: [
          'Stand centered, feet shoulder-width, knees bent',
          'Quick, tight side-to-side crossovers under the knees',
          'Keep eyes up and back straight',
          'Target 100 continuous reps; take short breath breaks as needed'
        ],
        tips: [
          'Stay low and keep the ball tight',
          'Keep your rhythm steady, hands relaxed—do not look at the ball'
        ],
        voiceScript: 'Stay low. Fast hands. Quick cross, quick cross. Eyes up—control.'
      },
      {
        id: 'v_dribble_tween_tween',
        title: 'V-Dribble / Tween-Tween',
        description: '2 sets • 10 reps/hand',
        shortDescription: 'Smooth change of direction',
        recommendedAges: '13+',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/V%20Dribble%20Tween-Tween.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/V%20Dribble%20Tween-Tween.png',
        instructions: [
          'Work V-dribbles into smooth tween-tween transitions',
          'Maintain low hips and steady rhythm',
          'Alternate hands: 10 reps per hand, 2 total sets'
        ],
        tips: [
          'Eyes up, sell each change of direction',
          'Keep the ball tight and below the knees'
        ],
        voiceScript: 'Smooth V to tween—stay low. Keep rhythm. Eyes forward, control.'
      },
      {
        id: 'fifty_pound_balancing_each_leg',
        title: '50 Pound Balancing on Each Leg',
        description: '1 set • 50 reps/hand',
        shortDescription: 'Balance and single-hand control',
        recommendedAges: '13+',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/50%20Pound%20Balancing%20on%20Each%20Leg.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/50%20Pound%20Balancing%20on%20Each%20Leg.png',
        instructions: [
          'Stand on one leg and pound dribble with the opposite hand',
          'Switch legs and hands after completing reps',
          'Perform 50 controlled pounds per hand'
        ],
        tips: [
          'Keep your core tight and eyes up',
          'Control the bounce height—consistent and strong'
        ],
        voiceScript: 'Balance up. Pound hard—control. Switch legs. Eyes up, steady core.'
      },
      {
        id: 'low_balance_pound_drill',
        title: 'Low Balance Pound Drill',
        description: '1 set • 50 reps/hand',
        shortDescription: 'Low stance balance control',
        recommendedAges: '13+',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/Low%20Balance%20Pound%20Drill.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/Low%20Balance%20Pound%20Drill.png',
        instructions: [
          'Drop into a deep, balanced stance',
          'Pound dribble low and tight—50 reps per hand',
          'Keep chest up, back flat, and switch hands'
        ],
        tips: [
          'Sit into your hips, don’t fold your back',
          'Soft hands, strong bounce—no off-hand assists'
        ],
        voiceScript: 'Sit low. Pound tight—strong bounce. Switch hands. Control every rep.'
      },
      {
        id: 'continuous_between_the_legs',
        title: 'Continuous Between-the-Legs',
        description: '2 sets • 40–50 continuous',
        shortDescription: 'Continuous between-the-legs',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/Continuous%20Between-the-Legs.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/Continuous%20Between-the-Legs.png',
        instructions: [
          'Stay low and snap clean between-the-legs crossovers',
          'Aim for long continuous streaks (40–50)',
          'Keep eyes up and maintain a smooth cadence'
        ],
        tips: [
          'Push the ball across—no floating dribbles',
          'Keep shoulders square and feet active'
        ],
        voiceScript: 'Stay low. Smooth continuous crosses. Eyes up—keep control and rhythm.'
      },
      {
        id: 'continuous_behind_the_back',
        title: 'Continuous Behind-the-Back',
        description: '2 sets • 25–30 continuous',
        shortDescription: 'Behind-the-back control rhythm',
        recommendedAges: '14+',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '8–10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/Continuous%20Behind-the-Back.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/Continuous%20Behind-the-Back.png',
        instructions: [
          'Wrap the ball behind the back continuously at hip level',
          'Keep spine tall, hips low, and rhythm consistent',
          'Target 25–30 clean reps per set'
        ],
        tips: [
          'Snap the wrap tight—no wide swings',
          'Stay balanced on the balls of your feet'
        ],
        voiceScript: 'Stay low. Wrap it tight. Rhythm first—control every touch.'
      },
      {
        id: 'change_of_direction_combo',
        title: 'Change of Direction Combo',
        description: '10–12 reps each side • 2 sets',
        shortDescription: 'Change, between-legs, behind-back',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '5 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/Change%20of%20Direction%20Combo.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/Change%20of%20Direction%20Combo.png',
        instructions: [
          'Alternate change of direction into between-legs and behind-the-back',
          'Complete 10–12 controlled reps each side for 2 sets'
        ],
        tips: [
          'Sell each change—stay low and balanced',
          'Keep the ball tight and your eyes up'
        ]
      },
      {
        id: 'figure_drill',
        title: 'Figure Drill',
        description: '30 sec each direction • 2 sets',
        shortDescription: 'Dribble around legs nonstop',
        recommendedAges: '12+',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/Figure%20Drill.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/Figure%20Drill.png',
        instructions: [
          'Dribble in a continuous figure pattern around the legs',
          '30 seconds clockwise, 30 seconds counter-clockwise—2 sets total'
        ],
        tips: [
          'Keep a steady rhythm and stay low',
          'Do not look down—feel the ball around your legs'
        ]
      },
      {
        id: 'spider_dribble',
        title: 'Spider Dribble',
        description: '30 sec continuous each set • 2 sets',
        shortDescription: 'Fast central control dribble',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/Spider%20Dribble.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/Spider%20Dribble.png',
        instructions: [
          'Alternate front and back taps quickly under the body',
          'Perform 30 seconds continuous per set for 2 sets'
        ],
        tips: [
          'Keep the ball centered; use quick, soft fingertips',
          'Maintain low stance and constant control'
        ]
      },
      {
        id: 'burnout_pound_series',
        title: 'Burnout Pound Series',
        description: 'To muscle burn • 3 continuous sets',
        shortDescription: 'Power, control, dribbling endurance',
        recommendedAges: '14+',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/ball-handling/Burnout%20Pound%20Series.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/ball-handling/Burnout%20Pound%20Series.png',
        instructions: [
          'Pound dribble series at max sustainable intensity',
          'Work through 3 continuous sets—rest as needed between sets'
        ],
        tips: [
          'Explode the bounce while staying under control',
          'Engage your core; keep shoulders relaxed'
        ]
      }
    ]
  },
  'layups': {
    title: 'Layups',
    description: 'Finish at the rim with confidence',
    exercises: [
      {
        id: 'freestyle_crossover_finish',
        title: 'Freestyle Crossover Finish',
        description: '2 sets each side • 7 makes per set',
        shortDescription: 'Freestyle crossover finish',
        recommendedAges: '10–35',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '5 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Freestyle%20Crossover%20Finish.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Freestyle%20Crossover%20Finish.png',
        instructions: [
          'Use a freestyle crossover into an aggressive drive to the rim',
          'Jump-stop on two feet and finish with a one-hand layup near the rim',
          'Perform 2 sets going right and 2 sets going left',
          'Aim for 7 quality makes each set'
        ],
        tips: [
          'Stay low and really sell the crossover',
          'Control your stop on two feet before the finish',
          'Focus on soft touch and use the backboard when needed'
        ]
      },
      {
        id: 'bump_finish',
        title: 'Bump Finish',
        description: '2 sets each side • 8 drives',
        shortDescription: 'Attack, bump, two-foot finish',
        recommendedAges: '12–35',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Bump%20Finish.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Bump%20Finish.png',
        instructions: [
          'Drive hard to the basket and create light contact with the off-hand “bump” to protect space',
          'Come to a strong two-foot stop and finish close to the rim',
          'Perform 2 sets to the right and 2 sets to the left with 8 drives each set'
        ],
        tips: [
          'Stay balanced through contact—do not lean or lose your line',
          'Use a controlled, soft finish after the bump',
          'Absorb contact with your body, not by extending the off arm'
        ]
      },
      {
        id: 'floaters_right_left',
        title: 'Floaters (Right & Left)',
        description: '2 sets each side • 7 makes per set',
        shortDescription: 'Soft floaters, both hands',
        recommendedAges: '10–35',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Floaters.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Floaters.png',
        instructions: [
          'Take one or two controlled dribbles toward the paint',
          'Jump softly off one or two feet and float the ball high over the defender',
          'Alternate finishing with the right and left hand'
        ],
        tips: [
          'Focus on soft touch and high arc',
          'Keep your eyes on the target, not the ball',
          'Land balanced, ready for the next rep'
        ]
      },
      {
        id: 'inside_out_reverse_finish',
        title: 'Inside-Out Reverse Finish',
        description: '2 sets each side • 7 reverse finishes',
        shortDescription: 'Strong drive, reverse finish',
        recommendedAges: '10–35',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Inside-Out%20Reverse%20Finish.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Inside-Out%20Reverse%20Finish.png',
        instructions: [
          'Attack from your strong side and drive toward the middle',
          'Run under the rim and finish on the opposite side with a reverse layup',
          'Perform 2 sets going each direction, 7 finishes per set'
        ],
        tips: [
          'Protect the ball with your body as you go under the rim',
          'Use the backboard softly on every reverse',
          'Stay low and keep your steps controlled before take-off'
        ]
      },
      {
        id: 'mikan_touch_finishes',
        title: 'Mikan Touch Finishes',
        description: '10 makes right • 10 makes left',
        shortDescription: 'Soft touch around rim',
        recommendedAges: '8–35',
        difficulty: 'Beginner',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Mikan%20Touch%20Finishes.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Mikan%20Touch%20Finishes.png',
        instructions: [
          'Stand close to the rim and alternate finishes from right to left side',
          'Use a soft, controlled spin off the glass or straight in',
          'Complete 10 makes with the right hand and 10 with the left'
        ],
        tips: [
          'Keep your jumps short and quick',
          'Focus on touch and control, not power',
          'Keep the ball high and close to your body'
        ]
      },
      {
        id: 'reverse_mikan_drill',
        title: 'Reverse Mikan Drill',
        description: '1 set • 10 reverse each side',
        shortDescription: 'Reverse finishes under rim',
        recommendedAges: '10–35',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Reverse%20Mikan%20Drill.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Reverse%20Mikan%20Drill.png',
        instructions: [
          'Work directly under the basket, finishing reverse layups from side to side',
          'Complete 10 reverse finishes from the right and 10 from the left in one continuous set'
        ],
        tips: [
          'Stay tight to the rim and use the backboard',
          'Turn your shoulders to square to the basket on every finish',
          'Focus on smooth footwork and soft touch'
        ]
      },
      {
        id: 'net_touches',
        title: 'Net Touches',
        description: '2 sets each hand • 5 makes per set',
        shortDescription: 'Net touch into layup',
        recommendedAges: '10–45',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Net%20Touches.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Net%20Touches.png',
        instructions: [
          'Stand directly under the rim, jump to touch the net with the ball',
          'In the same jump, rotate the ball and finish with a clean layup',
          'Perform 2 sets per hand with 5 makes each set'
        ],
        tips: [
          'Jump straight up, not forward',
          'Control the ball in one smooth motion from net touch to finish',
          'Use this drill to build weaker-hand confidence'
        ]
      },
      {
        id: 'backboard_taps',
        title: 'Backboard Taps',
        description: '10 taps + finish each side',
        shortDescription: 'Explosive taps off glass',
        recommendedAges: '12–45',
        difficulty: 'Advanced',
        difficultyCode: 'I',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Backboard%20Taps.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Backboard%20Taps.png',
        instructions: [
          'Stand close to the backboard and toss the ball off the glass with one hand',
          'Jump, tap the ball repeatedly off the board, then control it and finish in the air',
          'Perform 10 taps plus a finish on the right, then 10 taps plus a finish on the left'
        ],
        tips: [
          'Use soft hands and stay relaxed in the air',
          'Jump off two feet for control and balance',
          'Focus on timing and touch, not maximum height'
        ]
      },
      {
        id: 'extended_finishes',
        title: 'Extended Finishes',
        description: '1 set • 10 makes right • 10 makes left',
        shortDescription: 'High-arc extended finishes',
        recommendedAges: '13+',
        difficulty: 'Advanced',
        difficultyCode: 'I',
        duration: '15 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Extended%20Finishes.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Extended%20Finishes.png',
        instructions: [
          'Take one or two dribbles toward the basket',
          'Jump diagonally and extend the ball away from your body with the outside hand',
          'Finish with a high, soft arc over the imaginary defender—10 makes right and 10 makes left'
        ],
        tips: [
          'Stay on balance even while reaching out',
          'Lock your eyes on the target, not the defender',
          'Use a smooth, controlled release at full extension'
        ]
      },
      {
        id: 'extended_step',
        title: 'Extended Step',
        description: '1 set • 10 makes right • 10 makes left',
        shortDescription: 'Long step, direct finish',
        recommendedAges: '12–40',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Extended%20Step.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Extended%20Step.png',
        instructions: [
          'Start just outside the paint and take a long, controlled step toward the basket',
          'Reach with the lead hand and finish on a straight line to the rim',
          'Complete 10 finishes going right and 10 going left in one set'
        ],
        tips: [
          'Keep your body strong and low as you extend',
          'Do not overstep—control your stride length',
          'Focus on a smooth, direct release at the rim'
        ]
      },
      {
        id: 'jab_step_to_floater',
        title: 'Jab Step to Floater',
        description: '1 set each side • 10 floaters',
        shortDescription: 'Jab, attack, soft floater',
        recommendedAges: '10–40',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Jab%20Step%20to%20Floater.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Jab%20Step%20to%20Floater.png',
        instructions: [
          'Face the defender, use a strong jab step to create space',
          'Attack toward the free-throw line, come to a balanced two-foot stop',
          'Float the ball high and soft over the imaginary defender—10 makes each side'
        ],
        tips: [
          'Sell the jab with your foot and eyes',
          'Stay on balance when you stop for the floater',
          'Aim for soft touch and high arc, not power'
        ]
      },
      {
        id: 'reverse_finish',
        title: 'Reverse Finish',
        description: '1 set each side • 10 makes',
        shortDescription: 'Drive to high reverse',
        recommendedAges: '10–40',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Reverse%20Finish.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Reverse%20Finish.png',
        instructions: [
          'Drive from the corner of the three-point line and go under the rim',
          'Finish on the opposite side with a high reverse layup off the glass',
          'Make 10 finishes going right and 10 going left'
        ],
        tips: [
          'Use the backboard high and soft',
          'Protect the ball with your body as you go under',
          'Stay low and smooth through your steps'
        ]
      },
      {
        id: 'air_rebound_finishes',
        title: 'Air Rebound Finishes',
        description: '1 set each hand • 8 in-air makes',
        shortDescription: 'Rebound and finish in air',
        recommendedAges: '14–40',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/Air%20Rebound%20Finishes.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/Air%20Rebound%20Finishes.png',
        instructions: [
          'Stand under the rim, shoot a short shot and jump to grab the rebound in the air',
          'Without landing, finish again in the same jump',
          'Aim for 8 consecutive in-air makes with the right hand, then 8 with the left'
        ],
        tips: [
          'Explode straight up and control your landing',
          'Secure the ball strongly in the air before finishing',
          'If the ball hits the floor, reset and restart your streak'
        ]
      },
      {
        id: 'high_glass_finishes',
        title: 'High Glass Finishes',
        description: '1 set each side • 10 makes',
        shortDescription: 'High layups off the glass',
        recommendedAges: '12+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/layup/High%20Glass%20Finishes.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/layup/High%20Glass%20Finishes.png',
        instructions: [
          'Drive hard from the right or left side toward the rim',
          'Finish with a very high layup off the glass so the ball bounces high before dropping in',
          'Complete 10 finishes on the right side and 10 on the left'
        ],
        tips: [
          'Use soft touch and a strong high release',
          'Visualize finishing over a taller defender',
          'Stay balanced on take-off and land ready for the next rep'
        ]
      }
    ]
  },
  'athletic': {
    title: 'Athleticism',
    description: 'Explosiveness, bounce, and body control',
    exercises: [
      {
        id: 'pogo_bounce_control',
        title: 'Pogo Bounce Control',
        description: '1 set • 2 minutes of controlled pogo jumps',
        shortDescription: 'Quick, low pogo bounces with soft landings',
        recommendedAges: '10–20',
        difficulty: 'Beginner',
        difficultyCode: 'B',
        duration: '2 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Pogo%20Bounce%20Control.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Pogo%20Bounce%20Control.png',
        instructions: [
          'Stand tall with your feet hip-width apart and your core tight',
          'Perform quick, low pogo jumps—bounce off the ground using your ankles more than your knees',
          'Keep your landings soft, staying light on your feet with continuous rhythm',
          'Maintain two minutes of controlled bounces without letting form break down'
        ],
        tips: [
          'Stay tall through your torso—do not collapse at the hips',
          'Keep your ankles active and springy for better reactivity',
          'Focus on soft, quiet landings on every rep',
          'Use this as a primer for lower-leg athleticism, not a max-effort conditioning set'
        ]
      },
      {
        id: 'knee_tuck_explosions',
        title: 'Knee Tuck Explosions',
        description: '1 set • 1 minute of explosive knee tucks',
        shortDescription: 'Explosive vertical knee tuck jumps',
        recommendedAges: '12–25',
        difficulty: 'Advanced',
        difficultyCode: 'I',
        duration: '1 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Knee%20Tuck%20Explosions.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Knee%20Tuck%20Explosions.png',
        instructions: [
          'Start in an athletic stance with feet about shoulder-width and core engaged',
          'Jump straight up and pull both knees as high toward your chest as you can',
          'Extend your legs and land softly with knees bent, absorbing the force',
          'Continue for one minute, keeping a smooth rhythm and consistent height on each jump'
        ],
        tips: [
          'Drive powerfully through your hips and ankles on every takeoff',
          'Keep your core tight so your knees come up under control, not wildly forward',
          'Prioritize soft, stable landings over rushing reps',
          'Stop the set early if your landing mechanics start to break down'
        ]
      },
      {
        id: 'elevated_split_lunges',
        title: 'Elevated Split Lunges',
        description: '2 sets • 10 reps per leg',
        shortDescription: 'Bench-elevated split lunge for single-leg strength',
        recommendedAges: '14–30',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Elevated%20Split%20Lunges.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Elevated%20Split%20Lunges.png',
        instructions: [
          'Place your back foot on a stable bench and your front foot firmly on the ground',
          'Lower into a controlled lunge, keeping your front knee aligned over the mid-foot and your chest tall',
          'Push through the front heel to rise back up to the starting position',
          'Perform 10 reps per leg and complete 2 total sets, focusing on balance and smooth control each rep'
        ],
        tips: [
          'Keep your front knee tracking in line with your toes—do not let it cave inward',
          'Stay tall through your torso and avoid leaning too far forward',
          'Use a controlled tempo on the way down and a strong drive up through the front leg',
          'If balance is an issue, move slower and shorten your range of motion slightly'
        ]
      },
      {
        id: 'scissor_jumps',
        title: 'Scissor Jumps',
        description: '1 set • 1 minute of explosive scissor jumps',
        shortDescription: 'Alternating split jumps for power and coordination',
        recommendedAges: '12–25',
        difficulty: 'Advanced',
        difficultyCode: 'I',
        duration: '1 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Scissor%20Jumps.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Scissor%20Jumps.png',
        instructions: [
          'Start in a split stance with one foot forward and one foot back, knees slightly bent',
          'Jump explosively and switch legs in mid-air, landing with the opposite foot forward',
          'Maintain a steady rhythm, jumping as high as you can while keeping landings soft and controlled',
          'Continue for one full minute, keeping posture tall and transitions smooth on every rep'
        ],
        tips: [
          'Stay light on your feet and avoid heavy, noisy landings',
          'Keep your core braced so your upper body stays stable as the legs switch',
          'Focus on clear, sharp leg switches rather than rushing the pace',
          'If form starts to break down, reduce jump height slightly to regain control'
        ]
      },
      {
        id: 'bench_dips',
        title: 'Bench Dips',
        description: '3 sets • 20 reps',
        shortDescription: 'Bodyweight bench dips for upper-body strength',
        recommendedAges: '14–35',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '8–10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Bench%20Dips.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Bench%20Dips.png',
        instructions: [
          'Place your hands on a stable bench behind you with fingers pointing forward and your feet out in front',
          'Keep your back close to the edge of the bench as you lower your body under control, elbows bending to at least 90 degrees',
          'Press up through your triceps to return to the top without locking out your elbows aggressively',
          'Perform 3 sets of 20 smooth, controlled reps, keeping shoulders stable and movement continuous'
        ],
        tips: [
          'Stay tall through your chest—avoid letting the shoulders shrug up toward your ears',
          'Keep your back close to the bench to reduce unnecessary shoulder strain',
          'Move in a full but comfortable range of motion; do not bounce at the bottom',
          'If 20 reps is too challenging, bend your knees or shorten the range until form is solid'
        ]
      },
      {
        id: 'lunge_knee_drive',
        title: 'Lunge Knee Drive',
        description: '1 set • 2 minutes (1 minute per leg)',
        shortDescription: 'Lunge into explosive knee drive',
        recommendedAges: '12–30',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '2 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Lunge%20Knee%20Drive.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Lunge%20Knee%20Drive.png',
        instructions: [
          'Step into a controlled forward lunge with one leg, lowering until the front knee is about 90 degrees and aligned over the mid-foot',
          'Drive through the front heel and explode upward, bringing the back knee up toward your chest in a strong knee drive',
          'Land back into control, either resetting your feet or flowing directly into the next lunge-knee drive on the same leg',
          'Work for one minute on one leg, then switch and perform one minute on the other leg, keeping balance and rhythm throughout'
        ],
        tips: [
          'Keep your core tight so your torso stays tall and stable',
          'Push through the front heel to power both the rise and the knee drive',
          'Focus on smooth, controlled transitions rather than rushing the pace',
          'If balance is difficult, reduce jump height slightly and prioritize stability first'
        ]
      },
      {
        id: 'bench_step_ups',
        title: 'Bench Step-Ups',
        description: '2 sets • work until fatigue',
        shortDescription: 'Bench step-ups for stable lower-body strength',
        recommendedAges: '12–35',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '6–8 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Bench%20Step-Ups.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Bench%20Step-Ups.png',
        instructions: [
          'Find a stable bench and place one foot firmly on top with your whole foot supported',
          'Step up by driving through the front heel, bringing the second foot up to the bench under control',
          'Step down in the same order and continue in a smooth, steady rhythm',
          'Work until real fatigue for 2 total sets, keeping your core tight and posture tall throughout'
        ],
        tips: [
          'Do not push off too much with the back leg—let the front leg do most of the work',
          'Keep your knee tracking over the mid-foot and avoid collapsing inward',
          'Choose a bench height that allows full control without strain',
          'If balance is an issue, slow the tempo and lightly use your arms for stability'
        ]
      },
      {
        id: 'jump_squats',
        title: 'Jump Squats',
        description: '3 sets • 12 explosive jump squats',
        shortDescription: 'Hands-behind-back jump squats for power',
        recommendedAges: '14–30',
        difficulty: 'Advanced',
        difficultyCode: 'I',
        duration: '6–8 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Jump%20Squats.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Jump%20Squats.png',
        instructions: [
          'Stand with your feet about shoulder-width apart and hands held behind your back',
          'Drop into a clean, controlled squat, keeping your chest up and knees tracking over your toes',
          'Explosively jump straight up, then land softly back into your squat stance with full control',
          'Perform 3 sets of 12 reps, maintaining sharp form and smooth rhythm on every jump'
        ],
        tips: [
          'Focus on soft, quiet landings—absorb the ground through your hips and knees',
          'Keep your core tight so your torso stays upright and stable',
          'Do not chase height if form starts to break; prioritize clean squats and safe landings',
          'Rest enough between sets to keep each rep explosive, not sloppy'
        ]
      },
      {
        id: 'crunches',
        title: 'Crunches',
        description: '3 sets • 18 controlled crunches',
        shortDescription: 'Core-focused crunches for trunk strength',
        recommendedAges: '12–30',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '6–8 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Crunches.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Crunches.png',
        instructions: [
          'Lie on your back with knees bent and feet planted, hands lightly supporting your head or crossed over your chest',
          'Lift your shoulders off the ground by squeezing your core, not by pulling your neck forward',
          'Pause briefly at the top, then lower down smoothly while keeping tension in your abs',
          'Perform 3 sets of 18 clean, controlled reps, maintaining crisp movement on every crunch'
        ],
        tips: [
          'Keep your lower back gently pressed toward the floor to protect your spine',
          'Think about bringing your ribcage toward your hips instead of yanking your head',
          'Move slowly enough to feel the core working—no swinging or using momentum',
          'If your neck gets tired, rest your hands on your chest and refocus on the abs doing the work'
        ]
      },
      {
        id: 'planks',
        title: 'Planks',
        description: '3 sets • 60 seconds (or 40 seconds with perfect form)',
        shortDescription: 'Long, tight plank holds for core stability',
        recommendedAges: '14–35',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'I',
        duration: '6–10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/athletic/Planks.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/athletic/Planks.png',
        instructions: [
          'Set up in a forearm plank position with shoulders stacked over elbows and legs straight behind you',
          'Keep your body long and tight from head to heels—core engaged, glutes squeezed, hips level',
          'Hold the position for up to 60 seconds without letting your hips sag or pike up',
          'Complete 3 total sets; if 60 seconds breaks your form, drop to 40 seconds and maintain perfect tension'
        ],
        tips: [
          'Think about pulling your ribs toward your pelvis to keep the core fully engaged',
          'Do not let your lower back arch—keep a slight hollow position through the midsection',
          'Breathe steadily instead of holding your breath',
          'Quality is more important than time—stop the set if your form starts to collapse'
        ]
      }
    ]
  },
  'defense': {
    title: 'Defense',
    description: 'Footwork, stance, and game-ready defense',
    exercises: [
      {
        id: 'defensive_zig_zag_slides',
        title: 'Defensive Zig-Zag Slides',
        description: 'Full court zig-zag • 3 sets',
        shortDescription: 'Zig-zag movement to rim',
        recommendedAges: '13+',
        difficulty: 'Intermediate',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Defensive%20Zig-Zag%20Slides.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Defensive%20Zig-Zag%20Slides.png',
        instructions: [
          'Slide in a defensive stance in a zig-zag pattern full-court',
          'Touch the baseline and return—work at game pace'
        ],
        tips: [
          'Stay low, chest up, hands active',
          'Push off the back foot and do not cross legs'
        ]
      },
      {
        id: 'closeout_recovery_drill',
        title: 'Closeout & Recovery Drill',
        description: '3 reps per set • 3 sets',
        shortDescription: 'Closeout to shot & recovery',
        recommendedAges: '14+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Closeout%20%26%20Recovery%20Drill.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Closeout%20%26%20Recovery%20Drill.png',
        instructions: [
          'Sprint and close out under control, contest, then recover to your mark',
          'Repeat for 3 clean reps per set, 3 total sets'
        ],
        tips: [
          'Chop steps on approach; high hands on contest',
          'Do not overrun—break down and control the stop'
        ]
      },
      {
        id: 'defensive_box_touches',
        title: 'Defensive Box Touches',
        description: '20 touches per set • 3 sets',
        shortDescription: 'Footwork & stance in the key',
        recommendedAges: '14+',
        difficulty: 'Beginner-Intermediate',
        difficultyCode: 'I',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Defensive%20Box%20Touches.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Defensive%20Box%20Touches.png',
        instructions: [
          'In the paint, touch each box corner in defensive stance',
          'Complete 20 total touches per set for 3 sets'
        ],
        tips: [
          'Stay low with quick feet—no hopping',
          'Keep hands active and eyes up'
        ]
      },
      {
        id: 'slides_with_ball_hold',
        title: 'Slides With Ball Hold',
        description: '1 set • 1 min continuous slides',
        shortDescription: 'Defensive slides with ball held forward',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '1 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Slides%20with%20ball%20hold.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Slides%20with%20ball%20hold.png',
        instructions: [
          'Stand in a low defensive stance with the ball held forward at chest height in both hands',
          'Slide laterally from the right side of the paint to the left edge and back, without crossing your feet or standing up',
          'Keep the ball fixed and stable in front of you—no bouncing or swinging',
          'Work continuously for 1 full minute, moving side to side as many times as you can without stopping'
        ],
        tips: [
          'Stay low the entire time—feel your legs working',
          'Do not let your feet cross; push off the back foot each slide',
          'Keep the core tight so the ball stays steady in front of your chest',
          'Fight through the burn and avoid resting in the middle of the set'
        ]
      },
      {
        id: 'lateral_bounds',
        title: 'Lateral Bounds',
        description: '1 set • 10 bounds right • 10 bounds left',
        shortDescription: 'Explosive side-to-side bounds',
        recommendedAges: '13+',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '5 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Lateral%20Bounds.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Lateral%20Bounds.png',
        instructions: [
          'Start in an athletic stance near the free-throw line, facing the basket',
          'Jump powerfully sideways off one leg, landing on the opposite leg in a stable, controlled position',
          'Absorb the landing, then immediately push back explosively in the opposite direction',
          'Work in a rhythm: corner → middle → corner → middle → corner, for 10 total bounds to one side, then repeat 10 bounds to the other side'
        ],
        tips: [
          'Focus on explosive push-offs and soft, balanced landings',
          'Keep your chest up and knees tracking over your toes',
          'Control each landing before pushing off to the next bound',
          'Think about quick side-to-side reaction like in real defensive situations'
        ]
      },
      {
        id: 'elbow_explosive_shuttle',
        title: 'Elbow Explosive Shuttle',
        description: '2 sets • 10 runs (elbow to elbow = 1)',
        shortDescription: 'Explosive shuttle between the elbows',
        recommendedAges: '13+',
        difficulty: 'Intermediate-Advanced',
        difficultyCode: 'A',
        duration: '10 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Elbow%20Explosive%20Shuttle.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Elbow%20Explosive%20Shuttle.png',
        instructions: [
          'Start on one free-throw line elbow in a strong, balanced stance',
          'Hold a brief half-second balance, then explode in a straight sprint to the opposite elbow',
          'Arrive, lock into a stable stance, pause for about two seconds, then push back explosively to the first elbow',
          'Repeat back-and-forth for 10 total runs (elbow to elbow = 1), and complete 2 full sets'
        ],
        tips: [
          'Focus on quick first steps and strong acceleration out of the balance hold',
          'Control your braking so you stop on balance at each elbow',
          'Keep your chest up and feet under your hips—no drifting or rounding your back',
          'Think like a defender: sharp change of direction, then immediate readiness for the next move'
        ]
      },
      {
        id: 'jump_to_cross_step',
        title: 'Jump-to-Cross Step',
        description: '1 set • 5 reps right • 5 reps left',
        shortDescription: 'Jump activation into cross-step closeout',
        recommendedAges: '13+',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '5 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/jump-to-Cross%20Step.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Jump-to-Cross%20Step.png',
        instructions: [
          'Start in a strong, athletic stance and perform a few small jumps in place to activate your legs and core',
          'On landing, immediately drive into a sharp cross-step with the outside leg toward the middle',
          'Keep your chest facing forward as if cutting off a driving lane',
          'Perform 5 quality reps to the right and 5 to the left, focusing on crisp change of direction each time'
        ],
        tips: [
          'Land softly and stay loaded in your hips after each small jump',
          'Make the cross-step fast and intentional—no lazy steps',
          'Keep your core tight so your chest stays square and stable',
          'Think game-like: react quickly as if you are stopping an attacker changing direction'
        ]
      },
      {
        id: 'explosive_middle_stop_jump',
        title: 'Explosive Middle Stop Jump',
        description: '1 set • 10 explosive stop jumps',
        shortDescription: 'Explosive stop and jump from the middle',
        recommendedAges: '12–18',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '5 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Explosive%20Middle%20Stop%20Jump.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Explosive%20Middle%20Stop%20Jump.png',
        instructions: [
          'Start in a low defensive stance near the middle of the court',
          'Accelerate into an explosive sprint and stop hard in the middle, planting both feet under control',
          'Immediately jump straight up as high as you can from the stop, then land softly back into your stance',
          'Repeat for 10 total explosive stop jumps, keeping every rep sharp and game-like'
        ],
        tips: [
          'Stay low before the sprint so you can explode quickly',
          'Control your deceleration so the stop is sharp and balanced',
          'Drive through the floor on every jump for maximum height',
          'Keep your core tight so your knees and hips stay aligned on landing'
        ]
      },
      {
        id: 'sprint_to_vertical_shift',
        title: 'Sprint to Vertical Shift',
        description: '1 set • 10 sprint + vertical shift reps',
        shortDescription: 'Defensive sprint into vertical jump shift',
        recommendedAges: '12–18',
        difficulty: 'Intermediate',
        difficultyCode: 'I',
        duration: '5–8 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Defensive%20Sprint%20to%20Vertical%20Shift.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Defensive%20Sprint%20to%20Vertical%20Shift.png',
        instructions: [
          'Start in a low defensive stance and explode into a short defensive sprint',
          'Plant under control, then shift into a strong vertical jump straight up',
          'Land softly back into your stance, ready to sprint again',
          'Repeat for 10 total sprint-to-vertical-shift reps, keeping every movement sharp and controlled'
        ],
        tips: [
          'Drive hard on the sprint but stay in a defensive posture—hips low, chest up',
          'Control the stop so you do not slide or lose your balance',
          'Use your arms to help you generate vertical power on the jump',
          'Focus on quick reaction from horizontal speed to vertical elevation, just like in real defensive plays'
        ]
      },
      {
        id: 'explosive_block_sprints',
        title: 'Explosive Block Sprints',
        description: '2 sets • 1 minute each',
        shortDescription: 'Full-speed sprints into explosive shot blocks',
        recommendedAges: '14–30',
        difficulty: 'Advanced',
        difficultyCode: 'A',
        duration: '6–8 min',
        videoPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/videos/defense/Explosive%20Block%20Sprints.mp4',
        thumbnailPath: 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev/thumbnails/defense/Explosive%20Block%20Sprints.png',
        instructions: [
          'Sprint at maximum speed in a straight line',
          'Explode into a powerful vertical block jump, fully extending to contest an imaginary shot',
          'Land under control, turn quickly, and sprint back into another explosive block',
          'Maintain high intensity for one full minute, rest, and repeat for a second set'
        ],
        tips: [
          'Stay low and loaded before each sprint so you can accelerate instantly',
          'Drive your arms and knees to maximize both speed and jump height',
          'Focus on clean, controlled landings after every block to protect your joints',
          'Treat every rep like a real game possession—no jogging or lazy jumps'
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
