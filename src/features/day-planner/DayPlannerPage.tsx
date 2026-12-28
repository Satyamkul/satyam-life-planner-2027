import React, { useEffect, useState } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { addDays, format, parseISO, startOfWeek } from 'date-fns';
import {
  GripVertical,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  Circle,
  Copy,
} from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, formatMinutesTo12h, isWeekendDay, toDateKey, uid } from '../../utils/date';
import { fireConfetti } from '../../utils/effects';
import type { TimeBlock, TimeBlockCategory } from '../../types';

const BLOCK_COLORS: Record<TimeBlockCategory, string> = {
  sleep: 'bg-violet-500/15 border-violet-500/30',
  work: 'bg-amber-500/15 border-amber-500/30',
  study: 'bg-indigo-500/20 border-indigo-500/40',
  workout: 'bg-emerald-500/18 border-emerald-500/35',
  meal: 'bg-orange-500/15 border-orange-500/30',
  commute: 'bg-cyan-500/15 border-cyan-500/30',
  break: 'bg-slate-500/15 border-slate-500/30',
  review: 'bg-pink-500/15 border-pink-500/30',
  personal: 'bg-sky-500/15 border-sky-500/30',
};

const SortableBlock: React.FC<{
  block: TimeBlock;
  onToggle: () => void;
  onResize: (deltaMin: number) => void;
  onDelete: () => void;
}> = ({ block, onToggle, onResize, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-2xl border p-3 flex items-center gap-2.5 ${BLOCK_COLORS[block.category]} ${
        block.done ? 'opacity-65' : ''
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="cursor-grab active:cursor-grabbing text-slate-500 p-1 touch-none"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <button onClick={onToggle} aria-label="Toggle block complete" className="shrink-0">
        {block.done ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-500 animate-pop" />
        ) : (
          <Circle className="w-5 h-5 text-slate-500" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-extrabold text-accent">
            {formatMinutesTo12h(block.startMin)} – {formatMinutesTo12h(block.startMin + block.durationMin)}
          </span>
          <Badge>{block.category}</Badge>
        </div>
        <div className={`text-sm font-bold truncate mt-0.5 ${block.done ? 'line-through' : ''}`}>
          {block.title}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0 no-print">
        <button
          onClick={() => onResize(-15)}
          title="Shorten by 15m"
          className="px-2 py-1 rounded-lg bg-white/50 dark:bg-white/10 text-[10px] font-bold hover:bg-white/80"
        >
          -15m
        </button>
        <button
          onClick={() => onResize(15)}
          title="Extend by 15m"
          className="px-2 py-1 rounded-lg bg-white/50 dark:bg-white/10 text-[10px] font-bold hover:bg-white/80"
        >
          +15m
        </button>
        <button onClick={onDelete} aria-label="Delete block" className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const DayPlannerPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const [selectedDate, setSelectedDate] = useState(TODAY_ISO());
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [startHour, setStartHour] = useState('19:30');
  const [duration, setDuration] = useState('60');
  const [category, setCategory] = useState<TimeBlockCategory>('study');

  // Pomodoro Timer
  const [focusMin, setFocusMin] = useState(data.settings.pomodoroFocusMin);
  const [breakMin, setBreakMin] = useState(data.settings.pomodoroBreakMin);
  const [pomoMode, setPomoMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(data.settings.pomodoroFocusMin * 60);
  const [running, setRunning] = useState(false);
  const [linkedTopic, setLinkedTopic] = useState('GenAI Study');

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          if (pomoMode === 'focus') {
            fireConfetti();
            updateData((prev) => ({
              ...prev,
              pomodoroSessions: [
                ...prev.pomodoroSessions,
                {
                  id: uid('pm'),
                  date: TODAY_ISO(),
                  minutes: focusMin,
                  topic: linkedTopic,
                  completedAt: new Date().toISOString(),
                },
              ],
              studyHoursByDate: {
                ...prev.studyHoursByDate,
                [TODAY_ISO()]: Number(((prev.studyHoursByDate[TODAY_ISO()] || 0) + focusMin / 60).toFixed(2)),
              },
            }));
            addToast(`Pomodoro complete! +${focusMin} min logged to study.`, 'success');
            setPomoMode('break');
            return breakMin * 60;
          } else {
            addToast('Break over — back to deep work!', 'info');
            setPomoMode('focus');
            return focusMin * 60;
          }
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, pomoMode, focusMin, breakMin, linkedTopic, updateData, addToast]);

  const blocks = data.dayPlans[selectedDate] || [];
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const recomputeStartTimes = (list: TimeBlock[]): TimeBlock[] => {
    let cursor = list[0]?.startMin ?? 300;
    return list.map((b, i) => {
      const next = i === 0 ? b : { ...b, startMin: cursor };
      cursor = next.startMin + next.durationMin;
      return next;
    });
  };

  const applyTemplateToDate = (kind: 'weekday' | 'weekend', targetDate: string) => {
    const tpl = data.templates.find((t) => t.kind === kind);
    if (!tpl) return;
    const cloned = tpl.blocks.map((b) => ({ ...b, id: uid('blk'), done: false }));
    updateData((prev) => ({
      ...prev,
      dayPlans: { ...prev.dayPlans, [targetDate]: cloned },
    }));
  };

  const applyTemplatesToWholeWeek = () => {
    const weekStart = startOfWeek(parseISO(selectedDate), { weekStartsOn: data.profile.weekStartsOn });
    const nextPlans = { ...data.dayPlans };
    for (let i = 0; i < 7; i++) {
      const dk = toDateKey(addDays(weekStart, i));
      const kind = isWeekendDay(dk) ? 'weekend' : 'weekday';
      const tpl = data.templates.find((t) => t.kind === kind);
      if (tpl) {
        nextPlans[dk] = tpl.blocks.map((b) => ({ ...b, id: uid('blk'), done: false }));
      }
    }
    updateData((prev) => ({ ...prev, dayPlans: nextPlans }));
    addToast('Weekday & Weekend templates applied to entire week!', 'success');
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = blocks.findIndex((b) => b.id === active.id);
    const newIdx = blocks.findIndex((b) => b.id === over.id);
    if (oldIdx === -1 || newIdx === -1) return;
    const reordered = recomputeStartTimes(arrayMove(blocks, oldIdx, newIdx));
    updateData((prev) => ({
      ...prev,
      dayPlans: { ...prev.dayPlans, [selectedDate]: reordered },
    }));
  };

  const addBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const [h, m] = startHour.split(':').map(Number);
    const blk: TimeBlock = {
      id: uid('blk'),
      title: title.trim(),
      startMin: Math.max(300, Math.min(1380, (h || 9) * 60 + (m || 0))),
      durationMin: Math.max(15, Number(duration) || 60),
      category,
      done: false,
    };
    const next = [...blocks, blk].sort((a, b) => a.startMin - b.startMin);
    updateData((prev) => ({ ...prev, dayPlans: { ...prev.dayPlans, [selectedDate]: next } }));
    setTitle('');
    setModalOpen(false);
    addToast('Time block added', 'success');
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const todayPomoMin = data.pomodoroSessions
    .filter((p) => p.date === TODAY_ISO())
    .reduce((s, p) => s + p.minutes, 0);

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Day Planner & Pomodoro"
        subtitle={`5:00 AM – 11:00 PM draggable timeline · Default office ${data.profile.officeStart}–${data.profile.officeEnd}`}
        actions={
          <>
            <GlassButton size="sm" onClick={() => window.print()} className="no-print">
              <Printer className="w-4 h-4" /> Print
            </GlassButton>
            <GlassButton size="sm" variant="primary" onClick={() => setModalOpen(true)} className="no-print">
              <Plus className="w-4 h-4" /> Block
            </GlassButton>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Timeline */}
        <div className="lg:col-span-2 space-y-3">
          <GlassCard className="flex flex-wrap items-center justify-between gap-2 py-3 no-print">
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="glass-input w-auto py-1.5 text-xs"
              />
              <Badge tone={isWeekendDay(selectedDate) ? 'info' : 'accent'}>
                {isWeekendDay(selectedDate) ? 'Weekend' : 'Weekday'}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <GlassButton
                size="sm"
                onClick={() => {
                  applyTemplateToDate('weekday', selectedDate);
                  addToast('Weekday template applied', 'success');
                }}
              >
                <Copy className="w-3.5 h-3.5" /> Weekday Tpl
              </GlassButton>
              <GlassButton
                size="sm"
                onClick={() => {
                  applyTemplateToDate('weekend', selectedDate);
                  addToast('Weekend template applied', 'success');
                }}
              >
                <Copy className="w-3.5 h-3.5" /> Weekend Tpl
              </GlassButton>
              <GlassButton size="sm" variant="primary" onClick={applyTemplatesToWholeWeek}>
                Apply Whole Week
              </GlassButton>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-sm">
                {format(parseISO(selectedDate), 'EEEE, d MMM yyyy')} ({blocks.length} blocks)
              </h2>
              <span className="text-[11px] text-slate-500">Drag handle to reorder · -15m / +15m to resize</span>
            </div>
            {blocks.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">
                No blocks yet. Click "Weekday Tpl" or "Weekend Tpl" above to populate instantly!
              </p>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2">
                    {blocks.map((b) => (
                      <SortableBlock
                        key={b.id}
                        block={b}
                        onToggle={() =>
                          updateData((prev) => ({
                            ...prev,
                            dayPlans: {
                              ...prev.dayPlans,
                              [selectedDate]: (prev.dayPlans[selectedDate] || []).map((x) =>
                                x.id === b.id ? { ...x, done: !x.done } : x,
                              ),
                            },
                          }))
                        }
                        onResize={(delta) =>
                          updateData((prev) => ({
                            ...prev,
                            dayPlans: {
                              ...prev.dayPlans,
                              [selectedDate]: recomputeStartTimes(
                                (prev.dayPlans[selectedDate] || []).map((x) =>
                                  x.id === b.id
                                    ? { ...x, durationMin: Math.max(15, x.durationMin + delta) }
                                    : x,
                                ),
                              ),
                            },
                          }))
                        }
                        onDelete={() =>
                          mutateWithUndo(`Removed "${b.title}"`, (prev) => ({
                            ...prev,
                            dayPlans: {
                              ...prev.dayPlans,
                              [selectedDate]: (prev.dayPlans[selectedDate] || []).filter((x) => x.id !== b.id),
                            },
                          }))
                        }
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </GlassCard>
        </div>

        {/* Right: Pomodoro Timer */}
        <div className="space-y-4 no-print">
          <GlassCard className="text-center">
            <Badge tone={pomoMode === 'focus' ? 'accent' : 'success'} className="mb-3">
              {pomoMode === 'focus' ? 'Focus Session' : 'Short Break'}
            </Badge>
            <div className="text-5xl font-extrabold tracking-tight tabular-nums my-2">
              {mm}:{ss}
            </div>
            <input
              value={linkedTopic}
              onChange={(e) => setLinkedTopic(e.target.value)}
              placeholder="Linked task / topic"
              className="glass-input text-center text-xs my-3"
            />
            <div className="flex justify-center gap-2 mb-4">
              <GlassButton variant="primary" onClick={() => setRunning((r) => !r)}>
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? 'Pause' : 'Start'}
              </GlassButton>
              <GlassButton
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft((pomoMode === 'focus' ? focusMin : breakMin) * 60);
                }}
              >
                <RotateCcw className="w-4 h-4" />
              </GlassButton>
            </div>
            <div className="grid grid-cols-2 gap-2 text-left text-[11px]">
              <label>
                <span className="text-slate-500">Focus (min)</span>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={focusMin}
                  onChange={(e) => {
                    const v = Math.max(5, Number(e.target.value) || 25);
                    setFocusMin(v);
                    if (!running && pomoMode === 'focus') setSecondsLeft(v * 60);
                  }}
                  className="glass-input py-1.5 mt-1"
                />
              </label>
              <label>
                <span className="text-slate-500">Break (min)</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={breakMin}
                  onChange={(e) => {
                    const v = Math.max(1, Number(e.target.value) || 5);
                    setBreakMin(v);
                    if (!running && pomoMode === 'break') setSecondsLeft(v * 60);
                  }}
                  className="glass-input py-1.5 mt-1"
                />
              </label>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-900/10 dark:border-white/10 text-xs text-slate-500">
              Focused today: <b className="text-slate-900 dark:text-white">{todayPomoMin} min</b>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold text-sm mb-2">Recent Focus Sessions</h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {[...data.pomodoroSessions].reverse().slice(0, 6).map((p) => (
                <div key={p.id} className="flex justify-between text-xs p-2 rounded-xl bg-white/40 dark:bg-white/[0.05]">
                  <span className="truncate font-medium">{p.topic || 'Focus'}</span>
                  <span className="text-accent font-bold shrink-0">{p.minutes}m</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Time Block">
        <form onSubmit={addBlock} className="space-y-3">
          <input required placeholder="Block title" value={title} onChange={(e) => setTitle(e.target.value)} className="glass-input" />
          <div className="grid grid-cols-3 gap-2">
            <input type="time" value={startHour} onChange={(e) => setStartHour(e.target.value)} className="glass-input" />
            <input type="number" min={15} step={15} value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Min" className="glass-input" />
            <select value={category} onChange={(e) => setCategory(e.target.value as TimeBlockCategory)} className="glass-input">
              {Object.keys(BLOCK_COLORS).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Add Block</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
