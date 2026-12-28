import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from 'recharts';
import {
  Sparkles,
  Flame,
  Dumbbell,
  Trophy,
  Utensils,
  BookOpen,
  Rocket,
  Briefcase,
  Compass,
  Wallet,
  Lock,
} from 'lucide-react';
import { parseISO, getDay } from 'date-fns';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassCard, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, formatInr, getLastNDates } from '../../utils/date';
import { calculateStreaks, computeDateScoreFromState } from '../../utils/metrics';
import { BADGE_DEFINITIONS } from '../../utils/effects';

const BADGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Flame,
  Dumbbell,
  Trophy,
  Utensils,
  BookOpen,
  Rocket,
  Briefcase,
  Compass,
  Wallet,
};

export const InsightsPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const today = TODAY_ISO();

  const last14 = useMemo(
    () =>
      getLastNDates(14).map((dk) => {
        const score = computeDateScoreFromState(data, dk);
        const study = data.studyHoursByDate[dk] || 0;
        const cals = data.mealEntries.filter((m) => m.date === dk).reduce((s, m) => s + m.calories, 0);
        const habitRate =
          data.habits.length > 0
            ? Math.round((data.habits.filter((h) => h.completions[dk]).length / data.habits.length) * 100)
            : 0;
        const spend = data.expenses.filter((e) => e.date === dk).reduce((s, e) => s + e.amountInr, 0);
        return { date: dk.slice(5), fullDate: dk, score, study, cals, habitRate, spend };
      }),
    [data],
  );

  const bestDayOfWeek = useMemo(() => {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const sums = Array(7).fill(0);
    const counts = Array(7).fill(0);
    for (const d of last14) {
      const idx = getDay(parseISO(d.fullDate));
      sums[idx] += d.score;
      counts[idx] += 1;
    }
    let bestIdx = 0;
    let bestAvg = -1;
    for (let i = 0; i < 7; i++) {
      if (counts[i] === 0) continue;
      const avg = sums[i] / counts[i];
      if (avg > bestAvg) {
        bestAvg = avg;
        bestIdx = i;
      }
    }
    return { day: names[bestIdx], avg: Math.max(0, Math.round(bestAvg)) };
  }, [last14]);

  const weightTrend = useMemo(
    () =>
      [...data.bodyMetrics]
        .filter((b) => b.weightKg)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((b) => ({ date: b.date.slice(5), weight: b.weightKg })),
    [data.bodyMetrics],
  );

  const totalStudyHrs = Object.values(data.studyHoursByDate).reduce((s, v) => s + v, 0);
  const totalSpend = data.expenses.reduce((s, e) => s + e.amountInr, 0);
  const bestStreak = Math.max(0, ...data.habits.map((h) => calculateStreaks(h.completions, today).best));

  const tooltipStyle = {
    borderRadius: 12,
    background: 'rgba(15,23,42,0.88)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#fff',
    fontSize: 12,
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Insights & Achievements"
        subtitle="See your compounding momentum across study, workouts, weight, calories, habits & budget"
      />

      {/* Highlight Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <GlassCard className="p-4">
          <div className="text-xs text-slate-500">Best Day of Week</div>
          <div className="text-2xl font-extrabold text-accent mt-1">{bestDayOfWeek.day}</div>
          <div className="text-[11px] text-slate-500">Avg score: {bestDayOfWeek.avg}/100</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-500">Total Study Hours</div>
          <div className="text-2xl font-extrabold text-indigo-500 mt-1">{totalStudyHrs.toFixed(1)}h</div>
          <div className="text-[11px] text-slate-500">DSA solved: {data.dsa.totalSolved}</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-500">Best Habit Streak</div>
          <div className="text-2xl font-extrabold text-amber-500 mt-1">{bestStreak} days</div>
          <div className="text-[11px] text-slate-500">Workouts logged: {data.workoutLogs.length}</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-500">Total Logged Spend</div>
          <div className="text-2xl font-extrabold text-emerald-500 mt-1">{formatInr(totalSpend)}</div>
          <div className="text-[11px] text-slate-500">Limit: {formatInr(data.profile.monthlyBudgetInr)}/mo</div>
        </GlassCard>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard>
          <h3 className="font-bold text-sm mb-3">14-Day Study Hours</h3>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last14}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="study" fill="#4f46e5" radius={[6, 6, 3, 3]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-bold text-sm mb-3">Habit Completion Rate (%)</h3>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last14}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="habitRate" stroke="#10b981" fill="#10b98133" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-bold text-sm mb-3">Body Weight Trend (kg)</h3>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightTrend}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="weight" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-bold text-sm mb-3">14-Day Calories Logged</h3>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last14}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="cals" fill="#f59e0b" radius={[6, 6, 3, 3]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Unlockable Badges */}
      <GlassCard>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-base">Achievements & Badges</h2>
          <Badge tone="accent">
            {data.unlockedBadges.length} / {BADGE_DEFINITIONS.length} unlocked
          </Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {BADGE_DEFINITIONS.map((b) => {
            const unlocked = data.unlockedBadges.includes(b.id);
            const Icon = BADGE_ICONS[b.icon] || Sparkles;
            return (
              <div
                key={b.id}
                className={`p-3.5 rounded-2xl border text-center transition ${
                  unlocked
                    ? 'bg-accent/15 border-accent/40 shadow-glow'
                    : 'bg-white/25 dark:bg-white/[0.03] border-slate-900/10 dark:border-white/10 opacity-55'
                }`}
              >
                <div
                  className={`w-10 h-10 mx-auto rounded-xl flex items-center justify-center mb-2 ${
                    unlocked ? 'bg-accent text-white' : 'bg-slate-500/20 text-slate-500'
                  }`}
                >
                  {unlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                </div>
                <div className="font-bold text-xs">{b.title}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{b.desc}</div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};
