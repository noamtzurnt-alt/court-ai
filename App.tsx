import React, { useEffect } from 'react';
import { Image, I18nManager } from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';
import './src/i18n/index';
import { notificationService } from './src/utils/notifications';
import * as WebBrowser from 'expo-web-browser';
import { configureRevenueCat } from './src/utils/purchases';
import { configureSuperwall } from './src/utils/superwall';

export default function App() {
	useEffect(() => {
		// Force LTR layout and disable RTL
		I18nManager.allowRTL(false);
		I18nManager.forceRTL(false);
		
		WebBrowser.maybeCompleteAuthSession();
		(async () => {
			await notificationService.initialize();
			await configureRevenueCat();
			await configureSuperwall();
			
			// Preload the logo image to avoid loading delays
			try {
				// Force load the small logo into memory immediately
				const logoSource = require('./assets/ball_small.png');
				console.log('Logo source loaded:', logoSource);
			} catch (error) {
				console.log('Logo preload error:', error);
			}
		})();
	}, []);

	return <RootNavigator />;
}
