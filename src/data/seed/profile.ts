import type {
  AppSettings,
  DayTemplate,
  HabitItem,
  QuoteItem,
  UserProfile,
} from '../../types';
import { subDays, format } from 'date-fns';

export const SEED_PROFILE: UserProfile = {
  name: 'Satyam Kulshreshtha',
  age: 24,
  location: 'Delhi, India',
  currentRole: 'Software Developer (ERP — Java & XML UI)',
  currentCompanyStart: '2026-04-01',
  targetRole: 'GenAI / LLM Application Engineer',
  jobSwitchTargetDate: '2027-03-31',
  yearEndTargetDate: '2027-12-31',
  heightCm: 168,
  startWeightKg: 47,
  goalWeightKg: 59,
  monthlyBudgetInr: 4000,
  dailyCalorieTarget: 2600,
  dailyProteinTargetG: 100,
  dailyWaterTargetMl: 3000,
  dailyStudyTargetHrs: 2.5,
  dailySleepTargetHrs: 8,
  weeklyApplicationTarget: 20,
  officeStart: '10:00',
  officeEnd: '19:00',
  skills: [
    'Java',
    'XML UI',
    'Python',
    'SQL / PostgreSQL',
    'React',
    'LangChain',
    'FAISS RAG',
    'IBM Applied AI',
  ],
  weekStartsOn: 1,
};

export const SEED_SETTINGS: AppSettings = {
  theme: 'system',
  accent: 'indigo',
  scoreWeights: {
    habits: 25,
    workout: 20,
    meals: 20,
    study: 25,
    sleep: 10,
  },
  pomodoroFocusMin: 25,
  pomodoroBreakMin: 5,
  pomodoroLongBreakMin: 15,
  notifications: {
    enabled: false,
    morningBriefing: true,
    studyBlockReminder: true,
    hydrationReminder: true,
    eveningReview: true,
  },
  workoutMode: 'gym',
  activeWorkoutProgramId: 'prog_upper_lower_gym',
};

export const SEED_QUOTES: QuoteItem[] = [
  {
    id: 'q1',
    text: 'Small daily improvements over time produce stunning results.',
    author: 'Robin Sharma',
  },
  {
    id: 'q2',
    text: 'You do not rise to the level of your goals. You fall to the level of your systems.',
    author: 'James Clear',
  },
  {
    id: 'q3',
    text: 'Ship real projects. Read official docs. Eat the protein. Repeat.',
    author: '2027 Operating Rule',
  },
  {
    id: 'q4',
    text: 'Discipline is choosing between what you want now and what you want most.',
    author: 'Abraham Lincoln',
  },
  {
    id: 'q5',
    text: 'Your ERP & Java background is an advantage — most AI beginners have never shipped production business logic.',
    author: 'Career Playbook',
  },
  {
    id: 'q6',
    text: 'Don’t break the chain. A 20-minute bad day beats a zero day every single time.',
    author: 'Consistency Principle',
  },
];

