import React, { useState, useEffect } from 'react';
import { View, Text, Image } from 'react-native';
import { useDarkModeStore } from '../store/useDarkModeStore';

interface LogoHeaderProps {
  title: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightElement?: React.ReactNode;
}

export default function LogoHeader({ title, showBackButton = false, onBackPress, rightElement }: LogoHeaderProps) {
  const { isDarkMode } = useDarkModeStore();
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const colors = {
    background: '#1A1A1A',
    cardBackground: '#2A2A2A',
    text: '#FFFFFF',
    secondaryText: '#B8860B',
    border: '#404040',
    accent: '#D4AF37',
    accentSecondary: '#F59E0B'
  };

  // Preload the image immediately when component mounts
  useEffect(() => {
    setImageLoaded(true);
  }, []);

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {showBackButton && (
          <Text 
            onPress={onBackPress}
            allowFontScaling={false}
            style={{ fontSize: 18, color: colors.text, marginRight: 12 }}
          >
            ←
          </Text>
        )}
        <Image 
          source={require('../../assets/ball_small.png')} 
          style={{ width: 32, height: 32, marginRight: 8 }} 
          resizeMode="contain"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(true)}
        />
        <Text allowFontScaling={false} style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{title}</Text>
      </View>
      {rightElement}
    </View>
  );
}
