import type { ExerciseLibraryItem, WorkoutProgram } from '../../types';

export const SEED_EXERCISES: ExerciseLibraryItem[] = [
  // Chest
  { id: 'ex_bench', name: 'Barbell / Dumbbell Bench Press', muscleGroup: 'chest', equipment: 'gym', defaultSets: 3, defaultReps: 8, notes: 'Control the lowering (2–3 sec), keep shoulder blades pinched.' },
  { id: 'ex_incline_db', name: 'Incline Dumbbell Press', muscleGroup: 'chest', equipment: 'gym', defaultSets: 3, defaultReps: 10, notes: '30° bench angle for upper chest.' },
  { id: 'ex_pushup', name: 'Push-Ups (Standard / Incline)', muscleGroup: 'chest', equipment: 'home', defaultSets: 3, defaultReps: 12, notes: 'Body straight line, chest close to floor.' },
  { id: 'ex_floor_press', name: 'Dumbbell Floor Press', muscleGroup: 'chest', equipment: 'both', defaultSets: 3, defaultReps: 10, notes: 'Pause elbows softly on floor, press cleanly.' },
  { id: 'ex_chest_fly', name: 'Cable / Dumbbell Fly', muscleGroup: 'chest', equipment: 'gym', defaultSets: 2, defaultReps: 12 },

  // Back
  { id: 'ex_lat_pulldown', name: 'Lat Pulldown', muscleGroup: 'back', equipment: 'gym', defaultSets: 3, defaultReps: 10, notes: 'Pull elbows toward ribs, avoid swinging.' },
  { id: 'ex_cable_row', name: 'Seated Cable Row', muscleGroup: 'back', equipment: 'gym', defaultSets: 3, defaultReps: 10, notes: '1-second squeeze at sternum.' },
  { id: 'ex_db_row', name: 'One-Arm Dumbbell Row', muscleGroup: 'back', equipment: 'both', defaultSets: 3, defaultReps: 10, notes: 'Brace core, pull toward hip.' },
  { id: 'ex_pullup', name: 'Pull-Ups / Assisted Pull-Ups', muscleGroup: 'back', equipment: 'both', defaultSets: 3, defaultReps: 8, notes: 'Use resistance band or chair assist at home.' },
  { id: 'ex_inv_row', name: 'Inverted Table / Bed-Sheet Row', muscleGroup: 'back', equipment: 'home', defaultSets: 3, defaultReps: 10, notes: 'Great home back builder if no pull-up bar.' },

  // Legs
  { id: 'ex_squat', name: 'Barbell / Goblet Squat', muscleGroup: 'legs', equipment: 'gym', defaultSets: 3, defaultReps: 8, notes: 'Break at hips & knees together, full safe depth.' },
  { id: 'ex_goblet_sq', name: 'Goblet Squat / Bodyweight Squat', muscleGroup: 'legs', equipment: 'home', defaultSets: 4, defaultReps: 12, notes: '3-second slow descent for tension.' },
  { id: 'ex_rdl', name: 'Romanian Deadlift (RDL)', muscleGroup: 'legs', equipment: 'both', defaultSets: 3, defaultReps: 10, notes: 'Hinge hips back, flat spine, feel hamstring stretch.' },
  { id: 'ex_leg_press', name: 'Leg Press', muscleGroup: 'legs', equipment: 'gym', defaultSets: 3, defaultReps: 10, notes: 'Do not lock knees sharply at top.' },
  { id: 'ex_lunge', name: 'Reverse / Walking Lunges', muscleGroup: 'legs', equipment: 'both', defaultSets: 3, defaultReps: 10, notes: 'Reps count per leg.' },
  { id: 'ex_leg_curl', name: 'Lying / Seated Leg Curl', muscleGroup: 'legs', equipment: 'gym', defaultSets: 3, defaultReps: 12 },
  { id: 'ex_glute_bridge', name: 'Single-Leg Glute Bridge', muscleGroup: 'legs', equipment: 'home', defaultSets: 3, defaultReps: 12, notes: 'Hold 1 sec squeeze at top.' },
  { id: 'ex_calf_raise', name: 'Standing Calf Raises', muscleGroup: 'legs', equipment: 'both', defaultSets: 3, defaultReps: 15, notes: 'Full stretch at bottom, pause at top.' },

  // Shoulders
  { id: 'ex_ohp', name: 'Overhead Dumbbell / Barbell Press', muscleGroup: 'shoulders', equipment: 'both', defaultSets: 3, defaultReps: 10, notes: 'Keep ribs tucked, avoid arching lower back.' },
  { id: 'ex_lat_raise', name: 'Lateral Raises', muscleGroup: 'shoulders', equipment: 'both', defaultSets: 3, defaultReps: 12, notes: 'Light weight, lead slightly with elbows.' },
  { id: 'ex_face_pull', name: 'Cable / Band Face Pull', muscleGroup: 'shoulders', equipment: 'gym', defaultSets: 3, defaultReps: 15, notes: 'Posture saver for desk developers!' },
  { id: 'ex_pike_push', name: 'Pike Push-Ups', muscleGroup: 'shoulders', equipment: 'home', defaultSets: 3, defaultReps: 8, notes: 'Hips high, targets front/side delts.' },

  // Arms
  { id: 'ex_bicep_curl', name: 'Dumbbell Bicep Curls', muscleGroup: 'arms', equipment: 'both', defaultSets: 3, defaultReps: 12 },
  { id: 'ex_hammer_curl', name: 'Hammer Curls', muscleGroup: 'arms', equipment: 'both', defaultSets: 2, defaultReps: 12 },
  { id: 'ex_tricep_push', name: 'Cable Tricep Pushdown', muscleGroup: 'arms', equipment: 'gym', defaultSets: 3, defaultReps: 12 },
  { id: 'ex_oh_tri', name: 'Overhead Tricep Extension', muscleGroup: 'arms', equipment: 'both', defaultSets: 2, defaultReps: 12 },
  { id: 'ex_diamond_push', name: 'Diamond / Chair Dip Push-Ups', muscleGroup: 'arms', equipment: 'home', defaultSets: 2, defaultReps: 10 },

  // Core
  { id: 'ex_plank', name: 'Forearm Plank', muscleGroup: 'core', equipment: 'both', defaultSets: 3, defaultReps: 60, notes: 'Target reps = seconds held.' },
  { id: 'ex_cable_crunch', name: 'Cable Crunch / Hanging Knee Raise', muscleGroup: 'core', equipment: 'gym', defaultSets: 3, defaultReps: 12 },
  { id: 'ex_dead_bug', name: 'Dead Bug / Leg Raises', muscleGroup: 'core', equipment: 'home', defaultSets: 3, defaultReps: 12 },
];