export const SEED_TEMPLATES: DayTemplate[] = [
  {
    id: 'tpl_weekday',
    name: 'Weekday (Office 10–7)',
    kind: 'weekday',
    blocks: [
      { id: 'wd1', title: 'Sleep (Finish 8 hrs)', startMin: 300, durationMin: 60, category: 'sleep' },
      { id: 'wd2', title: 'Wake, Water & Light Pre-Workout', startMin: 360, durationMin: 30, category: 'personal' },
      { id: 'wd3', title: 'Workout (Strength / Lean Bulk)', startMin: 390, durationMin: 60, category: 'workout' },
      { id: 'wd4', title: 'Shower & High-Protein Breakfast', startMin: 450, durationMin: 60, category: 'meal' },
      { id: 'wd5', title: 'Commute Micro-Learning (AI Podcast / Flashcards)', startMin: 510, durationMin: 90, category: 'commute' },
      { id: 'wd6', title: 'Office Work (ERP Java + XML)', startMin: 600, durationMin: 180, category: 'work' },
      { id: 'wd7', title: 'Lunch + Break-Time Docs / Anki', startMin: 780, durationMin: 60, category: 'meal' },
      { id: 'wd8', title: 'Office Work (Sprint Tasks & Reviews)', startMin: 840, durationMin: 300, category: 'work' },
      { id: 'wd9', title: 'Commute Home + Evening Snack', startMin: 1140, durationMin: 60, category: 'commute' },
      { id: 'wd10', title: 'Decompress & Reset (No Screens)', startMin: 1200, durationMin: 30, category: 'break' },
      { id: 'wd11', title: 'Deep Work: GenAI Study & Coding', startMin: 1230, durationMin: 120, category: 'study' },
      { id: 'wd12', title: 'Dinner (Calorie + Protein Target)', startMin: 1350, durationMin: 30, category: 'meal' },
      { id: 'wd13', title: 'Daily Review, Journal & Tomorrow Plan', startMin: 1380, durationMin: 30, category: 'review' },
    ],
  },
  {
    id: 'tpl_weekend',
    name: 'Weekend (Build & Recover)',
    kind: 'weekend',
    blocks: [
      { id: 'we1', title: 'Extra Recovery Sleep', startMin: 300, durationMin: 120, category: 'sleep' },
      { id: 'we2', title: 'Wake, Hydrate & Mobility', startMin: 420, durationMin: 30, category: 'personal' },
      { id: 'we3', title: 'Longer Workout + Core', startMin: 450, durationMin: 90, category: 'workout' },
      { id: 'we4', title: 'Heavy Breakfast & Rest', startMin: 540, durationMin: 60, category: 'meal' },
      { id: 'we5', title: 'Deep Build Sprint (RAG / Agent Project)', startMin: 600, durationMin: 180, category: 'study' },
      { id: 'we6', title: 'Lunch & Power Nap', startMin: 780, durationMin: 90, category: 'meal' },
      { id: 'we7', title: 'Meal Prep & Grocery Run (Budget Check)', startMin: 870, durationMin: 60, category: 'personal' },
      { id: 'we8', title: 'Study Block 2: DSA / Mock Q&A / GitHub Push', startMin: 930, durationMin: 150, category: 'study' },
      { id: 'we9', title: 'Social / Walk / Family / Rest', startMin: 1080, durationMin: 150, category: 'personal' },
      { id: 'we10', title: 'Dinner', startMin: 1230, durationMin: 45, category: 'meal' },
      { id: 'we11', title: 'Weekly Review & Next-Week Plan', startMin: 1275, durationMin: 60, category: 'review' },
      { id: 'we12', title: 'Wind Down & Sleep Prep', startMin: 1335, durationMin: 45, category: 'sleep' },
    ],
  },
];

function buildRecentMap(daysBack: number, pattern: number[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  const today = new Date();
  for (let i = 0; i < daysBack; i++) {
    const idx = (daysBack - 1 - i) % pattern.length;
    if (pattern[idx] === 1) {
      map[format(subDays(today, i), 'yyyy-MM-dd')] = true;
    }
  }
  return map;
}

export const createSeedHabits = (): HabitItem[] => [
  {
    id: 'hab_wake',
    title: 'Wake up by 6:00 AM',
    icon: 'Sunrise',
    color: '#f59e0b',
    targetPerDay: '6:00 AM',
    order: 0,
    completions: buildRecentMap(14, [1, 1, 1, 0, 1, 1, 1]),
  },
  {
    id: 'hab_water',
    title: 'Drink 2L+ water (aim 3L)',
    icon: 'Droplets',
    color: '#06b6d4',
    targetPerDay: '3L',
    order: 1,
    completions: buildRecentMap(14, [1, 1, 1, 1, 1, 1, 1]),
  },
  {
    id: 'hab_workout',
    title: 'Workout / Lift Session',
    icon: 'Dumbbell',
    color: '#10b981',
    targetPerDay: '45–60 min',
    order: 2,
    completions: buildRecentMap(14, [1, 0, 1, 1, 0, 1, 0]),
  },
  {
    id: 'hab_sleep',
    title: '8 hrs quality sleep',
    icon: 'Moon',
    color: '#8b5cf6',
    targetPerDay: '8 hrs',
    order: 3,
    completions: buildRecentMap(14, [1, 1, 0, 1, 1, 1, 0]),
  },
  {
    id: 'hab_study',
    title: '2+ hrs GenAI focused study',
    icon: 'Code2',
    color: '#4f46e5',
    targetPerDay: '2 hrs',
    order: 4,
    completions: buildRecentMap(14, [1, 1, 1, 1, 0, 1, 1]),
  },
  {
    id: 'hab_nophone',
    title: 'No phone first hour',
    icon: 'SmartphoneOff',
    color: '#e11d48',
    targetPerDay: '60 min',
    order: 5,
    completions: buildRecentMap(14, [0, 1, 1, 1, 1, 0, 1]),
  },
  {
    id: 'hab_read',
    title: 'Read docs / book 20 min',
    icon: 'BookOpen',
    color: '#0ea5e9',
    targetPerDay: '20 min',
    order: 6,
    completions: buildRecentMap(14, [1, 0, 1, 1, 1, 1, 1]),
  },
  {
    id: 'hab_journal',
    title: 'Evening journal & plan',
    icon: 'PenLine',
    color: '#a855f7',
    targetPerDay: '5 min',
    order: 7,
    completions: buildRecentMap(14, [1, 1, 1, 0, 0, 1, 1]),
  },
];
