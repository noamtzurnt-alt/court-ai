import React from 'react';
import { I18nManager } from 'react-native';
import { View, StatusBar, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Svg, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

// Progress bar component
const ProgressBar = ({ progress }: { progress: number }) => (
  <View style={{ 
    position: 'absolute', 
    top: 78, 
    left: 72, 
    right: 40, 
    height: 2, 
    backgroundColor: '#404040',
    zIndex: 20,
    borderRadius: 1
  }}>
    <View style={{ 
      height: '100%', 
      backgroundColor: '#D4AF37', 
      width: `${progress}%`,
      shadowColor: '#D4AF37',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 1,
      elevation: 1,
      borderRadius: 1
    }} />
  </View>
);

export default function Rate() {
  const navigation = useNavigation<any>();

  useFocusEffect(React.useCallback(() => {
    console.log('✅ Rate');
    return undefined;
  }, []));

  const HeaderBack = () => (
    <TouchableOpacity onPress={() => navigation.navigate('Thunks')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 60, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 0, alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16, color: '#FFFFFF' }}>←</Text>
    </TouchableOpacity>
  );

  const Laurel = ({ flip = false }: { flip?: boolean }) => (
    <Svg width={36} height={18} viewBox="0 0 36 18" style={{ transform: [{ scaleX: flip ? -1 : 1 }] }}>
      <Path d="M2 16 C10 10, 14 8, 20 2" stroke="#D4AF37" strokeWidth="2" fill="none" />
      <Path d="M8 14 l3 -6" stroke="#D4AF37" strokeWidth="2" />
      <Path d="M12 11 l3 -5" stroke="#D4AF37" strokeWidth="2" />
      <Path d="M16 8 l3 -5" stroke="#D4AF37" strokeWidth="2" />
    </Svg>
  );

  const RatingBadge = () => (
    <View style={{ borderRadius: 16, backgroundColor: '#2A2A2A', borderWidth: 1, borderColor: '#404040', paddingVertical: 12, paddingHorizontal: 14, alignItems: 'center', flexDirection: 'row' }}>
      <Laurel />
      <View style={{ paddingHorizontal: 12, alignItems: 'center' }}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800' }}>4.8 <Text allowFontScaling={false} style={{ color: '#D4AF37' }}>★★★★★</Text></Text>
        <Text allowFontScaling={false} style={{ color: '#B8860B', marginTop: 2 }}>growing app rating</Text>
      </View>
      <Laurel flip />
    </View>
  );

  const Avatars = () => (
    <View style={{ alignItems: 'center' }}>
      <View style={{ flexDirection: 'row' }}>
        {[
          'https://randomuser.me/api/portraits/men/32.jpg',
          'https://randomuser.me/api/portraits/women/18.jpg',
          'https://randomuser.me/api/portraits/men/12.jpg',
        ].map((uri, i) => (
          <Image 
            key={i} 
            source={{ uri }} 
            style={{ width: 54, height: 54, borderRadius: 27, marginHorizontal: 6, backgroundColor: '#2A2A2A' }}
            onError={() => console.log('Image failed to load:', uri)}
          />
        ))}
      </View>
      <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 12, marginTop: 6 }}>2M+ Court AI Users</Text>
    </View>
  );

  const ReviewCard = ({ name, text, avatar }: { name: string; text: string; avatar: string }) => (
    <View style={{ borderRadius: 16, backgroundColor: '#2A2A2A', borderWidth: 1, borderColor: '#404040', padding: 12, marginTop: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
        <Image 
          source={{ uri: avatar }} 
          style={{ width: 32, height: 32, borderRadius: 16, marginRight: 8, backgroundColor: '#2A2A2A' }}
          onError={() => console.log('Avatar failed to load:', avatar)}
        />
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '800', flex: 1, fontSize: 14 }}>{name}</Text>
        <Text allowFontScaling={false} style={{ color: '#D4AF37', fontSize: 12 }}>★★★★★</Text>
      </View>
      <Text allowFontScaling={false} style={{ color: '#B8860B', fontSize: 13, lineHeight: 18 }}>{text}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <StatusBar barStyle="light-content" />
      <ProgressBar progress={89} />
      <HeaderBack />


      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 44, flexGrow: 1, justifyContent: 'flex-end', paddingTop: 120 }} showsVerticalScrollIndicator={false}>
        <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 24, lineHeight: 30, marginTop: 8, textAlign: 'center' }}>Give us a rating</Text>

        <View style={{ marginTop: 12, alignItems: 'center' }}>
          <RatingBadge />
        </View>

        <View style={{ marginTop: 20, alignItems: 'center' }}>
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 18, textAlign: 'center' }}>Court AI was built for hoopers like you</Text>
          <View style={{ marginTop: 8 }}>
            <Avatars />
          </View>
        </View>

        <ReviewCard
          name="Jake Sullivan"
          avatar="https://randomuser.me/api/portraits/men/31.jpg"
          text="Court AI helped me sharpen my handles and confidence. I almost hired a private trainer - this app made it simple and fun."
        />
        <ReviewCard
          name="Amanda Rivera"
          avatar="https://randomuser.me/api/portraits/women/26.jpg"
          text="In two weeks my shooting rhythm improved a lot. The daily drills keep me on track and the progress feels amazing!"
        />

        <View style={{ height: 8 }} />
      </ScrollView>

      <View style={{ paddingHorizontal: 24, paddingBottom: 28, marginBottom: 80 }}>
        <TouchableOpacity 
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            requestAnimationFrame(() => {
              navigation.navigate('Generate');
            });
          }} 
          activeOpacity={0.9} 
          style={{ 
            backgroundColor: '#D4AF37', 
            height: 56, 
            borderRadius: 28, 
            alignItems: 'center', 
            justifyContent: 'center',
            shadowColor: '#D4AF37',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8
          }}
        >
          <Text allowFontScaling={false} style={{ color: '#1A1A1A', fontWeight: '800', fontSize: 16 }}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 