export const SEED_WORKOUT_PROGRAMS: WorkoutProgram[] = [
  {
    id: 'prog_upper_lower_gym',
    name: 'Beginner Lean Bulk — 4-Day Upper / Lower (Gym)',
    mode: 'gym',
    restDayGuidance:
      'Rest days: Wed, Fri, Sun. Walk 20–30 min, do 5 min chest/hip mobility for desk posture, hit calories + protein, sleep 8 hrs. Muscles grow on rest days!',
    days: [
      {
        id: 'gym_upper_a',
        name: 'Upper A (Strength Focus)',
        dayLabel: 'Mon',
        warmup: '5 min arm circles + band pull-aparts + 2 light ramp-up sets on first press',
        exercises: [
          { exerciseId: 'ex_bench', sets: 3, targetReps: 8, restSec: 120 },
          { exerciseId: 'ex_lat_pulldown', sets: 3, targetReps: 10, restSec: 90 },
          { exerciseId: 'ex_ohp', sets: 3, targetReps: 10, restSec: 90 },
          { exerciseId: 'ex_cable_row', sets: 3, targetReps: 10, restSec: 90 },
          { exerciseId: 'ex_bicep_curl', sets: 2, targetReps: 12, restSec: 60 },
          { exerciseId: 'ex_tricep_push', sets: 2, targetReps: 12, restSec: 60 },
        ],
      },
      {
        id: 'gym_lower_a',
        name: 'Lower A (Squat + Core)',
        dayLabel: 'Tue',
        warmup: '5 min brisk walk + 10 bodyweight squats + hip opener swings',
        exercises: [
          { exerciseId: 'ex_squat', sets: 3, targetReps: 8, restSec: 120 },
          { exerciseId: 'ex_rdl', sets: 3, targetReps: 10, restSec: 90 },
          { exerciseId: 'ex_leg_press', sets: 3, targetReps: 10, restSec: 90 },
          { exerciseId: 'ex_leg_curl', sets: 3, targetReps: 12, restSec: 60 },
          { exerciseId: 'ex_calf_raise', sets: 3, targetReps: 15, restSec: 45 },
          { exerciseId: 'ex_cable_crunch', sets: 3, targetReps: 12, restSec: 60 },
        ],
      },
      {
        id: 'gym_upper_b',
        name: 'Upper B (Hypertrophy Focus)',
        dayLabel: 'Thu',
        warmup: '5 min shoulder mobility + light push-ups + 1 warm-up set incline DB',
        exercises: [
          { exerciseId: 'ex_incline_db', sets: 3, targetReps: 10, restSec: 90 },
          { exerciseId: 'ex_db_row', sets: 3, targetReps: 10, restSec: 90 },
          { exerciseId: 'ex_lat_raise', sets: 3, targetReps: 12, restSec: 60 },
          { exerciseId: 'ex_face_pull', sets: 3, targetReps: 15, restSec: 60 },
          { exerciseId: 'ex_hammer_curl', sets: 2, targetReps: 12, restSec: 60 },
          { exerciseId: 'ex_oh_tri', sets: 2, targetReps: 12, restSec: 60 },
        ],
      },
      {
        id: 'gym_lower_b',
        name: 'Lower B (Hinge + Stability)',
        dayLabel: 'Sat',
        warmup: '5 min light cardio + glute bridges + ankle mobility rocks',
        exercises: [
          { exerciseId: 'ex_rdl', sets: 3, targetReps: 8, restSec: 120 },
          { exerciseId: 'ex_lunge', sets: 3, targetReps: 10, restSec: 90 },
          { exerciseId: 'ex_leg_press', sets: 3, targetReps: 12, restSec: 90 },
          { exerciseId: 'ex_leg_curl', sets: 3, targetReps: 12, restSec: 60 },
          { exerciseId: 'ex_calf_raise', sets: 3, targetReps: 15, restSec: 45 },
          { exerciseId: 'ex_plank', sets: 3, targetReps: 60, restSec: 45 },
        ],
      },
    ],
  },
  {
    id: 'prog_full_body_home',
    name: 'Beginner Muscle Gain — 3-Day Full Body (Home)',
    mode: 'home',
    restDayGuidance:
      'Rest days: Tue, Thu, Sat, Sun. Light walk + stretch 10 min. Focus on eating enough calories — food builds mass just as much as home workouts!',
    days: [
      {
        id: 'home_fb_a',
        name: 'Full Body A',
        dayLabel: 'Mon',
        warmup: '3 min jumping jacks/march + arm swings + 10 air squats',
        exercises: [
          { exerciseId: 'ex_pushup', sets: 3, targetReps: 12, restSec: 75 },
          { exerciseId: 'ex_db_row', sets: 3, targetReps: 10, restSec: 75 },
          { exerciseId: 'ex_goblet_sq', sets: 4, targetReps: 12, restSec: 90 },
          { exerciseId: 'ex_ohp', sets: 3, targetReps: 10, restSec: 75 },
          { exerciseId: 'ex_plank', sets: 3, targetReps: 60, restSec: 45 },
        ],
      },
      {
        id: 'home_fb_b',
        name: 'Full Body B',
        dayLabel: 'Wed',
        warmup: '3 min hip openers + scapular push-ups + glute bridges',
        exercises: [
          { exerciseId: 'ex_floor_press', sets: 3, targetReps: 12, restSec: 75 },
          { exerciseId: 'ex_inv_row', sets: 3, targetReps: 10, restSec: 75 },
          { exerciseId: 'ex_rdl', sets: 3, targetReps: 12, restSec: 75 },
          { exerciseId: 'ex_lunge', sets: 3, targetReps: 10, restSec: 75 },
          { exerciseId: 'ex_bicep_curl', sets: 2, targetReps: 12, restSec: 60 },
          { exerciseId: 'ex_diamond_push', sets: 2, targetReps: 10, restSec: 60 },
        ],
      },
      {
        id: 'home_fb_c',
        name: 'Full Body C',
        dayLabel: 'Fri',
        warmup: '3 min dynamic stretch + torso twists + wall slides',
        exercises: [
          { exerciseId: 'ex_pike_push', sets: 3, targetReps: 8, restSec: 75 },
          { exerciseId: 'ex_pullup', sets: 3, targetReps: 8, restSec: 90 },
          { exerciseId: 'ex_glute_bridge', sets: 3, targetReps: 12, restSec: 60 },
          { exerciseId: 'ex_lat_raise', sets: 3, targetReps: 12, restSec: 60 },
          { exerciseId: 'ex_calf_raise', sets: 3, targetReps: 15, restSec: 45 },
          { exerciseId: 'ex_dead_bug', sets: 3, targetReps: 12, restSec: 45 },
        ],
      },
    ],
  },
];
