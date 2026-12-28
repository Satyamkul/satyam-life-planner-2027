import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Plus,
  Trash2,
  Code2,
  BookOpen,
  Rocket,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { addDays, format } from 'date-fns';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, ProgressRing, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, uid } from '../../utils/date';
import { computeNextFlashcardReview } from '../../utils/nutrition';
import type { PortfolioProject, StudyResource } from '../../types';

export const StudyPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const addToast = usePlannerStore((s) => s.addToast);

  const [tab, setTab] = useState<'roadmap' | 'projects' | 'resources' | 'dsa' | 'flashcards'>('roadmap');
  const [selectedWeekId, setSelectedWeekId] = useState(data.studyWeeks[0]?.id || 'wk_01');
  const [resModal, setResModal] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resType, setResType] = useState<StudyResource['type']>('docs');

  const [projModal, setProjModal] = useState(false);
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pGithub, setPGithub] = useState('');
  const [pStack, setPStack] = useState('Python, FastAPI, RAG');

  const [dsaTitle, setDsaTitle] = useState('');
  const [dsaTopic, setDsaTopic] = useState('Arrays/HashMap');
  const [dsaDiff, setDsaDiff] = useState<'easy' | 'medium' | 'hard'>('easy');

  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newTopic, setNewTopic] = useState('RAG');

  const activeWeek = data.studyWeeks.find((w) => w.id === selectedWeekId) || data.studyWeeks[0];
  const totalCheckpoints = data.studyWeeks.reduce((s, w) => s + w.checkpoints.length, 0);
  const doneCheckpoints = data.studyWeeks.reduce((s, w) => s + w.checkpoints.filter((c) => c.done).length, 0);
  const roadmapPct = totalCheckpoints > 0 ? Math.round((doneCheckpoints / totalCheckpoints) * 100) : 0;
  const totalHours = Object.values(data.studyHoursByDate).reduce((s, v) => s + v, 0);

  const dueCards = useMemo(
    () => data.flashcards.filter((f) => f.nextReviewDate <= TODAY_ISO()),
    [data.flashcards],
  );
  const reviewPool = dueCards.length > 0 ? dueCards : data.flashcards;
  const activeCard = reviewPool[cardIdx % Math.max(1, reviewPool.length)];

  const gradeCard = (quality: 'again' | 'hard' | 'good' | 'easy') => {
    if (!activeCard) return;
    const next = computeNextFlashcardReview(activeCard.ease, activeCard.intervalDays, activeCard.reps, quality);
    const nextDate = format(addDays(new Date(), next.intervalDays), 'yyyy-MM-dd');
    updateData((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((fc) =>
        fc.id === activeCard.id
          ? { ...fc, ease: next.ease, intervalDays: next.intervalDays, reps: next.reps, nextReviewDate: nextDate }
          : fc,
      ),
    }));
    setFlipped(false);
    setCardIdx((i) => i + 1);
    addToast(`Scheduled next review in ${next.intervalDays}d`, 'info');
  };

  const logHours = (hrs: number) => {
    const today = TODAY_ISO();
    updateData((prev) => ({
      ...prev,
      studyHoursByDate: {
        ...prev.studyHoursByDate,
        [today]: Number(((prev.studyHoursByDate[today] || 0) + hrs).toFixed(2)),
      },
      studyWeeks: prev.studyWeeks.map((w) =>
        w.id === activeWeek.id ? { ...w, hoursLogged: Number((w.hoursLogged + hrs).toFixed(2)) } : w,
      ),
    }));
    addToast(`+${hrs}h logged to Week ${activeWeek.weekNumber}`, 'success');
  };

  const addDsaProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dsaTitle.trim()) return;
    updateData((prev) => ({
      ...prev,
      dsa: {
        ...prev.dsa,
        totalSolved: prev.dsa.totalSolved + 1,
        easy: prev.dsa.easy + (dsaDiff === 'easy' ? 1 : 0),
        medium: prev.dsa.medium + (dsaDiff === 'medium' ? 1 : 0),
        hard: prev.dsa.hard + (dsaDiff === 'hard' ? 1 : 0),
        recentProblems: [
          { id: uid('dsa'), title: dsaTitle.trim(), difficulty: dsaDiff, topic: dsaTopic, date: TODAY_ISO() },
          ...prev.dsa.recentProblems,
        ],
      },
    }));
    setDsaTitle('');
    addToast('DSA problem logged!', 'success');
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="GenAI Study Hub"
        subtitle="12-week roadmap from ERP Java/XML to LLM Application Engineer · Free resources only"
      />

      <GlassCard className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProgressRing value={roadmapPct} size={84} strokeWidth={8} sublabel="Roadmap" />
          <div>
            <div className="text-xl font-extrabold">
              {doneCheckpoints} / {totalCheckpoints} checkpoints
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Total logged: <b>{totalHours.toFixed(1)} hrs</b> · DSA: <b>{data.dsa.totalSolved}/{data.dsa.target}</b> · Cards due: <b>{dueCards.length}</b>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <GlassButton size="sm" onClick={() => logHours(0.5)}>+0.5h Today</GlassButton>
          <GlassButton size="sm" variant="primary" onClick={() => logHours(1)}>+1h Today</GlassButton>
        </div>
      </GlassCard>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'roadmap', label: '12-Wk Roadmap', icon: BookOpen },
          { id: 'projects', label: 'Projects', icon: Rocket },
          { id: 'resources', label: 'Free Resources', icon: ExternalLink },
          { id: 'dsa', label: 'DSA Counter', icon: Code2 },
          { id: 'flashcards', label: `Flashcards (${dueCards.length} due)`, icon: Layers },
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

      {tab === 'roadmap' && activeWeek && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <GlassCard className="space-y-1.5 max-h-[540px] overflow-y-auto p-3">
            {data.studyWeeks.map((w) => {
              const done = w.checkpoints.filter((c) => c.done).length;
              const pct = Math.round((done / Math.max(1, w.checkpoints.length)) * 100);
              return (
                <button
                  key={w.id}
                  onClick={() => setSelectedWeekId(w.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition ${
                    w.id === selectedWeekId
                      ? 'bg-accent text-white border-transparent shadow-glow'
                      : 'bg-white/35 dark:bg-white/[0.04] border-transparent hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>Week {w.weekNumber}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="text-xs font-semibold truncate mt-0.5">{w.title}</div>
                </button>
              );
            })}
          </GlassCard>

          <GlassCard className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <Badge tone="accent">Week {activeWeek.weekNumber}</Badge>
                <h2 className="text-xl font-extrabold mt-1">{activeWeek.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{activeWeek.focus}</p>
              </div>
              <Badge tone="info">
                {activeWeek.hoursLogged} / {activeWeek.targetHours} hrs
              </Badge>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Checkpoints</h3>
              {activeWeek.checkpoints.map((cp) => (
                <button
                  key={cp.id}
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      studyWeeks: prev.studyWeeks.map((w) =>
                        w.id === activeWeek.id
                          ? {
                              ...w,
                              checkpoints: w.checkpoints.map((x) =>
                                x.id === cp.id ? { ...x, done: !x.done } : x,
                              ),
                            }
                          : w,
                      ),
                    }))
                  }
                  className="w-full flex items-start gap-2.5 p-3 rounded-xl bg-white/45 dark:bg-white/[0.05] text-left hover:bg-white/70 dark:hover:bg-white/10"
                >
                  {cp.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  )}
                  <span className={`text-xs sm:text-sm font-medium ${cp.done ? 'line-through opacity-60' : ''}`}>
                    {cp.title}
                  </span>
                </button>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Topic Notes (Markdown friendly)
              </h3>
              <textarea
                rows={6}
                value={activeWeek.notesMarkdown}
                onChange={(e) =>
                  updateData((prev) => ({
                    ...prev,
                    studyWeeks: prev.studyWeeks.map((w) =>
                      w.id === activeWeek.id ? { ...w, notesMarkdown: e.target.value } : w,
                    ),
                  }))
                }
                placeholder="# Notes, key commands, gotchas..."
                className="glass-input font-mono text-xs"
              />
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'projects' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <GlassButton variant="primary" size="sm" onClick={() => setProjModal(true)}>
              <Plus className="w-4 h-4" /> Project
            </GlassButton>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.projects.map((p) => (
              <GlassCard key={p.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm">{p.title}</h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {p.techStack.map((t) => (
                        <Badge key={t}>{t}</Badge>
                      ))}
                    </div>
                  </div>
                  <select
                    value={p.status}
                    onChange={(e) =>
                      updateData(
                        (prev) => ({
                          ...prev,
                          projects: prev.projects.map((x) =>
                            x.id === p.id ? { ...x, status: e.target.value as PortfolioProject['status'] } : x,
                          ),
                        }),
                        { celebrate: e.target.value === 'deployed' },
                      )
                    }
                    className="glass-input w-auto py-1 text-xs"
                  >
                    <option value="idea">Idea</option>
                    <option value="in_progress">In Progress</option>
                    <option value="deployed">Deployed 🚀</option>
                  </select>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{p.description}</p>
                <p className="text-[11px] text-accent font-medium">{p.highlights}</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span>Progress</span>
                    <b>{p.progressPct}%</b>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={p.progressPct}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((x) =>
                          x.id === p.id ? { ...x, progressPct: Number(e.target.value) } : x,
                        ),
                      }))
                    }
                    className="w-full accent-indigo-600"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <a
                    href={p.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-accent inline-flex items-center gap-1 hover:underline"
                  >
                    GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    onClick={() =>
                      updateData((prev) => ({ ...prev, projects: prev.projects.filter((x) => x.id !== p.id) }))
                    }
                    className="text-rose-500 p-1.5 rounded-lg hover:bg-rose-500/15"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'resources' && (
        <GlassCard className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm">Free Learning Resources (Editable)</h3>
            <GlassButton size="sm" variant="primary" onClick={() => setResModal(true)}>
              <Plus className="w-4 h-4" /> Resource
            </GlassButton>
          </div>
          <div className="space-y-2">
            {data.studyResources.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white/40 dark:bg-white/[0.05]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        studyResources: prev.studyResources.map((x) =>
                          x.id === r.id ? { ...x, done: !x.done } : x,
                        ),
                      }))
                    }
                  >
                    {r.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`text-xs sm:text-sm font-semibold hover:text-accent inline-flex items-center gap-1 ${
                        r.done ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {r.title} <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <div className="flex gap-1.5 mt-0.5">
                      <Badge>{r.type}</Badge>
                      {r.weekRef && <Badge tone="info">Wk {r.weekRef}</Badge>}
                      {r.isFree && <Badge tone="success">Free</Badge>}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      studyResources: prev.studyResources.filter((x) => x.id !== r.id),
                    }))
                  }
                  className="text-rose-500 p-1.5 rounded-lg hover:bg-rose-500/15"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 'dsa' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <GlassCard className="space-y-4">
            <div className="flex items-center gap-4">
              <ProgressRing value={(data.dsa.totalSolved / data.dsa.target) * 100} size={86} label={`${data.dsa.totalSolved}`} sublabel={`/ ${data.dsa.target}`} />
              <div className="space-y-1 text-xs">
                <div className="font-bold text-sm">DSA / LeetCode Breakdown</div>
                <div className="text-emerald-600 dark:text-emerald-400 font-semibold">Easy: {data.dsa.easy}</div>
                <div className="text-amber-600 dark:text-amber-400 font-semibold">Medium: {data.dsa.medium}</div>
                <div className="text-rose-600 dark:text-rose-400 font-semibold">Hard: {data.dsa.hard}</div>
              </div>
            </div>
            <form onSubmit={addDsaProblem} className="space-y-2">
              <input required placeholder="Problem title (e.g., Valid Parentheses)" value={dsaTitle} onChange={(e) => setDsaTitle(e.target.value)} className="glass-input" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Topic (Arrays, Trees...)" value={dsaTopic} onChange={(e) => setDsaTopic(e.target.value)} className="glass-input" />
                <select value={dsaDiff} onChange={(e) => setDsaDiff(e.target.value as 'easy' | 'medium' | 'hard')} className="glass-input">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <GlassButton type="submit" variant="primary" className="w-full">Log Problem Solved</GlassButton>
            </form>
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold text-sm mb-3">Recent Problems</h3>
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {data.dsa.recentProblems.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/40 dark:bg-white/[0.05] text-xs">
                  <div>
                    <div className="font-bold">{p.title}</div>
                    <div className="text-[10px] text-slate-500">{p.topic} · {p.date}</div>
                  </div>
                  <Badge tone={p.difficulty === 'easy' ? 'success' : p.difficulty === 'medium' ? 'warning' : 'danger'}>
                    {p.difficulty}
                  </Badge>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'flashcards' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <GlassCard className="flex flex-col justify-between min-h-[280px]">
            {activeCard ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <Badge tone="accent">{activeCard.topic}</Badge>
                  <span className="text-[11px] text-slate-500">
                    Next due: {activeCard.nextReviewDate} · Reps: {activeCard.reps}
                  </span>
                </div>
                <button
                  onClick={() => setFlipped((f) => !f)}
                  className="flex-1 text-center p-6 rounded-2xl bg-white/45 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 hover:border-accent/40 transition"
                >
                  <div className="text-[10px] uppercase font-bold text-slate-500 mb-2">
                    {flipped ? 'Answer (tap to hide)' : 'Question (tap to reveal)'}
                  </div>
                  <p className="text-sm sm:text-base font-bold leading-relaxed">
                    {flipped ? activeCard.back : activeCard.front}
                  </p>
                </button>
                <div className="grid grid-cols-4 gap-2 mt-4">
                  <GlassButton size="sm" variant="danger" onClick={() => gradeCard('again')}>Again</GlassButton>
                  <GlassButton size="sm" onClick={() => gradeCard('hard')}>Hard</GlassButton>
                  <GlassButton size="sm" variant="primary" onClick={() => gradeCard('good')}>Good</GlassButton>
                  <GlassButton size="sm" onClick={() => gradeCard('easy')}>Easy</GlassButton>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-xs text-slate-500">
                <RotateCcw className="w-6 h-6 mx-auto mb-2" /> No flashcards yet — add one on the right!
              </div>
            )}
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold text-sm mb-3">Add Flashcard</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFront.trim() || !newBack.trim()) return;
                updateData((prev) => ({
                  ...prev,
                  flashcards: [
                    ...prev.flashcards,
                    {
                      id: uid('fc'),
                      topic: newTopic,
                      front: newFront.trim(),
                      back: newBack.trim(),
                      ease: 2.5,
                      intervalDays: 1,
                      reps: 0,
                      nextReviewDate: TODAY_ISO(),
                    },
                  ],
                }));
                setNewFront('');
                setNewBack('');
                addToast('Flashcard added!', 'success');
              }}
              className="space-y-2.5"
            >
              <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Topic (RAG, LLM, SQL...)" className="glass-input" />
              <textarea required rows={2} value={newFront} onChange={(e) => setNewFront(e.target.value)} placeholder="Question (front)" className="glass-input" />
              <textarea required rows={3} value={newBack} onChange={(e) => setNewBack(e.target.value)} placeholder="Answer (back)" className="glass-input" />
              <GlassButton type="submit" variant="primary" className="w-full">Add Card</GlassButton>
            </form>
          </GlassCard>
        </div>
      )}

      <GlassModal open={resModal} onClose={() => setResModal(false)} title="Add Study Resource">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!resTitle.trim() || !resUrl.trim()) return;
            updateData((prev) => ({
              ...prev,
              studyResources: [
                ...prev.studyResources,
                { id: uid('res'), title: resTitle.trim(), url: resUrl.trim(), type: resType, isFree: true, done: false },
              ],
            }));
            setResTitle('');
            setResUrl('');
            setResModal(false);
            addToast('Resource added', 'success');
          }}
          className="space-y-3"
        >
          <input required placeholder="Title" value={resTitle} onChange={(e) => setResTitle(e.target.value)} className="glass-input" />
          <input required type="url" placeholder="https://..." value={resUrl} onChange={(e) => setResUrl(e.target.value)} className="glass-input" />
          <select value={resType} onChange={(e) => setResType(e.target.value as StudyResource['type'])} className="glass-input">
            <option value="docs">Docs</option>
            <option value="course">Course</option>
            <option value="video">Video</option>
            <option value="repo">GitHub Repo</option>
            <option value="article">Article</option>
          </select>
          <div className="flex justify-end gap-2">
            <GlassButton type="button" variant="ghost" onClick={() => setResModal(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Save</GlassButton>
          </div>
        </form>
      </GlassModal>

      <GlassModal open={projModal} onClose={() => setProjModal(false)} title="Add Portfolio Project">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!pTitle.trim()) return;
            updateData((prev) => ({
              ...prev,
              projects: [
                ...prev.projects,
                {
                  id: uid('proj'),
                  title: pTitle.trim(),
                  description: pDesc.trim(),
                  techStack: pStack.split(',').map((s) => s.trim()).filter(Boolean),
                  githubUrl: pGithub.trim() || 'https://github.com',
                  status: 'idea',
                  progressPct: 0,
                  highlights: 'Planned portfolio showcase.',
                },
              ],
            }));
            setPTitle('');
            setPDesc('');
            setPGithub('');
            setProjModal(false);
          }}
          className="space-y-3"
        >
          <input required placeholder="Project title" value={pTitle} onChange={(e) => setPTitle(e.target.value)} className="glass-input" />
          <textarea rows={2} placeholder="Description" value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="glass-input" />
          <input placeholder="Tech stack (comma sep)" value={pStack} onChange={(e) => setPStack(e.target.value)} className="glass-input" />
          <input placeholder="GitHub URL" value={pGithub} onChange={(e) => setPGithub(e.target.value)} className="glass-input" />
          <div className="flex justify-end gap-2">
            <GlassButton type="button" variant="ghost" onClick={() => setProjModal(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Add Project</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
