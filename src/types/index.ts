export type NavModule =
  | 'dashboard'
  | 'calendar'
  | 'holidays'
  | 'day-planner'
  | 'tasks'
  | 'habits'
  | 'workout'
  | 'nutrition'
  | 'body'
  | 'study'
  | 'jobs'
  | 'budget'
  | 'goals'
  | 'insights'
  | 'settings';

export type ThemeMode = 'system' | 'light' | 'dark';

export type AccentColorKey = 'indigo' | 'violet' | 'cyan' | 'emerald' | 'rose' | 'amber';

export interface ScoreWeights {
  habits: number;
  workout: number;
  meals: number;
  study: number;
  sleep: number;
}

export interface UserProfile {
  name: string;
  age: number;
  location: string;
  currentRole: string;
  currentCompanyStart: string; // YYYY-MM-DD
  targetRole: string;
  jobSwitchTargetDate: string; // YYYY-MM-DD
  yearEndTargetDate: string; // YYYY-MM-DD
  heightCm: number;
  startWeightKg: number;
  goalWeightKg: number;
  monthlyBudgetInr: number;
  dailyCalorieTarget: number;
  dailyProteinTargetG: number;
  dailyWaterTargetMl: number;
  dailyStudyTargetHrs: number;
  dailySleepTargetHrs: number;
  weeklyApplicationTarget: number;
  officeStart: string; // HH:mm
  officeEnd: string; // HH:mm
  skills: string[];
  weekStartsOn: 0 | 1; // 0 = Sun, 1 = Mon
}

export interface NotificationSettings {
  enabled: boolean;
  morningBriefing: boolean;
  studyBlockReminder: boolean;
  hydrationReminder: boolean;
  eveningReview: boolean;
}

export interface AppSettings {
  theme: ThemeMode;
  accent: AccentColorKey;
  scoreWeights: ScoreWeights;
  pomodoroFocusMin: number;
  pomodoroBreakMin: number;
  pomodoroLongBreakMin: number;
  notifications: NotificationSettings;
  workoutMode: 'gym' | 'home';
  activeWorkoutProgramId: string;
}

export interface QuoteItem {
  id: string;
  text: string;
  author: string;
}

// ---------- Calendar & Holidays ----------
export type EventCategory = 'career' | 'study' | 'fitness' | 'personal' | 'work' | 'health';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  category: EventCategory;
  color: string;
  reminder?: boolean;
  repeat: 'none' | 'daily' | 'weekly' | 'monthly';
  notes?: string;
}

export interface HolidayItem {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  type: 'national' | 'festival' | 'optional';
  isLunar: boolean; // if true, show "verify date" badge
  notes?: string;
}

// ---------- Day Planner ----------
export type TimeBlockCategory =
  | 'sleep'
  | 'work'
  | 'study'
  | 'workout'
  | 'meal'
  | 'commute'
  | 'break'
  | 'review'
  | 'personal';

export interface TimeBlock {
  id: string;
  title: string;
  startMin: number; // minutes from midnight (300 = 5:00am, 1380 = 11:00pm)
  durationMin: number; // e.g., 30, 60, 90
  category: TimeBlockCategory;
  done?: boolean;
  notes?: string;
}

export interface DayTemplate {
  id: string;
  name: string;
  kind: 'weekday' | 'weekend';
  blocks: TimeBlock[];
}

export interface PomodoroSession {
  id: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  topic?: string;
  taskId?: string;
  completedAt: string; // ISO
}

// ---------- Tasks ----------
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  notes?: string;
  priority: TaskPriority;
  status: TaskStatus;
  tags: string[];
  dueDate?: string; // YYYY-MM-DD
  isTop3?: boolean;
  recurring: 'none' | 'daily' | 'weekdays' | 'weekly';
  subtasks: Subtask[];
  createdAt: string;
  completedDates?: string[]; // for recurring tasks
}

// ---------- Habits ----------
export interface HabitItem {
  id: string;
  title: string;
  icon: string;
  color: string;
  targetPerDay?: string;
  order: number;
  completions: Record<string, boolean>; // YYYY-MM-DD -> true
}

// ---------- Workouts ----------
export type MuscleGroup = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'full_body';

export interface ExerciseLibraryItem {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: 'gym' | 'home' | 'both';
  defaultSets: number;
  defaultReps: number;
  notes?: string;
}

export interface WorkoutProgramExercise {
  exerciseId: string;
  sets: number;
  targetReps: number;
  restSec: number;
}

export interface WorkoutProgramDay {
  id: string;
  name: string; // e.g. "Upper A"
  dayLabel: string; // e.g. "Mon"
  warmup: string;
  exercises: WorkoutProgramExercise[];
}

export interface WorkoutProgram {
  id: string;
  name: string;
  mode: 'gym' | 'home';
  days: WorkoutProgramDay[];
  restDayGuidance: string;
}

export interface LoggedSet {
  setNumber: number;
  reps: number;
  weightKg: number;
  completed: boolean;
}

export interface WorkoutExerciseLog {
  exerciseId: string;
  sets: LoggedSet[];
}

export interface WorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  programDayId?: string;
  title: string;
  mode: 'gym' | 'home';
  durationMin: number;
  exercises: WorkoutExerciseLog[];
  notes?: string;
}

// ---------- Nutrition ----------
export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export interface FoodItem {
  id: string;
  name: string;
  serving: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  costInr: number;
  isVeg: boolean;
  isEgg?: boolean;
  category: 'grain' | 'protein' | 'dairy' | 'fruit' | 'nut_seed' | 'sabzi' | 'meal' | 'snack';
  custom?: boolean;
}

export interface MealEntry {
  id: string;
  date: string; // YYYY-MM-DD
  slot: MealSlot;
  foodId: string;
  foodName: string;
  quantity: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  costInr: number;
}

