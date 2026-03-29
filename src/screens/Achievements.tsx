import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import { useTrainingStore } from '../store/useTrainingStore';
import { useAppStore } from '../store/useAppStore';

export default function Achievements() {
  const navigation = useNavigation<any>();
  const { isDarkMode } = useDarkModeStore();
  const { userStats } = useTrainingStore();
  const { profile } = useAppStore();

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Achievements');
    return undefined;
  }, []));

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
  const FireIcon = ({ size = 40, color = "#FFFFFF" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color}/>
      <Path d="M12 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#FF6B35"/>
    </Svg>
  );

  const BasketballIcon = ({ size = 18, color = "#1A1A1A" }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" fill={color}/>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke={color} strokeWidth="1" fill="none"/>
      <Path d="M12 2v20M2 12h20" stroke={color} strokeWidth="1"/>
      <Path d="M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" stroke={color} strokeWidth="1"/>
    </Svg>
  );

  const getCurrentStreak = () => {
    return userStats?.currentStreak || 0;
  };

  const getStreakCalendar = () => {
    const today = new Date();
    const calendar = [];
    
    // Get the last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      const dayName = dayNames[date.getDay()];
      
      // Check if this day had a workout (simplified logic)
      const hasWorkout = i === 0; // Today always has workout for demo
      
      calendar.push({
        day: dayName,
        hasWorkout,
        isToday: i === 0
      });
    }
    
    return calendar;
  };

  const Header = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 18, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Streak</Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const StreakModal = () => {
    const currentStreak = getCurrentStreak();
    const calendar = getStreakCalendar();
    
    return (
      <View style={{ 
        flex: 1, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        justifyContent: 'center', 
        alignItems: 'center',
        paddingHorizontal: 24
      }}>
        <View style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 16,
          padding: 24,
          width: '100%',
          maxWidth: 400,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 12,
          elevation: 8
        }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ 
                width: 32, 
                height: 32, 
                borderRadius: 16, 
                backgroundColor: colors.accent, 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: 12
              }}>
                <BasketballIcon size={18} color="#1A1A1A" />
              </View>
              <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>Court AI</Text>
            </View>
            <View style={{ 
              backgroundColor: '#F59E0B', 
              borderRadius: 15, 
              paddingHorizontal: 12, 
              paddingVertical: 6, 
              flexDirection: 'row', 
              alignItems: 'center' 
            }}>
              <FireIcon size={16} color="#FFFFFF" />
              <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14, marginLeft: 4 }}>
                {currentStreak}
              </Text>
            </View>
          </View>

          {/* Streak Visual */}
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <View style={{ 
              width: 100, 
              height: 100, 
              borderRadius: 50, 
              backgroundColor: '#F59E0B',
              alignItems: 'center', 
              justifyContent: 'center',
              shadowColor: '#F59E0B',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
              marginBottom: 16
            }}>
              <FireIcon size={50} color="#FFFFFF" />
            </View>
            
            <Text allowFontScaling={false} style={{ color: '#F59E0B', fontWeight: '900', fontSize: 28, marginBottom: 8 }}>
              {currentStreak} Day streak
            </Text>
            
            {/* Calendar */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 16 }}>
              {calendar.map((day, index) => (
                <View key={index} style={{ 
                  width: 32, 
                  height: 32, 
                  borderRadius: 16, 
                  backgroundColor: day.hasWorkout ? '#F59E0B' : colors.border,
                  alignItems: 'center', 
                  justifyContent: 'center',
                  marginHorizontal: 2
                }}>
                  <Text allowFontScaling={false} style={{ 
                    color: day.hasWorkout ? '#FFFFFF' : colors.secondaryText, 
                    fontWeight: '600', 
                    fontSize: 12 
                  }}>
                    {day.hasWorkout ? '✓' : day.day}
                  </Text>
                </View>
              ))}
            </View>
            
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 16, textAlign: 'center', lineHeight: 22 }}>
              You're on fire! Every day matters for hitting your goal!
            </Text>
          </View>

          {/* Action Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              backgroundColor: '#1A1A1A',
              borderRadius: 12,
              paddingVertical: 16,
              alignItems: 'center'
            }}
          >
            <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>
              Continue
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <StreakModal />
  );
}
