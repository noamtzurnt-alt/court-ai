import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { useTrainingStore } from '../store/useTrainingStore';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import SplashScreen from '../screens/onboarding/SplashScreen';
import Onboarding1 from '../screens/onboarding/Main';
import Onboarding2 from '../screens/onboarding/gender';
import Onboarding3 from '../screens/onboarding/platfrom';
import Onboarding4 from '../screens/onboarding/otherapps';
import Onboarding5 from '../screens/onboarding/progress';
import Onboarding6 from '../screens/onboarding/height';
import Onboarding7 from '../screens/onboarding/born';
import Onboarding8 from '../screens/onboarding/goal';
import Onboarding9 from '../screens/onboarding/preblom';
import Onboarding10 from '../screens/onboarding/improve';
import Onboarding11 from '../screens/onboarding/position';
import Onboarding12 from '../screens/onboarding/days';
import Twice from '../screens/onboarding/twice';
import StopGoal from '../screens/onboarding/stopgoal';
import CrashGoal from '../screens/onboarding/crashgoal';
import Thunks from '../screens/onboarding/thunks';
import Rate from '../screens/onboarding/rate';
import Generate from '../screens/onboarding/generate';
import Calculation from '../screens/onboarding/calculation';
import Final from '../screens/onboarding/final';
import Signup from '../screens/onboarding/signup';
import Signin from '../screens/onboarding/signin';
import Paywall from '../screens/onboarding/paywall';
import PaywallStep2 from '../screens/onboarding/paywallStep2';
import PaywallStep3 from '../screens/onboarding/paywallStep3';
import Home from '../screens/Home';
import Settings from '../screens/Settings';
import Progress from '../screens/Progress';
import Training from '../screens/Training';
import Profile from '../screens/Profile';
import YourPlan from '../screens/YourPlan';
import RestDays from '../screens/RestDays';
import WorkoutTimer from '../screens/WorkoutTimer';
import WorkoutComplete from '../screens/WorkoutComplete';
import DrillDetails from '../screens/DrillDetails';
import Achievements from '../screens/Achievements';
import WorkoutProgress from '../screens/WorkoutProgress';
import Analytics from '../screens/Analytics';
import ShareProgress from '../screens/ShareProgress';
import ShareAchievement from '../screens/ShareAchievement';
import Exercises from '../screens/Exercises';
import ExerciseCategory from '../screens/ExerciseCategory';
import ExerciseDetail from '../screens/ExerciseDetail';

export type RootStackParamList = {
  Splash: undefined;
  Main: undefined;
  Gender: undefined;
  Height: undefined;
  OnboardingProgress: undefined;
  OtherApps: undefined;
  Platform: undefined;
  Born: undefined;
  Goal: undefined;
  Preblom: undefined;
  Improve: { painPoint: string } | undefined;
  Position: undefined;
  Days: undefined;
  Twice: undefined;
  StopGoal: undefined;
  CrashGoal: undefined;
  Thunks: undefined;
  Rate: undefined;
  Generate: undefined;
  Calculation: undefined;
  Final: undefined;
  Signup: undefined;
  Signin: undefined;
  Paywall: undefined;
  PaywallStep2: undefined;
  PaywallStep3: undefined;
  Home: undefined;
  Settings: undefined;
  Progress: undefined;
  RestDays: undefined;
  Training: undefined;
  Profile: undefined;
  YourPlan: undefined;
  WorkoutTimer: { workoutData?: any; drillData?: any };
  WorkoutComplete: { workoutData: any; duration: number; points: number; exercisesCompleted: number };
  DrillDetails: { drillData: any };
  Achievements: undefined;
  WorkoutProgress: { workoutData: any };
  Analytics: undefined;
  ShareProgress: { shareData: any };
  ShareAchievement: { achievement: any };
  Exercises: undefined;
  ExerciseCategory: { category: any };
  ExerciseDetail: { exerciseData: any };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const DarkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#0B0D12',
    card: '#0B0D12',
    text: '#FFFFFF',
    border: 'rgba(255,255,255,0.08)',
    primary: '#F97316',
  },
};

