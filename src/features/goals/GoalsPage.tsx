import React, { useState } from 'react';
import { Plus, Trash2, BookOpen, Target, Sliders } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, ProgressRing, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, uid } from '../../utils/date';
import { computeDateScoreFromState } from '../../utils/metrics';
import type { GoalHorizon, GoalItem, ReviewEntry } from '../../types';

export const GoalsPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const [tab, setTab] = useState<'goals' | 'reviews' | 'journal' | 'weights'>('goals');
  const [goalModal, setGoalModal] = useState(false);
  const [gTitle, setGTitle] = useState('');
  const [gHorizon, setGHorizon] = useState<GoalHorizon>('quarterly');
  const [gPeriod, setGPeriod] = useState('Q1 2027');
  const [gCat, setGCat] = useState<GoalItem['category']>('career');

  const [rvKind, setRvKind] = useState<'weekly' | 'monthly'>('weekly');
  const [rvPeriod, setRvPeriod] = useState('2027-W01');
  const [wins, setWins] = useState('');
  const [misses, setMisses] = useState('');
  const [lessons, setLessons] = useState('');
  const [nextFocus, setNextFocus] = useState('');

  const [jTitle, setJTitle] = useState('');
  const [jContent, setJContent] = useState('');
  const [jTags, setJTags] = useState('focused, calm');
  const [jMood, setJMood] = useState<1 | 2 | 3 | 4 | 5>(4);

  const todayScore = computeDateScoreFromState(data, TODAY_ISO());
  const weights = data.settings.scoreWeights;

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Goals, Reviews & Journal"
        subtitle="Break 2027 into quarters & months, reflect honestly, and tune your productivity score weights"
        actions={
          <GlassButton variant="primary" size="sm" onClick={() => setGoalModal(true)}>
            <Plus className="w-4 h-4" /> Goal
          </GlassButton>
        }
      />

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'goals', label: 'Goals Hierarchy', icon: Target },
          { id: 'reviews', label: 'Weekly/Monthly Reviews', icon: BookOpen },
          { id: 'journal', label: 'Journal', icon: BookOpen },
          { id: 'weights', label: 'Score Weights', icon: Sliders },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 ${
                tab === t.id ? 'bg-accent text-white shadow-glow' : 'glass-panel'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'goals' && (
        <div className="space-y-4">
          {(['yearly', 'quarterly', 'monthly'] as GoalHorizon[]).map((h) => {
            const list = data.goals.filter((g) => g.horizon === h);
            return (
              <GlassCard key={h} className="space-y-3">
                <h2 className="font-extrabold text-sm uppercase tracking-wider text-accent">
                  {h} Goals ({list.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {list.map((g) => (
                    <div
                      key={g.id}
                      className="p-3.5 rounded-2xl bg-white/45 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm">{g.title}</div>
                          <div className="flex gap-1.5 mt-1">
                            <Badge tone="accent">{g.period}</Badge>
                            <Badge>{g.category}</Badge>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            mutateWithUndo('Goal removed', (prev) => ({
                              ...prev,
                              goals: prev.goals.filter((x) => x.id !== g.id),
                            }))
                          }
                          className="text-rose-500 p-1 hover:bg-rose-500/15 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {g.notes && <p className="text-[11px] text-slate-500">{g.notes}</p>}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Progress</span>
                          <b>{g.progressPct}%</b>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={g.progressPct}
                          onChange={(e) =>
                            updateData(
                              (prev) => ({
                                ...prev,
                                goals: prev.goals.map((x) =>
                                  x.id === g.id ? { ...x, progressPct: Number(e.target.value) } : x,
                                ),
                              }),
                              { celebrate: Number(e.target.value) === 100 },
                            )
                          }
                          className="w-full accent-indigo-600"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <GlassCard>
            <h3 className="font-bold text-sm mb-3">Write Weekly / Monthly Review</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!wins.trim() && !misses.trim()) return;
                const entry: ReviewEntry = {
                  id: uid('rv'),
                  kind: rvKind,
                  periodLabel: rvPeriod.trim() || TODAY_ISO(),
                  date: TODAY_ISO(),
                  wins: wins.trim(),
                  misses: misses.trim(),
                  lessons: lessons.trim(),
                  nextFocus: nextFocus.trim(),
                };
                updateData((prev) => ({ ...prev, reviews: [entry, ...prev.reviews] }), { celebrate: true });
                setWins('');
                setMisses('');
                setLessons('');
                setNextFocus('');
                addToast('Review saved!', 'success');
              }}
              className="space-y-2.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-2">
                <select value={rvKind} onChange={(e) => setRvKind(e.target.value as 'weekly' | 'monthly')} className="glass-input">
                  <option value="weekly">Weekly Review</option>
                  <option value="monthly">Monthly Review</option>
                </select>
                <input placeholder="Period (e.g., 2027-W01)" value={rvPeriod} onChange={(e) => setRvPeriod(e.target.value)} className="glass-input" />
              </div>
              <textarea required rows={2} placeholder="Wins — what went well?" value={wins} onChange={(e) => setWins(e.target.value)} className="glass-input" />
              <textarea rows={2} placeholder="Misses — where did you slip?" value={misses} onChange={(e) => setMisses(e.target.value)} className="glass-input" />
              <textarea rows={2} placeholder="Lessons learned" value={lessons} onChange={(e) => setLessons(e.target.value)} className="glass-input" />
              <textarea rows={2} placeholder="Next week / month #1 focus" value={nextFocus} onChange={(e) => setNextFocus(e.target.value)} className="glass-input" />
              <GlassButton type="submit" variant="primary" className="w-full">Save Review</GlassButton>
            </form>
          </GlassCard>

          <div className="space-y-3">
            {data.reviews.map((rv) => (
              <GlassCard key={rv.id} className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <Badge tone="accent">{rv.kind.toUpperCase()} · {rv.periodLabel}</Badge>
                  <span className="text-[11px] text-slate-500">{rv.date}</span>
                </div>
                <p><b>Wins:</b> {rv.wins}</p>
                {rv.misses && <p><b>Misses:</b> {rv.misses}</p>}
                {rv.lessons && <p><b>Lessons:</b> {rv.lessons}</p>}
                {rv.nextFocus && <p className="text-accent font-semibold"><b>Next Focus:</b> {rv.nextFocus}</p>}
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <GlassCard>
            <h3 className="font-bold text-sm mb-3">New Journal Entry</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!jContent.trim()) return;
                updateData((prev) => ({
                  ...prev,
                  journal: [
                    {
                      id: uid('jn'),
                      date: TODAY_ISO(),
                      title: jTitle.trim() || `Reflection ${TODAY_ISO()}`,
                      content: jContent.trim(),
                      moodTags: jTags.split(',').map((s) => s.trim()).filter(Boolean),
                      moodScore: jMood,
                    },
                    ...prev.journal,
                  ],
                }));
                setJTitle('');
                setJContent('');
                addToast('Journal saved', 'success');
              }}
              className="space-y-2.5 text-xs"
            >
              <input placeholder="Title" value={jTitle} onChange={(e) => setJTitle(e.target.value)} className="glass-input" />
              <textarea required rows={5} placeholder="Clear your head — what happened today, how did you feel, what matters tomorrow?" value={jContent} onChange={(e) => setJContent(e.target.value)} className="glass-input" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Mood tags (calm, focused)" value={jTags} onChange={(e) => setJTags(e.target.value)} className="glass-input" />
                <select value={jMood} onChange={(e) => setJMood(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="glass-input">
                  <option value={5}>Mood 5/5 — Great</option>
                  <option value={4}>Mood 4/5 — Good</option>
                  <option value={3}>Mood 3/5 — Neutral</option>
                  <option value={2}>Mood 2/5 — Low</option>
                  <option value={1}>Mood 1/5 — Tough</option>
                </select>
              </div>
              <GlassButton type="submit" variant="primary" className="w-full">Save Entry</GlassButton>
            </form>
          </GlassCard>

          <div className="space-y-3">
            {data.journal.map((jn) => (
              <GlassCard key={jn.id} className="space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-bold text-sm">{jn.title}</div>
                    <div className="text-[11px] text-slate-500">{jn.date} · Mood {jn.moodScore}/5</div>
                  </div>
                  <button
                    onClick={() =>
                      mutateWithUndo('Entry deleted', (prev) => ({
                        ...prev,
                        journal: prev.journal.filter((x) => x.id !== jn.id),
                      }))
                    }
                    className="text-rose-500 p-1 hover:bg-rose-500/15 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{jn.content}</p>
                <div className="flex flex-wrap gap-1">
                  {jn.moodTags.map((t) => <Badge key={t}>#{t}</Badge>)}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'weights' && (
        <GlassCard className="max-w-xl space-y-4">
          <div className="flex items-center gap-4">
            <ProgressRing value={todayScore} size={86} label={`${todayScore}`} sublabel="Today" />
            <div>
              <h3 className="font-bold text-base">Daily Productivity Score Formula</h3>
              <p className="text-xs text-slate-500">
                Adjust how much each pillar contributes to your 0–100 score. Values normalize automatically.
              </p>
            </div>
          </div>
          {(['habits', 'workout', 'meals', 'study', 'sleep'] as const).map((key) => (
            <div key={key} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold capitalize">
                <span>{key}</span>
                <span>{weights[key]}</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                value={weights[key]}
                onChange={(e) =>
                  updateData((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      scoreWeights: { ...prev.settings.scoreWeights, [key]: Number(e.target.value) },
                    },
                  }))
                }
                className="w-full accent-indigo-600"
              />
            </div>
          ))}
        </GlassCard>
      )}

      <GlassModal open={goalModal} onClose={() => setGoalModal(false)} title="Add Goal">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!gTitle.trim()) return;
            updateData((prev) => ({
              ...prev,
              goals: [
                ...prev.goals,
                {
                  id: uid('goal'),
                  title: gTitle.trim(),
                  horizon: gHorizon,
                  period: gPeriod.trim() || '2027',
                  category: gCat,
                  progressPct: 0,
                },
              ],
            }));
            setGTitle('');
            setGoalModal(false);
            addToast('Goal added!', 'success');
          }}
          className="space-y-3"
        >
          <input required placeholder="Goal title" value={gTitle} onChange={(e) => setGTitle(e.target.value)} className="glass-input" />
          <div className="grid grid-cols-3 gap-2">
            <select value={gHorizon} onChange={(e) => setGHorizon(e.target.value as GoalHorizon)} className="glass-input">
              <option value="yearly">Yearly</option>
              <option value="quarterly">Quarterly</option>
              <option value="monthly">Monthly</option>
            </select>
            <input placeholder="2027 / Q1 2027" value={gPeriod} onChange={(e) => setGPeriod(e.target.value)} className="glass-input" />
            <select value={gCat} onChange={(e) => setGCat(e.target.value as GoalItem['category'])} className="glass-input">
              <option value="career">Career</option>
              <option value="learning">Learning</option>
              <option value="fitness">Fitness</option>
              <option value="finance">Finance</option>
              <option value="habits">Habits</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <GlassButton type="button" variant="ghost" onClick={() => setGoalModal(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Create Goal</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
