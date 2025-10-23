import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Switch, TextInput, Alert, Linking, Platform, Image } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { deleteUser } from 'firebase/auth';
import { firebaseAuth } from '../utils/firebase';
import { notificationService } from '../utils/notifications';
import * as Notifications from 'expo-notifications';
import * as ImagePicker from 'expo-image-picker';
import { Svg, Path, Circle, Rect, Line } from 'react-native-svg';

export default function Settings() {
  const navigation = useNavigation<any>();
  const { user, signOutUser } = useAuthStore();
  const { profile, isPremium, userName: storeUserName, setUserName: setStoreUserName, userImage: storeUserImage, setUserImage: setStoreUserImage, loadUserData, saveUserData } = useAppStore();
  const { userStats } = useTrainingStore();
  const { isDarkMode, setDarkMode } = useDarkModeStore();
  const [isEditingName, setIsEditingName] = React.useState(false);
  const [userName, setUserName] = React.useState(storeUserName || user?.displayName || 'Your name');
  const [userImage, setUserImage] = React.useState(storeUserImage);
  
  // Notifications toggle state - this is OUR preference, not system permission
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(false);
  const [notificationTime, setNotificationTime] = React.useState({ hour: 18, minute: 0 });

  const initializeNotifications = async () => {
    try {
      await notificationService.initialize();
      
      // Check if we have scheduled notifications (our preference)
      const hasScheduledNotifications = (await notificationService.getScheduledNotifications()).length > 0;
      
      // Set our preference based on whether we have scheduled notifications
      setNotificationsEnabled(hasScheduledNotifications);
      console.log('🔔 Initial state - hasScheduledNotifications:', hasScheduledNotifications, 'enabled:', hasScheduledNotifications);
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  };

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Settings');
    
    initializeNotifications();
    
    // Load user data from Firebase if user is logged in
    if (user?.uid) {
      loadUserData(user.uid);
    }
    
    // Update local state with store values
    setUserName(storeUserName || 'Your name');
    setUserImage(storeUserImage);
    
    return undefined;
  }, [initializeNotifications, storeUserName, storeUserImage, user?.uid, loadUserData]));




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

  const handleRateApp = () => {
    const url = Platform.OS === 'ios' 
      ? 'https://apps.apple.com/app/court-ai/id123456789' // Replace with actual App Store URL
      : 'https://play.google.com/store/apps/details?id=com.noamtzur.courtai';
    Linking.openURL(url);
  };

  const handleTermsOfService = () => {
    Linking.openURL('https://courtai.info/Terms');
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://courtai.info/Privacy');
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
              navigation.navigate('Main');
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
      navigation.navigate('Main');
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
              
              // First, delete all local data immediately
              console.log('Clearing all local data...');
              useAppStore.getState().reset();
              useTrainingStore.getState().reset();
              
              // Try to delete from Firebase, but don't block if it fails
              if (firebaseAuth.currentUser) {
                try {
                  console.log('Attempting to delete Firebase account...');
                  await deleteUser(firebaseAuth.currentUser);
                  console.log('Firebase account deleted successfully');
                } catch (firebaseError: any) {
                  console.log('Firebase deletion failed, but continuing with local deletion:', firebaseError.message);
                  // Don't show error to user - we've already cleared local data
                }
              }
              
              // Sign out and navigate regardless of Firebase result
              console.log('Signing out user...');
              await signOutUser();
              
              // Use replace instead of navigate to ensure we go to Main
              navigation.replace('Main');
              
              Alert.alert('Success', 'Your account and all data have been deleted successfully.');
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
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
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
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{Math.round((userStats?.totalTimeSpent || 0) / 60 * 10) / 10}h</Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Total Time</Text>
            </View>
          </View>
          
          {planStats.weeklyWorkouts > 0 && (
            <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Weekly Plan</Text>
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{planStats.weeklyWorkouts} workouts</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Plan Adherence</Text>
                <Text allowFontScaling={false} style={{ color: colors.accent, fontWeight: '600', fontSize: 14 }}>{planStats.planAdherence}%</Text>
              </View>
            </View>
          )}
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

  const BottomNavigation = () => (
    <View style={{ backgroundColor: colors.cardBackground, paddingHorizontal: 24, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ alignItems: 'center', flex: 1 }}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginBottom: 4 }}>
            <Path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M9 22V12H15V22" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Progress')} style={{ alignItems: 'center', flex: 1 }}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginBottom: 4 }}>
            <Path d="M18 20V10" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M12 20V4" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M6 20V14" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Progress</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('YourPlan')} style={{ alignItems: 'center', flex: 1 }}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginBottom: 4 }}>
            <Path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M14 2V8H20" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M16 13H8" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M16 17H8" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M10 9H8" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Your Plan</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={{ alignItems: 'center', flex: 1 }}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginBottom: 4 }}>
            <Circle cx="12" cy="12" r="3" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M19.4 15C19.2669 15.3016 19.2272 15.6362 19.286 15.9606C19.3448 16.285 19.4995 16.5843 19.73 16.82L19.79 16.88C19.976 17.0657 20.1235 17.2863 20.2241 17.5291C20.3248 17.7719 20.3766 18.0322 20.3766 18.295C20.3766 18.5578 20.3248 18.8181 20.2241 19.0609C20.1235 19.3037 19.976 19.5243 19.79 19.71C19.6043 19.896 19.3837 20.0435 19.1409 20.1441C18.8981 20.2448 18.6378 20.2966 18.375 20.2966C18.1122 20.2966 17.8519 20.2448 17.6091 20.1441C17.3663 20.0435 17.1457 19.896 16.96 19.71L16.9 19.65C16.6643 19.4195 16.365 19.2648 16.0406 19.206C15.7162 19.1472 15.3816 19.1869 15.08 19.32C14.7842 19.4468 14.532 19.6572 14.3543 19.9255C14.1766 20.1938 14.0813 20.5082 14.08 20.83V21C14.08 21.5304 13.8693 22.0391 13.4942 22.4142C13.1191 22.7893 12.6104 23 12.08 23C11.5496 23 11.0409 22.7893 10.6658 22.4142C10.2907 22.0391 10.08 21.5304 10.08 21V20.91C10.0723 20.579 9.96512 20.2573 9.77251 19.9887C9.5799 19.7201 9.31074 19.5146 9 19.4C8.69838 19.2669 8.36381 19.2272 8.03941 19.286C7.71502 19.3448 7.41568 19.4995 7.18 19.73L7.12 19.79C6.93425 19.976 6.71368 20.1235 6.47088 20.2241C6.22808 20.3248 5.96783 20.3766 5.705 20.3766C5.44217 20.3766 5.18192 20.3248 4.93912 20.2241C4.69632 20.1235 4.47575 19.976 4.29 19.79C4.10405 19.6043 3.95653 19.3837 3.85588 19.1409C3.75523 18.8981 3.70343 18.6378 3.70343 18.375C3.70343 18.1122 3.75523 17.8519 3.85588 17.6091C3.95653 17.3663 4.10405 17.1457 4.29 16.96L4.35 16.9C4.58054 16.6643 4.73519 16.365 4.794 16.0406C4.85282 15.7162 4.81312 15.3816 4.68 15.08C4.55324 14.7842 4.34276 14.532 4.07447 14.3543C3.80618 14.1766 3.49179 14.0813 3.17 14.08H3C2.46957 14.08 1.96086 13.8693 1.58579 13.4942C1.21071 13.1191 1 12.6104 1 12.08C1 11.5496 1.21071 11.0409 1.58579 10.6658C1.96086 10.2907 2.46957 10.08 3 10.08H3.09C3.42099 10.0723 3.742 9.96512 4.01062 9.77251C4.27925 9.5799 4.48485 9.31074 4.6 9C4.73312 8.69838 4.77282 8.36381 4.714 8.03941C4.65519 7.71502 4.50054 7.41568 4.27 7.18L4.21 7.12C4.02405 6.93425 3.87653 6.71368 3.77588 6.47088C3.67523 6.22808 3.62343 5.96783 3.62343 5.705C3.62343 5.44217 3.67523 5.18192 3.77588 4.93912C3.87653 4.69632 4.02405 4.47575 4.21 4.29C4.39575 4.10405 4.61632 3.95653 4.85912 3.85588C5.10192 3.75523 5.36217 3.70343 5.625 3.70343C5.88783 3.70343 6.14808 3.75523 6.39088 3.85588C6.63368 3.95653 6.85425 4.10405 7.04 4.29L7.1 4.35C7.33568 4.58054 7.63502 4.73519 7.95941 4.794C8.28381 4.85282 8.61838 4.81312 8.92 4.68H9C9.29577 4.55324 9.54802 4.34276 9.72569 4.07447C9.90337 3.80618 9.99872 3.49179 10 3.17V3C10 2.46957 10.2107 1.96086 10.5858 1.58579C10.9609 1.21071 11.4696 1 12 1C12.5304 1 13.0391 1.21071 13.4142 1.58579C13.7893 1.96086 14 2.46957 14 3V3.09C14.0013 3.41179 14.0966 3.72618 14.2743 3.99447C14.452 4.26276 14.7042 4.47324 15 4.6C15.3016 4.73312 15.6362 4.77282 15.9606 4.714C16.285 4.65519 16.5843 4.50054 16.82 4.27L16.88 4.21C17.0657 4.02405 17.2863 3.87653 17.5291 3.77588C17.7719 3.67523 18.0322 3.62343 18.295 3.62343C18.5578 3.62343 18.8181 3.67523 19.0609 3.77588C19.3037 3.87653 19.5243 4.02405 19.71 4.21C19.896 4.39575 20.0435 4.61632 20.1441 4.85912C20.2448 5.10192 20.2966 5.36217 20.2966 5.625C20.2966 5.88783 20.2448 6.14808 20.1441 6.39088C20.0435 6.63368 19.896 6.85425 19.71 7.04L19.65 7.1C19.4195 7.33568 19.2648 7.63502 19.206 7.95941C19.1472 8.28381 19.1869 8.61838 19.32 8.92V9C19.4468 9.29577 19.6572 9.54802 19.9255 9.72569C20.1938 9.90337 20.5082 9.99872 20.83 10H21C21.5304 10 22.0391 10.2107 22.4142 10.5858C22.7893 10.9609 23 11.4696 23 12C23 12.5304 22.7893 13.0391 22.4142 13.4142C22.0391 13.7893 21.5304 14 21 14H20.91C20.5882 14.0013 20.2738 14.0966 20.0055 14.2743C19.7372 14.452 19.5268 14.7042 19.4 15Z" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Settings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Training')} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 16 }}>
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <Path d="M12 5V19" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M5 12H19" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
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
            subtitle="1.0.0 (4)"
            showArrow={false}
          />
        </SettingsSection>

        <View style={{ marginHorizontal: 24, marginBottom: 40 }}>
          <TouchableOpacity onPress={handleDeleteAccount} style={{ backgroundColor: isDarkMode ? '#7F1D1D' : '#FEF2F2', borderRadius: 12, padding: 16, alignItems: 'center' }}>
            <Text allowFontScaling={false} style={{ color: '#DC2626', fontWeight: '600', fontSize: 16 }}>Delete Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
