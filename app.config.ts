import 'dotenv/config';

export default {
	expo: {
		name: 'court-ai',
		slug: 'court-ai',
		version: '1.0.0',
		orientation: 'portrait',
		icon: './assets/app logo.png',
		userInterfaceStyle: 'light',
		newArchEnabled: true,
		splash: {
			image: './assets/app logo.png',
			resizeMode: 'contain',
			backgroundColor: '#000000',
		},
		ios: {
			supportsTablet: true,
			bundleIdentifier: 'com.noamtzur.courtai',
			infoPlist: {
				ITSAppUsesNonExemptEncryption: false,
			},
			googleServicesFile: './GoogleService-Info.plist',
			icon: './assets/app logo.png',
			buildNumber: '5',
			// Ensure iOS splash uses same asset
			splash: {
				image: './assets/app logo.png',
				resizeMode: 'contain',
				backgroundColor: '#000000',
			},
		},
		android: {
			adaptiveIcon: {
				foregroundImage: './assets/app logo.png',
				backgroundColor: '#000000',
			},
			edgeToEdgeEnabled: true,
			predictiveBackGestureEnabled: false,
			package: 'com.noamtzur.courtai',
			googleServicesFile: './google-services.json',
			versionCode: 4,
			// Ensure Android splash uses same asset
			splash: {
				image: './assets/app logo.png',
				resizeMode: 'contain',
				backgroundColor: '#000000',
			},
		},
		web: {
			favicon: './assets/app logo.png',
		},
		plugins: [
			'expo-video',
			'expo-web-browser',
		],
		// Add scheme for deep linking / AuthSession
		scheme: 'courtai',
		extra: {
			FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
			FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN,
			FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
			FIREBASE_APP_ID: process.env.FIREBASE_APP_ID,
			GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
			GOOGLE_IOS_CLIENT_ID: process.env.GOOGLE_IOS_CLIENT_ID,
			GOOGLE_ANDROID_CLIENT_ID: process.env.GOOGLE_ANDROID_CLIENT_ID || '672206444785-jnqhk8jepp82ouhjcoe886vhu4pcj5am.apps.googleusercontent.com',
			RC_API_KEY_IOS: process.env.RC_API_KEY_IOS,
			RC_API_KEY_ANDROID: process.env.RC_API_KEY_ANDROID,
			SUPERWALL_API_KEY: process.env.SUPERWALL_API_KEY,
			SUPERWALL_API_KEY_IOS: process.env.SUPERWALL_API_KEY_IOS,
			SUPERWALL_API_KEY_ANDROID: process.env.SUPERWALL_API_KEY_ANDROID,
			EXPO_PUBLIC_SIGN_API_BASE: process.env.EXPO_PUBLIC_SIGN_API_BASE || 'https://court-ai-api-git-main-courtaiapp-crypto.vercel.app',
			eas: {
				projectId: 'ce1f6e4f-1d8a-4e87-b608-7ebd5fa30c92',
			},
		},
	},
}; 