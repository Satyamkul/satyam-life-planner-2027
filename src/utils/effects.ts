import confetti from 'canvas-confetti';

export function fireConfetti() {
  if (typeof window === 'undefined') return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  confetti({
    particleCount: 70,
    spread: 65,
    origin: { y: 0.72 },
    colors: ['#4f46e5', '#7c3aed', '#06b6d4', '#10b981', '#f59e0b'],
    disableForReducedMotion: true,
  });
}

export const ACCENT_PRESETS: Record<string, { label: string; rgb: string; hex: string }> = {
  indigo: { label: 'Indigo', rgb: '79 70 229', hex: '#4f46e5' },
  violet: { label: 'Violet', rgb: '124 58 237', hex: '#7c3aed' },
  cyan: { label: 'Cyan', rgb: '8 145 178', hex: '#0891b2' },
  emerald: { label: 'Emerald', rgb: '5 150 105', hex: '#059669' },
  rose: { label: 'Rose', rgb: '225 29 72', hex: '#e11d48' },
  amber: { label: 'Amber', rgb: '217 119 6', hex: '#d97706' },
};

export const BADGE_DEFINITIONS = [
  { id: 'first_habit', title: 'First Check-In', desc: 'Complete your first daily habit', icon: 'Sparkles' },
  { id: 'streak_7', title: '7-Day Igniter', desc: 'Hit a 7-day habit streak', icon: 'Flame' },
  { id: 'first_workout', title: 'Iron Start', desc: 'Log your first workout session', icon: 'Dumbbell' },
  { id: 'workouts_10', title: 'Consistency King', desc: 'Complete 10 logged workouts', icon: 'Trophy' },
  { id: 'protein_target', title: 'Macro Sniper', desc: 'Hit your daily protein target', icon: 'Utensils' },
  { id: 'study_10h', title: 'Deep Learner', desc: 'Log 10+ total GenAI study hours', icon: 'BookOpen' },
  { id: 'project_shipped', title: 'Builder Mode', desc: 'Deploy a portfolio project', icon: 'Rocket' },
  { id: 'jobs_5', title: 'Outreach Active', desc: 'Track 5+ job applications', icon: 'Briefcase' },
  { id: 'first_review', title: 'Self-Aware', desc: 'Write your first weekly review', icon: 'Compass' },
  { id: 'budget_smart', title: 'Budget Disciplined', desc: 'Track 5+ expenses under budget', icon: 'Wallet' },
] as const;

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
