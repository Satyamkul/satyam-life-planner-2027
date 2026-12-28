import React, { useMemo, useState } from 'react';
import {
  Flame,
  Droplets,
  Dumbbell,
  BookOpen,
  Utensils,
  CheckCircle2,
  Circle,
  Plus,
  Pencil,
  Trash2,
  ArrowRight,
  CalendarClock,
  Sparkles,
} from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { usePlannerStore } from '../../store/usePlannerStore';
import {
  AnimatedNumber,
  Badge,
  GlassButton,
  GlassCard,
  GlassModal,
  ProgressRing,
} from '../../components/ui/GlassUI';
import {
  TODAY_ISO,
  daysUntil,
  formatDisplayDate,
  formatMinutesTo12h,
  getGreeting,
  getLastNDates,
  uid,
} from '../../utils/date';
import { calculateStreaks, computeDateScoreFromState } from '../../utils/metrics';
import { sumMacros } from '../../utils/nutrition';

export const DashboardPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const setActiveModule = usePlannerStore((s) => s.setActiveModule);
  const addToast = usePlannerStore((s) => s.addToast);

  const today = TODAY_ISO();
  const [quoteIdx, setQuoteIdx] = useState(() => new Date().getDate() % Math.max(1, data.quotes.length));
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteAuthor, setNewQuoteAuthor] = useState('');

  const todayScore = useMemo(() => computeDateScoreFromState(data, today), [data, today]);
  const todayMeals = useMemo(() => data.mealEntries.filter((m) => m.date === today), [data.mealEntries, today]);
  const macros = useMemo(() => sumMacros(todayMeals), [todayMeals]);
  const todayWater = data.waterLogs[today] || 0;
  const todayStudy = data.studyHoursByDate[today] || 0;
  const todayWorkout = data.workoutLogs.find((w) => w.date === today);
  const todaySchedule = data.dayPlans[today] || [];
  const top3Tasks = data.tasks.filter((t) => t.isTop3 && t.status !== 'done').slice(0, 3);
  const doneHabitsCount = data.habits.filter((h) => h.completions[today]).length;

  const bestStreak = useMemo(
    () => Math.max(0, ...data.habits.map((h) => calculateStreaks(h.completions, today).current)),
    [data.habits, today],
  );

  const weeklyChartData = useMemo(() => {
    return getLastNDates(7).map((dateStr) => ({
      day: new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' }),
      score: computeDateScoreFromState(data, dateStr),
      study: data.studyHoursByDate[dateStr] || 0,
    }));
  }, [data]);

  const activeQuote = data.quotes[quoteIdx % Math.max(1, data.quotes.length)] ?? {
    id: 'fallback',
    text: 'Consistent execution beats intensity.',
    author: '2027 Rule',
  };

  const jobDaysLeft = daysUntil(data.profile.jobSwitchTargetDate);
  const yearDaysLeft = daysUntil(data.profile.yearEndTargetDate);
  const latestWeight =
    [...data.bodyMetrics].filter((b) => b.weightKg).sort((a, b) => b.date.localeCompare(a.date))[0]?.weightKg ??
    data.profile.startWeightKg;

  const toggleHabit = (habitId: string) => {
    const nextDone = !data.habits.find((h) => h.id === habitId)?.completions[today];
    updateData(
      (prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === habitId ? { ...h, completions: { ...h.completions, [today]: nextDone } } : h,
        ),
      }),
      { celebrate: nextDone && doneHabitsCount + 1 === data.habits.length },
    );
  };

  const toggleTask = (taskId: string) => {
    updateData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status: t.status === 'done' ? 'todo' : 'done' } : t,
      ),
    }));
    addToast('Priority updated', 'success');
  };

  const addWater = (ml: number) => {
    updateData((prev) => ({
      ...prev,
      waterLogs: { ...prev.waterLogs, [today]: (prev.waterLogs[today] || 0) + ml },
    }));
    addToast(`+${ml} ml logged`, 'info');
  };

  const addQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuoteText.trim()) return;
    updateData((prev) => ({
      ...prev,
      quotes: [...prev.quotes, { id: uid('q'), text: newQuoteText.trim(), author: newQuoteAuthor.trim() || 'Satyam' }],
    }));
    setNewQuoteText('');
    setNewQuoteAuthor('');
  };

  const nextHoliday = useMemo(
    () => [...data.holidays].filter((h) => h.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0],
    [data.holidays, today],
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Hero Header Card */}
      <GlassCard className="relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">
                <Sparkles className="w-3 h-3" /> {formatDisplayDate(today)}
              </Badge>
              <Badge tone="success">
                <Flame className="w-3 h-3" /> {bestStreak}-day streak
              </Badge>
              {nextHoliday && (
                <button onClick={() => setActiveModule('holidays')}>
                  <Badge tone="info">
                    Next holiday: {nextHoliday.name} ({daysUntil(nextHoliday.date)}d)
                  </Badge>
                </button>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {getGreeting()}, {data.profile.name.split(' ')[0]} 👋
            </h1>
            <div className="flex items-start gap-2 max-w-2xl">
              <button
                onClick={() => setQuoteIdx((i) => (i + 1) % Math.max(1, data.quotes.length))}
                className="text-left text-xs sm:text-sm italic text-slate-700 dark:text-slate-300 hover:text-accent transition-colors"
                title="Click for next quote"
              >
                “{activeQuote.text}” <span className="not-italic font-semibold">— {activeQuote.author}</span>
              </button>
              <button
                onClick={() => setQuoteModalOpen(true)}
                aria-label="Edit quotes"
                className="p-1 rounded-lg hover:bg-slate-900/10 dark:hover:bg-white/10 text-slate-500 shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Score Ring + Countdowns */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-4">
            <ProgressRing
              value={todayScore}
              size={104}
              strokeWidth={10}
              label={`${todayScore}`}
              sublabel="Day Score"
            />
            <div className="grid grid-cols-2 gap-2.5 min-w-[190px]">
              <button
                onClick={() => setActiveModule('jobs')}
                className="text-left p-3 rounded-2xl bg-white/45 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 hover:border-accent/40 transition"
              >
                <div className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1">
                  <CalendarClock className="w-3 h-3" /> Job Switch
                </div>
                <div className="text-xl font-extrabold mt-0.5">
                  <AnimatedNumber value={Math.max(0, jobDaysLeft)} suffix="d" />
                </div>
                <div className="text-[10px] text-slate-500">{data.profile.jobSwitchTargetDate}</div>
              </button>
              <button
                onClick={() => setActiveModule('goals')}
                className="text-left p-3 rounded-2xl bg-white/45 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 hover:border-accent/40 transition"
              >
                <div className="text-[10px] font-bold uppercase text-slate-500">Year End</div>
                <div className="text-xl font-extrabold mt-0.5">
                  <AnimatedNumber value={Math.max(0, yearDaysLeft)} suffix="d" />
                </div>
                <div className="text-[10px] text-slate-500">
                  Weight: {latestWeight} / {data.profile.goalWeightKg} kg
                </div>
              </button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <GlassCard hover onClick={() => setActiveModule('nutrition')} delay={0.04}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Calories</span>
            <Utensils className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold">
            <AnimatedNumber value={macros.calories} />
          </div>
          <div className="text-[11px] text-slate-500 mb-2">
            / {data.profile.dailyCalorieTarget} kcal · {macros.proteinG}g / {data.profile.dailyProteinTargetG}g P
          </div>
          <div className="h-2 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, (macros.calories / data.profile.dailyCalorieTarget) * 100)}%` }}
            />
          </div>
        </GlassCard>

        <GlassCard hover onClick={() => setActiveModule('study')} delay={0.08}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">GenAI Study</span>
            <BookOpen className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-extrabold">
            <AnimatedNumber value={todayStudy} decimals={1} suffix=" hrs" />
          </div>
          <div className="text-[11px] text-slate-500 mb-2">
            Target: {data.profile.dailyStudyTargetHrs} hrs · DSA {data.dsa.totalSolved}/{data.dsa.target}
          </div>
          <div className="h-2 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, (todayStudy / data.profile.dailyStudyTargetHrs) * 100)}%` }}
            />
          </div>
        </GlassCard>

        <GlassCard delay={0.12}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Water</span>
            <Droplets className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-2xl font-extrabold">
            <AnimatedNumber value={todayWater / 1000} decimals={2} suffix=" L" />
          </div>
          <div className="flex items-center justify-between gap-2 mt-2">
            <span className="text-[11px] text-slate-500">/ {data.profile.dailyWaterTargetMl / 1000}L</span>
            <button
              onClick={() => addWater(250)}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[11px] font-bold hover:bg-cyan-500/30"
            >
              +250 ml
            </button>
          </div>
        </GlassCard>

        <GlassCard hover onClick={() => setActiveModule('workout')} delay={0.16}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Workout</span>
            <Dumbbell className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg sm:text-xl font-extrabold truncate">
            {todayWorkout ? todayWorkout.title : 'Not logged yet'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {todayWorkout
              ? `${todayWorkout.durationMin} min · Completed ✓`
              : `Mode: ${data.settings.workoutMode.toUpperCase()} — Tap to log`}
          </div>
        </GlassCard>
      </div>

      {/* Main 3-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top 3 Priorities */}
        <GlassCard delay={0.1}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-base">Top 3 Priorities</h2>
            <button
              onClick={() => setActiveModule('tasks')}
              className="text-xs text-accent font-semibold inline-flex items-center gap-1 hover:underline"
            >
              All tasks <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {top3Tasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                All Top-3 priorities crushed! Add more in Tasks.
              </p>
            ) : (
              top3Tasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => toggleTask(t.id)}
                  className="w-full text-left flex items-start gap-2.5 p-3 rounded-xl bg-white/45 dark:bg-white/[0.05] hover:bg-white/70 dark:hover:bg-white/10 transition"
                >
                  <Circle className="w-4 h-4 mt-0.5 text-accent shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-semibold leading-snug">{t.title}</div>
                    <div className="flex gap-1.5 mt-1">
                      <Badge tone={t.priority === 'high' ? 'danger' : 'default'}>{t.priority}</Badge>
                      {t.dueDate && <span className="text-[10px] text-slate-500 self-center">{t.dueDate}</span>}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </GlassCard>

        {/* Daily Habits */}
        <GlassCard delay={0.14}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-base">
              Habits ({doneHabitsCount}/{data.habits.length})
            </h2>
            <button
              onClick={() => setActiveModule('habits')}
              className="text-xs text-accent font-semibold inline-flex items-center gap-1 hover:underline"
            >
              Streaks <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
            {data.habits.map((h) => {
              const done = Boolean(h.completions[today]);
              const st = calculateStreaks(h.completions, today).current;
              return (
                <button
                  key={h.id}
                  onClick={() => toggleHabit(h.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition min-h-[42px] ${
                    done
                      ? 'bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                      : 'bg-white/40 dark:bg-white/[0.04] hover:bg-white/65 dark:hover:bg-white/[0.08]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 animate-pop" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className={`text-xs font-medium flex-1 truncate ${done ? 'line-through opacity-75' : ''}`}>
                    {h.title}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 shrink-0">🔥 {st}</span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Weekly Mini Chart */}
        <GlassCard delay={0.18}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-base">7-Day Score Trend</h2>
            <button
              onClick={() => setActiveModule('insights')}
              className="text-xs text-accent font-semibold inline-flex items-center gap-1 hover:underline"
            >
              Insights <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: 'rgba(15,23,42,0.85)',
                    color: '#fff',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="score" fill="rgb(var(--accent-rgb))" radius={[8, 8, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Today's Schedule Snapshot */}
      <GlassCard delay={0.2}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-base">Today's Timeline</h2>
          <GlassButton size="sm" onClick={() => setActiveModule('day-planner')}>
            Open Day Planner
          </GlassButton>
        </div>
        {todaySchedule.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            No blocks for today yet. Open Day Planner to apply your Weekday or Weekend template in one click.
          </p>
        ) : (
          <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
            {[...todaySchedule]
              .sort((a, b) => a.startMin - b.startMin)
              .map((b) => (
                <div
                  key={b.id}
                  className="shrink-0 w-44 p-3 rounded-2xl bg-white/45 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10"
                >
                  <div className="text-[10px] font-bold text-accent">{formatMinutesTo12h(b.startMin)}</div>
                  <div className="text-xs font-semibold mt-0.5 line-clamp-2">{b.title}</div>
                  <div className="text-[10px] text-slate-500 mt-1 capitalize">
                    {b.durationMin} min · {b.category}
                  </div>
                </div>
              ))}
          </div>
        )}
      </GlassCard>

      {/* Editable Quotes Modal */}
      <GlassModal open={quoteModalOpen} onClose={() => setQuoteModalOpen(false)} title="Edit Motivational Quotes">
        <form onSubmit={addQuote} className="space-y-2.5 mb-4">
          <input
            required
            placeholder="Add a quote that pushes you..."
            value={newQuoteText}
            onChange={(e) => setNewQuoteText(e.target.value)}
            className="glass-input"
          />
          <div className="flex gap-2">
            <input
              placeholder="Author"
              value={newQuoteAuthor}
              onChange={(e) => setNewQuoteAuthor(e.target.value)}
              className="glass-input"
            />
            <GlassButton type="submit" variant="primary" className="shrink-0">
              <Plus className="w-4 h-4" /> Add
            </GlassButton>
          </div>
        </form>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {data.quotes.map((q) => (
            <div
              key={q.id}
              className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-white/40 dark:bg-white/[0.05] text-xs"
            >
              <div>
                <p className="italic">“{q.text}”</p>
                <p className="text-[10px] text-slate-500 mt-0.5">— {q.author}</p>
              </div>
              <button
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    quotes: prev.quotes.filter((x) => x.id !== q.id),
                  }))
                }
                aria-label="Delete quote"
                className="text-rose-500 p-1 hover:bg-rose-500/10 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </GlassModal>
    </div>
  );
};
