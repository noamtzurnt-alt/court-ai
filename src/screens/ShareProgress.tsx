import React, { useState, useRef } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Animated, Dimensions, Alert, Share, Image } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

interface ShareData {
  type: 'achievement' | 'workout' | 'streak' | 'progress' | 'milestone';
  title: string;
  description: string;
  stats?: {
    workouts?: number;
    streak?: number;
    points?: number;
    level?: number;
    timeSpent?: number;
  };
  achievement?: {
    name: string;
    icon: string;
    rarity: string;
    points: number;
  };
}

export default function ShareProgress() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { isDarkMode } = useDarkModeStore();
  const { userStats, workoutHistory } = useTrainingStore();
  const { profile } = useAppStore();

  const shareData: ShareData = route.params?.shareData || {
    type: 'progress',
    title: 'My Basketball Progress',
    description: 'Check out my amazing progress with Court AI!',
    stats: {
      workouts: userStats?.totalWorkouts || 0,
      streak: userStats?.currentStreak || 0,
      points: userStats?.totalPoints || 0,
      level: userStats?.level || 1,
      timeSpent: Math.floor((userStats?.totalTimeSpent || 0) / 60)
    }
  };

  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [customMessage, setCustomMessage] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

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
  const BasketballIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill={color}/>
      <Path d="M12 2v20M2 12h20" stroke="#1A1A1A" strokeWidth="1"/>
    </Svg>
  );

  const FireIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color}/>
      <Path d="M12 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#FF6B35"/>
    </Svg>
  );

  const StarIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill={color}/>
    </Svg>
  );

  const MuscleIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M17 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M7 8H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" stroke={color} strokeWidth="2"/>
      <Path d="M12 2v20" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const TargetIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const ShareIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" stroke={color} strokeWidth="2"/>
      <Path d="M16 6l-4-4-4 4" stroke={color} strokeWidth="2"/>
      <Path d="M12 2v13" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const getShareTemplates = () => {
    const templates = [
      {
        title: '🏀 Just completed another workout!',
        message: `I'm getting better every day with Court AI! ${shareData.stats?.workouts || 0} workouts completed! 💪`,
        emoji: <BasketballIcon size={20} color={colors.accent} />
      },
      {
        title: '🔥 Streak Update!',
        message: `I'm on fire! ${shareData.stats?.streak || 0} day streak and counting! 🔥 #CourtAI`,
        emoji: <FireIcon size={20} color={colors.accent} />
      },
      {
        title: '⭐ Level Up!',
        message: `Just reached level ${shareData.stats?.level || 1} in Court AI! ${shareData.stats?.points || 0} points earned! ⭐`,
        emoji: <StarIcon size={20} color={colors.accent} />
      },
      {
        title: '💪 Training Progress',
        message: `Spent ${shareData.stats?.timeSpent || 0} hours training with Court AI! Getting stronger every day! 💪`,
        emoji: <MuscleIcon size={20} color={colors.accent} />
      },
      {
        title: '🎯 Achievement Unlocked!',
        message: `Just earned "${shareData.achievement?.name || 'New Achievement'}" in Court AI! ${shareData.achievement?.points || 0} points! 🎯`,
        emoji: <TargetIcon size={20} color={colors.accent} />
      }
    ];

    return templates;
  };

  const getShareMessage = () => {
    const templates = getShareTemplates();
    const template = templates[selectedTemplate];
    return customMessage || template.message;
  };

  const shareToPlatform = async (platform: string) => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      const message = getShareMessage();
      const url = 'https://courtai.app'; // Your app URL
      
      let shareOptions = {
        message: `${message}\n\nDownload Court AI: ${url}`,
        title: 'Court AI Progress'
      };

      if (platform === 'native') {
        await Share.share(shareOptions);
      } else {
        // For specific platforms, you can customize the message
        await Share.share(shareOptions);
      }

      // Track sharing event
      console.log(`Shared to ${platform}:`, message);
      
      Alert.alert('Shared!', 'Your progress has been shared successfully!');
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Error', 'Failed to share. Please try again.');
    }
  };

  const Header = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Share Progress</Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const ProgressCard = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Your Progress</Text>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14 }}>Total Workouts</Text>
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
            {shareData.stats?.workouts || 0}
          </Text>
        </View>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14 }}>Current Streak</Text>
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
            {shareData.stats?.streak || 0} days
          </Text>
        </View>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14 }}>Total Points</Text>
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
            {shareData.stats?.points || 0}
          </Text>
        </View>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14 }}>Level</Text>
          <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>
            {shareData.stats?.level || 1}
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const TemplateSelector = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Choose Template</Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {getShareTemplates().map((template, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                setSelectedTemplate(index);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={{
                backgroundColor: selectedTemplate === index ? colors.accent : colors.border,
                borderRadius: 12,
                padding: 16,
                minWidth: 120,
                alignItems: 'center'
              }}
            >
              <Text allowFontScaling={false} style={{ fontSize: 24, marginBottom: 8 }}>{template.emoji}</Text>
              <Text allowFontScaling={false} style={{ 
                color: selectedTemplate === index ? '#1A1A1A' : colors.text, 
                fontSize: 12, 
                fontWeight: '600',
                textAlign: 'center'
              }}>
                {template.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </Animated.View>
  );

  const MessagePreview = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Message Preview</Text>
      
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, lineHeight: 20 }}>
          {getShareMessage()}
        </Text>
        
        <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
            Download Court AI: https://courtai.app
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const PlatformSelector = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Share To</Text>
      
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {[
          { name: 'native', label: 'Share', icon: <ShareIcon size={20} color={colors.accent} />, color: colors.accent },
          { name: 'instagram', label: 'Instagram', icon: '📷', color: '#E4405F' },
          { name: 'twitter', label: 'Twitter', icon: '🐦', color: '#1DA1F2' },
          { name: 'facebook', label: 'Facebook', icon: '👥', color: '#1877F2' },
          { name: 'whatsapp', label: 'WhatsApp', icon: '💬', color: '#25D366' },
          { name: 'telegram', label: 'Telegram', icon: '✈️', color: '#0088CC' }
        ].map((platform) => (
          <TouchableOpacity
            key={platform.name}
            onPress={() => {
              setSelectedPlatform(platform.name);
              shareToPlatform(platform.name);
            }}
            style={{
              backgroundColor: platform.color,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              minWidth: 100
            }}
          >
            <Text allowFontScaling={false} style={{ fontSize: 16, marginRight: 8 }}>{platform.icon}</Text>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>
              {platform.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );

  const QuickShare = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 40,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }}
    >
      <TouchableOpacity
        onPress={() => shareToPlatform('native')}
        style={{
          backgroundColor: colors.accent,
          borderRadius: 12,
          padding: 20,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8
        }}
      >
        <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 18 }}>
          Share My Progress
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <ProgressCard />
        <TemplateSelector />
        <MessagePreview />
        <PlatformSelector />
        <QuickShare />
      </ScrollView>
    </View>
  );
}
