import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Star, LayoutList, Columns3, Pencil } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, uid } from '../../utils/date';
import type { TaskItem, TaskPriority, TaskStatus } from '../../types';

export const TasksPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [filterPriority, setFilterPriority] = useState<'all' | TaskPriority>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TaskItem | null>(null);

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState(TODAY_ISO());
  const [tagsText, setTagsText] = useState('');
  const [isTop3, setIsTop3] = useState(false);
  const [recurring, setRecurring] = useState<TaskItem['recurring']>('none');
  const [subtaskDraft, setSubtaskDraft] = useState('');

  const openAdd = (defaultStatus: TaskStatus = 'todo') => {
    setEditing(null);
    setTitle('');
    setNotes('');
    setPriority('medium');
    setStatus(defaultStatus);
    setDueDate(TODAY_ISO());
    setTagsText('');
    setIsTop3(false);
    setRecurring('none');
    setModalOpen(true);
  };

  const openEdit = (t: TaskItem) => {
    setEditing(t);
    setTitle(t.title);
    setNotes(t.notes || '');
    setPriority(t.priority);
    setStatus(t.status);
    setDueDate(t.dueDate || '');
    setTagsText(t.tags.join(', '));
    setIsTop3(Boolean(t.isTop3));
    setRecurring(t.recurring);
    setModalOpen(true);
  };

  const saveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const payload: TaskItem = {
      id: editing?.id || uid('task'),
      title: title.trim(),
      notes: notes.trim() || undefined,
      priority,
      status,
      tags,
      dueDate: dueDate || undefined,
      isTop3,
      recurring,
      subtasks: editing?.subtasks || [],
      createdAt: editing?.createdAt || new Date().toISOString(),
    };
    updateData((prev) => ({
      ...prev,
      tasks: editing ? prev.tasks.map((x) => (x.id === editing.id ? payload : x)) : [payload, ...prev.tasks],
    }));
    addToast(editing ? 'Task updated' : 'Task added', 'success');
    setModalOpen(false);
  };

  const toggleStatus = (task: TaskItem) => {
    const next: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    updateData(
      (prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === task.id ? { ...t, status: next } : t)),
      }),
      { celebrate: next === 'done' && Boolean(task.isTop3) },
    );
  };

  const moveStatus = (id: string, nextStatus: TaskStatus) => {
    updateData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)),
    }));
  };

  const toggleSubtask = (taskId: string, subId: string) => {
    updateData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)),
            }
          : t,
      ),
    }));
  };

  const addSubtaskToTask = (taskId: string) => {
    if (!subtaskDraft.trim()) return;
    updateData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: [...t.subtasks, { id: uid('st'), title: subtaskDraft.trim(), done: false }] }
          : t,
      ),
    }));
    setSubtaskDraft('');
  };

  const filtered = data.tasks.filter((t) => filterPriority === 'all' || t.priority === filterPriority);
  const top3 = data.tasks.filter((t) => t.isTop3).slice(0, 3);

  const columns: Array<{ id: TaskStatus; label: string }> = [
    { id: 'todo', label: 'To Do' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'done', label: 'Done' },
  ];

  const priorityTone = (p: TaskPriority) =>
    p === 'high' ? 'danger' : p === 'medium' ? 'warning' : 'default';

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Tasks & Kanban"
        subtitle="Lock in your Top 3 non-negotiable priorities each day"
        actions={
          <>
            <div className="flex glass-panel rounded-xl p-1 gap-1">
              <button
                onClick={() => setView('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                  view === 'list' ? 'bg-accent text-white' : ''
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" /> List
              </button>
              <button
                onClick={() => setView('kanban')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                  view === 'kanban' ? 'bg-accent text-white' : ''
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" /> Kanban
              </button>
            </div>
            <GlassButton variant="primary" size="sm" onClick={() => openAdd()}>
              <Plus className="w-4 h-4" /> Task
            </GlassButton>
          </>
        }
      />

      {/* Top 3 Priorities Strip */}
      <GlassCard>
        <div className="flex items-center gap-2 mb-3">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          <h2 className="font-bold text-sm">Top 3 Priorities</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {top3.length === 0 ? (
            <p className="text-xs text-slate-500">Star up to 3 tasks to feature them here and on Today.</p>
          ) : (
            top3.map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5"
              >
                <button onClick={() => toggleStatus(t)} className="mt-0.5 shrink-0">
                  {t.status === 'done' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Circle className="w-4 h-4 text-amber-600 dark:text-amber-300" />
                  )}
                </button>
                <span className={`text-xs font-bold leading-snug ${t.status === 'done' ? 'line-through opacity-60' : ''}`}>
                  {t.title}
                </span>
              </div>
            ))
          )}
        </div>
      </GlassCard>

      {/* Priority Filter */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'high', 'medium', 'low'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setFilterPriority(p)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize ${
              filterPriority === p ? 'bg-accent text-white shadow-glow' : 'glass-panel'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {view === 'list' ? (
        <div className="space-y-2.5">
          {filtered.map((t) => (
            <GlassCard key={t.id} className="p-4">
              <div className="flex items-start gap-3">
                <button onClick={() => toggleStatus(t)} className="mt-0.5 shrink-0" aria-label="Toggle task done">
                  {t.status === 'done' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 animate-pop" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 hover:text-accent" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-bold text-sm ${t.status === 'done' ? 'line-through opacity-60' : ''}`}>
                      {t.title}
                    </span>
                    <Badge tone={priorityTone(t.priority)}>{t.priority}</Badge>
                    {t.isTop3 && <Badge tone="warning">Top 3</Badge>}
                    {t.recurring !== 'none' && <Badge tone="info">↻ {t.recurring}</Badge>}
                    {t.tags.map((tag) => (
                      <Badge key={tag}>#{tag}</Badge>
                    ))}
                  </div>
                  {t.notes && <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t.notes}</p>}
                  {t.subtasks.length > 0 && (
                    <div className="mt-2.5 space-y-1 pl-2 border-l-2 border-accent/30">
                      {t.subtasks.map((st) => (
                        <button
                          key={st.id}
                          onClick={() => toggleSubtask(t.id, st.id)}
                          className="flex items-center gap-2 text-xs text-left hover:text-accent"
                        >
                          {st.done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span className={st.done ? 'line-through opacity-60' : ''}>{st.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] text-slate-500">{t.dueDate ? `Due: ${t.dueDate}` : 'No due date'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        tasks: prev.tasks.map((x) => (x.id === t.id ? { ...x, isTop3: !x.isTop3 } : x)),
                      }))
                    }
                    aria-label="Toggle Top 3"
                    className="p-2 rounded-xl hover:bg-amber-500/15"
                  >
                    <Star className={`w-4 h-4 ${t.isTop3 ? 'text-amber-500 fill-amber-500' : 'text-slate-400'}`} />
                  </button>
                  <button onClick={() => openEdit(t)} aria-label="Edit task" className="p-2 rounded-xl hover:bg-white/15">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      mutateWithUndo('Task deleted', (prev) => ({
                        ...prev,
                        tasks: prev.tasks.filter((x) => x.id !== t.id),
                      }))
                    }
                    aria-label="Delete task"
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/15"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.id);
            return (
              <GlassCard key={col.id} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm">
                    {col.label} ({colTasks.length})
                  </h3>
                  <button
                    onClick={() => openAdd(col.id)}
                    className="p-1 rounded-lg hover:bg-accent/15 text-accent"
                    aria-label={`Add to ${col.label}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {colTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-2xl bg-white/45 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold leading-snug">{t.title}</span>
                        <button onClick={() => openEdit(t)} className="text-slate-500 hover:text-accent">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={priorityTone(t.priority)}>{t.priority}</Badge>
                        {t.isTop3 && <Badge tone="warning">Top 3</Badge>}
                      </div>
                      <div className="flex gap-1 pt-1">
                        {columns
                          .filter((c) => c.id !== col.id)
                          .map((dest) => (
                            <button
                              key={dest.id}
                              onClick={() => moveStatus(t.id, dest.id)}
                              className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-slate-900/8 dark:bg-white/10 hover:bg-accent hover:text-white transition"
                            >
                              → {dest.label}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Task' : 'New Task'}>
        <form onSubmit={saveTask} className="space-y-3">
          <input required placeholder="Task title" value={title} onChange={(e) => setTitle(e.target.value)} className="glass-input" />
          <textarea rows={2} placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="glass-input" />
          <div className="grid grid-cols-3 gap-2">
            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="glass-input">
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} className="glass-input">
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <select value={recurring} onChange={(e) => setRecurring(e.target.value as TaskItem['recurring'])} className="glass-input">
              <option value="none">Once</option>
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="glass-input" />
            <input placeholder="Tags (comma sep)" value={tagsText} onChange={(e) => setTagsText(e.target.value)} className="glass-input" />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={isTop3} onChange={(e) => setIsTop3(e.target.checked)} className="rounded accent-amber-500" />
            Mark as Top 3 Priority
          </label>
          {editing && (
            <div className="pt-2 border-t border-slate-900/10 dark:border-white/10">
              <div className="text-xs font-bold mb-1.5">Add Subtask</div>
              <div className="flex gap-2">
                <input
                  placeholder="Subtask title..."
                  value={subtaskDraft}
                  onChange={(e) => setSubtaskDraft(e.target.value)}
                  className="glass-input py-1.5 text-xs"
                />
                <GlassButton type="button" size="sm" onClick={() => addSubtaskToTask(editing.id)}>
                  Add
                </GlassButton>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Save Task</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
