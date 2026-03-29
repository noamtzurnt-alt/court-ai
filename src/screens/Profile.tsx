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
  const { userStats, initialize, workoutHistory } = useTrainingStore();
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
  const userNameInputRef = React.useRef<TextInput | null>(null);
  const profileScrollRef = React.useRef<ScrollView | null>(null);

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Profile');
    
    // Sync local state from store only when not editing (avoid keyboard flicker)
    if (!isEditing) {
      setUserName(storeUserName || 'Your name');
      setUserImage(storeUserImage);
    }
    
    return undefined;
  }, [storeUserName, storeUserImage, isEditing]));

  // Update tempProfile when profile data is loaded
  React.useEffect(() => {
    if (profile) {
      setTempProfile({
        ageGroup: ageGroup || '',
        position: profile.position || '',
        goal: profile.goal || '',
        height: profile.heightRange || '',
        gender: 'Not specified'
      });
    }
  }, [profile, ageGroup]);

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

  // SVG Icon Components (only those used in this screen)
  const TargetIconTiny = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const BasketballIconTiny = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 2v20M2 12h20" stroke={color} strokeWidth="1.5"/>
    </Svg>
  );

  const LightningIconTiny = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M13 2L3 14h8l-2 8 12-14h-8l2-6z" fill={color}/>
    </Svg>
  );

  const ShieldIconTiny = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2l9 4v6c0 5.5-3.9 10.7-9 12-5.1-1.3-9-6.5-9-12V6l9-4z" fill={color}/>
    </Svg>
  );

  const MuscleIconTiny = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 14c2 0 3-1 4-3s2-3 4-3 3 1 4 3 2 3 4 3v3c-2 0-3-1-4-3s-2-3-4-3-3 1-4 3-2 3-4 3v-3z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const renderGoalIcon = (goal?: string) => {
    switch (goal) {
      case 'improve_shooting':
        return <TargetIconTiny size={20} color={colors.accent} />;
      case 'better_layups':
      case 'improve_ball_handling':
        return <BasketballIconTiny size={20} color={colors.accent} />;
      case 'develop_stepback':
        return <LightningIconTiny size={20} color={colors.accent} />;
      case 'improve_defense':
        return <ShieldIconTiny size={20} color={colors.accent} />;
      case 'become_more_athletic':
        return <MuscleIconTiny size={20} color={colors.accent} />;
      default:
        return <TargetIconTiny size={20} color={colors.accent} />;
    }
  };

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

  const commitUserName = React.useCallback(async () => {
    const trimmed = (userName || '').trim();
    if (trimmed && trimmed !== (storeUserName || '')) {
      setStoreUserName(trimmed);
      if (user?.uid) {
        await saveUserData(user.uid);
      }
    }
  }, [userName, storeUserName, setStoreUserName, saveUserData, user?.uid]);

  const beginEditingName = React.useCallback(() => {
    setIsEditing(true);
    // Ensure input is visible and focused like Settings
    requestAnimationFrame(() => {
      try { profileScrollRef.current?.scrollTo({ y: 0, animated: true }); } catch {}
      try { userNameInputRef.current?.focus(); } catch {}
    });
  }, []);

  const renderProfileInfo = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: colors.accent }}>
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
                ref={userNameInputRef}
                value={userName}
                onChangeText={(text) => {
                  setUserName(text);
                }}
                onBlur={commitUserName}
                onSubmitEditing={commitUserName}
                returnKeyType="done"
                blurOnSubmit={true}
                autoCorrect={false}
                style={{ color: colors.text, fontWeight: '900', fontSize: 18, borderBottomWidth: 1, borderBottomColor: colors.border }}
                autoFocus
              />
            ) : (
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{userName}</Text>
            )}
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginTop: 2 }}>
              Keep going - small daily wins become big results.
            </Text>
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: isPremium ? '#16A34A33' : '#64748B33', marginRight: 8 }}>
                <Text allowFontScaling={false} style={{ color: isPremium ? '#16A34A' : '#94A3B8', fontWeight: '700', fontSize: 12 }}>
                  {isPremium ? 'Premium' : 'Free Plan'}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity onPress={async () => {
            if (isEditing) {
              await commitUserName();
              setIsEditing(false);
            } else {
              beginEditingName();
            }
          }} style={{ padding: 8 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 16 }}>✏️</Text>
          </TouchableOpacity>
        </View>

        {/* Note: while editing, we keep this section minimal (name only). */}
      </View>
    </View>
  );

  const ProfileOverview = () => {
    const goalTitle = (goal: string | undefined) => {
      switch (goal) {
        case 'improve_shooting': return 'Improve Shooting';
        case 'better_layups': return 'Better Layups';
        case 'develop_stepback': return 'Develop Stepback';
        case 'improve_ball_handling': return 'Improve Ball Handling';
        case 'improve_defense': return 'Improve Defense';
        case 'become_more_athletic': return 'More Athletic';
        default: return goal || 'Not set';
      }
    };

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Your Profile Overview</Text>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: colors.accent }}>
          {/* Main goal badge */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accent + '33', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                {renderGoalIcon(profile?.goal)}
              </View>
              <View>
                <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Main Goal</Text>
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{goalTitle(profile?.goal)}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('YourPlan', { openGoalSelector: true })} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.accent }}>
              <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800' }}>Change</Text>
            </TouchableOpacity>
          </View>

          {/* Identity + preferences grid */}
          <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Email</Text>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{user?.email || '—'}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Position</Text>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{profile?.position || 'Not set'}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Age Group</Text>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{ageGroup || 'Not set'}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>Days / Week</Text>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{profile?.commitmentPerWeek || 'Not set'}</Text>
            </View>
          {/* Removed Last Workout row as requested */}
          </View>

          {/* Quick actions */}
          <View style={{ flexDirection: 'row', marginTop: 16 }}>
            <TouchableOpacity onPress={beginEditingName} style={{ flex: 1, backgroundColor: colors.border, borderRadius: 12, padding: 12, alignItems: 'center', marginRight: 8 }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700' }}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('YourPlan', { openGoalSelector: true })} style={{ flex: 1, backgroundColor: colors.accent, borderRadius: 12, padding: 12, alignItems: 'center', marginLeft: 8 }}>
              <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800' }}>Update Plan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const RecentActivity = () => {
    const lastWorkout = workoutHistory && workoutHistory.length > 0 ? workoutHistory[0] : null;
    return (
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 2, borderColor: colors.accent }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 12 }}>Recent Activity</Text>
          {lastWorkout ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.border, borderRadius: 10, padding: 12 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent, marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{lastWorkout.title || 'Workout'}</Text>
                <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
                  {new Date(lastWorkout.completedAt).toLocaleDateString()} • {Math.floor((lastWorkout.duration || 0))} min
                </Text>
              </View>
            </View>
          ) : (
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>No recent workouts</Text>
          )}
        </View>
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
      
      <ScrollView ref={profileScrollRef} style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {renderProfileInfo()}
        <ProfileOverview />
        <RecentActivity />
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
