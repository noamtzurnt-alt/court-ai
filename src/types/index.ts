export type AgeRange = '13-16' | '17-20' | '21-25' | '26+';
export type HeightRange = 'under_170' | '170_183' | '184_196' | '197_plus';
export type WeightRange = 'under_63' | '63_77' | '78_91' | '92_plus';
// Position includes both detailed roles (PG/SG/SF/PF/C) and broad roles for drill compatibility
export type Position = 'pg' | 'sg' | 'sf' | 'pf' | 'c' | 'guard' | 'forward' | 'center' | 'unknown';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'unknown';
export type Goal =
  | 'improve_shooting'
  | 'better_layups'
  | 'develop_stepback'
  | 'improve_ball_handling'
  | 'improve_defense'
  | 'become_more_athletic';
export type PainPoint =
  | 'miss_open_shots'
  | 'tire_quickly'
  | 'lose_the_ball'
  | 'cant_create_shot';
export type CommitmentPerWeek = '1-2' | '3-4' | '5+' | 'not_sure';

export type AgeGroup = 'U12' | 'A13_16' | 'A17_25' | 'A26_PLUS';

export type Profile = {
  ageRange: AgeRange;
  ageGroup?: AgeGroup;
  heightRange: HeightRange;
  weightRange: WeightRange;
  position: Position;
  level: SkillLevel;
  goal: Goal;
  painPoint: PainPoint;
  commitmentPerWeek: CommitmentPerWeek;
  createdAt: string;
};

export type MediaType = 'video' | 'image' | 'gif';

export type Drill = {
  id: string;
  title: string;
  description: string;
  mediaUrl: string;
  mediaType: MediaType;
  level: SkillLevel;
  goal: Goal;
  position: Position | 'any';
  focus: string;
  durationSec?: number;
  reps?: number;
  sets?: number;
  restSec?: number;
  tags: string[];
};

export type PlanDayDrill = {
  drillId: string;
  order: number;
  targetReps?: number;
  targetSets?: number;
};

export type PlanDay = {
  dayIndex: number; // 0-6
  drills: PlanDayDrill[];
};

export type Plan = {
  id: string;
  weekIndex: number;
  days: PlanDay[];
};

export type WorkoutLog = {
  planId: string;
  dayIndex: number;
  completedAt: string; // ISO
  perceivedDifficulty?: number; // 1-10
};

export type Achievement = {
  id: string;
  title: string;
  earnedAt: string;
}; 