import React, { useEffect, useMemo, useState } from 'react';
import { Dumbbell, Home, Building2, Plus, Trophy, Timer, Trash2, TrendingUp } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, uid } from '../../utils/date';
import { calculateWorkoutVolume, getOverloadSuggestion } from '../../utils/metrics';
import type { MuscleGroup, WorkoutExerciseLog, WorkoutLog } from '../../types';

export const WorkoutPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const mode = data.settings.workoutMode;
  const program =
    data.workoutPrograms.find((p) => p.mode === mode) || data.workoutPrograms[0];

  const [tab, setTab] = useState<'program' | 'history' | 'library'>('program');
  const [activeDayId, setActiveDayId] = useState(program?.days[0]?.id || '');
  const [draftExercises, setDraftExercises] = useState<WorkoutExerciseLog[]>([]);
  const [restSeconds, setRestSeconds] = useState(0);
  const [libModal, setLibModal] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExMuscle, setNewExMuscle] = useState<MuscleGroup>('chest');
  const [newExEquip, setNewExEquip] = useState<'gym' | 'home' | 'both'>('both');

  useEffect(() => {
    if (program && !program.days.some((d) => d.id === activeDayId)) {
      setActiveDayId(program.days[0]?.id || '');
    }
  }, [program, activeDayId]);

  const activeDay = program?.days.find((d) => d.id === activeDayId) || program?.days[0];

  useEffect(() => {
    if (!activeDay) return;
    setDraftExercises(
      activeDay.exercises.map((ex) => {
        const hint = getOverloadSuggestion(data.workoutLogs, ex.exerciseId, ex.targetReps);
        return {
          exerciseId: ex.exerciseId,
          sets: Array.from({ length: ex.sets }, (_, i) => ({
            setNumber: i + 1,
            reps: hint?.suggestedReps ?? ex.targetReps,
            weightKg: hint?.suggestedWeightKg ?? (mode === 'gym' ? 10 : 0),
            completed: false,
          })),
        };
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDayId, mode]);

  useEffect(() => {
    if (restSeconds <= 0) return;
    const id = setInterval(() => setRestSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [restSeconds]);

  const exById = useMemo(
    () => Object.fromEntries(data.exerciseLibrary.map((e) => [e.id, e])),
    [data.exerciseLibrary],
  );

  const personalRecords = useMemo(() => {
    const prs: Record<string, { weightKg: number; reps: number; date: string }> = {};
    for (const log of data.workoutLogs) {
      for (const ex of log.exercises) {
        for (const s of ex.sets) {
          if (!s.completed) continue;
          const prev = prs[ex.exerciseId];
          if (!prev || s.weightKg > prev.weightKg || (s.weightKg === prev.weightKg && s.reps > prev.reps)) {
            prs[ex.exerciseId] = { weightKg: s.weightKg, reps: s.reps, date: log.date };
          }
        }
      }
    }
    return prs;
  }, [data.workoutLogs]);

  const volumeChart = useMemo(
    () =>
      [...data.workoutLogs]
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-10)
        .map((w) => ({ date: w.date.slice(5), volume: calculateWorkoutVolume(w) })),
    [data.workoutLogs],
  );

  const saveWorkoutLog = () => {
    if (!activeDay) return;
    const hasCompleted = draftExercises.some((ex) => ex.sets.some((s) => s.completed));
    if (!hasCompleted) {
      addToast('Tick at least one completed set before saving.', 'warning');
      return;
    }
    const log: WorkoutLog = {
      id: uid('wl'),
      date: TODAY_ISO(),
      programDayId: activeDay.id,
      title: activeDay.name,
      mode,
      durationMin: mode === 'gym' ? 55 : 40,
      exercises: draftExercises,
    };
    updateData(
      (prev) => ({
        ...prev,
        workoutLogs: [log, ...prev.workoutLogs],
      }),
      { celebrate: true },
    );
    addToast(`Workout saved! Volume: ${calculateWorkoutVolume(log).toLocaleString('en-IN')} kg-reps`, 'success');
  };

  const addLibraryExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;
    updateData((prev) => ({
      ...prev,
      exerciseLibrary: [
        ...prev.exerciseLibrary,
        {
          id: uid('ex'),
          name: newExName.trim(),
          muscleGroup: newExMuscle,
          equipment: newExEquip,
          defaultSets: 3,
          defaultReps: 10,
        },
      ],
    }));
    setNewExName('');
    setLibModal(false);
    addToast('Exercise added to library', 'success');
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Workout Tracker"
        subtitle="Beginner lean-bulk program with automatic progressive overload hints (+2.5 kg or +1 rep)"
        actions={
          <div className="flex glass-panel rounded-xl p-1 gap-1">
            <button
              onClick={() =>
                updateData((p) => ({ ...p, settings: { ...p.settings, workoutMode: 'gym' } }))
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                mode === 'gym' ? 'bg-accent text-white shadow-glow' : ''
              }`}
            >
              <Building2 className="w-3.5 h-3.5" /> Gym
            </button>
            <button
              onClick={() =>
                updateData((p) => ({ ...p, settings: { ...p.settings, workoutMode: 'home' } }))
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                mode === 'home' ? 'bg-emerald-600 text-white' : ''
              }`}
            >
              <Home className="w-3.5 h-3.5" /> Home
            </button>
          </div>
        }
      />

      {/* Rest Timer Banner */}
      {restSeconds > 0 && (
        <GlassCard className="py-3 flex items-center justify-between bg-emerald-500/15 border-emerald-500/30">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Timer className="w-5 h-5 text-emerald-500 animate-pulse" />
            Rest Timer: {Math.floor(restSeconds / 60)}:{String(restSeconds % 60).padStart(2, '0')}
          </div>
          <GlassButton size="sm" onClick={() => setRestSeconds(0)}>Skip</GlassButton>
        </GlassCard>
      )}

      {/* Sub-tabs */}
      <div className="flex gap-2">
        {(['program', 'history', 'library'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize ${
              tab === t ? 'bg-accent text-white shadow-glow' : 'glass-panel'
            }`}
          >
            {t === 'program' ? "Today's Workout" : t === 'history' ? 'Logs & Volume' : 'Exercise Library'}
          </button>
        ))}
      </div>

      {tab === 'program' && program && activeDay && (
        <div className="space-y-4">
          <GlassCard className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-extrabold text-base">{program.name}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{program.restDayGuidance}</p>
              </div>
              <Badge tone="success">
                <Dumbbell className="w-3 h-3" /> {program.days.length} days / wk
              </Badge>
            </div>
            <div className="flex gap-2 overflow-x-auto pt-2 no-scrollbar">
              {program.days.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setActiveDayId(d.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 border transition ${
                    d.id === activeDayId
                      ? 'bg-accent text-white border-transparent shadow-glow'
                      : 'bg-white/40 dark:bg-white/[0.06] border-slate-900/10 dark:border-white/10'
                  }`}
                >
                  {d.dayLabel} · {d.name}
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="bg-amber-500/10 border-amber-500/25 py-3">
            <div className="text-xs">
              <b>Warm-up:</b> {activeDay.warmup}
            </div>
          </GlassCard>

          <div className="space-y-3">
            {activeDay.exercises.map((progEx, exIdx) => {
              const info = exById[progEx.exerciseId];
              const hint = getOverloadSuggestion(data.workoutLogs, progEx.exerciseId, progEx.targetReps);
              const draft = draftExercises[exIdx];
              const pr = personalRecords[progEx.exerciseId];
              return (
                <GlassCard key={progEx.exerciseId} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="font-bold text-sm">{info?.name || progEx.exerciseId}</div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <Badge>{info?.muscleGroup}</Badge>
                        <Badge tone="info">
                          Target: {progEx.sets} × {progEx.targetReps}
                        </Badge>
                        {pr && (
                          <Badge tone="warning">
                            <Trophy className="w-3 h-3" /> PR: {pr.weightKg > 0 ? `${pr.weightKg}kg` : 'BW'} × {pr.reps}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <GlassButton size="sm" onClick={() => setRestSeconds(progEx.restSec)}>
                      <Timer className="w-3.5 h-3.5" /> {progEx.restSec}s rest
                    </GlassButton>
                  </div>

                  {hint && (
                    <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2.5 py-1.5 rounded-xl mb-3 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 shrink-0" /> {hint.label}
                    </div>
                  )}

                  {draft && (
                    <div className="space-y-1.5">
                      {draft.sets.map((s, si) => (
                        <div key={s.setNumber} className="grid grid-cols-12 gap-2 items-center text-xs">
                          <span className="col-span-2 font-bold text-slate-500">Set {s.setNumber}</span>
                          <div className="col-span-4">
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              value={s.weightKg}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 0;
                                setDraftExercises((prev) =>
                                  prev.map((ex, i) =>
                                    i === exIdx
                                      ? { ...ex, sets: ex.sets.map((st, j) => (j === si ? { ...st, weightKg: val } : st)) }
                                      : ex,
                                  ),
                                );
                              }}
                              className="glass-input py-1.5 text-center"
                              aria-label="Weight in kg"
                            />
                            <div className="text-[9px] text-center text-slate-500">kg (0=BW)</div>
                          </div>
                          <div className="col-span-4">
                            <input
                              type="number"
                              min="1"
                              value={s.reps}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 0;
                                setDraftExercises((prev) =>
                                  prev.map((ex, i) =>
                                    i === exIdx
                                      ? { ...ex, sets: ex.sets.map((st, j) => (j === si ? { ...st, reps: val } : st)) }
                                      : ex,
                                  ),
                                );
                              }}
                              className="glass-input py-1.5 text-center"
                              aria-label="Reps"
                            />
                            <div className="text-[9px] text-center text-slate-500">reps</div>
                          </div>
                          <div className="col-span-2 flex justify-end">
                            <button
                              onClick={() => {
                                setDraftExercises((prev) =>
                                  prev.map((ex, i) =>
                                    i === exIdx
                                      ? { ...ex, sets: ex.sets.map((st, j) => (j === si ? { ...st, completed: !st.completed } : st)) }
                                      : ex,
                                  ),
                                );
                                if (!s.completed) setRestSeconds(progEx.restSec);
                              }}
                              className={`w-10 h-10 rounded-xl font-bold border transition ${
                                s.completed
                                  ? 'bg-emerald-500 text-white border-transparent animate-pop'
                                  : 'bg-white/40 dark:bg-white/10 border-slate-900/10 dark:border-white/15'
                              }`}
                            >
                              ✓
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>

          <div className="flex justify-end">
            <GlassButton variant="primary" size="lg" onClick={saveWorkoutLog}>
              Save Today's Workout Session
            </GlassButton>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-bold text-sm mb-3">Training Volume Trend (kg × reps)</h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={volumeChart}>
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      background: 'rgba(15,23,42,0.88)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: '#fff',
                      fontSize: 12,
                    }}
                  />
                  <Line type="monotone" dataKey="volume" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <div className="space-y-2.5">
            {data.workoutLogs.map((w) => (
              <GlassCard key={w.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm">{w.title}</div>
                  <div className="text-xs text-slate-500">
                    {w.date} · {w.mode.toUpperCase()} · {w.durationMin} min · Volume:{' '}
                    <b>{calculateWorkoutVolume(w).toLocaleString('en-IN')}</b>
                  </div>
                </div>
                <button
                  onClick={() =>
                    mutateWithUndo('Workout log removed', (prev) => ({
                      ...prev,
                      workoutLogs: prev.workoutLogs.filter((x) => x.id !== w.id),
                    }))
                  }
                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/15"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'library' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <GlassButton variant="primary" size="sm" onClick={() => setLibModal(true)}>
              <Plus className="w-4 h-4" /> Add Exercise
            </GlassButton>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.exerciseLibrary.map((ex) => (
              <GlassCard key={ex.id} className="p-4">
                <div className="font-bold text-sm">{ex.name}</div>
                <div className="flex gap-1.5 mt-1.5">
                  <Badge tone="accent">{ex.muscleGroup}</Badge>
                  <Badge>{ex.equipment}</Badge>
                </div>
                {ex.notes && <p className="text-[11px] text-slate-500 mt-2">{ex.notes}</p>}
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      <GlassModal open={libModal} onClose={() => setLibModal(false)} title="Add Exercise">
        <form onSubmit={addLibraryExercise} className="space-y-3">
          <input required placeholder="Exercise name" value={newExName} onChange={(e) => setNewExName(e.target.value)} className="glass-input" />
          <div className="grid grid-cols-2 gap-2">
            <select value={newExMuscle} onChange={(e) => setNewExMuscle(e.target.value as MuscleGroup)} className="glass-input">
              {['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'full_body'].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select value={newExEquip} onChange={(e) => setNewExEquip(e.target.value as 'gym' | 'home' | 'both')} className="glass-input">
              <option value="both">Both</option>
              <option value="gym">Gym</option>
              <option value="home">Home</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" variant="ghost" onClick={() => setLibModal(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Add</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
