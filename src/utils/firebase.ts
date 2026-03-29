import { initializeApp, getApps } from 'firebase/app';
// @ts-ignore getReactNativePersistence is available in RN bundle for Firebase v10+
import { initializeAuth, getReactNativePersistence, getAuth, Auth } from 'firebase/auth';
import { getFirestore, enableNetwork, disableNetwork, connectFirestoreEmulator } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra as any;

const firebaseConfig = {
  apiKey: extra?.FIREBASE_API_KEY,
  authDomain: extra?.FIREBASE_AUTH_DOMAIN,
  projectId: extra?.FIREBASE_PROJECT_ID,
  appId: extra?.FIREBASE_APP_ID,
};

// Validate required config
if (!firebaseConfig.apiKey || !firebaseConfig.authDomain || !firebaseConfig.projectId || !firebaseConfig.appId) {
  throw new Error('Firebase configuration is missing. Please check your .env file.');
}

// Debug logging (only in development)
if (__DEV__) {
  console.log('🔍 Firebase Config Debug:');
  console.log('FIREBASE_API_KEY:', extra?.FIREBASE_API_KEY ? '✅ Set' : '❌ Missing');
  console.log('FIREBASE_AUTH_DOMAIN:', extra?.FIREBASE_AUTH_DOMAIN ? '✅ Set' : '❌ Missing');
  console.log('FIREBASE_PROJECT_ID:', extra?.FIREBASE_PROJECT_ID ? '✅ Set' : '❌ Missing');
  console.log('FIREBASE_APP_ID:', extra?.FIREBASE_APP_ID ? '✅ Set' : '❌ Missing');
}

export const firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// Initialize auth only if not already initialized
let firebaseAuth: Auth;
try {
  firebaseAuth = initializeAuth(firebaseApp, {
    // cast for safety in case of type mismatch
    persistence: (getReactNativePersistence as any)(AsyncStorage),
  });
} catch (error: any) {
  if (error.code === 'auth/already-initialized') {
    // Auth is already initialized, get the existing instance
    firebaseAuth = getAuth(firebaseApp);
  } else {
    throw error;
  }
}

export { firebaseAuth };
export const db = getFirestore(firebaseApp);

// Enable offline persistence and retry logic
if (__DEV__) {
  // Enable offline persistence
  enableNetwork(db).catch((error) => {
    console.warn('Firebase network enable failed:', error);
  });
  
  // Add connection monitoring
  const monitorConnection = () => {
    enableNetwork(db)
      .then(() => {
        console.log('✅ Firebase connected');
      })
      .catch((error) => {
        console.warn('❌ Firebase connection failed:', error);
        // Retry after 5 seconds
        setTimeout(monitorConnection, 5000);
      });
  };
  
  // Start monitoring
  monitorConnection();
} 