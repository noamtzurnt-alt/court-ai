import React, { useState } from 'react';
import { View, Text, StatusBar, TouchableOpacity, ScrollView, Image, Dimensions } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDarkModeStore } from '../store/useDarkModeStore';
import LogoHeader from '../components/LogoHeader';

const { width } = Dimensions.get('window');

export default function Exercises() {
  const navigation = useNavigation<any>();
  const { isDarkMode } = useDarkModeStore();

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Exercises');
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
  const TargetIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2" fill={color}/>
    </Svg>
  );

  const BasketballIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" fill={color}/>
      <Path d="M12 2v20M2 12h20" stroke="#1A1A1A" strokeWidth="2"/>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="#1A1A1A" strokeWidth="1"/>
    </Svg>
  );

  const LightningIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill={color}/>
    </Svg>
  );

  const RefreshIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M23 4v6h-6" stroke={color} strokeWidth="2"/>
      <Path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const ShieldIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill={color}/>
    </Svg>
  );

  const MuscleIcon = ({ size = 24, color = colors.accent }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M17 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" stroke={color} strokeWidth="2"/>
      <Path d="M7 8H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" stroke={color} strokeWidth="2"/>
      <Path d="M12 2v20" stroke={color} strokeWidth="2"/>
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
      <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const Header = () => (
    <LogoHeader 
      title="Exercise Library"
      showBackButton={true}
      onBackPress={() => navigation.navigate('Home')}
    />
  );

  const ExerciseCategories = () => {
    const categories = [
      {
        id: 'improve_shooting',
        title: 'Shooting Mastery',
        description: 'Perfect your shooting form and accuracy',
        iconType: 'target',
        color: '#FEF3C7',
        exercises: [
          { name: 'Form Shooting', duration: '5 min', difficulty: 'Beginner' },
          { name: 'Free Throw Practice', duration: '10 min', difficulty: 'Beginner' },
          { name: 'Spot Shooting', duration: '15 min', difficulty: 'Intermediate' },
          { name: 'Game Speed Shooting', duration: '20 min', difficulty: 'Advanced' },
          { name: 'Three-Point Shooting', duration: '15 min', difficulty: 'Intermediate' }
        ]
      },
      {
        id: 'better_layups',
        title: 'Layup & Finishing',
        description: 'Master layups and finishing around the rim',
        iconType: 'basketball',
        color: '#F3E8FF',
        exercises: [
          { name: 'Right Hand Layups', duration: '8 min', difficulty: 'Beginner' },
          { name: 'Left Hand Layups', duration: '8 min', difficulty: 'Beginner' },
          { name: 'Reverse Layups', duration: '10 min', difficulty: 'Intermediate' },
          { name: 'Euro Step Layups', duration: '12 min', difficulty: 'Advanced' },
          { name: 'Floater Shots', duration: '10 min', difficulty: 'Intermediate' }
        ]
      },
      {
        id: 'develop_stepback',
        title: 'Stepback Jumper',
        description: 'Create space and master the stepback move',
        iconType: 'lightning',
        color: '#FEF2F2',
        exercises: [
          { name: 'Basic Stepback', duration: '10 min', difficulty: 'Intermediate' },
          { name: 'Stepback Three-Pointer', duration: '15 min', difficulty: 'Advanced' },
          { name: 'Stepback Mid-Range', duration: '12 min', difficulty: 'Intermediate' },
          { name: 'Stepback Combo', duration: '18 min', difficulty: 'Advanced' }
        ]
      },
      {
        id: 'improve_ball_handling',
        title: 'Ball Control',
        description: 'Improve your dribbling and ball handling skills',
        iconType: 'refresh',
        color: '#F0FDF4',
        exercises: [
          { name: 'Stationary Dribbling', duration: '5 min', difficulty: 'Beginner' },
          { name: 'Crossover Dribbles', duration: '8 min', difficulty: 'Beginner' },
          { name: 'Behind the Back', duration: '10 min', difficulty: 'Intermediate' },
          { name: 'Between the Legs', duration: '10 min', difficulty: 'Intermediate' },
          { name: 'Advanced Combos', duration: '15 min', difficulty: 'Advanced' }
        ]
      },
      {
        id: 'improve_defense',
        title: 'Defensive Skills',
        description: 'Develop your defensive fundamentals',
        iconType: 'shield',
        color: '#DBEAFE',
        exercises: [
          { name: 'Defensive Stance', duration: '5 min', difficulty: 'Beginner' },
          { name: 'Lateral Movement', duration: '8 min', difficulty: 'Beginner' },
          { name: 'Closeout Drills', duration: '10 min', difficulty: 'Intermediate' },
          { name: 'Help Defense', duration: '12 min', difficulty: 'Intermediate' },
          { name: 'On-Ball Defense', duration: '15 min', difficulty: 'Advanced' }
        ]
      },
      {
        id: 'become_more_athletic',
        title: 'Athletic Training',
        description: 'Build speed, agility, and athleticism',
        iconType: 'muscle',
        color: '#FEF3C7',
        exercises: [
          { name: 'Speed Ladder', duration: '10 min', difficulty: 'Beginner' },
          { name: 'Agility Cones', duration: '12 min', difficulty: 'Intermediate' },
          { name: 'Plyometric Jumps', duration: '15 min', difficulty: 'Advanced' },
          { name: 'Sprint Training', duration: '20 min', difficulty: 'Advanced' },
          { name: 'Balance Training', duration: '8 min', difficulty: 'Beginner' }
        ]
      }
    ];

    return (
      <View style={{ marginHorizontal: 24, marginBottom: 40 }}>
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20, marginBottom: 16 }}>Exercise Categories</Text>
        
        {categories.map((category, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => navigation.navigate('ExerciseCategory', { category })}
            style={{ 
              backgroundColor: colors.cardBackground, 
              borderRadius: 16, 
              padding: 20, 
              marginBottom: 16, 
              shadowColor: '#000', 
              shadowOffset: { width: 0, height: 2 }, 
              shadowOpacity: 0.1, 
              shadowRadius: 8, 
              elevation: 4 
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: category.color, alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>
                {category.iconType === 'target' && <TargetIcon size={32} color={colors.accent} />}
                {category.iconType === 'basketball' && <BasketballIcon size={32} color={colors.accent} />}
                {category.iconType === 'lightning' && <LightningIcon size={32} color={colors.accent} />}
                {category.iconType === 'refresh' && <RefreshIcon size={32} color={colors.accent} />}
                {category.iconType === 'shield' && <ShieldIcon size={32} color={colors.accent} />}
                {category.iconType === 'muscle' && <MuscleIcon size={32} color={colors.accent} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 4 }}>{category.title}</Text>
                <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 14 }}>{category.description}</Text>
              </View>
              <Text allowFontScaling={false} style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>→</Text>
            </View>
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text allowFontScaling={false} style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
                {category.exercises.length} exercises
              </Text>
              <Text allowFontScaling={false} style={{ color: colors.secondaryText, fontSize: 12 }}>
                Tap to view exercises
              </Text>
            </View>
          </TouchableOpacity>
        ))}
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

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      <Header />
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <ExerciseCategories />
      </ScrollView>
      
      <BottomNavigation />
    </View>
  );
}
