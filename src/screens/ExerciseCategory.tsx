import React, { useState, useEffect } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator, Alert } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import LogoHeader from '../components/LogoHeader';
import { getExercisesForCategory, getExerciseVideoPath, getExerciseThumbnailPath } from '../utils/videoConfig';
import { Image as ExpoImage } from 'expo-image';

const { width } = Dimensions.get('window');

export default function ExerciseCategory() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { isDarkMode } = useDarkModeStore();
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState<any[]>([]);
  
  const { category } = route.params || {};

  useFocusEffect(React.useCallback(() => {
    console.log('✅ ExerciseCategory');
    
    if (category) {
      loadExercises();
    }
    
    return undefined;
  }, [category]));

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
  const PlayIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M8 5v14l11-7z" fill={color}/>
    </Svg>
  );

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
    // Slightly taller viewBox so השיניים של הגלגל לא נחתכות בקצה
    <Svg width={size} height={size} viewBox="0 -2 24 28" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2"/>
      <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const loadExercises = async () => {
    setLoading(true);
    try {
      // Get exercises from video config
      const exercisesData = getExercisesForCategory(category.id);
      
      // Add video paths to exercises
      const exercisesWithPaths = exercisesData.map(exercise => ({
        ...exercise,
        videoPath: getExerciseVideoPath(exercise),         // 'shooting/form-shooting.mp4'
        thumbnailPath: getExerciseThumbnailPath(exercise), // לא חובה כרגע
      }));
      
      setExercises(exercisesWithPaths);
    } catch (error) {
      Alert.alert('Error', 'Failed to load exercises');
    } finally {
      setLoading(false);
    }
  };


  const Header = () => (
    <LogoHeader 
      title={category?.title || 'Exercise Category'}
      showBackButton={true}
      onBackPress={() => navigation.goBack()}
    />
  );

  const buildThumbUri = (exercise: any) => {
      const path = exercise?.thumbnailPath || exercise?.thumbnail;
      if (!path) return null;
      if (typeof path === 'string' && (path.startsWith('http://') || path.startsWith('https://'))) return path;
      // Derive base from video URL if available
      const v: string = exercise?.videoPath || '';
      const split = v.split('/videos/');
      const base = split.length > 1 ? split[0] : 'https://pub-c25e1e01af3142cc8f1185f80697e357.r2.dev';
      return `${base}/thumbnails/${path}`;
    };

  // Prefetch thumbnails once per category load for smoother UX
  useEffect(() => {
    if (!exercises || exercises.length === 0) return;
    const thumbUris = exercises
      .map(ex => buildThumbUri(ex))
      .filter((u): u is string => !!u);
    const videoUrls = exercises
      .map(ex => ex?.videoPath as string | undefined)
      .filter(
        (u): u is string =>
          !!u && (u.startsWith('http://') || u.startsWith('https://'))
      );

    if (thumbUris.length === 0 && videoUrls.length === 0) return;

    // Best-effort prefetch into disk/memory cache
    thumbUris.forEach(uri => {
      try {
        // expo-image supports prefetch(uri) to warm cache
        (ExpoImage as any).prefetch?.(uri);
      } catch {}
    });

    // Light-touch video prefetch: warm up HTTP cache for first bytes of each video
    // so that first play per session ירגיש פחות "קר".
    videoUrls.forEach(url => {
      try {
        fetch(url, {
          method: 'GET',
          // small range so we לא מורידים את כל הווידאו ברקע
          headers: { Range: 'bytes=0-2047' },
        }).catch(() => {});
      } catch {}
    });
  }, [exercises]);

  const ExerciseCard = ({ exercise }: { exercise: any }) => {
    const thumbUri = buildThumbUri(exercise);
    return (
    <TouchableOpacity
      onPress={() => {
        navigation.navigate('ExerciseDetail', { exerciseData: exercise });
      }}
      style={{
        backgroundColor: colors.cardBackground,
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        borderWidth: 2,
        borderColor: colors.accent
      }}
    >
      {/* Video Thumbnail */}
      <View style={{
        height: 200,
        backgroundColor: colors.border,
        borderTopLeftRadius: 14,
        borderTopRightRadius: 14,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative'
      }}>
        {thumbUri ? (
          <ExpoImage
            source={{ uri: thumbUri }}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
            contentFit="cover"
            cachePolicy="disk"
            transition={200}
          />
        ) : (
          <ExpoImage
            source={require('../../assets/icon.png')}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, opacity: 0.9 }}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        )}
        {/* Center play glyph */}
        <View style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: 'rgba(0,0,0,0.45)',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <PlayIcon size={18} color={'#FFFFFF'} />
        </View>
        
        {/* Duration Badge */}
        <View style={{
          position: 'absolute',
          top: 12,
          right: 12,
          backgroundColor: 'rgba(0,0,0,0.7)',
          borderRadius: 12,
          paddingHorizontal: 8,
          paddingVertical: 4,
          flexDirection: 'row',
          alignItems: 'center'
        }}>
          <ClockIcon size={12} color="#FFFFFF" />
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 12, marginLeft: 4, fontWeight: '600' }}>
            {exercise.duration}
          </Text>
        </View>
      </View>

      {/* Exercise Info */}
      <View style={{ padding: 16 }}>
        <View style={{ marginBottom: 8 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '800', fontSize: 18, marginBottom: 8 }}>
            {exercise.title}
          </Text>
          <View style={{ alignSelf: 'flex-start' }}>
            <View style={{
              backgroundColor: exercise.difficulty === 'Beginner' ? '#10B981' : 
                             exercise.difficulty === 'Intermediate' ? '#F59E0B' : 
                             exercise.difficulty === 'Advanced' ? '#EF4444' : '#F59E0B',
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 5
            }}>
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>
                {exercise.difficulty}
              </Text>
            </View>
          </View>
        </View>
        
        <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginBottom: 12, lineHeight: 20 }}>
          {exercise.description}
        </Text>
        
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <StarIcon size={16} color={colors.accent} />
            <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 14, fontWeight: '600', marginLeft: 4 }}>
              Start Exercise
            </Text>
          </View>
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>
            →
          </Text>
        </View>
      </View>
    </TouchableOpacity>
    );
  };

  const BottomNavigation = () => (
    <View style={{ backgroundColor: colors.cardBackground, paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ alignItems: 'center', width: 70 }}>
          <HomeIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Progress')} style={{ alignItems: 'center', width: 70 }}>
          <ChartIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Progress</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('YourPlan')} style={{ alignItems: 'center', width: 70 }}>
          <PlanIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Your Plan</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ alignItems: 'center', width: 70 }}>
          <SettingsIcon size={20} color={colors.secondaryText} />
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 8 }}>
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
          Loading exercises...
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ marginHorizontal: 24, marginBottom: 40 }}>
          {/* Category Header */}
          <View style={{ marginBottom: 24 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8 }}>
              {category?.title}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 16, lineHeight: 22 }}>
              {category?.description}
            </Text>
          </View>

          {/* Exercises List */}
          {exercises.map((exercise, index) => (
            <ExerciseCard key={exercise.id || index} exercise={exercise} />
          ))}
        </View>
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
