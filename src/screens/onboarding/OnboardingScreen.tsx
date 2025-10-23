import React, { useMemo, useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { I18nManager } from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import { AgeRange, HeightRange, WeightRange, Position, SkillLevel, Goal, PainPoint, CommitmentPerWeek, Profile, AgeGroup } from '../../types';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

function Option<T extends string>({ label, value, selected, onPress }: { label: string; value: T; selected: boolean; onPress: (v: T) => void }) {
  return (
    <TouchableOpacity
      onPress={() => onPress(value)}
      activeOpacity={0.9}
      style={{
        padding: 16,
        borderWidth: 1,
        borderColor: selected ? '#F97316' : 'rgba(255,255,255,0.12)',
        backgroundColor: selected ? 'rgba(249, 115, 22, 0.1)' : 'rgba(255,255,255,0.04)',
        borderRadius: 12,
        marginBottom: 10,
      }}
    >
      <Text style={{ color: '#FFFFFF', fontWeight: selected ? '700' : '500', fontSize: 16 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function OnboardingScreen() {
  const setProfile = useAppStore(s => s.setProfile);
  const navigation = useNavigation<any>();
  const [step, setStep] = useState(0);

  useFocusEffect(React.useCallback(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    console.log('✅ OnboardingScreen');
    return undefined;
  }, []));

  const [ageRange, setAgeRange] = useState<AgeRange | null>(null);
  const [ageGroup, setAgeGroup] = useState<AgeGroup | null>(null);
  const [heightRange, setHeightRange] = useState<HeightRange | null>(null);
  const [weightRange, setWeightRange] = useState<WeightRange | null>(null);
  const [position, setPosition] = useState<Position>('unknown');
  const [level, setLevel] = useState<SkillLevel>('unknown');
  const [goal, setGoal] = useState<Goal | null>(null);
  const [painPoint, setPainPoint] = useState<PainPoint | null>(null);
  const [commitment, setCommitment] = useState<CommitmentPerWeek | null>(null);

  const canNext = useMemo(() => {
    switch (step) {
      case 0: return !!ageRange;
      case 1: return !!heightRange;
      case 2: return !!weightRange;
      case 3: return position !== null;
      case 4: return level !== null;
      case 5: return !!goal;
      case 6: return !!painPoint;
      case 7: return !!commitment;
      default: return true;
    }
  }, [step, ageRange, heightRange, weightRange, position, level, goal, painPoint, commitment]);

  const next = () => setStep(s => Math.min(s + 1, 8));
  const back = () => setStep(s => Math.max(s - 1, 0));

  const finish = () => {
    if (!ageRange || !heightRange || !weightRange || !goal || !painPoint || !commitment) return;
    const profile: Profile = {
      ageRange,
      ageGroup: ageGroup || undefined, // Add ageGroup to profile
      heightRange,
      weightRange,
      position,
      level,
      goal,
      painPoint,
      commitmentPerWeek: commitment,
      createdAt: new Date().toISOString(),
    };
    setProfile(profile);
    navigation.replace('Paywall');
  };

  const stepTitle = [
    'Age',
    'Height',
    'Weight',
    "What's your main position?",
    'Skill Level',
    'Goal',
    'Pain Point',
    'Commitment',
    'Summary',
  ][step];

  const positionLabel = (p: Position) => ({
    pg: 'PG - Point Guard',
    sg: 'SG - Shooting Guard',
    sf: 'SF - Small Forward',
    pf: 'PF - Power Forward',
    c: 'C - Center',
    guard: 'Guard',
    forward: 'Forward',
    center: 'Center',
    unknown: 'Not Sure',
  } as const)[p];

  const levelLabel = (l: SkillLevel) => ({
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    unknown: "I don't know",
  } as const)[l];

  const goalLabel = (g: Goal | null) => ({
    improve_shooting: 'Improve shooting consistency',
    better_layups: 'Get better at layups & finishing',
    develop_stepback: 'Develop a stepback jumper',
    improve_ball_handling: 'Improve ball handling & control',
    improve_defense: 'Improve defense',
    become_more_athletic: 'Become more athletic',
  } as const)[g as Goal];

  const painLabel = (p: PainPoint | null) => ({
    miss_open_shots: 'I miss too many open shots',
    tire_quickly: 'I get tired too quickly',
    lose_the_ball: 'I lose the ball too often',
    cant_create_shot: "I can't create my own shot",
  } as const)[p as PainPoint];

  const totalSteps = 9;
  const progress = (step + 1) / totalSteps;

  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    // Force LTR layout and disable RTL
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [step, fade]);

  const nextScale = useRef(new Animated.Value(1)).current;
  const backScale = useRef(new Animated.Value(1)).current;
  const pressIn = (val: Animated.Value) => Animated.spring(val, { toValue: 0.98, useNativeDriver: true }).start();
  const pressOut = (val: Animated.Value) => Animated.spring(val, { toValue: 1, friction: 3, tension: 120, useNativeDriver: true }).start();

  return (
    <View style={{ flex: 1, backgroundColor: '#0B0D12' }}>
      <TouchableOpacity onPress={() => navigation.navigate('Main')} activeOpacity={0.8} style={{ position: 'absolute', left: 16, top: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
        <Text style={{ fontSize: 18 }}>←</Text>
      </TouchableOpacity>
      <View style={{ paddingHorizontal: 16, paddingTop: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <View style={{ flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 999 }}>
            <View style={{ width: `${Math.round(progress * 100)}%`, height: '100%', backgroundColor: '#F97316', borderRadius: 999 }} />
          </View>
          <Text style={{ color: '#9CA3AF', marginLeft: 12, fontWeight: '600' }}>{step + 1}/{totalSteps}</Text>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '800' }}>{stepTitle}</Text>
        {step < 8 && (
          <Text style={{ color: '#9CA3AF', marginTop: 6 }}>This helps us personalize your training plan.</Text>
        )}
      </View>

      <Animated.View style={{ flex: 1, opacity: fade }}>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {step === 0 && (
            <View>
              <Option label="13–16" value={'13-16'} selected={ageRange === '13-16'} onPress={(value) => {
                setAgeRange(value);
                setAgeGroup('A13_16');
              }} />
              <Option label="17–20" value={'17-20'} selected={ageRange === '17-20'} onPress={(value) => {
                setAgeRange(value);
                setAgeGroup('A17_25');
              }} />
              <Option label="21–25" value={'21-25'} selected={ageRange === '21-25'} onPress={(value) => {
                setAgeRange(value);
                setAgeGroup('A17_25');
              }} />
              <Option label="26+" value={'26+'} selected={ageRange === '26+'} onPress={(value) => {
                setAgeRange(value);
                setAgeGroup('A26_PLUS');
              }} />
            </View>
          )}
          {step === 1 && (
            <View>
              <Option label="Under 5’7” (170 cm)" value={'under_170'} selected={heightRange === 'under_170'} onPress={setHeightRange} />
              <Option label="5’7”–6’0” (170–183 cm)" value={'170_183'} selected={heightRange === '170_183'} onPress={setHeightRange} />
              <Option label="6’1”–6’5” (184–196 cm)" value={'184_196'} selected={heightRange === '184_196'} onPress={setHeightRange} />
              <Option label="6’6”+ (197 cm+)" value={'197_plus'} selected={heightRange === '197_plus'} onPress={setHeightRange} />
            </View>
          )}
          {step === 2 && (
            <View>
              <Option label="Under 140 lbs (63 kg)" value={'under_63'} selected={weightRange === 'under_63'} onPress={setWeightRange} />
              <Option label="140–170 lbs (63–77 kg)" value={'63_77'} selected={weightRange === '63_77'} onPress={setWeightRange} />
              <Option label="171–200 lbs (78–91 kg)" value={'78_91'} selected={weightRange === '78_91'} onPress={setWeightRange} />
              <Option label="200+ lbs (92 kg+)" value={'92_plus'} selected={weightRange === '92_plus'} onPress={setWeightRange} />
            </View>
          )}
          {step === 3 && (
            <View>
              <Option label="PG - POINT GUARD" value={'pg'} selected={position === 'pg'} onPress={setPosition} />
              <Option label="SG - SHOOTING GUARD" value={'sg'} selected={position === 'sg'} onPress={setPosition} />
              <Option label="SF – Small Forward" value={'sf'} selected={position === 'sf'} onPress={setPosition} />
              <Option label="PF – POWER FORWARD" value={'pf'} selected={position === 'pf'} onPress={setPosition} />
              <Option label="C – CENTER" value={'c'} selected={position === 'c'} onPress={setPosition} />
              <Option label="Not Sure" value={'unknown'} selected={position === 'unknown'} onPress={setPosition} />
            </View>
          )}
          {step === 4 && (
            <View>
              <Option label="Beginner" value={'beginner'} selected={level === 'beginner'} onPress={setLevel} />
              <Option label="Intermediate" value={'intermediate'} selected={level === 'intermediate'} onPress={setLevel} />
              <Option label="Advanced" value={'advanced'} selected={level === 'advanced'} onPress={setLevel} />
              <Option label="I don’t know" value={'unknown'} selected={level === 'unknown'} onPress={setLevel} />
            </View>
          )}
          {step === 5 && (
            <View>
              <Option label="Improve shooting consistency" value={'improve_shooting'} selected={goal === 'improve_shooting'} onPress={setGoal} />
              <Option label="Get better at layups & finishing" value={'better_layups'} selected={goal === 'better_layups'} onPress={setGoal} />
              <Option label="Develop a stepback jumper" value={'develop_stepback'} selected={goal === 'develop_stepback'} onPress={setGoal} />
              <Option label="Improve ball handling & control" value={'improve_ball_handling'} selected={goal === 'improve_ball_handling'} onPress={setGoal} />
              <Option label="Improve defense" value={'improve_defense'} selected={goal === 'improve_defense'} onPress={setGoal} />
              <Option label="Become more athletic" value={'become_more_athletic'} selected={goal === 'become_more_athletic'} onPress={setGoal} />
            </View>
          )}
          {step === 6 && (
            <View>
              <Option label="I miss too many open shots" value={'miss_open_shots'} selected={painPoint === 'miss_open_shots'} onPress={setPainPoint} />
              <Option label="I get tired too quickly" value={'tire_quickly'} selected={painPoint === 'tire_quickly'} onPress={setPainPoint} />
              <Option label="I lose the ball too often" value={'lose_the_ball'} selected={painPoint === 'lose_the_ball'} onPress={setPainPoint} />
              <Option label="I can’t create my own shot" value={'cant_create_shot'} selected={painPoint === 'cant_create_shot'} onPress={setPainPoint} />
            </View>
          )}
          {step === 7 && (
            <View>
              <Option label="1–2 days" value={'1-2'} selected={commitment === '1-2'} onPress={setCommitment} />
              <Option label="3–4 days" value={'3-4'} selected={commitment === '3-4'} onPress={setCommitment} />
              <Option label="5+ days" value={'5+'} selected={commitment === '5+'} onPress={setCommitment} />
              <Option label="Not sure yet" value={'not_sure'} selected={commitment === 'not_sure'} onPress={setCommitment} />
            </View>
          )}
          {step === 8 && (
            <View style={{ backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 16 }}>
              <Text style={{ color: '#9CA3AF', marginBottom: 12 }}>Summary</Text>
              {!!ageRange && <Text style={{ color: '#FFFFFF', marginBottom: 4 }}>Age: <Text style={{ color: '#F3F4F6' }}>{ageRange}</Text></Text>}
              {!!heightRange && <Text style={{ color: '#FFFFFF', marginBottom: 4 }}>Height: <Text style={{ color: '#F3F4F6' }}>{heightRange}</Text></Text>}
              {!!weightRange && <Text style={{ color: '#FFFFFF', marginBottom: 4 }}>Weight: <Text style={{ color: '#F3F4F6' }}>{weightRange}</Text></Text>}
              <Text style={{ color: '#FFFFFF', marginBottom: 4 }}>Position: <Text style={{ color: '#F3F4F6' }}>{positionLabel(position)}</Text></Text>
              <Text style={{ color: '#FFFFFF', marginBottom: 4 }}>Level: <Text style={{ color: '#F3F4F6' }}>{levelLabel(level)}</Text></Text>
              {!!goal && <Text style={{ color: '#FFFFFF', marginBottom: 4 }}>Goal: <Text style={{ color: '#F3F4F6' }}>{goalLabel(goal)}</Text></Text>}
              {!!painPoint && <Text style={{ color: '#FFFFFF', marginBottom: 4 }}>Main challenge: <Text style={{ color: '#F3F4F6' }}>{painLabel(painPoint)}</Text></Text>}
              {!!commitment && <Text style={{ color: '#FFFFFF', marginBottom: 4 }}>Weekly commitment: <Text style={{ color: '#F3F4F6' }}>{commitment} days</Text></Text>}
            </View>
          )}
        </ScrollView>
      </Animated.View>

      <View style={{ padding: 16, flexDirection: 'row', gap: 10 }}>
        <Animated.View style={{ flex: 1, transform: [{ scale: backScale }] }}>
          <TouchableOpacity
            onPress={back}
            disabled={step === 0}
            activeOpacity={0.8}
            onPressIn={() => pressIn(backScale)}
            onPressOut={() => pressOut(backScale)}
            style={{
              height: 48,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: step === 0 ? 'rgba(255,255,255,0.12)' : '#374151',
              borderRadius: 12,
              backgroundColor: 'transparent',
              opacity: step === 0 ? 0.5 : 1,
            }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Back</Text>
          </TouchableOpacity>
        </Animated.View>

        {step < 8 ? (
          <Animated.View style={{ flex: 2, transform: [{ scale: nextScale }] }}>
            <TouchableOpacity
              onPress={next}
              disabled={!canNext}
              activeOpacity={0.8}
              onPressIn={() => pressIn(nextScale)}
              onPressOut={() => pressOut(nextScale)}
              style={{
                height: 48,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12,
                backgroundColor: canNext ? '#F97316' : 'rgba(249, 115, 22, 0.4)',
              }}
            >
              <Text style={{ color: '#0B0D12', fontWeight: '800' }}>Next</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View style={{ flex: 2, transform: [{ scale: nextScale }] }}>
            <TouchableOpacity
              onPress={finish}
              activeOpacity={0.8}
              onPressIn={() => pressIn(nextScale)}
              onPressOut={() => pressOut(nextScale)}
              style={{
                height: 48,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12,
                backgroundColor: '#F97316',
              }}
            >
              <Text style={{ color: '#0B0D12', fontWeight: '800' }}>Finish</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </View>
  );
} 