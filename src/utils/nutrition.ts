import type { MealEntry, BodyMetricEntry } from '../types';

export function calculateBmi(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) return 0;
  const hM = heightCm / 100;
  return Number((weightKg / (hM * hM)).toFixed(1));
}

export function getBmiCategory(bmi: number): { label: string; tone: 'warning' | 'success' | 'danger' } {
  if (bmi < 18.5) return { label: 'Underweight', tone: 'warning' };
  if (bmi < 25) return { label: 'Healthy', tone: 'success' };
  if (bmi < 30) return { label: 'Overweight', tone: 'warning' };
  return { label: 'Obese', tone: 'danger' };
}

export function sumMacros(entries: MealEntry[]): {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  costInr: number;
} {
  return entries.reduce(
    (acc, e) => ({
      calories: Math.round(acc.calories + e.calories),
      proteinG: Number((acc.proteinG + e.proteinG).toFixed(1)),
      carbsG: Number((acc.carbsG + e.carbsG).toFixed(1)),
      fatG: Number((acc.fatG + e.fatG).toFixed(1)),
      costInr: Math.round(acc.costInr + e.costInr),
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, costInr: 0 },
  );
}

/**
 * Estimates Lean Bulk gain rate (kg/week) from logged weights
 * and gives gentle, actionable feedback for Satyam's gain goal.
 */
export function analyzeWeightGainRate(entries: BodyMetricEntry[]): {
  ratePerWeekKg: number;
  message: string;
  status: 'slow' | 'ideal' | 'fast' | 'insufficient';
} {
  const weighed = entries
    .filter((e) => typeof e.weightKg === 'number' && e.weightKg > 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (weighed.length < 2) {
    return {
      ratePerWeekKg: 0,
      message: 'Log at least 2 weekly weigh-ins to track your lean-bulk pace.',
      status: 'insufficient',
    };
  }

  const first = weighed[0];
  const last = weighed[weighed.length - 1];
  const msDiff = new Date(last.date).getTime() - new Date(first.date).getTime();
  const weeks = msDiff / (1000 * 60 * 60 * 24 * 7);
  if (weeks < 0.5) {
    return {
      ratePerWeekKg: 0,
      message: 'Give it at least 1 week between weigh-ins for a reliable trend.',
      status: 'insufficient',
    };
  }

  const rate = Number((((last.weightKg! - first.weightKg!) / weeks)).toFixed(2));
  if (rate < 0.2) {
    return {
      ratePerWeekKg: rate,
      message:
        'Gain rate is a bit slow (<0.2 kg/wk). Gently add ~200 kcal/day (e.g., 1 banana + 20g peanuts or extra roti).',
      status: 'slow',
    };
  }
  if (rate > 0.65) {
    return {
      ratePerWeekKg: rate,
      message:
        'Gain rate is fairly fast (>0.65 kg/wk). Watch waist size and ease surplus slightly to keep it mostly muscle.',
      status: 'fast',
    };
  }
  return {
    ratePerWeekKg: rate,
    message: 'Sweet spot! Steady lean-bulk pace (0.2–0.65 kg/wk) for quality muscle gain.',
    status: 'ideal',
  };
}

/**
 * Simple SM-2 inspired spaced repetition next interval calculation.
 */
export function computeNextFlashcardReview(
  currentEase: number,
  currentInterval: number,
  reps: number,
  quality: 'again' | 'hard' | 'good' | 'easy',
): { ease: number; intervalDays: number; reps: number } {
  let ease = currentEase || 2.5;
  if (quality === 'again') {
    return { ease: Math.max(1.3, ease - 0.2), intervalDays: 1, reps: 0 };
  }
  if (quality === 'hard') {
    ease = Math.max(1.3, ease - 0.15);
    const next = Math.max(1, Math.round((currentInterval || 1) * 1.2));
    return { ease, intervalDays: next, reps: reps + 1 };
  }
  if (quality === 'good') {
    const next = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(currentInterval * ease);
    return { ease, intervalDays: Math.max(1, next), reps: reps + 1 };
  }
  // easy
  ease = ease + 0.15;
  const next = reps === 0 ? 4 : Math.round(Math.max(2, currentInterval) * ease * 1.2);
  return { ease, intervalDays: next, reps: reps + 1 };
}
