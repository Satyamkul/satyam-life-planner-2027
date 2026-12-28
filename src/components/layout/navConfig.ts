import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  Clock,
  CheckSquare,
  Flame,
  Dumbbell,
  Utensils,
  Scale,
  GraduationCap,
  Briefcase,
  Wallet,
  Target,
  BarChart3,
  Settings,
} from 'lucide-react';
import type { NavModule } from '../../types';

export interface NavItemDef {
  id: NavModule;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'Core' | 'Health' | 'Career & Money' | 'System';
}

export const NAV_ITEMS: NavItemDef[] = [
  { id: 'dashboard', label: 'Today', shortLabel: 'Today', icon: LayoutDashboard, group: 'Core' },
  { id: 'day-planner', label: 'Day Planner', shortLabel: 'Plan', icon: Clock, group: 'Core' },
  { id: 'tasks', label: 'Tasks & Kanban', shortLabel: 'Tasks', icon: CheckSquare, group: 'Core' },
  { id: 'habits', label: 'Habits', shortLabel: 'Habits', icon: Flame, group: 'Core' },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Cal', icon: CalendarDays, group: 'Core' },
  { id: 'holidays', label: 'Holidays 2027', shortLabel: 'Holidays', icon: Sparkles, group: 'Core' },
  { id: 'workout', label: 'Workouts', shortLabel: 'Gym', icon: Dumbbell, group: 'Health' },
  { id: 'nutrition', label: 'Meals & Macros', shortLabel: 'Meals', icon: Utensils, group: 'Health' },
  { id: 'body', label: 'Body & Health', shortLabel: 'Body', icon: Scale, group: 'Health' },
  { id: 'study', label: 'GenAI Study', shortLabel: 'Study', icon: GraduationCap, group: 'Career & Money' },
  { id: 'jobs', label: 'Job Search', shortLabel: 'Jobs', icon: Briefcase, group: 'Career & Money' },
  { id: 'budget', label: 'Budget (₹)', shortLabel: 'Budget', icon: Wallet, group: 'Career & Money' },
  { id: 'goals', label: 'Goals & Reviews', shortLabel: 'Goals', icon: Target, group: 'System' },
  { id: 'insights', label: 'Insights & Badges', shortLabel: 'Stats', icon: BarChart3, group: 'System' },
  { id: 'settings', label: 'Settings & Sync', shortLabel: 'Settings', icon: Settings, group: 'System' },
];
