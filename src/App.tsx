import React, { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { usePlannerStore } from './store/usePlannerStore';
import { useThemeSync } from './hooks/useTheme';
import { AppShell } from './components/layout/AppShell';
import { LoadingSkeleton } from './components/ui/GlassUI';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { CalendarPage } from './features/calendar/CalendarPage';
import { HolidaysPage } from './features/holidays/HolidaysPage';
import { DayPlannerPage } from './features/day-planner/DayPlannerPage';
import { TasksPage } from './features/tasks/TasksPage';
import { HabitsPage } from './features/habits/HabitsPage';
import { WorkoutPage } from './features/workout/WorkoutPage';
import { NutritionPage } from './features/nutrition/NutritionPage';
import { BodyHealthPage } from './features/body/BodyHealthPage';
import { StudyPage } from './features/study/StudyPage';
import { JobsPage } from './features/jobs/JobsPage';
import { BudgetPage } from './features/budget/BudgetPage';
import { GoalsPage } from './features/goals/GoalsPage';
import { InsightsPage } from './features/insights/InsightsPage';
import { SettingsPage } from './features/settings/SettingsPage';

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

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <MotionConfig reducedMotion="user">
      <AppShell>
        {hydrated ? (
          <ActiveModuleView />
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
