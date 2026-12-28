import { format, subDays } from 'date-fns';
import type {
  BodyMetricEntry,
  CalendarEvent,
  ChecklistItem,
  ExpenseItem,
  GoalItem,
  JobApplication,
  JournalEntry,
  MealEntry,
  MockInterviewLog,
  PlannerState,
  ReviewEntry,
  TaskItem,
  WorkoutLog,
} from '../../types';
import { createSeedHabits, SEED_PROFILE, SEED_QUOTES, SEED_SETTINGS, SEED_TEMPLATES } from './profile';
import { SEED_HOLIDAYS_2027 } from './holidays2027';
import { SEED_FOODS, SEED_MEAL_PLAN_7DAY, SEED_SUPPLEMENTS } from './foods';
import { SEED_EXERCISES, SEED_WORKOUT_PROGRAMS } from './workouts';
import {
  SEED_FLASHCARDS,
  SEED_INTERVIEW_QUESTIONS,
  SEED_PROJECTS,
  SEED_RESOURCES,
  SEED_STUDY_WEEKS,
} from './roadmap';

const d = (daysAgo = 0): string => format(subDays(new Date(), daysAgo), 'yyyy-MM-dd');

export function createInitialSeedState(): PlannerState {
  const today = d(0);
  const foodById = Object.fromEntries(SEED_FOODS.map((f) => [f.id, f]));

  const makeMeal = (
    id: string,
    date: string,
    slot: MealEntry['slot'],
    foodId: string,
    qty: number,
  ): MealEntry => {
    const f = foodById[foodId] || SEED_FOODS[0];
    return {
      id,
      date,
      slot,
      foodId: f.id,
      foodName: f.name,
      quantity: qty,
      calories: Math.round(f.calories * qty),
      proteinG: Number((f.proteinG * qty).toFixed(1)),
      carbsG: Number((f.carbsG * qty).toFixed(1)),
      fatG: Number((f.fatG * qty).toFixed(1)),
      costInr: Math.round(f.costInr * qty),
    };
  };

  const mealEntries: MealEntry[] = [
    makeMeal('me1', today, 'breakfast', 'f78', 1),
    makeMeal('me2', today, 'breakfast', 'f23', 3),
    makeMeal('me3', today, 'lunch', 'f01', 3),
    makeMeal('me4', today, 'lunch', 'f02', 1),
    makeMeal('me5', today, 'lunch', 'f34', 1),
    makeMeal('me6', today, 'lunch', 'f48', 1),
    makeMeal('me7', today, 'snack', 'f80', 1),
    makeMeal('me8', today, 'snack', 'f62', 1),
    makeMeal('me9', today, 'dinner', 'f21', 1),
    makeMeal('me10', today, 'dinner', 'f01', 3),
    makeMeal('me11', d(1), 'breakfast', 'f78', 1),
    makeMeal('me12', d(1), 'lunch', 'f76', 1),
    makeMeal('me13', d(1), 'snack', 'f79', 1),
    makeMeal('me14', d(1), 'dinner', 'f21', 1),
    makeMeal('me15', d(1), 'dinner', 'f01', 3),
    makeMeal('me16', d(2), 'breakfast', 'f25', 1),
    makeMeal('me17', d(2), 'lunch', 'f33', 1),
    makeMeal('me18', d(2), 'lunch', 'f01', 4),
    makeMeal('me19', d(2), 'dinner', 'f76', 1),
    makeMeal('me20', d(2), 'dinner', 'f23', 2),
  ];

  const tasks: TaskItem[] = [
    {
      id: 't1',
      title: 'Refactor Chat-with-PDF ingestion pipeline to clean FastAPI module',
      notes: 'Keep FAISS index persistent on disk and return source page metadata.',
      priority: 'high',
      status: 'in_progress',
      tags: ['GenAI', 'Portfolio'],
      dueDate: today,
      isTop3: true,
      recurring: 'none',
      subtasks: [
        { id: 'st1', title: 'Split PDF loader & chunker into ingestion.py', done: true },
        { id: 'st2', title: 'Store page number + filename in metadata', done: false },
        { id: 'st3', title: 'Expose /query endpoint with Pydantic schema', done: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 't2',
      title: 'Hit 2,600 kcal & 100g protein today (prep soya chunks)',
      priority: 'high',
      status: 'todo',
      tags: ['Fitness', 'Diet'],
      dueDate: today,
      isTop3: true,
      recurring: 'daily',
      subtasks: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 't3',
      title: 'Draft 1-page GenAI resume v1 (highlight IBM AI + ERP Java/XML)',
      priority: 'high',
      status: 'todo',
      tags: ['Career'],
      dueDate: format(subDays(new Date(), -3), 'yyyy-MM-dd'),
      isTop3: true,
      recurring: 'none',
      subtasks: [
        { id: 'st4', title: 'Write ERP Java/XML impact bullets with numbers', done: false },
        { id: 'st5', title: 'Add IBM Applied AI internship details', done: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 't4',
      title: 'Review 8 spaced-repetition flashcards on commute',
      priority: 'medium',
      status: 'todo',
      tags: ['Study'],
      dueDate: today,
      isTop3: false,
      recurring: 'weekdays',
      subtasks: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 't5',
      title: 'Buy weekly eggs, bananas, soya chunks & roasted chana',
      priority: 'medium',
      status: 'done',
      tags: ['Budget', 'Diet'],
      dueDate: d(1),
      isTop3: false,
      recurring: 'weekly',
      subtasks: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 't6',
      title: 'Solve 2 LeetCode HashMap/Array problems in Python',
      priority: 'low',
      status: 'todo',
      tags: ['DSA'],
      isTop3: false,
      recurring: 'none',
      subtasks: [],
      createdAt: new Date().toISOString(),
    },
  ];

  const events: CalendarEvent[] = [
    {
      id: 'ev1',
      title: 'GenAI Deep Work Sprint (RAG v2)',
      date: today,
      startTime: '20:30',
      endTime: '22:30',
      category: 'study',
      color: '#4f46e5',
      repeat: 'daily',
      reminder: true,
    },
    {
      id: 'ev2',
      title: 'Morning Workout — Upper A',
      date: today,
      startTime: '06:30',
      endTime: '07:30',
      category: 'fitness',
      color: '#10b981',
      repeat: 'none',
    },
    {
      id: 'ev3',
      title: 'Kickoff: 12-Week GenAI Switch Sprint',
      date: '2027-01-01',
      startTime: '09:00',
      endTime: '10:00',
      category: 'career',
      color: '#7c3aed',
      repeat: 'none',
      notes: 'Target: offer signed by March 31, 2027!',
    },
    {
      id: 'ev4',
      title: 'Weekly Weigh-In & Body Check',
      date: '2027-01-03',
      startTime: '07:30',
      endTime: '07:45',
      category: 'health',
      color: '#06b6d4',
      repeat: 'weekly',
    },
    {
      id: 'ev5',
      title: 'Target: Complete Chat-with-PDF v2 Eval',
      date: '2027-02-10',
      startTime: '20:30',
      endTime: '22:30',
      category: 'career',
      color: '#4f46e5',
      repeat: 'none',
    },
    {
      id: 'ev6',
      title: 'Job Switch Target Milestone',
      date: '2027-03-31',
      startTime: '18:00',
      endTime: '19:00',
      category: 'career',
      color: '#e11d48',
      repeat: 'none',
    },
  ];

  const workoutLogs: WorkoutLog[] = [
    {
      id: 'wl1',
      date: d(6),
      programDayId: 'gym_upper_a',
      title: 'Upper A (Strength Focus)',
      mode: 'gym',
      durationMin: 55,
      exercises: [
        {
          exerciseId: 'ex_bench',
          sets: [
            { setNumber: 1, reps: 8, weightKg: 20, completed: true },
            { setNumber: 2, reps: 8, weightKg: 20, completed: true },
            { setNumber: 3, reps: 8, weightKg: 20, completed: true },
          ],
        },
        {
          exerciseId: 'ex_lat_pulldown',
          sets: [
            { setNumber: 1, reps: 10, weightKg: 25, completed: true },
            { setNumber: 2, reps: 10, weightKg: 25, completed: true },
            { setNumber: 3, reps: 10, weightKg: 25, completed: true },
          ],
        },
      ],
    },
    {
      id: 'wl2',
      date: d(4),
      programDayId: 'gym_lower_a',
      title: 'Lower A (Squat + Core)',
      mode: 'gym',
      durationMin: 50,
      exercises: [
        {
          exerciseId: 'ex_squat',
          sets: [
            { setNumber: 1, reps: 8, weightKg: 25, completed: true },
            { setNumber: 2, reps: 8, weightKg: 25, completed: true },
            { setNumber: 3, reps: 8, weightKg: 25, completed: true },
          ],
        },
        {
          exerciseId: 'ex_rdl',
          sets: [
            { setNumber: 1, reps: 10, weightKg: 20, completed: true },
            { setNumber: 2, reps: 10, weightKg: 20, completed: true },
            { setNumber: 3, reps: 10, weightKg: 20, completed: true },
          ],
        },
      ],
    },
    {
      id: 'wl3',
      date: d(2),
      programDayId: 'gym_upper_b',
      title: 'Upper B (Hypertrophy Focus)',
      mode: 'gym',
      durationMin: 55,
      exercises: [
        {
          exerciseId: 'ex_incline_db',
          sets: [
            { setNumber: 1, reps: 10, weightKg: 7.5, completed: true },
            { setNumber: 2, reps: 10, weightKg: 7.5, completed: true },
            { setNumber: 3, reps: 10, weightKg: 7.5, completed: true },
          ],
        },
        {
          exerciseId: 'ex_db_row',
          sets: [
            { setNumber: 1, reps: 10, weightKg: 10, completed: true },
            { setNumber: 2, reps: 10, weightKg: 10, completed: true },
            { setNumber: 3, reps: 10, weightKg: 10, completed: true },
          ],
        },
      ],
    },
  ];

  const bodyMetrics: BodyMetricEntry[] = [
    { id: 'bm1', date: d(21), weightKg: 46.6, chestCm: 84, armsCm: 25.5, waistCm: 67, thighsCm: 44, sleepHours: 7, sleepQuality: 3, mood: 3, energy: 3 },
    { id: 'bm2', date: d(14), weightKg: 46.8, chestCm: 84.5, armsCm: 25.8, waistCm: 67, thighsCm: 44.3, sleepHours: 7.5, sleepQuality: 4, mood: 4, energy: 4 },
    { id: 'bm3', date: d(7), weightKg: 47.0, chestCm: 84.8, armsCm: 26, waistCm: 67.2, thighsCm: 44.5, sleepHours: 8, sleepQuality: 4, mood: 4, energy: 4 },
    { id: 'bm4', date: d(1), weightKg: 47.1, sleepHours: 7.5, sleepQuality: 4, mood: 4, energy: 4 },
    { id: 'bm5', date: today, weightKg: 47.2, sleepHours: 8, sleepQuality: 4, mood: 5, energy: 4, notes: 'Felt energized after morning session.' },
  ];

  const studyHoursByDate: Record<string, number> = {
    [d(6)]: 2.0,
    [d(5)]: 3.5,
    [d(4)]: 2.5,
    [d(3)]: 1.5,
    [d(2)]: 2.0,
    [d(1)]: 3.0,
    [today]: 2.0,
  };

  const jobs: JobApplication[] = [
    {
      id: 'j1',
      company: 'Example AI Startup (Delhi NCR)',
      role: 'AI Application Engineer',
      stage: 'wishlist',
      link: 'https://wellfound.com',
      salary: '8–12 LPA',
      contact: 'Find senior dev for referral',
      dateApplied: today,
      notes: 'Focuses on RAG workflows for enterprise documents — strong fit with ERP background.',
    },
    {
      id: 'j2',
      company: 'SaaS ERP Product Firm (Gurugram)',
      role: 'Backend + AI Integration Engineer',
      stage: 'wishlist',
      link: 'https://linkedin.com/jobs',
      salary: '7–11 LPA',
      contact: '',
      dateApplied: today,
      notes: 'Java + Python stack listed; pitch ERP NL-to-SQL side project.',
    },
    {
      id: 'j3',
      company: 'Enterprise Automation Studio (Remote)',
      role: 'LLM / Python Developer',
      stage: 'applied',
      link: 'https://cutshort.io',
      salary: '6–10 LPA',
      contact: 'HR portal',
      dateApplied: d(2),
      followUpDate: format(subDays(new Date(), -5), 'yyyy-MM-dd'),
      notes: 'Applied with Chat-with-PDF v2 repo link.',
    },
  ];

  const mockInterviews: MockInterviewLog[] = [
    {
      id: 'mi1',
      date: d(3),
      topic: 'RAG Architecture & Python Fundamentals',
      interviewer: 'Self / AI Coach Mock',
      score: 7,
      feedback: 'Clear explanation of FAISS flow; tighten answers on hybrid search (BM25 + RRF) and eval metrics.',
    },
  ];

  const resumeChecklist: ChecklistItem[] = [
    { id: 'rc1', label: 'Keep strictly to 1 page, clean ATS-friendly PDF (no fancy 2-column graphics)', done: false },
    { id: 'rc2', label: 'Reframe ERP job with concrete business impact & schema/validation ownership', done: false },
    { id: 'rc3', label: 'Highlight IBM Applied AI internship with tech stack & outcome', done: true },
    { id: 'rc4', label: 'Feature 3 deployed AI projects with live link, GitHub & accuracy metrics', done: false },
    { id: 'rc5', label: 'Include keywords: Python, Java, SQL, PostgreSQL, FastAPI, LangChain, RAG, FAISS, Docker', done: false },
    { id: 'rc6', label: 'Mention notice period availability clearly in portal profiles', done: false },
  ];

  const linkedinChecklist: ChecklistItem[] = [
    { id: 'lc1', label: 'Headline: Software Engineer (Java, Python, SQL) | GenAI, RAG & LLM Apps', done: false },
    { id: 'lc2', label: 'About section: 3-line ERP-to-AI builder story with pinned links', done: false },
    { id: 'lc3', label: 'Add Featured section with demo videos/GIFs of RAG v2 & ERP Copilot', done: false },
    { id: 'lc4', label: 'Enable "Open to Work" (Recruiters only) for AI Engineer / LLM Dev roles', done: false },
    { id: 'lc5', label: 'Post 1 short technical learning update every week (build in public)', done: false },
  ];

  const expenses: ExpenseItem[] = [
    { id: 'ex1', date: d(5), title: 'Eggs (1 tray — 30 eggs)', category: 'food', amountInr: 210 },
    { id: 'ex2', date: d(4), title: 'Soya chunks (1 kg) + Roasted chana (500g)', category: 'food', amountInr: 225 },
    { id: 'ex3', date: d(3), title: 'Bananas (2 dozen) + Peanuts (500g)', category: 'food', amountInr: 210 },
    { id: 'ex4', date: d(2), title: 'Rolled Oats (1 kg) + Peanut Butter (500g)', category: 'food', amountInr: 390 },
    { id: 'ex5', date: d(1), title: 'Toned Milk + Curd top-up', category: 'food', amountInr: 185 },
    { id: 'ex6', date: d(1), title: 'Sattu (500g) + Paneer (250g)', category: 'food', amountInr: 185 },
  ];

  const goals: GoalItem[] = [
    { id: 'g_y1', title: 'Switch to GenAI / LLM Application Engineer role', horizon: 'yearly', period: '2027', category: 'career', progressPct: 20, notes: 'Target offer by end of Q1 2027, using ERP + IBM AI advantage.' },
    { id: 'g_y2', title: 'Reach 58–60 kg healthy lean muscle weight', horizon: 'yearly', period: '2027', category: 'fitness', progressPct: 10, notes: 'From 47 kg → ~1 kg/month steady lean bulk.' },
    { id: 'g_y3', title: 'Stay strictly within ₹2,000–4,000/mo budget', horizon: 'yearly', period: '2027', category: 'finance', progressPct: 70 },
    { id: 'g_q1', title: 'Complete 12-week GenAI roadmap & deploy 3 portfolio apps', horizon: 'quarterly', period: 'Q1 2027', category: 'learning', progressPct: 15, parentId: 'g_y1' },
    { id: 'g_q2', title: 'Hit 50.5 kg cleanly with 4-day workout consistency', horizon: 'quarterly', period: 'Q1 2027', category: 'fitness', progressPct: 12, parentId: 'g_y2' },
    { id: 'g_m1', title: 'Ship Chat-with-PDF v2 (Hybrid RAG + eval) & finish Weeks 1–4', horizon: 'monthly', period: '2027-01', category: 'learning', progressPct: 25, parentId: 'g_q1' },
    { id: 'g_m2', title: 'Hit 2,600 kcal & 100g protein on 25/31 days', horizon: 'monthly', period: '2027-01', category: 'fitness', progressPct: 20, parentId: 'g_q2' },
  ];

  const reviews: ReviewEntry[] = [
    {
      id: 'rv1',
      kind: 'weekly',
      periodLabel: 'Prep Week (Late Dec 2026)',
      date: d(1),
      wins: 'Set up Satyam 2027 Life Planner, locked daily templates, stocked cheap high-protein groceries.',
      misses: 'Late bedtime on 2 nights due to phone scrolling.',
      lessons: 'Phone outside bedroom + 10:30 PM screen cutoff makes 6 AM wake-up effortless.',
      nextFocus: 'Finish Week 1 Python + XML extractor and hit 4/4 workouts.',
    },
  ];

  const journal: JournalEntry[] = [
    {
      id: 'jn1',
      date: today,
      title: 'Day 1 mindset — Systems over willpower',
      content:
        'Going into 2027 with clear focus: become a strong GenAI engineer without burning out at my ERP job, build real muscle from 47 kg up toward 59 kg on a tight Indian food budget, and execute every single day.',
      moodTags: ['focused', 'motivated', 'calm'],
      moodScore: 4,
    },
  ];

  const weekdayBlocks = SEED_TEMPLATES[0].blocks.map((b) => ({ ...b, id: `${b.id}_${today}` }));

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    profile: SEED_PROFILE,
    settings: SEED_SETTINGS,
    quotes: SEED_QUOTES,
    events,
    holidays: SEED_HOLIDAYS_2027,
    templates: SEED_TEMPLATES,
    dayPlans: { [today]: weekdayBlocks },
    pomodoroSessions: [
      { id: 'pm1', date: d(1), minutes: 50, topic: 'RAG Ingestion Refactor', completedAt: new Date().toISOString() },
      { id: 'pm2', date: today, minutes: 25, topic: 'Pydantic Structured Output', completedAt: new Date().toISOString() },
    ],
    tasks,
    habits: createSeedHabits(),
    exerciseLibrary: SEED_EXERCISES,
    workoutPrograms: SEED_WORKOUT_PROGRAMS,
    workoutLogs,
    foods: SEED_FOODS,
    mealEntries,
    mealPlanTemplate: SEED_MEAL_PLAN_7DAY,
    supplements: SEED_SUPPLEMENTS,
    waterLogs: { [d(2)]: 2500, [d(1)]: 2750, [today]: 1750 },
    bodyMetrics,
    studyWeeks: SEED_STUDY_WEEKS,
    studyHoursByDate,
    studyResources: SEED_RESOURCES,
    projects: SEED_PROJECTS,
    dsa: {
      totalSolved: 14,
      easy: 10,
      medium: 4,
      hard: 0,
      target: 50,
      recentProblems: [
        { id: 'dsa1', title: 'Two Sum', difficulty: 'easy', topic: 'HashMap', date: d(3) },
        { id: 'dsa2', title: 'Valid Anagram', difficulty: 'easy', topic: 'Strings', date: d(2) },
        { id: 'dsa3', title: 'Group Anagrams', difficulty: 'medium', topic: 'HashMap', date: d(1) },
      ],
    },
    flashcards: SEED_FLASHCARDS,
    jobs,
    mockInterviews,
    interviewQuestions: SEED_INTERVIEW_QUESTIONS,
    resumeChecklist,
    linkedinChecklist,
    expenses,
    goals,
    reviews,
    journal,
    unlockedBadges: ['first_habit', 'first_workout', 'study_10h', 'first_review', 'budget_smart'],
  };
}