export interface DayMealPlanTemplate {
  day: string; // Mon..Sun
  eggFreeNote?: string;
  slots: Record<MealSlot, Array<{ foodId: string; quantity: number }>>;
}

export interface SupplementItem {
  id: string;
  name: string;
  dose: string;
  optional: boolean;
  costNote: string;
  monthlyCostInr: number;
  takenDates: Record<string, boolean>;
}

// ---------- Body & Health ----------
export interface BodyMetricEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg?: number;
  chestCm?: number;
  armsCm?: number;
  waistCm?: number;
  thighsCm?: number;
  sleepHours?: number;
  sleepQuality?: 1 | 2 | 3 | 4 | 5;
  mood?: 1 | 2 | 3 | 4 | 5;
  energy?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface ProgressPhotoMeta {
  id: string;
  date: string; // YYYY-MM-DD
  label: string;
  weightKg?: number;
  dataUrl: string; // stored separately in Dexie photos table
}

// ---------- Study Tracker (GenAI Career) ----------
export interface RoadmapCheckpoint {
  id: string;
  title: string;
  done: boolean;
}

export interface StudyWeek {
  id: string;
  weekNumber: number; // 1..12
  title: string;
  focus: string;
  targetHours: number;
  hoursLogged: number;
  checkpoints: RoadmapCheckpoint[];
  notesMarkdown: string;
}

export interface StudyResource {
  id: string;
  title: string;
  url: string;
  type: 'course' | 'video' | 'docs' | 'repo' | 'article';
  weekRef?: number;
  isFree: boolean;
  done: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  liveUrl?: string;
  status: 'idea' | 'in_progress' | 'deployed';
  progressPct: number;
  highlights: string;
}

export interface DsaLog {
  totalSolved: number;
  easy: number;
  medium: number;
  hard: number;
  target: number;
  recentProblems: Array<{
    id: string;
    title: string;
    difficulty: 'easy' | 'medium' | 'hard';
    topic: string;
    date: string;
  }>;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  topic: string;
  ease: number; // SM-2 ease factor
  intervalDays: number;
  reps: number;
  nextReviewDate: string; // YYYY-MM-DD
}

// ---------- Job Search ----------
export type JobStage =
  | 'wishlist'
  | 'applied'
  | 'referral'
  | 'test'
  | 'interview'
  | 'offer'
  | 'rejected';

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  stage: JobStage;
  link: string;
  salary: string;
  contact: string;
  dateApplied: string; // YYYY-MM-DD
  followUpDate?: string;
  notes: string;
}

export interface MockInterviewLog {
  id: string;
  date: string;
  topic: string;
  interviewer: string;
  score: number; // 1..10
  feedback: string;
}

export interface InterviewQuestion {
  id: string;
  category: 'GenAI' | 'LLM' | 'RAG' | 'Agents' | 'Python' | 'SQL' | 'Java' | 'Behavioral';
  question: string;
  answerHint: string;
  confidence: 1 | 2 | 3; // 1=needs work, 2=okay, 3=solid
  practiced: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

// ---------- Budget ----------
export type ExpenseCategory = 'food' | 'learning' | 'supplements' | 'other';

export interface ExpenseItem {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: ExpenseCategory;
  amountInr: number;
  notes?: string;
}

// ---------- Goals, Reviews & Journal ----------
export type GoalHorizon = 'yearly' | 'quarterly' | 'monthly';

export interface GoalItem {
  id: string;
  title: string;
  horizon: GoalHorizon;
  period: string; // e.g., "2027", "Q1 2027", "2027-01"
  category: 'career' | 'fitness' | 'finance' | 'habits' | 'learning';
  progressPct: number;
  parentId?: string;
  notes?: string;
}

export interface ReviewEntry {
  id: string;
  kind: 'weekly' | 'monthly';
  periodLabel: string; // e.g., "2027-W01" or "2027-01"
  date: string;
  wins: string;
  misses: string;
  lessons: string;
  nextFocus: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  moodTags: string[];
  moodScore: 1 | 2 | 3 | 4 | 5;
}

// ---------- Root Serializable State ----------
export interface PlannerState {
  version: number;
  updatedAt: string; // ISO
  profile: UserProfile;
  settings: AppSettings;
  quotes: QuoteItem[];
  events: CalendarEvent[];
  holidays: HolidayItem[];
  templates: DayTemplate[];
  dayPlans: Record<string, TimeBlock[]>; // YYYY-MM-DD -> blocks
  pomodoroSessions: PomodoroSession[];
  tasks: TaskItem[];
  habits: HabitItem[];
  exerciseLibrary: ExerciseLibraryItem[];
  workoutPrograms: WorkoutProgram[];
  workoutLogs: WorkoutLog[];
  foods: FoodItem[];
  mealEntries: MealEntry[];
  mealPlanTemplate: DayMealPlanTemplate[];
  supplements: SupplementItem[];
  waterLogs: Record<string, number>; // YYYY-MM-DD -> ml
  bodyMetrics: BodyMetricEntry[];
  studyWeeks: StudyWeek[];
  studyHoursByDate: Record<string, number>; // YYYY-MM-DD -> hours
  studyResources: StudyResource[];
  projects: PortfolioProject[];
  dsa: DsaLog;
  flashcards: FlashcardItem[];
  jobs: JobApplication[];
  mockInterviews: MockInterviewLog[];
  interviewQuestions: InterviewQuestion[];
  resumeChecklist: ChecklistItem[];
  linkedinChecklist: ChecklistItem[];
  expenses: ExpenseItem[];
  goals: GoalItem[];
  reviews: ReviewEntry[];
  journal: JournalEntry[];
  unlockedBadges: string[];
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'error';
  undoAction?: () => void;
}