export default function RootNavigator() {
  const bootstrap = useAuthStore(s => s.bootstrap);
  const { user } = useAuthStore();
  const { loadUserData } = useAppStore();
  const { loadUserStats, loadWorkoutHistory, loadDrillProgress, loadAchievements } = useTrainingStore();
  
  useEffect(() => {
    console.log('🔥 RootNavigator: Initializing auth...');
    const initAuth = async () => {
      try {
        await bootstrap();
        console.log('🔥 RootNavigator: Auth bootstrap completed');
      } catch (error) {
        console.error('🔥 RootNavigator: Auth bootstrap failed:', error);
      }
    };
    
    initAuth();
  }, [bootstrap]);

  // Load user data when user is authenticated
  useEffect(() => {
    if (user?.uid) {
      console.log('🔥 RootNavigator: Loading user data for:', user.uid);
      const loadAllUserData = async () => {
        try {
          console.log('🔥 RootNavigator: Starting to load all user data...');
          await Promise.all([
            loadUserData(user.uid),
            loadUserStats(),
            loadWorkoutHistory(),
            loadDrillProgress(),
            loadAchievements()
          ]);
          console.log('🔥 RootNavigator: All user data loaded successfully!');
        } catch (error) {
          console.error('🔥 RootNavigator: Error loading user data:', error);
        }
      };
      
      loadAllUserData();
    } else {
      console.log('🔥 RootNavigator: No user authenticated, skipping data load');
    }
  }, [user?.uid, loadUserData, loadUserStats, loadWorkoutHistory, loadDrillProgress, loadAchievements]);

  return (
    <NavigationContainer theme={DarkTheme}>
      <Stack.Navigator initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Main" component={Onboarding1} options={{ headerShown: false }} />
        <Stack.Screen name="Gender" component={Onboarding2} options={{ headerShown: false }} />
        <Stack.Screen name="Platform" component={Onboarding3} options={{ headerShown: false }} />
        <Stack.Screen name="OtherApps" component={Onboarding4} options={{ headerShown: false }} />
        <Stack.Screen name="OnboardingProgress" component={Onboarding5} options={{ headerShown: false }} />
        <Stack.Screen name="Height" component={Onboarding6} options={{ headerShown: false }} />
        <Stack.Screen name="Born" component={Onboarding7} options={{ headerShown: false }} />
        <Stack.Screen name="Goal" component={Onboarding8} options={{ headerShown: false }} />
        <Stack.Screen name="Preblom" component={Onboarding9} options={{ headerShown: false }} />
        <Stack.Screen name="Improve" component={Onboarding10} options={{ headerShown: false }} />
        <Stack.Screen name="Position" component={Onboarding11} options={{ headerShown: false }} />
        <Stack.Screen name="Days" component={Onboarding12} options={{ headerShown: false }} />
        <Stack.Screen name="Twice" component={Twice} options={{ headerShown: false }} />
        <Stack.Screen name="StopGoal" component={StopGoal} options={{ headerShown: false }} />
        <Stack.Screen name="CrashGoal" component={CrashGoal} options={{ headerShown: false }} />
        <Stack.Screen name="Thunks" component={Thunks} options={{ headerShown: false }} />
        <Stack.Screen name="Rate" component={Rate} options={{ headerShown: false }} />
        <Stack.Screen name="Generate" component={Generate} options={{ headerShown: false }} />
        <Stack.Screen name="Calculation" component={Calculation} options={{ headerShown: false }} />
        <Stack.Screen name="Final" component={Final} options={{ headerShown: false }} />
        <Stack.Screen name="Signup" component={Signup} options={{ headerShown: false }} />
        <Stack.Screen name="Signin" component={Signin} options={{ headerShown: false }} />
        <Stack.Screen name="Paywall" component={Paywall} options={{ headerShown: false }} />
        <Stack.Screen name="PaywallStep2" component={PaywallStep2} options={{ headerShown: false }} />
        <Stack.Screen name="PaywallStep3" component={PaywallStep3} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
        <Stack.Screen name="Settings" component={Settings} options={{ headerShown: false }} />
        <Stack.Screen name="RestDays" component={RestDays} options={{ headerShown: false }} />
        <Stack.Screen name="Progress" component={Progress} options={{ headerShown: false }} />
        <Stack.Screen name="Training" component={Training} options={{ headerShown: false }} />
        <Stack.Screen name="Profile" component={Profile} options={{ headerShown: false }} />
        <Stack.Screen name="YourPlan" component={YourPlan} options={{ headerShown: false }} />
        <Stack.Screen name="WorkoutTimer" component={WorkoutTimer} options={{ headerShown: false }} />
        <Stack.Screen name="WorkoutComplete" component={WorkoutComplete} options={{ headerShown: false }} />
        <Stack.Screen name="DrillDetails" component={DrillDetails} options={{ headerShown: false }} />
        <Stack.Screen name="Achievements" component={Achievements} options={{ headerShown: false }} />
        <Stack.Screen name="WorkoutProgress" component={WorkoutProgress} options={{ headerShown: false }} />
        <Stack.Screen name="Analytics" component={Analytics} options={{ headerShown: false }} />
        <Stack.Screen name="ShareProgress" component={ShareProgress} options={{ headerShown: false }} />
        <Stack.Screen name="ShareAchievement" component={ShareAchievement} options={{ headerShown: false }} />
        <Stack.Screen name="Exercises" component={Exercises} options={{ headerShown: false }} />
        <Stack.Screen name="ExerciseCategory" component={ExerciseCategory} options={{ headerShown: false }} />
        <Stack.Screen name="ExerciseDetail" component={ExerciseDetail} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
} 