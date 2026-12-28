import React, { useState } from 'react';
import { Flame, Plus, Trash2, CheckCircle2, Circle, Trophy } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, ProgressRing, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, getLastNDates, uid } from '../../utils/date';
import { calculateHabitRate, calculateStreaks } from '../../utils/metrics';

const COLOR_SWATCHES = ['#4f46e5', '#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#e11d48', '#0ea5e9', '#a855f7'];

export const HabitsPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetPerDay, setTargetPerDay] = useState('');
  const [color, setColor] = useState('#4f46e5');

  const today = TODAY_ISO();
  const last30 = getLastNDates(30);
  const doneToday = data.habits.filter((h) => h.completions[today]).length;
  const todayPct = data.habits.length > 0 ? Math.round((doneToday / data.habits.length) * 100) : 0;

  const toggleDate = (habitId: string, dateKey: string) => {
    const habit = data.habits.find((h) => h.id === habitId);
    const nextVal = !habit?.completions[dateKey];
    updateData(
      (prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === habitId ? { ...h, completions: { ...h.completions, [dateKey]: nextVal } } : h,
        ),
      }),
      { celebrate: dateKey === today && nextVal && doneToday + 1 === data.habits.length },
    );
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    updateData((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: uid('hab'),
          title: title.trim(),
          icon: 'Sparkles',
          color,
          targetPerDay: targetPerDay.trim() || undefined,
          order: prev.habits.length,
          completions: {},
        },
      ],
    }));
    setTitle('');
    setTargetPerDay('');
    setModalOpen(false);
    addToast('Habit added!', 'success');
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Habit Tracker"
        subtitle="Build unbreakable daily chains — click any cell in the 30-day heatmap to toggle"
        actions={
          <GlassButton variant="primary" size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> New Habit
          </GlassButton>
        }
      />

      <GlassCard className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProgressRing value={todayPct} size={86} strokeWidth={8} sublabel="Today" />
          <div>
            <div className="text-xl font-extrabold">
              {doneToday} / {data.habits.length} completed today
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Best all-time streak:{' '}
              <b>
                {Math.max(0, ...data.habits.map((h) => calculateStreaks(h.completions, today).best))} days
              </b>
            </p>
          </div>
        </div>
        <Badge tone="success">
          <Trophy className="w-3.5 h-3.5" /> Consistency builds identity
        </Badge>
      </GlassCard>

      <div className="space-y-3">
        {data.habits.map((h) => {
          const done = Boolean(h.completions[today]);
          const streaks = calculateStreaks(h.completions, today);
          const rate30 = calculateHabitRate(h.completions, 30, today);
          return (
            <GlassCard key={h.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => toggleDate(h.id, today)}
                    className="shrink-0"
                    aria-label={`Check in ${h.title}`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-6 h-6 animate-pop" style={{ color: h.color }} />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-400 hover:text-accent" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{h.title}</div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                      {h.targetPerDay && <span>Target: {h.targetPerDay}</span>}
                      <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600 dark:text-amber-400">
                        <Flame className="w-3 h-3" /> {streaks.current}d current
                      </span>
                      <span>Best: {streaks.best}d</span>
                      <span>30d rate: {rate30}%</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() =>
                    mutateWithUndo(`Deleted "${h.title}"`, (prev) => ({
                      ...prev,
                      habits: prev.habits.filter((x) => x.id !== h.id),
                    }))
                  }
                  aria-label="Delete habit"
                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/15 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* 30-day interactive heatmap */}
              <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] sm:grid-cols-[repeat(30,minmax(0,1fr))] gap-1 pb-1">
                {last30.map((dk) => {
                  const hit = Boolean(h.completions[dk]);
                  return (
                    <button
                      key={dk}
                      onClick={() => toggleDate(h.id, dk)}
                      title={`${dk}: ${hit ? 'Done' : 'Missed'} (click to toggle)`}
                      style={{ backgroundColor: hit ? h.color : undefined }}
                      className={`w-full aspect-square min-w-[10px] rounded-[4px] transition hover:scale-125 ${
                        hit ? 'opacity-95 shadow-sm' : 'bg-slate-900/10 dark:bg-white/10'
                      } ${dk === today ? 'ring-1 ring-white' : ''}`}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>{last30[0]}</span>
                <span>Today ({today})</span>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Custom Habit">
        <form onSubmit={addHabit} className="space-y-3">
          <input required placeholder="Habit title (e.g., 15 min sunlight)" value={title} onChange={(e) => setTitle(e.target.value)} className="glass-input" />
          <input placeholder="Target (e.g., 20 min, 3L)" value={targetPerDay} onChange={(e) => setTargetPerDay(e.target.value)} className="glass-input" />
          <div>
            <div className="text-xs font-semibold mb-1.5">Color</div>
            <div className="flex gap-2 flex-wrap">
              {COLOR_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-full transition ${color === c ? 'ring-2 ring-white scale-110' : 'opacity-70'}`}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Create Habit</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
