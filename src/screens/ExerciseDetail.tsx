import React, { useState, useEffect } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator, Alert } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import LogoHeader from '../components/LogoHeader';
import VideoPlayer from '../components/VideoPlayer';
import { getSignedVideoUrl } from '../utils/getSignedVideoUrl';

const { width } = Dimensions.get('window');

export default function ExerciseDetail() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { isDarkMode } = useDarkModeStore();
  const [loading, setLoading] = useState(false);
  const [exercise, setExercise] = useState<any>(null);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  
  const { exerciseData } = route.params || {};

  useFocusEffect(React.useCallback(() => {
    console.log('✅ ExerciseDetail');
    
    if (exerciseData) {
      setExercise(exerciseData);
      // חותמים URL לפי ה-path של התרגיל
      const path = exerciseData.videoPath || exerciseData.videoUrl; // תאימות לאחור
      if (path) {
        // ה-path כבר מכיל את videos/ אז לא צריך להוסיף
        getSignedVideoUrl(path)
          .then(({ url }) => setSignedUrl(url))
          .catch((e) => console.warn('sign failed', e));
      }
    }
    
    return undefined;
  }, [exerciseData]));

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

  // SVG Icons
  const ClockIcon = ({ size = 16, color = colors.secondaryText }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 6v6l4 2" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const StarIcon = ({ size = 16, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const TargetIcon = ({ size = 16, color = colors.accent }) => (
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
      <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const Header = () => (
    <LogoHeader 
      title={exercise?.title || 'Exercise'}
      showBackButton={true}
      onBackPress={() => navigation.goBack()}
    />
  );

  const ExerciseInfo = () => {
    if (!exercise) return null;

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        {/* Exercise Stats */}
        <View style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 16,
          padding: 20,
          marginBottom: 16,
          borderWidth: 2,
          borderColor: colors.accent
        }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '800', fontSize: 20 }}>
              {exercise.title}
            </Text>
            <View style={{
              backgroundColor: exercise.difficulty === 'Beginner' ? '#10B981' : 
                             exercise.difficulty === 'Intermediate' ? '#F59E0B' : '#EF4444',
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 6
            }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>
                {exercise.difficulty}
              </Text>
            </View>
          </View>
          
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, marginBottom: 16, lineHeight: 22 }}>
            {exercise.description}
          </Text>
          
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 20 }}>
              <ClockIcon size={16} color={colors.accent} />
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, fontWeight: '600', marginLeft: 6 }}>
                {exercise.duration}
              </Text>
            </View>
            
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <StarIcon size={16} color={colors.accent} />
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, fontWeight: '600', marginLeft: 6 }}>
                Exercise
              </Text>
            </View>
          </View>
        </View>

        {/* Instructions */}
        <View style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 16,
          padding: 20,
          borderWidth: 1,
          borderColor: colors.border
        }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '800', fontSize: 18, marginBottom: 12 }}>
            Instructions
          </Text>
          
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, lineHeight: 20 }}>
            Follow the video tutorial to learn the proper technique. Pay attention to form and take your time to master each movement.
          </Text>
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
          <PlanIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Your Plan</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ alignItems: 'center', flex: 1 }}>
          <SettingsIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Settings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 16 }}>
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 20, fontWeight: '600' }}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 16, marginTop: 16 }}>
          Loading exercise...
        </Text>
      </View>
    );
  }

  if (!exercise) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 16 }}>
          Exercise not found
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            backgroundColor: colors.accent,
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 8,
            marginTop: 16
          }}
        >
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 14, fontWeight: '600' }}>
            Go Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Video Player */}
        <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
          {signedUrl ? (
            <VideoPlayer
              videoUrl={signedUrl}
              thumbnail={exercise.thumbnail}
              title={exercise.title}
              onPlay={() => console.log('Video started')}
              onPause={() => console.log('Video paused')}
              onEnd={() => console.log('Video ended')}
            />
          ) : (
            <ActivityIndicator size="large" color={colors.accent} />
          )}
        </View>

        <ExerciseInfo />
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
