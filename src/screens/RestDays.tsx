import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Alert } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { useDarkModeStore } from '../store/useDarkModeStore';

export default function RestDays() {
  const navigation = useNavigation<any>();
  const { restDays, setRestDays } = useAppStore();
  const { isDarkMode } = useDarkModeStore();

  useFocusEffect(React.useCallback(() => {
    console.log('✅ RestDays');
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
  const LightbulbIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1z" fill={color}/>
      <Path d="M12 2C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" fill={color}/>
    </Svg>
  );

  const Header = () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 16 }}>
        <Text allowFontScaling={false} style={{ fontSize: 24, color: colors.text }}>←</Text>
      </TouchableOpacity>
      <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 24 }}>Rest Days</Text>
    </View>
  );

  const DaySelector = ({ dayNumber, dayName, isSelected, onToggle }: {
    dayNumber: number;
    dayName: string;
    isSelected: boolean;
    onToggle: () => void;
  }) => (
    <TouchableOpacity
      onPress={onToggle}
      style={{
        backgroundColor: isSelected ? '#EF4444' : colors.cardBackground,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: isSelected ? '#EF4444' : colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: 20, marginRight: 12 }}>
          {isSelected ? '😴' : '🏃'}
        </Text>
        <View>
          <Text allowFontScaling={false} style={{ 
            color: isSelected ? '#FFFFFF' : colors.text, 
            fontWeight: '600', 
            fontSize: 16 
          }}>
            {dayName}
          </Text>
          <Text allowFontScaling={false} style={{ 
            color: isSelected ? '#FFFFFF' : colors.secondaryText, 
            fontSize: 12 
          }}>
            {isSelected ? 'Rest Day' : 'Workout Day'}
          </Text>
        </View>
      </View>
      <View style={{
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: isSelected ? '#FFFFFF' : 'transparent',
        borderWidth: 2,
        borderColor: isSelected ? '#FFFFFF' : colors.border,
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {isSelected && <Text allowFontScaling={false} style={{ color: '#EF4444', fontSize: 16, fontWeight: '600' }}>✓</Text>}
      </View>
    </TouchableOpacity>
  );

  const toggleRestDay = (dayNumber: number) => {
    const newRestDays = restDays.includes(dayNumber)
      ? restDays.filter(day => day !== dayNumber)
      : [...restDays, dayNumber];
    
    setRestDays(newRestDays);
  };

  const getWorkoutDaysCount = () => {
    return 7 - restDays.length;
  };

  const getRecommendation = () => {
    const workoutDays = getWorkoutDaysCount();
    
    // Get the user's training plan to provide personalized recommendations
    const { generatePersonalizedPlan } = require('../utils/planEngine');
    const userProfile = useAppStore.getState().profile;
    const trainingPlan = userProfile ? generatePersonalizedPlan(userProfile) : null;
    
    if (trainingPlan && trainingPlan.weeklySchedule) {
      const planWorkoutDays = trainingPlan.weeklySchedule.filter((day: any) => day.type === 'workout').length;
      
      if (workoutDays === planWorkoutDays) {
        return "Perfect! This matches your personalized training plan.";
      } else if (workoutDays > planWorkoutDays) {
        return `Your plan recommends ${planWorkoutDays} workout days. Consider reducing to match your plan.`;
      } else {
        return `Your plan recommends ${planWorkoutDays} workout days. You can handle more workouts.`;
      }
    }
    
    // Fallback to general recommendations
    if (workoutDays >= 6) return "High intensity! Consider adding a rest day.";
    if (workoutDays >= 4) return "Good balance! This schedule looks sustainable.";
    if (workoutDays >= 2) return "Light schedule. You can handle more workouts.";
    return "Very light schedule. Consider reducing rest days.";
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
          <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '700', fontSize: 18, marginBottom: 8 }}>
            Choose Your Rest Days
          </Text>
          <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14, lineHeight: 20 }}>
            Select which days of the week you want to rest. You'll have {getWorkoutDaysCount()} workout days per week.
          </Text>
        </View>

        <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
          <DaySelector
            dayNumber={0}
            dayName="Sunday"
            isSelected={restDays.includes(0)}
            onToggle={() => toggleRestDay(0)}
          />
          <DaySelector
            dayNumber={1}
            dayName="Monday"
            isSelected={restDays.includes(1)}
            onToggle={() => toggleRestDay(1)}
          />
          <DaySelector
            dayNumber={2}
            dayName="Tuesday"
            isSelected={restDays.includes(2)}
            onToggle={() => toggleRestDay(2)}
          />
          <DaySelector
            dayNumber={3}
            dayName="Wednesday"
            isSelected={restDays.includes(3)}
            onToggle={() => toggleRestDay(3)}
          />
          <DaySelector
            dayNumber={4}
            dayName="Thursday"
            isSelected={restDays.includes(4)}
            onToggle={() => toggleRestDay(4)}
          />
          <DaySelector
            dayNumber={5}
            dayName="Friday"
            isSelected={restDays.includes(5)}
            onToggle={() => toggleRestDay(5)}
          />
          <DaySelector
            dayNumber={6}
            dayName="Saturday"
            isSelected={restDays.includes(6)}
            onToggle={() => toggleRestDay(6)}
          />
        </View>

        <View style={{ 
          backgroundColor: colors.cardBackground, 
          borderRadius: 16, 
          padding: 20, 
          marginHorizontal: 24, 
          marginBottom: 24,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <LightbulbIcon size={24} color={colors.accent} />
            <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '600', fontSize: 16 }}>
              Schedule Summary
            </Text>
          </View>
          
          <View style={{ marginBottom: 16 }}>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, marginBottom: 4 }}>
              Workout Days: {getWorkoutDaysCount()}
            </Text>
            <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, marginBottom: 4 }}>
              Rest Days: {restDays.length}
            </Text>
          </View>
          
          <View style={{ 
            backgroundColor: '#3B82F6' + '20',
            padding: 12,
            borderRadius: 8,
            borderLeftWidth: 4,
            borderLeftColor: '#3B82F6'
          }}>
            <Text allowFontScaling={false} style={{ color: '#3B82F6', fontSize: 14, fontWeight: '500' }}>
              {getRecommendation()}
            </Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: 24, marginBottom: 40 }}>
          <TouchableOpacity
            onPress={() => {
              Alert.alert(
                'Rest Days Saved',
                `Your schedule has been updated with ${getWorkoutDaysCount()} workout days and ${restDays.length} rest days.`,
                [{ text: 'OK', onPress: () => navigation.goBack() }]
              );
            }}
            style={{
              backgroundColor: colors.accent,
              borderRadius: 12,
              padding: 16,
              alignItems: 'center'
            }}
          >
            <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '600', fontSize: 16 }}>
              Save Schedule
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
