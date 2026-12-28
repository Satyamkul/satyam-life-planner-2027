import { describe, it, expect } from 'vitest';
import { calculateStreaks, computeDailyScore, getOverloadSuggestion } from '../metrics';
import { calculateBmi, analyzeWeightGainRate, computeNextFlashcardReview, sumMacros } from '../nutrition';
import { daysUntil, detectLongWeekends, formatMinutesTo12h, isWeekendDay } from '../date';
import type { HolidayItem, MealEntry, WorkoutLog } from '../../types';

describe('Habit streaks', () => {
  it('computes current and best streak accurately', () => {
    const map = {
      '2027-01-01': true,
      '2027-01-02': true,
      '2027-01-03': true,
      '2027-01-04': true,
      '2027-01-06': true,
      '2027-01-07': true,
    };
    const result = calculateStreaks(map, '2027-01-07');
    expect(result.best).toBe(4);
    expect(result.current).toBe(2);
  });

  it('keeps streak alive when yesterday is done but today not yet checked', () => {
    const map = {
      '2027-01-05': true,
      '2027-01-06': true,
    };
    const result = calculateStreaks(map, '2027-01-07');
    expect(result.current).toBe(2);
  });
});

describe('Daily productivity score', () => {
  it('returns 100 when every weighted metric hits target', () => {
    const score = computeDailyScore({
      habitRatio: 1,
      workoutDone: true,
      calorieRatio: 1,
      proteinRatio: 1,
      studyHours: 3,
      studyTargetHrs: 2.5,
      sleepHours: 8,
      sleepTargetHrs: 8,
      weights: { habits: 25, workout: 20, meals: 20, study: 25, sleep: 10 },
    });
    expect(score).toBe(100);
  });

  it('returns 0 gracefully if all weights are zero', () => {
    expect(
      computeDailyScore({
        habitRatio: 1,
        workoutDone: true,
        calorieRatio: 1,
        proteinRatio: 1,
        studyHours: 2,
        studyTargetHrs: 2,
        sleepHours: 8,
        sleepTargetHrs: 8,
        weights: { habits: 0, workout: 0, meals: 0, study: 0, sleep: 0 },
      }),
    ).toBe(0);
  });
});

describe('BMI, macros, and lean-bulk analysis', () => {
  it('calculates BMI for Satyam (47 kg, 168 cm)', () => {
    expect(calculateBmi(47, 168)).toBe(16.7);
  });

  it('sums macros accurately', () => {
    const meals: MealEntry[] = [
      { id: '1', date: '2027-01-01', slot: 'breakfast', foodId: 'f23', foodName: 'Egg', quantity: 3, calories: 222, proteinG: 18.9, carbsG: 1.5, fatG: 15, costInr: 21 },
      { id: '2', date: '2027-01-01', slot: 'dinner', foodId: 'f21', foodName: 'Soya', quantity: 1, calories: 172, proteinG: 26, carbsG: 16.5, fatG: 0.3, costInr: 8 },
    ];
    expect(sumMacros(meals)).toEqual({
      calories: 394,
      proteinG: 44.9,
      carbsG: 18,
      fatG: 15.3,
      costInr: 29,
    });
  });

  it('detects ideal vs slow lean-bulk pace', () => {
    const ideal = analyzeWeightGainRate([
      { id: 'a', date: '2027-01-01', weightKg: 47 },
      { id: 'b', date: '2027-01-29', weightKg: 48.6 },
    ]);
    expect(ideal.status).toBe('ideal');

    const slow = analyzeWeightGainRate([
      { id: 'a', date: '2027-01-01', weightKg: 47 },
      { id: 'b', date: '2027-01-29', weightKg: 47.2 },
    ]);
    expect(slow.status).toBe('slow');
  });
});

describe('Progressive overload & spaced repetition', () => {
  it('suggests +2.5 kg when weighted target reps are hit across all sets', () => {
    const logs: WorkoutLog[] = [
      {
        id: 'w1',
        date: '2027-01-02',
        title: 'Upper A',
        mode: 'gym',
        durationMin: 50,
        exercises: [
          {
            exerciseId: 'ex_bench',
            sets: [
              { setNumber: 1, reps: 8, weightKg: 25, completed: true },
              { setNumber: 2, reps: 8, weightKg: 25, completed: true },
            ],
          },
        ],
      },
    ];
    const hint = getOverloadSuggestion(logs, 'ex_bench', 8);
    expect(hint?.suggestedWeightKg).toBe(27.5);
  });

  it('advances SM-2 flashcard interval on good review and resets on again', () => {
    const good = computeNextFlashcardReview(2.5, 1, 1, 'good');
    expect(good.intervalDays).toBe(3);
    const again = computeNextFlashcardReview(2.5, 10, 3, 'again');
    expect(again.intervalDays).toBe(1);
    expect(again.reps).toBe(0);
  });
});

describe('Date and holiday helpers', () => {
  it('formats minutes to 12h time properly', () => {
    expect(formatMinutesTo12h(600)).toBe('10:00 AM');
    expect(formatMinutesTo12h(1140)).toBe('7:00 PM');
  });

  it('detects weekends and long weekends', () => {
    expect(isWeekendDay('2027-01-02')).toBe(true); // Sat
    expect(isWeekendDay('2027-01-04')).toBe(false); // Mon
    expect(daysUntil('2027-01-10', new Date('2027-01-01'))).toBe(9);

    const holidays: HolidayItem[] = [
      { id: '1', date: '2027-01-01', name: 'New Year', type: 'optional', isLunar: false }, // Friday
      { id: '2', date: '2027-03-22', name: 'Holi', type: 'festival', isLunar: true }, // Monday
    ];
    const lw = detectLongWeekends(holidays);
    expect(lw.length).toBe(2);
    expect(lw[0].days).toBe(3);
    expect(lw[1].days).toBe(3);
  });
});
