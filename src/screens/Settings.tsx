import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Switch, TextInput, Alert, Linking, Platform, Image } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { deleteUser } from 'firebase/auth';
import { firebaseAuth, db } from '../utils/firebase';
import { collection, query, where, getDocs, writeBatch, doc, deleteDoc } from 'firebase/firestore';
import * as ImagePicker from 'expo-image-picker';
import * as StoreReview from 'expo-store-review';
import { notificationService } from '../utils/notifications';
import Constants from 'expo-constants';
import { Svg, Path, Circle, Rect, Line } from 'react-native-svg';

export default function Settings() {
  const navigation = useNavigation<any>();
  const { user, signOutUser } = useAuthStore();
  const { 
    profile, 
    isPremium, 
    notificationsEnabled, 
    notificationHour, 
    notificationMinute,
    setNotificationsEnabled,
    userName: storeUserName, 
    setUserName: setStoreUserName, 
    userImage: storeUserImage, 
    setUserImage: setStoreUserImage, 
    loadUserData, 
    saveUserData 
  } = useAppStore();
  const { userStats } = useTrainingStore();
  const { isDarkMode, setDarkMode } = useDarkModeStore();
  const [isEditingName, setIsEditingName] = React.useState(false);
  const [userName, setUserName] = React.useState(storeUserName || user?.displayName || 'Your name');
  const [userImage, setUserImage] = React.useState(storeUserImage);

  useFocusEffect(React.useCallback(() => {
    // Update local state with store values (no Firebase calls)
    setUserName(storeUserName || 'Your name');
    setUserImage(storeUserImage);
    return undefined;
  }, [storeUserName, storeUserImage]));

  const handleToggleTrainingReminders = async (value: boolean) => {
    // Update preference first so UI feels instant
    setNotificationsEnabled(value);

    if (!isPremium) {
      // Training reminders are a premium feature
      Alert.alert(
        'Premium feature',
        'Daily training reminders are available for premium members.'
      );
      return;
    }

    try {
      if (value) {
        // Enable daily reminder at the stored time
        await notificationService.initialize();
        await notificationService.scheduleDailyReminder(notificationHour, notificationMinute);
        console.log('✅ Training reminders enabled');
      } else {
        // Disable only training reminders (keep trial reminders)
        await notificationService.cancelTrainingReminders();
        console.log('✅ Training reminders disabled');
      }
    } catch (error) {
      console.error('Error toggling training reminders:', error);
    }
  };



  const getThemeColors = () => {
    return isDarkMode ? {
      background: '#1A1A1A',
      cardBackground: '#2A2A2A',
      text: '#FFFFFF',
      secondaryText: '#B8860B',
      border: '#404040',
      accent: '#D4AF37',
      accentSecondary: '#F59E0B'
    } : {
      background: '#1A1A1A',
      cardBackground: '#2A2A2A',
      text: '#FFFFFF',
      secondaryText: '#B8860B',
      border: '#404040',
      accent: '#D4AF37',
      accentSecondary: '#F59E0B'
    };
  };

  const colors = getThemeColors();

  const getDayName = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()];
  };

  const Header = () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ marginRight: 16 }}>
        <Text allowFontScaling={false} style={{ fontSize: 24, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>Settings</Text>
    </View>
  );

  const handleEditName = () => {
    Alert.prompt(
      'Edit Name',
      'Enter your name:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Save',
          onPress: async (newName?: string) => {
            if (newName && newName.trim()) {
              setUserName(newName.trim());
              setStoreUserName(newName.trim());
              // Save to Firebase
              if (user?.uid) {
                await saveUserData(user.uid);
              }
            }
          },
        },
      ],
      'plain-text',
      userName
    );
  };

  const handleImagePicker = async () => {
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera roll is required!');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setUserImage(imageUri);
        setStoreUserImage(imageUri);
        // Save to Firebase
        if (user?.uid) {
          await saveUserData(user.uid);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleContactUs = () => {
    const email = 'Courtaiapp@gmail.com';
    const subject = 'Court AI Support';
    const body = 'Hello, I need help with...';
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    Linking.openURL(url);
  };

  const handleRateApp = async () => {
    try {
      // אם המכשיר תומך בפופ־אפ דירוג בתוך האפליקציה
      const hasAction = await (StoreReview as any).hasAction?.();

      if (hasAction) {
        await StoreReview.requestReview();
        return;
      }
    } catch (error) {
      console.warn('StoreReview error, falling back to store URL', error);
    }

    // fallback – לפתוח את עמוד האפליקציה בחנות
    const url =
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/app/id6753168199'
        : 'https://play.google.com/store/apps/details?id=com.noamtzur.courtai';

    Linking.openURL(url);
  };

  const handleTermsOfService = () => {
    Linking.openURL('https://www.courtai.live/terms');
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://www.courtai.live/privacy');
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            try {
              await signOutUser();
              // Reset app store to clear user data
              useAppStore.getState().reset();
              navigation.replace('Main');
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
      // Reset app store to clear user data
      useAppStore.getState().reset();
      navigation.replace('Main');
    } catch (error) {
      Alert.alert('Error', 'Failed to sign out. Please try again.');
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Account', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Starting account deletion process...');
              
              // Delete remote Firestore data first
              const authUser = firebaseAuth.currentUser;
              const uid = authUser?.uid;
              if (uid) {
                console.log('Deleting Firestore data for uid:', uid);
                const batch = writeBatch(db);
                // Delete user document
                batch.delete(doc(db, 'users', uid));
                // Delete workouts owned by user
                const workoutsSnap = await getDocs(query(collection(db, 'workouts'), where('userId', '==', uid)));
                workoutsSnap.forEach(d => batch.delete(d.ref));
                // Delete drill progress owned by user
                const drillsSnap = await getDocs(query(collection(db, 'drillProgress'), where('userId', '==', uid)));
                drillsSnap.forEach(d => batch.delete(d.ref));
                await batch.commit();
                console.log('✅ Firestore user data deleted');
              }

              // Attempt to delete Firebase Auth user (may require recent login)
              if (firebaseAuth.currentUser) {
                try {
                  console.log('Attempting to delete Firebase Auth user...');
                  await deleteUser(firebaseAuth.currentUser);
                  console.log('✅ Firebase Auth user deleted');
                } catch (firebaseError: any) {
                  if (firebaseError?.code === 'auth/requires-recent-login') {
                    // Silent fallback: keep data deletion only, no extra alert to user
                    console.warn('Delete requires recent login. Proceeding with data deletion only.');
                  } else {
                    console.warn('Auth delete failed:', firebaseError?.message);
                  }
                }
              }

              // Clear local data and sign out
              console.log('Clearing all local data...');
              useAppStore.getState().reset();
              useTrainingStore.getState().reset();
              console.log('Signing out user...');
              await signOutUser();

              navigation.replace('Main');
              Alert.alert('Success', 'Your account data has been removed.');
            } catch (error: any) {
              console.error('Delete account error:', error);
              
              // Even if there's an error, we've already cleared local data
              // So we should still sign out and navigate
              try {
                await signOutUser();
                navigation.replace('Main');
                Alert.alert('Success', 'Your local data has been deleted. Some data may still exist on our servers.');
              } catch (signOutError) {
                console.error('Sign out error:', signOutError);
                navigation.replace('Main');
                Alert.alert('Partial Success', 'Your local data has been deleted. Please restart the app to complete the process.');
              }
            }
          }
        }
      ]
    );
  };

  const ProfileSection = () => {
    // Get the user's training plan to show plan-specific stats
    const { generatePersonalizedPlan } = require('../utils/planEngine');
    const trainingPlan = profile ? generatePersonalizedPlan(profile) : null;
    
    const getPlanStats = () => {
      if (!trainingPlan || !trainingPlan.weeklySchedule) {
        return { weeklyWorkouts: 0, planAdherence: 0 };
      }
      
      const workoutDays = trainingPlan.weeklySchedule.filter((day: any) => day.type === 'workout').length;
      const weeksCompleted = Math.floor((userStats?.totalWorkouts || 0) / workoutDays);
      const planAdherence = Math.min(Math.round((weeksCompleted / 4) * 100), 100); // 4 weeks = 100%
      
      return { weeklyWorkouts: workoutDays, planAdherence };
    };
    
    const planStats = getPlanStats();
    
    return (
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: colors.accent }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <TouchableOpacity onPress={handleImagePicker} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginRight: 16, position: 'relative' }}>
              {userImage ? (
                <Image source={{ uri: userImage }} style={{ width: 60, height: 60, borderRadius: 30 }} />
              ) : (
                <Text allowFontScaling={false} style={{ fontSize: 24 }}>👤</Text>
              )}
              {/* Plus icon - always visible */}
              <View style={{ position: 'absolute', bottom: -2, right: -2, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}>
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600' }}>+</Text>
              </View>
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{userName}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginTop: 2 }}>{user?.email || 'user@email.com'}</Text>
            </View>
            <TouchableOpacity onPress={handleEditName} style={{ marginLeft: 8 }}>
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <Path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M18.5 2.5C18.8978 2.10218 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10218 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10218 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            </TouchableOpacity>
          </View>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{userStats?.currentStreak || 0}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Days Streak</Text>
            </View>
            <View style={{ width: 1, height: 30, backgroundColor: colors.border }} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{userStats?.totalWorkouts || 0}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Sessions</Text>
            </View>
            <View style={{ width: 1, height: 30, backgroundColor: colors.border }} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{getDayName()}</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Day</Text>
            </View>
          </View>
          
          {/* Weekly Plan removed as requested */}
        </View>
      </View>
    );
  };

  const SettingsItem = ({ icon, title, subtitle, onPress, rightElement, showArrow = true }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
    showArrow?: boolean;
  }) => (
    <TouchableOpacity onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20 }}>
      <View style={{ marginRight: 16, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 16 }}>{title}</Text>
        {subtitle && <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginTop: 2 }}>{subtitle}</Text>}
      </View>
      {rightElement || (showArrow && <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16 }}>›</Text>)}
    </TouchableOpacity>
  );

  const SettingsSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={{ marginBottom: 24 }}>
      <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, fontWeight: '600', marginHorizontal: 24, marginBottom: 8, textTransform: 'uppercase' }}>
        {title}
      </Text>
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
        {children}
      </View>
    </View>
  );

  // SVG Icon Components for consistent navigation
  const HomeIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke={color} strokeWidth="2"/>
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const ChartIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 20V10" stroke={color} strokeWidth="2"/>
      <Path d="M12 20V4" stroke={color} strokeWidth="2"/>
      <Path d="M6 20v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const PlanIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={color} strokeWidth="2"/>
      <Path d="M14 2v6h6" stroke={color} strokeWidth="2"/>
      <Path d="M16 13H8" stroke={color} strokeWidth="2"/>
      <Path d="M16 17H8" stroke={color} strokeWidth="2"/>
      <Path d="M10 9H8" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const SettingsIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2"/>
      <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const BottomNavigation = () => (
    <View style={{ backgroundColor: colors.cardBackground, paddingHorizontal: 24, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ alignItems: 'center', flex: 1 }}>
          <HomeIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Progress')} style={{ alignItems: 'center', flex: 1 }}>
          <ChartIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Progress</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('YourPlan')} style={{ alignItems: 'center', flex: 1 }}>
          <PlanIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Your Plan</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={{ alignItems: 'center', flex: 1 }}>
          <SettingsIcon size={20} color={colors.accent} />
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Settings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Training')} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 16 }}>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 20, fontWeight: '600' }}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <ProfileSection />
        

        <SettingsSection title="Account">
          <SettingsItem
            icon={
              <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <Path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M20.59 22C20.59 18.13 16.74 15 12 15C7.26 15 3.41 18.13 3.41 22" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            }
            title="Edit Profile"
            subtitle="Update your personal information"
            onPress={() => navigation.navigate('Profile')}
          />
          <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 20 }} />
          <SettingsItem
            icon={
              <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <Path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M16 17L21 12L16 7" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M21 12H9" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            }
            title="Sign Out"
            subtitle="Sign out of your account"
            onPress={handleLogout}
          />
        </SettingsSection>

        <SettingsSection title="Notifications">
          <SettingsItem
            icon={
              <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M13.73 21a2 2 0 0 1-3.46 0" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            }
            title="Training reminders"
            subtitle={isPremium ? "Gentle daily reminders to keep you on track" : "Available for premium members"}
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleTrainingReminders}
              />
            }
            showArrow={false}
          />
        </SettingsSection>

        <SettingsSection title="Support">
          <SettingsItem
            icon={
              <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <Path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M22 6L12 13L2 6" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            }
            title="Contact Us"
            onPress={handleContactUs}
          />
          <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 20 }} />
          <SettingsItem
            icon={
              <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <Path d="M12 2L15.09 8.26L22 9L17 14L18.18 21L12 17.77L5.82 21L7 14L2 9L8.91 8.26L12 2Z" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            }
            title="Rate App"
            onPress={handleRateApp}
          />
        </SettingsSection>

        <SettingsSection title="About">
          <SettingsItem
            icon={
              <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <Path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M14 2V8H20" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M16 13H8" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M16 17H8" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M10 9H8" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            }
            title="Terms of Service"
            onPress={handleTermsOfService}
          />
          <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 20 }} />
          <SettingsItem
            icon={
              <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <Path d="M12 22S2 18 2 12V5L12 2L22 5V12C22 18 12 22 12 22Z" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M9 12L11 14L15 10" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            }
            title="Privacy Policy"
            onPress={handlePrivacyPolicy}
          />
          <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 20 }} />
          <SettingsItem
            icon={
              <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <Circle cx="12" cy="12" r="10" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M12 16V12" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <Path d="M12 8H12.01" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            }
            title="App Version"
            subtitle={Constants.expoConfig?.version || "1.0.0"}
            showArrow={false}
          />
        </SettingsSection>

        <View style={{ marginHorizontal: 24, marginBottom: 40 }}>
          <TouchableOpacity 
            onPress={handleDeleteAccount} 
            style={{ 
              backgroundColor: colors.cardBackground, 
              borderRadius: 12, 
              padding: 16, 
              alignItems: 'center',
              borderWidth: 2,
              borderColor: '#DC2626' 
            }}
          >
            <Text allowFontScaling={false} style={{ color: '#DC2626', fontWeight: '800', fontSize: 16 }}>Delete Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
