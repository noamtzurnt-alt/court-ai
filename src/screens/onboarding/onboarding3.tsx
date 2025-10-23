import React from 'react';
import { View, Text, TouchableOpacity, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const IMG_URL = "https://s3-alpha-sig.figma.com/img/01a1/2c1b/f44e692ee3f93ca07e284f80b26f53fa?Expires=1760313600&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=W2whUn6CU1HToc59MeihfxPGxECXxk5Sxj7yFrCUeGu-zpEs3-2logvwUWDa7PipWz-dnv3LE3qE~3-eM6WMiILCeo9EsmubdnMXS2-aWvH5kaLxsjfuTuS4lT-r5tvwAb3D~kQ2g8b9i1SIhJKpYEnZG7uWryb3bk55ccKL~wTJxhpFnYFFhFdKqsS7~dp~zat0An-QdDMiK54wZIcfdfqHm5JeeDI2PK3BShzKRIcbDXjByITYZ-TiDJOIrJ8W8rr-0r1Mte-mwxEQDqRjM72DDBWgRP7h2XGGiRINdKRvuOLoEjhKjvvCRKoPL1TGdGHmr0RzXZimNyC0Uy7Yjg__";

export default function OnboardingIntro4Screen() {
  const navigation = useNavigation<any>();
  return (
    <ImageBackground source={{ uri: IMG_URL }} style={{ flex: 1, backgroundColor: '#000' }} resizeMode="cover">
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)' }} />

      <View style={{ flex: 1, justifyContent: 'flex-end', padding: 24 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 28, fontWeight: '900' }}>Let’s Get You Started</Text>
        <Text style={{ color: '#E5E7EB', marginTop: 6 }}>Answer a few questions so we can personalize your plan.</Text>

        <View style={{ flexDirection: 'row', gap: 6, marginTop: 16 }}>
          <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.5)' }} />
          <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.5)' }} />
          <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.5)' }} />
          <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: '#F97316' }} />
        </View>

        <View style={{ height: 16 }} />

        <TouchableOpacity
          onPress={() => navigation.navigate('Onboarding')}
          activeOpacity={0.9}
          style={{ backgroundColor: '#F97316', height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ color: '#0B0D12', fontWeight: '900' }}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
} 