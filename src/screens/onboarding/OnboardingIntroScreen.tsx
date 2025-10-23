import React from 'react';
import { View, Text, TouchableOpacity, ImageBackground, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';

// Second Figma frame image
const IMG_URL = "https://s3-alpha-sig.figma.com/img/c59f/90d6/811b436c9395ada56fd47a419f836685?Expires=1760313600&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=b~HSic8K4XUPjKrRWdqzLXBGsFELu9Mo2hd41UIWYbnXHQMQiRfl7U0GN9ON8qQ5o4Xk1nzqQnDviHIDHqUq0PiPCfaDr~JLNLlpivaQLd~cm5ABGG0KOX~JeiEkQGy8UfOKaSp51asUS2MiLG0Xk8SUBu20pmgvyjPOHh-owABzDK7vYS5Z0UFSPHi~ITz5HeVueUUJvukttlkY2a3NiF-FX-GWUB1gcR~QgfStBAxy-eat8KFJ4Ew~XKT3apMLjgSqvtvY2noECVYQS3lfSmT-QgSKcPqbJ5Po-Hwo1a6O7K~dsoktk2H9ER6OczkVz0KQt53CICNNlkcPVex6SA__";

export default function OnboardingIntroScreen() {
  const navigation = useNavigation<any>();
  return (
    <ImageBackground source={{ uri: IMG_URL }} style={{ flex: 1, backgroundColor: '#000' }} resizeMode="cover">
      <StatusBar barStyle="light-content" />
      {/* Global dim overlay */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)' }} />
      {/* Solid bottom mask to fully cover any background UI under the sheet */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 380, backgroundColor: '#0B0D12' }} />

      <View style={{ position: 'absolute', top: 24, right: 16 }}>
        <TouchableOpacity onPress={() => navigation.navigate('Onboarding')} activeOpacity={0.85} style={{ paddingHorizontal: 12, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.45)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' }}>
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1, justifyContent: 'flex-end', padding: 16 }}>
        <View style={{ backgroundColor: '#0B0D12', borderRadius: 18, padding: 16 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '900' }}>Train Smarter with Court AI</Text>
          <Text style={{ color: '#E5E7EB', marginTop: 6 }}>Daily basketball workouts personalized to your game.</Text>

          <View style={{ flexDirection: 'row', gap: 6, marginTop: 16 }}>
            <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: '#F97316' }} />
            <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.5)' }} />
            <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.5)' }} />
            <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.5)' }} />
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate('OnboardingIntro2')}
            activeOpacity={0.9}
            style={{ backgroundColor: '#F97316', height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 16 }}
          >
            <Text style={{ color: '#0B0D12', fontWeight: '900' }}>Next</Text>
          </TouchableOpacity>

          <View style={{ alignItems: 'center', marginTop: 12 }}>
            <Text style={{ color: '#9CA3AF' }}>Already have an account? <Text style={{ color: '#F3F4F6', fontWeight: '700' }}>Sign In</Text></Text>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
} 