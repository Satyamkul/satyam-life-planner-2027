import React, { Suspense, lazy, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { usePlannerStore } from './store/usePlannerStore';
import { useThemeSync } from './hooks/useTheme';
import { useAutoCloudSync } from './hooks/useAutoCloudSync';
import { AppShell } from './components/layout/AppShell';
import { LoadingSkeleton } from './components/ui/GlassUI';
import { DashboardPage } from './features/dashboard/DashboardPage';

// Lazy-load secondary modules so initial page load stays fast
const CalendarPage = lazy(() =>
  import('./features/calendar/CalendarPage').then((m) => ({ default: m.CalendarPage })),
);
const HolidaysPage = lazy(() =>
  import('./features/holidays/HolidaysPage').then((m) => ({ default: m.HolidaysPage })),
);
const DayPlannerPage = lazy(() =>
  import('./features/day-planner/DayPlannerPage').then((m) => ({ default: m.DayPlannerPage })),
);
const TasksPage = lazy(() =>
  import('./features/tasks/TasksPage').then((m) => ({ default: m.TasksPage })),
);
const HabitsPage = lazy(() =>
  import('./features/habits/HabitsPage').then((m) => ({ default: m.HabitsPage })),
);
const WorkoutPage = lazy(() =>
  import('./features/workout/WorkoutPage').then((m) => ({ default: m.WorkoutPage })),
);
const NutritionPage = lazy(() =>
  import('./features/nutrition/NutritionPage').then((m) => ({ default: m.NutritionPage })),
);
const BodyHealthPage = lazy(() =>
  import('./features/body/BodyHealthPage').then((m) => ({ default: m.BodyHealthPage })),
);
const StudyPage = lazy(() =>
  import('./features/study/StudyPage').then((m) => ({ default: m.StudyPage })),
);
const JobsPage = lazy(() =>
  import('./features/jobs/JobsPage').then((m) => ({ default: m.JobsPage })),
);
const BudgetPage = lazy(() =>
  import('./features/budget/BudgetPage').then((m) => ({ default: m.BudgetPage })),
);
const GoalsPage = lazy(() =>
  import('./features/goals/GoalsPage').then((m) => ({ default: m.GoalsPage })),
);
const InsightsPage = lazy(() =>
  import('./features/insights/InsightsPage').then((m) => ({ default: m.InsightsPage })),
);
const SettingsPage = lazy(() =>
  import('./features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

function ActiveModuleView() {
  const active = usePlannerStore((s) => s.activeModule);
  switch (active) {
    case 'dashboard':
      return <DashboardPage />;
    case 'calendar':
      return <CalendarPage />;
    case 'holidays':
      return <HolidaysPage />;
    case 'day-planner':
      return <DayPlannerPage />;
    case 'tasks':
      return <TasksPage />;
    case 'habits':
      return <HabitsPage />;
    case 'workout':
      return <WorkoutPage />;
    case 'nutrition':
      return <NutritionPage />;
    case 'body':
      return <BodyHealthPage />;
    case 'study':
      return <StudyPage />;
    case 'jobs':
      return <JobsPage />;
    case 'budget':
      return <BudgetPage />;
    case 'goals':
      return <GoalsPage />;
    case 'insights':
      return <InsightsPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
}

export function App() {
  const hydrate = usePlannerStore((s) => s.hydrate);
  const hydrated = usePlannerStore((s) => s.hydrated);
  useThemeSync();
  useAutoCloudSync();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <MotionConfig reducedMotion="user">
      <AppShell>
        {hydrated ? (
          <Suspense
            fallback={
              <div className="p-4">
                <LoadingSkeleton lines={4} />
              </div>
            }
          >
            <ActiveModuleView />
          </Suspense>
        ) : (
          <div className="p-6">
            <LoadingSkeleton lines={5} />
          </div>
        )}
      </AppShell>
    </MotionConfig>
  );
}

export default App;
