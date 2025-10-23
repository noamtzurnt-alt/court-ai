import React, { useState, useRef } from 'react';
import { View, Text, StatusBar, TouchableOpacity, Animated, Dimensions, Alert, Share, ScrollView } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

interface AchievementShareData {
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  unlockedAt: Date;
}

export default function ShareAchievement() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { isDarkMode } = useDarkModeStore();

  const achievementData: AchievementShareData = route.params?.achievement || {
    name: 'First Steps',
    description: 'Complete your first workout',
    icon: '🎯',
    rarity: 'common',
    points: 50,
    unlockedAt: new Date()
  };

  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [customMessage, setCustomMessage] = useState('');

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      )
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

  const TargetIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const MuscleIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M17 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M7 8H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" stroke={color} strokeWidth="2"/>
      <Path d="M12 2v20" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const FireIcon = ({ size = 20, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color}/>
      <Path d="M12 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#FF6B35"/>
    </Svg>
  );

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return '#10B981';
      case 'rare': return '#3B82F6';
      case 'epic': return '#8B5CF6';
      case 'legendary': return '#F59E0B';
      default: return colors.accent;
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return '🥉';
      case 'rare': return '🥈';
      case 'epic': return '🥇';
      case 'legendary': return '👑';
      default: return <TrophyIcon size={20} color={colors.accent} />;
    }
  };

  const getShareTemplates = () => {
    const templates = [
      {
        title: '🏆 Achievement Unlocked!',
        message: `Just earned "${achievementData.name}" in Court AI! ${achievementData.points} points earned! 🏆`,
        emoji: '🏆'
      },
      {
        title: '⭐ New Achievement!',
        message: `I'm getting better every day! Just unlocked "${achievementData.name}" in Court AI! ⭐`,
        emoji: '⭐'
      },
      {
        title: '🎯 Goal Achieved!',
        message: `Mission accomplished! Earned "${achievementData.name}" and ${achievementData.points} points! 🎯`,
        emoji: '🎯'
      },
      {
        title: '💪 Progress Update!',
        message: `Building my basketball skills with Court AI! Just earned "${achievementData.name}"! 💪`,
        emoji: '💪'
      },
      {
        title: '🔥 On Fire!',
        message: `I'm on fire! Just unlocked "${achievementData.name}" in Court AI! 🔥`,
        emoji: '🔥'
      }
    ];

    return templates;
  };

  const getShareMessage = () => {
    const templates = getShareTemplates();
    const template = templates[selectedTemplate];
    return customMessage || template.message;
  };

  const shareAchievement = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      const message = getShareMessage();
      const url = 'https://courtai.app';
      
      await Share.share({
        message: `${message}\n\nDownload Court AI: ${url}`,
        title: 'Court AI Achievement'
      });

      console.log('Achievement shared:', achievementData.name);
      Alert.alert('Shared!', 'Your achievement has been shared successfully!');
    } catch (error) {
      console.error('Error sharing achievement:', error);
      Alert.alert('Error', 'Failed to share. Please try again.');
    }
  };

  const Header = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Share Achievement</Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const AchievementCard = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }]
      }}
    >
      <View style={{ 
        backgroundColor: colors.cardBackground, 
        borderRadius: 20, 
        padding: 24, 
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8
      }}>
        <Animated.View
          style={{
            transform: [
              {
                rotate: rotateAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          }}
        >
          <Text allowFontScaling={false} style={{ fontSize: 64, marginBottom: 16 }}>{achievementData.icon}</Text>
        </Animated.View>
        
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8, textAlign: 'center' }}>
          {achievementData.name}
        </Text>
        
        <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginBottom: 16, textAlign: 'center' }}>
          {achievementData.description}
        </Text>
        
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ 
            backgroundColor: getRarityColor(achievementData.rarity), 
            paddingHorizontal: 12, 
            paddingVertical: 6, 
            borderRadius: 12,
            marginRight: 12
          }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>
              {getRarityIcon(achievementData.rarity)} {achievementData.rarity.toUpperCase()}
            </Text>
          </View>
          
          <View style={{ backgroundColor: colors.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600' }}>
              {achievementData.points} pts
            </Text>
          </View>
        </View>
        
        <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
          Unlocked {achievementData.unlockedAt.toLocaleDateString()}
        </Text>
      </View>
    </Animated.View>
  );

  const TemplateSelector = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim
      }}
    >
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Choose Message</Text>
      
      <View style={{ gap: 12 }}>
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
              flexDirection: 'row',
              alignItems: 'center'
            }}
          >
            <Text allowFontScaling={false} style={{ fontSize: 24, marginRight: 12 }}>{template.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text allowFontScaling={false} style={{ 
                color: selectedTemplate === index ? '#1A1A1A' : colors.text, 
                fontSize: 14, 
                fontWeight: '600',
                marginBottom: 4
              }}>
                {template.title}
              </Text>
              <Text allowFontScaling={false} style={{ 
                color: selectedTemplate === index ? '#1A1A1A' : colors.secondaryText, 
                fontSize: 12 
              }}>
                {template.message}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );

  const MessagePreview = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 24,
        opacity: fadeAnim
      }}
    >
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16 }}>Preview</Text>
      
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, lineHeight: 20, marginBottom: 12 }}>
          {getShareMessage()}
        </Text>
        
        <View style={{ paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
            Download Court AI: https://courtai.app
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const ShareButton = () => (
    <Animated.View 
      style={{ 
        marginHorizontal: 24, 
        marginBottom: 40,
        opacity: fadeAnim
      }}
    >
      <TouchableOpacity
        onPress={shareAchievement}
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
          Share Achievement
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <AchievementCard />
        <TemplateSelector />
        <MessagePreview />
        <ShareButton />
      </ScrollView>
    </View>
  );
}
