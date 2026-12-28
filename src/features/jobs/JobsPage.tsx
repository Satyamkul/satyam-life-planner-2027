import React, { useMemo, useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, ExternalLink, Search, Pencil } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, ProgressRing, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, uid } from '../../utils/date';
import type { InterviewQuestion, JobApplication, JobStage } from '../../types';

const STAGES: Array<{ id: JobStage; label: string }> = [
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'applied', label: 'Applied' },
  { id: 'referral', label: 'Referral Asked' },
  { id: 'test', label: 'Online Test' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer 🎉' },
  { id: 'rejected', label: 'Rejected' },
];

export const JobsPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const [tab, setTab] = useState<'pipeline' | 'questions' | 'mocks' | 'branding'>('pipeline');
  const [jobModal, setJobModal] = useState(false);
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('AI Application Engineer');
  const [stage, setStage] = useState<JobStage>('wishlist');
  const [link, setLink] = useState('');
  const [salary, setSalary] = useState('');
  const [contact, setContact] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [notes, setNotes] = useState('');

  const [qFilter, setQFilter] = useState<string>('All');
  const [qSearch, setQSearch] = useState('');
  const [qModal, setQModal] = useState(false);
  const [newQCat, setNewQCat] = useState<InterviewQuestion['category']>('GenAI');
  const [newQText, setNewQText] = useState('');
  const [newQHint, setNewQHint] = useState('');

  const [mockTopic, setMockTopic] = useState('');
  const [mockInterviewer, setMockInterviewer] = useState('Self / Peer');
  const [mockScore, setMockScore] = useState('7');
  const [mockFeedback, setMockFeedback] = useState('');

  const appliedCount = data.jobs.filter((j) => j.stage !== 'wishlist').length;

  const openAddJob = (defaultStage: JobStage = 'wishlist') => {
    setEditingJob(null);
    setCompany('');
    setRole('AI Application Engineer');
    setStage(defaultStage);
    setLink('');
    setSalary('');
    setContact('');
    setFollowUpDate('');
    setNotes('');
    setJobModal(true);
  };

  const openEditJob = (j: JobApplication) => {
    setEditingJob(j);
    setCompany(j.company);
    setRole(j.role);
    setStage(j.stage);
    setLink(j.link);
    setSalary(j.salary);
    setContact(j.contact);
    setFollowUpDate(j.followUpDate || '');
    setNotes(j.notes);
    setJobModal(true);
  };

  const saveJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;
    const payload: JobApplication = {
      id: editingJob?.id || uid('job'),
      company: company.trim(),
      role: role.trim(),
      stage,
      link: link.trim(),
      salary: salary.trim(),
      contact: contact.trim(),
      dateApplied: editingJob?.dateApplied || TODAY_ISO(),
      followUpDate: followUpDate || undefined,
      notes: notes.trim(),
    };
    updateData(
      (prev) => ({
        ...prev,
        jobs: editingJob ? prev.jobs.map((x) => (x.id === editingJob.id ? payload : x)) : [payload, ...prev.jobs],
      }),
      { celebrate: stage === 'offer' },
    );
    setJobModal(false);
    addToast(editingJob ? 'Application updated' : 'Job added to pipeline', 'success');
  };

  const filteredQuestions = useMemo(() => {
    const q = qSearch.trim().toLowerCase();
    return data.interviewQuestions.filter((item) => {
      if (qFilter !== 'All' && item.category !== qFilter) return false;
      if (q && !item.question.toLowerCase().includes(q) && !item.answerHint.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data.interviewQuestions, qFilter, qSearch]);

  const practicedCount = data.interviewQuestions.filter((q) => q.practiced).length;

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Job Search Hub"
        subtitle={`Target: ${data.profile.targetRole} · Weekly target ${data.profile.weeklyApplicationTarget} apps`}
        actions={
          <GlassButton variant="primary" size="sm" onClick={() => openAddJob()}>
            <Plus className="w-4 h-4" /> Add Job
          </GlassButton>
        }
      />

      <GlassCard className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProgressRing
            value={(appliedCount / data.profile.weeklyApplicationTarget) * 100}
            size={80}
            strokeWidth={8}
            label={`${appliedCount}`}
            sublabel={`/ ${data.profile.weeklyApplicationTarget}`}
          />
          <div>
            <div className="font-extrabold text-lg">{data.jobs.length} tracked opportunities</div>
            <div className="text-xs text-slate-500">
              Practiced: {practicedCount}/{data.interviewQuestions.length} Qs · Mock logs: {data.mockInterviews.length}
            </div>
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'pipeline', label: 'Kanban Pipeline' },
            { id: 'questions', label: `Q Bank (${data.interviewQuestions.length})` },
            { id: 'mocks', label: 'Mock Interviews' },
            { id: 'branding', label: 'Resume & LinkedIn' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 ${
                tab === t.id ? 'bg-accent text-white shadow-glow' : 'glass-panel'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </GlassCard>

      {tab === 'pipeline' && (
        <div className="flex gap-3 overflow-x-auto pb-3">
          {STAGES.map((st) => {
            const list = data.jobs.filter((j) => j.stage === st.id);
            return (
              <div key={st.id} className="glass-panel rounded-2xl p-3 w-[250px] shrink-0 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">
                    {st.label} ({list.length})
                  </span>
                  <button
                    onClick={() => openAddJob(st.id)}
                    className="p-1 rounded-lg hover:bg-accent/15 text-accent"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                {list.map((j) => (
                  <div
                    key={j.id}
                    className="p-3 rounded-xl bg-white/45 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 space-y-1.5"
                  >
                    <div className="flex justify-between items-start gap-1">
                      <div className="font-bold text-xs leading-tight">{j.company}</div>
                      <button onClick={() => openEditJob(j)} className="text-slate-500 hover:text-accent">
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">{j.role}</div>
                    {j.salary && <Badge tone="success">{j.salary}</Badge>}
                    {j.followUpDate && (
                      <div className="text-[10px] text-amber-600 dark:text-amber-300">
                        Follow up: {j.followUpDate}
                      </div>
                    )}
                    <select
                      value={j.stage}
                      onChange={(e) =>
                        updateData(
                          (prev) => ({
                            ...prev,
                            jobs: prev.jobs.map((x) =>
                              x.id === j.id ? { ...x, stage: e.target.value as JobStage } : x,
                            ),
                          }),
                          { celebrate: e.target.value === 'offer' },
                        )
                      }
                      className="glass-input py-1 text-[10px]"
                    >
                      {STAGES.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          Move → {opt.label}
                        </option>
                      ))}
                    </select>
                    {j.link && (
                      <a
                        href={j.link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-accent font-semibold inline-flex items-center gap-0.5 hover:underline"
                      >
                        Job link <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'questions' && (
        <div className="space-y-3">
          <GlassCard className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={qSearch}
                onChange={(e) => setQSearch(e.target.value)}
                placeholder="Search 50+ interview questions..."
                className="glass-input pl-9 py-2 text-xs"
              />
            </div>
            <select value={qFilter} onChange={(e) => setQFilter(e.target.value)} className="glass-input w-auto py-2 text-xs">
              {['All', 'GenAI', 'LLM', 'RAG', 'Agents', 'Python', 'SQL', 'Java', 'Behavioral'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <GlassButton size="sm" variant="primary" onClick={() => setQModal(true)}>
              <Plus className="w-3.5 h-3.5" /> Add Q
            </GlassButton>
          </GlassCard>

          <div className="space-y-2">
            {filteredQuestions.map((item) => (
              <GlassCard key={item.id} className="p-4">
                <div className="flex items-start gap-2.5">
                  <button
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        interviewQuestions: prev.interviewQuestions.map((q) =>
                          q.id === item.id ? { ...q, practiced: !q.practiced } : q,
                        ),
                      }))
                    }
                    className="mt-0.5 shrink-0"
                  >
                    {item.practiced ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <Badge tone="accent">{item.category}</Badge>
                      <button
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            interviewQuestions: prev.interviewQuestions.map((q) =>
                              q.id === item.id
                                ? { ...q, confidence: (((q.confidence % 3) + 1) as 1 | 2 | 3) }
                                : q,
                            ),
                          }))
                        }
                      >
                        <Badge tone={item.confidence === 3 ? 'success' : item.confidence === 2 ? 'warning' : 'danger'}>
                          Conf: {item.confidence}/3
                        </Badge>
                      </button>
                    </div>
                    <div className="font-bold text-xs sm:text-sm">{item.question}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{item.answerHint}</p>
                  </div>
                  <button
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        interviewQuestions: prev.interviewQuestions.filter((q) => q.id !== item.id),
                      }))
                    }
                    className="text-rose-500 p-1.5 hover:bg-rose-500/15 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'mocks' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <GlassCard>
            <h3 className="font-bold text-sm mb-3">Log Mock Interview</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!mockTopic.trim()) return;
                updateData((prev) => ({
                  ...prev,
                  mockInterviews: [
                    {
                      id: uid('mi'),
                      date: TODAY_ISO(),
                      topic: mockTopic.trim(),
                      interviewer: mockInterviewer.trim() || 'Self',
                      score: Math.min(10, Math.max(1, Number(mockScore) || 7)),
                      feedback: mockFeedback.trim(),
                    },
                    ...prev.mockInterviews,
                  ],
                }));
                setMockTopic('');
                setMockFeedback('');
                addToast('Mock interview logged!', 'success');
              }}
              className="space-y-2.5"
            >
              <input required placeholder="Topic (e.g., RAG + System Design)" value={mockTopic} onChange={(e) => setMockTopic(e.target.value)} className="glass-input" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Interviewer" value={mockInterviewer} onChange={(e) => setMockInterviewer(e.target.value)} className="glass-input" />
                <input type="number" min={1} max={10} placeholder="Score /10" value={mockScore} onChange={(e) => setMockScore(e.target.value)} className="glass-input" />
              </div>
              <textarea rows={3} placeholder="Feedback & gaps to fix..." value={mockFeedback} onChange={(e) => setMockFeedback(e.target.value)} className="glass-input" />
              <GlassButton type="submit" variant="primary" className="w-full">Save Mock Log</GlassButton>
            </form>
          </GlassCard>

          <div className="space-y-2.5">
            {data.mockInterviews.map((m) => (
              <GlassCard key={m.id} className="p-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-bold text-sm">{m.topic}</div>
                    <div className="text-[11px] text-slate-500">{m.date} · {m.interviewer}</div>
                  </div>
                  <Badge tone={m.score >= 8 ? 'success' : m.score >= 6 ? 'warning' : 'danger'}>
                    {m.score}/10
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">{m.feedback}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'branding' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <GlassCard>
            <h3 className="font-bold text-sm mb-3">Resume Checklist</h3>
            <div className="space-y-2">
              {data.resumeChecklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      resumeChecklist: prev.resumeChecklist.map((x) =>
                        x.id === item.id ? { ...x, done: !x.done } : x,
                      ),
                    }))
                  }
                  className="w-full flex items-start gap-2.5 p-2.5 rounded-xl bg-white/40 dark:bg-white/[0.05] text-left text-xs"
                >
                  {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Circle className="w-4 h-4 text-slate-400 shrink-0" />}
                  <span className={item.done ? 'line-through opacity-60' : ''}>{item.label}</span>
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold text-sm mb-3">LinkedIn Checklist</h3>
            <div className="space-y-2">
              {data.linkedinChecklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      linkedinChecklist: prev.linkedinChecklist.map((x) =>
                        x.id === item.id ? { ...x, done: !x.done } : x,
                      ),
                    }))
                  }
                  className="w-full flex items-start gap-2.5 p-2.5 rounded-xl bg-white/40 dark:bg-white/[0.05] text-left text-xs"
                >
                  {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Circle className="w-4 h-4 text-slate-400 shrink-0" />}
                  <span className={item.done ? 'line-through opacity-60' : ''}>{item.label}</span>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      <GlassModal open={jobModal} onClose={() => setJobModal(false)} title={editingJob ? 'Edit Job Application' : 'Add Job Application'}>
        <form onSubmit={saveJob} className="space-y-3">
          <input required placeholder="Company name" value={company} onChange={(e) => setCompany(e.target.value)} className="glass-input" />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} className="glass-input" />
            <select value={stage} onChange={(e) => setStage(e.target.value as JobStage)} className="glass-input">
              {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Salary range (e.g., 8–12 LPA)" value={salary} onChange={(e) => setSalary(e.target.value)} className="glass-input" />
            <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="glass-input" title="Follow-up date" />
          </div>
          <input placeholder="Contact / Referrer" value={contact} onChange={(e) => setContact(e.target.value)} className="glass-input" />
          <input placeholder="Job link URL" value={link} onChange={(e) => setLink(e.target.value)} className="glass-input" />
          <textarea rows={2} placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="glass-input" />
          <div className="flex justify-between pt-2">
            {editingJob ? (
              <GlassButton
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  mutateWithUndo('Job deleted', (prev) => ({
                    ...prev,
                    jobs: prev.jobs.filter((x) => x.id !== editingJob.id),
                  }));
                  setJobModal(false);
                }}
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </GlassButton>
            ) : <span />}
            <div className="flex gap-2">
              <GlassButton type="button" variant="ghost" onClick={() => setJobModal(false)}>Cancel</GlassButton>
              <GlassButton type="submit" variant="primary">Save</GlassButton>
            </div>
          </div>
        </form>
      </GlassModal>

      <GlassModal open={qModal} onClose={() => setQModal(false)} title="Add Interview Question">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newQText.trim()) return;
            updateData((prev) => ({
              ...prev,
              interviewQuestions: [
                {
                  id: uid('iq'),
                  category: newQCat,
                  question: newQText.trim(),
                  answerHint: newQHint.trim(),
                  confidence: 1,
                  practiced: false,
                },
                ...prev.interviewQuestions,
              ],
            }));
            setNewQText('');
            setNewQHint('');
            setQModal(false);
            addToast('Question added', 'success');
          }}
          className="space-y-3"
        >
          <select value={newQCat} onChange={(e) => setNewQCat(e.target.value as InterviewQuestion['category'])} className="glass-input">
            {['GenAI', 'LLM', 'RAG', 'Agents', 'Python', 'SQL', 'Java', 'Behavioral'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <textarea required rows={2} placeholder="Question" value={newQText} onChange={(e) => setNewQText(e.target.value)} className="glass-input" />
          <textarea rows={2} placeholder="Key answer points / hint" value={newQHint} onChange={(e) => setNewQHint(e.target.value)} className="glass-input" />
          <div className="flex justify-end gap-2">
            <GlassButton type="button" variant="ghost" onClick={() => setQModal(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Save Q</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
