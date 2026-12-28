import { parseISO, subDays, differenceInCalendarDays, format } from 'date-fns';
import type { PlannerState, ScoreWeights, WorkoutLog } from '../types';

/**
 * Calculates current streak (consecutive days ending today or yesterday)
 * and best all-time streak from a completion map.
 */
export function calculateStreaks(
  completions: Record<string, boolean>,
  todayStr: string = format(new Date(), 'yyyy-MM-dd'),
): { current: number; best: number } {
  const doneDates = Object.keys(completions)
    .filter((d) => completions[d])
    .sort();

  if (doneDates.length === 0) return { current: 0, best: 0 };

  // Best streak
  let best = 1;
  let run = 1;
  for (let i = 1; i < doneDates.length; i++) {
    const diff = differenceInCalendarDays(parseISO(doneDates[i]), parseISO(doneDates[i - 1]));
    if (diff === 1) {
      run += 1;
      if (run > best) best = run;
    } else if (diff > 1) {
      run = 1;
    }
  }

  // Current streak (alive if today OR yesterday is completed)
  let current = 0;
  let cursor = parseISO(todayStr);
  const todayKey = format(cursor, 'yyyy-MM-dd');
  if (!completions[todayKey]) {
    cursor = subDays(cursor, 1);
  }
  while (completions[format(cursor, 'yyyy-MM-dd')]) {
    current += 1;
    cursor = subDays(cursor, 1);
  }

  return { current, best };
}

export function calculateHabitRate(
  completions: Record<string, boolean>,
  days: number,
  todayStr: string = format(new Date(), 'yyyy-MM-dd'),
): number {
  if (days <= 0) return 0;
  let count = 0;
  const end = parseISO(todayStr);
  for (let i = 0; i < days; i++) {
    if (completions[format(subDays(end, i), 'yyyy-MM-dd')]) count += 1;
  }
  return Math.round((count / days) * 100);
}

/**
 * Computes daily productivity score (0–100) from habits, workout, meals,
 * study hours, and sleep using editable weights.
 */
export function computeDailyScore(params: {
  habitRatio: number; // 0..1
  workoutDone: boolean;
  calorieRatio: number; // logged / target
  proteinRatio: number; // logged / target
  studyHours: number;
  studyTargetHrs: number;
  sleepHours: number;
  sleepTargetHrs: number;
  weights: ScoreWeights;
}): number {
  const {
    habitRatio,
    workoutDone,
    calorieRatio,
    proteinRatio,
    studyHours,
    studyTargetHrs,
    sleepHours,
    sleepTargetHrs,
    weights,
  } = params;

  const totalWeight =
    weights.habits + weights.workout + weights.meals + weights.study + weights.sleep;
  if (totalWeight <= 0) return 0;

  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const mealScore = clamp01(calorieRatio * 0.5 + proteinRatio * 0.5);
  const studyScore = studyTargetHrs > 0 ? clamp01(studyHours / studyTargetHrs) : 0;
  const sleepScore = sleepTargetHrs > 0 ? clamp01(sleepHours / sleepTargetHrs) : 0;

  const weighted =
    clamp01(habitRatio) * weights.habits +
    (workoutDone ? 1 : 0) * weights.workout +
    mealScore * weights.meals +
    studyScore * weights.study +
    sleepScore * weights.sleep;

  return Math.round((weighted / totalWeight) * 100);
}

export function computeDateScoreFromState(state: PlannerState, dateStr: string): number {
  const totalHabits = state.habits.length;
  const doneHabits = state.habits.filter((h) => h.completions[dateStr]).length;
  const habitRatio = totalHabits > 0 ? doneHabits / totalHabits : 0;

  const workoutDone = state.workoutLogs.some((w) => w.date === dateStr);

  const dayMeals = state.mealEntries.filter((m) => m.date === dateStr);
  const cals = dayMeals.reduce((s, m) => s + m.calories, 0);
  const prot = dayMeals.reduce((s, m) => s + m.proteinG, 0);

  const studyHours = state.studyHoursByDate[dateStr] ?? 0;
  const metric = state.bodyMetrics.find((b) => b.date === dateStr);
  const sleepHours = metric?.sleepHours ?? 0;

  return computeDailyScore({
    habitRatio,
    workoutDone,
    calorieRatio: state.profile.dailyCalorieTarget > 0 ? cals / state.profile.dailyCalorieTarget : 0,
    proteinRatio:
      state.profile.dailyProteinTargetG > 0 ? prot / state.profile.dailyProteinTargetG : 0,
    studyHours,
    studyTargetHrs: state.profile.dailyStudyTargetHrs,
    sleepHours,
    sleepTargetHrs: state.profile.dailySleepTargetHrs,
    weights: state.settings.scoreWeights,
  });
}

/**
 * Progressive overload helper: if all completed sets met or exceeded targetReps,
 * recommend +2.5 kg (for weighted) or +1 rep (for bodyweight).
 */
export function getOverloadSuggestion(
  previousLogs: WorkoutLog[],
  exerciseId: string,
  targetReps: number,
): { label: string; suggestedWeightKg: number; suggestedReps: number } | null {
  const sorted = [...previousLogs].sort((a, b) => b.date.localeCompare(a.date));
  for (const log of sorted) {
    const ex = log.exercises.find((e) => e.exerciseId === exerciseId);
    if (!ex || ex.sets.length === 0) continue;
    const completed = ex.sets.filter((s) => s.completed);
    if (completed.length === 0) continue;
    const maxWeight = Math.max(...completed.map((s) => s.weightKg));
    const allHitTarget = completed.every((s) => s.reps >= targetReps);
    if (allHitTarget) {
      if (maxWeight > 0) {
        return {
          label: `Target hit last session! Try ${maxWeight + 2.5} kg × ${targetReps} reps`,
          suggestedWeightKg: maxWeight + 2.5,
          suggestedReps: targetReps,
        };
      }
      const nextReps = Math.max(...completed.map((s) => s.reps)) + 1;
      return {
        label: `Bodyweight target hit! Try ${nextReps} reps per set`,
        suggestedWeightKg: 0,
        suggestedReps: nextReps,
      };
    }
    return {
      label: `Match & beat last session (${maxWeight > 0 ? `${maxWeight} kg` : 'BW'} × ${completed[0].reps} reps)`,
      suggestedWeightKg: maxWeight,
      suggestedReps: Math.min(targetReps, completed[0].reps + 1),
    };
  }
  return null;
}

export function calculateWorkoutVolume(log: WorkoutLog): number {
  return log.exercises.reduce(
    (sum, ex) =>
      sum +
      ex.sets
        .filter((s) => s.completed)
        .reduce((ss, set) => ss + Math.max(1, set.weightKg) * set.reps, 0),
    0,
  );
}
