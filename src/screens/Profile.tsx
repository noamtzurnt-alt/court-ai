import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Image, TextInput, Alert } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAppStore } from '../store/useAppStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { useAuthStore } from '../store/useAuthStore';
import LogoHeader from '../components/LogoHeader';

export default function Profile() {
  const navigation = useNavigation<any>();
  const { profile, ageGroup, setAgeGroup, setPosition, setGoal, setHeightRange, setGender, createProfile, isPremium, userName: storeUserName, setUserName: setStoreUserName, userImage: storeUserImage, setUserImage: setStoreUserImage, loadUserData, saveUserData } = useAppStore();
  const { userStats, achievements, initialize } = useTrainingStore();
  const { isDarkMode } = useDarkModeStore();
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = React.useState(false);
  const [userName, setUserName] = React.useState(storeUserName || 'Basketball Profile');
  const [userImage, setUserImage] = React.useState<string | null>(storeUserImage);
  const [tempProfile, setTempProfile] = React.useState({
    ageGroup: ageGroup || '',
    position: profile?.position || '',
    goal: profile?.goal || '',
    height: profile?.heightRange || '',
    gender: 'Not specified'
  });
  const [forceUpdate, setForceUpdate] = React.useState(0);

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Profile');
    
    initialize();
    
    // Load user data from Firebase if user is logged in
    if (user?.uid) {
      loadUserData(user.uid);
    }
    
    // Create profile if it doesn't exist
    if (!profile) {
      createProfile();
    }
    
    // Update local state with store values
    setUserName(storeUserName || 'Your name');
    setUserImage(storeUserImage);
    
    return undefined;
  }, [initialize, profile, isPremium, navigation, storeUserName, storeUserImage, user?.uid, loadUserData]));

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

  // SVG Icon Components
  const FireIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color}/>
      <Path d="M12 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#FF6B35"/>
    </Svg>
  );

  const TrophyIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" stroke={color} strokeWidth="2"/>
      <Path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M4 11h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3z" stroke={color} strokeWidth="2"/>
      <Path d="M10 14v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const StarIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill={color}/>
    </Svg>
  );

  const ClockIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 6v6l4 2" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const TargetIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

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

  const SettingsIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2"/>
      <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const Header = () => (
    <LogoHeader 
      title="Your Profile"
      showBackButton={true}
      onBackPress={() => navigation.navigate('Settings')}
    />
  );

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

  const handleSave = () => {
    setAgeGroup(tempProfile.ageGroup as any);
    setPosition(tempProfile.position);
    setGoal(tempProfile.goal);
    setHeightRange(tempProfile.height);
    setGender(tempProfile.gender);
    setIsEditing(false);
    
    // Force re-render to update the plan
    setForceUpdate(prev => prev + 1);
    
    Alert.alert('Profile Updated', 'Your profile has been updated successfully! Your training plan will be recalculated based on your new preferences.');
  };

  const handleCancel = () => {
    setTempProfile({
      ageGroup: ageGroup || '',
      position: profile?.position || '',
      goal: profile?.goal || '',
      height: profile?.heightRange || '',
      gender: 'Not specified'
    });
    setIsEditing(false);
  };

  const pickImage = async () => {
    try {
      // Check if ImagePicker is available
      if (!ImagePicker || !ImagePicker.launchImageLibraryAsync) {
        Alert.alert('Image Picker Not Available', 'Please restart the app to use image picker functionality.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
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
      Alert.alert('Error', 'Failed to pick image. Please restart the app and try again.');
    }
  };

  const ProfileInfo = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <TouchableOpacity onPress={pickImage} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginRight: 16, position: 'relative' }}>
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
            {isEditing ? (
              <TextInput
                value={userName}
                onChangeText={async (text) => {
                  setUserName(text);
                  setStoreUserName(text);
                  // Save to Firebase
                  if (user?.uid) {
                    await saveUserData(user.uid);
                  }
                }}
                style={{ color: colors.text, fontWeight: '900', fontSize: 18, borderBottomWidth: 1, borderBottomColor: colors.border }}
                autoFocus
              />
            ) : (
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{userName}</Text>
            )}
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginTop: 2 }}>Your basketball journey</Text>
          </View>
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)} style={{ padding: 8 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 16 }}>✏️</Text>
          </TouchableOpacity>
        </View>

        {isEditing ? (
          <View>
            <View style={{ marginBottom: 16 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginBottom: 4 }}>Position</Text>
              <TextInput
                value={tempProfile.position}
                onChangeText={(text) => setTempProfile({...tempProfile, position: text})}
                style={{ borderBottomWidth: 1, borderBottomColor: '#E5E7EB', paddingVertical: 8, fontSize: 16 }}
                placeholder="e.g., Point Guard, Shooting Guard"
              />
            </View>

            <View style={{ marginBottom: 16 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginBottom: 4 }}>Age Group</Text>
              <TextInput
                value={tempProfile.ageGroup}
                onChangeText={(text) => setTempProfile({...tempProfile, ageGroup: text})}
                style={{ borderBottomWidth: 1, borderBottomColor: '#E5E7EB', paddingVertical: 8, fontSize: 16 }}
                placeholder="e.g., 16-18, 19-25"
              />
            </View>


            <View style={{ marginBottom: 20 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, marginBottom: 4 }}>Main Goal</Text>
              <TextInput
                value={tempProfile.goal}
                onChangeText={(text) => setTempProfile({...tempProfile, goal: text})}
                style={{ borderBottomWidth: 1, borderBottomColor: '#E5E7EB', paddingVertical: 8, fontSize: 16 }}
                placeholder="e.g., Improve shooting, Better defense"
              />
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity onPress={handleCancel} style={{ flex: 1, backgroundColor: colors.border, borderRadius: 8, padding: 12, marginRight: 8, alignItems: 'center' }}>
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} style={{ flex: 1, backgroundColor: colors.accent, borderRadius: 8, padding: 12, marginLeft: 8, alignItems: 'center' }}>
                <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '600' }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Position</Text>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{profile?.position || 'Not set'}</Text>
            </View>
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Age Group</Text>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{ageGroup || 'Not set'}</Text>
            </View>
            
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Main Goal</Text>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{profile?.goal || 'Not set'}</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );

  const StatsOverview = () => {
    // Get the user's training plan to show plan-specific stats
    const { generatePersonalizedPlan } = require('../utils/planEngine');
    const trainingPlan = generatePersonalizedPlan(profile);
    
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
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Your Stats</Text>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
          <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, marginRight: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, textAlign: 'center' }}>{userStats?.currentStreak || 0}</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center', marginTop: 4 }}>Day Streak</Text>
          </View>
          
          <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, marginHorizontal: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, textAlign: 'center' }}>{userStats?.totalWorkouts || 0}</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center', marginTop: 4 }}>Workouts</Text>
          </View>
          
          <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, marginLeft: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, textAlign: 'center' }}>{userStats?.level || 1}</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12, textAlign: 'center', marginTop: 4 }}>Level</Text>
          </View>
        </View>

        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Total Time</Text>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{Math.round((userStats?.totalTimeSpent || 0) / 60 * 10) / 10}h</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Total Points</Text>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{userStats?.totalPoints || 0}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Longest Streak</Text>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{userStats?.longestStreak || 0} days</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Weekly Plan</Text>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>{planStats.weeklyWorkouts} workouts</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Plan Adherence</Text>
            <Text allowFontScaling={false} style={{ color: colors.accent, fontWeight: '600', fontSize: 14 }}>{planStats.planAdherence}%</Text>
          </View>
        </View>
      </View>
    );
  };

  const Achievements = () => {
    const achievementIcons = {
      'week_streak': <FireIcon size={20} color={colors.accent} />,
      'month_streak': <TrophyIcon size={20} color={colors.accent} />,
      'first_10': <StarIcon size={20} color={colors.accent} />,
      'dedicated_50': <StarIcon size={20} color={colors.accent} />,
      '5_hours': <ClockIcon size={20} color={colors.accent} />,
      '20_hours': <TargetIcon size={20} color={colors.accent} />
    };

    const achievementTitles = {
      'week_streak': 'Week Streak',
      'month_streak': 'Month Streak',
      'first_10': 'First 10',
      'dedicated_50': 'Dedicated 50',
      '5_hours': '5 Hours',
      '20_hours': '20 Hours'
    };

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 40 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Achievements</Text>
        
        {userStats?.achievements && userStats.achievements.length > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {userStats.achievements.map((achievement, index) => (
              <View key={index} style={{ width: '48%', backgroundColor: colors.cardBackground, borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
                <Text allowFontScaling={false} style={{ fontSize: 32, textAlign: 'center', marginBottom: 8 }}>
                  {achievementIcons[achievement as keyof typeof achievementIcons] || '🏆'}
                </Text>
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 14, textAlign: 'center' }}>
                  {achievementTitles[achievement as keyof typeof achievementTitles] || achievement}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={{ backgroundColor: colors.cardBackground, borderRadius: 12, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, alignItems: 'center' }}>
            <TrophyIcon size={48} color={colors.accent} />
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 4 }}>No Achievements Yet</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, textAlign: 'center' }}>Complete workouts to unlock your first achievement!</Text>
          </View>
        )}
      </View>
    );
  };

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
        <ProfileInfo />
        
        <StatsOverview />
        <Achievements />
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
