import React, { useState, useRef } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Animated, Dimensions, Image } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

interface DrillData {
  name: string;
  duration: number;
  sets?: number;
  reps?: number;
  instructions: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipment: string[];
  restTime?: number;
  tips: string[];
  commonMistakes: string[];
  videoUrl?: string;
  imageUrl?: string;
}

export default function DrillDetails() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { isDarkMode } = useDarkModeStore();

  const drillData: DrillData = route.params?.drillData || {
    name: 'Form Shooting',
    duration: 300,
    sets: 3,
    reps: 10,
    instructions: 'Focus on perfect shooting form. Start close to the basket and gradually move back. Keep your elbow in, follow through, and maintain consistent arc.',
    difficulty: 'beginner',
    equipment: ['basketball'],
    restTime: 60,
    tips: [
      'Keep your shooting elbow aligned with the basket',
      'Follow through with your wrist snapping down',
      'Maintain consistent arc on every shot',
      'Start close and gradually increase distance'
    ],
    commonMistakes: [
      'Not following through completely',
      'Inconsistent arc on shots',
      'Rushing the shooting motion',
      'Not using legs for power'
    ]
  };

  const [activeTab, setActiveTab] = useState<'instructions' | 'tips' | 'mistakes'>('instructions');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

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

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return '#10B981';
      case 'intermediate': return '#F59E0B';
      case 'advanced': return '#EF4444';
      default: return colors.accent;
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const Header = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Drill Details</Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const DrillHeader = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
      <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24, marginBottom: 8 }}>
          {drillData.name}
        </Text>
        
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ 
            backgroundColor: getDifficultyColor(drillData.difficulty), 
            paddingHorizontal: 12, 
            paddingVertical: 4, 
            borderRadius: 12,
            marginRight: 12
          }}>
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' }}>
              {drillData.difficulty}
            </Text>
          </View>
          
          <View style={{ backgroundColor: colors.border, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 12, fontWeight: '600' }}>
              {formatDuration(drillData.duration)}
            </Text>
          </View>
        </View>

        {drillData.sets && drillData.reps && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginRight: 8 }}>Sets:</Text>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>{drillData.sets}</Text>
            <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, marginLeft: 16, marginRight: 8 }}>Reps:</Text>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>{drillData.reps}</Text>
          </View>
        )}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {drillData.equipment.map((item, index) => (
            <View key={index} style={{ backgroundColor: colors.accent, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 }}>
              <Text style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '600' }}>{item}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  const TabNavigation = () => (
    <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', backgroundColor: colors.border, borderRadius: 12, padding: 4 }}>
        {[
          { key: 'instructions', label: 'Instructions' },
          { key: 'tips', label: 'Tips' },
          { key: 'mistakes', label: 'Mistakes' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => {
              setActiveTab(tab.key as any);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={{
              flex: 1,
              backgroundColor: activeTab === tab.key ? colors.accent : 'transparent',
              borderRadius: 8,
              paddingVertical: 12,
              alignItems: 'center'
            }}
          >
            <Text style={{ 
              color: activeTab === tab.key ? '#1A1A1A' : colors.text, 
              fontWeight: '600', 
              fontSize: 14 
            }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const InstructionsContent = () => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 12 }}>
            How to Perform
          </Text>
          <Text style={{ color: colors.text, fontSize: 14, lineHeight: 22 }}>
            {drillData.instructions}
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const TipsContent = () => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 16 }}>
            Pro Tips
          </Text>
          {drillData.tips.map((tip, index) => (
            <View key={index} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 2 }}>
                <Text style={{ color: '#1A1A1A', fontSize: 12, fontWeight: '700' }}>💡</Text>
              </View>
              <Text style={{ color: colors.text, fontSize: 14, flex: 1, lineHeight: 20 }}>
                {tip}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );

  const MistakesContent = () => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <View style={{ marginHorizontal: 24, marginBottom: 24 }}>
        <View style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 16 }}>
            Common Mistakes to Avoid
          </Text>
          {drillData.commonMistakes.map((mistake, index) => (
            <View key={index} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 2 }}>
                <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>⚠️</Text>
              </View>
              <Text style={{ color: colors.text, fontSize: 14, flex: 1, lineHeight: 20 }}>
                {mistake}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );

  const StartButton = () => {
    // Check if this drill is part of the user's plan
    const isFromPlan = route.params?.isFromPlan || false;
    
    return (
      <View style={{ marginHorizontal: 24, marginBottom: 40 }}>
        {isFromPlan && (
          <View style={{ 
            backgroundColor: colors.accent + '20', 
            borderRadius: 12, 
            padding: 12, 
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.accent
          }}>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600', textAlign: 'center' }}>
              🎯 This drill is part of your training plan
            </Text>
          </View>
        )}
        
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            navigation.navigate('WorkoutTimer', { 
              drillData,
              isFromPlan 
            });
          }}
          style={{
            backgroundColor: colors.accent,
            borderRadius: 12,
            padding: 16,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: colors.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8
          }}
        >
          <Text style={{ color: '#1A1A1A', fontWeight: '700', fontSize: 18 }}>
            {isFromPlan ? 'Start Planned Drill' : 'Start This Drill'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'instructions':
        return <InstructionsContent />;
      case 'tips':
        return <TipsContent />;
      case 'mistakes':
        return <MistakesContent />;
      default:
        return <InstructionsContent />;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      <DrillHeader />
      <TabNavigation />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {renderContent()}
        <StartButton />
      </ScrollView>
    </View>
  );
}
