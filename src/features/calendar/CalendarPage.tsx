import React, { useMemo, useState } from 'react';
import {
  DndContext,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, toDateKey, uid } from '../../utils/date';
import { computeDateScoreFromState } from '../../utils/metrics';
import type { CalendarEvent, EventCategory } from '../../types';

type CalView = 'year' | 'month' | 'week' | 'day';

const CAT_COLORS: Record<EventCategory, string> = {
  career: '#7c3aed',
  study: '#4f46e5',
  fitness: '#10b981',
  personal: '#06b6d4',
  work: '#f59e0b',
  health: '#e11d48',
};

const DraggableEventChip: React.FC<{ ev: CalendarEvent; onClick: () => void }> = ({ ev, onClick }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: ev.id,
  });
  const style: React.CSSProperties = {
    backgroundColor: `${ev.color}25`,
    borderColor: `${ev.color}66`,
    color: 'inherit',
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.65 : 1,
    zIndex: isDragging ? 40 : undefined,
  };
  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={style}
      className="w-full text-left text-[10px] font-semibold px-1.5 py-0.5 rounded-md border truncate cursor-grab active:cursor-grabbing"
      title={`${ev.title} (drag to move)`}
    >
      {ev.startTime ? `${ev.startTime} ` : ''}
      {ev.title}
    </button>
  );
};

const DroppableDayCell: React.FC<{
  dateKey: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ dateKey, children, className, onClick }) => {
  const { isOver, setNodeRef } = useDroppable({ id: dateKey });
  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      className={`${className || ''} ${isOver ? 'ring-2 ring-accent bg-accent/10' : ''}`}
    >
      {children}
    </div>
  );
};

export const CalendarPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const [view, setView] = useState<CalView>('month');
  const [cursor, setCursor] = useState<Date>(() => parseISO(TODAY_ISO()));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(TODAY_ISO());
  const [startTime, setStartTime] = useState('19:00');
  const [endTime, setEndTime] = useState('20:00');
  const [category, setCategory] = useState<EventCategory>('study');
  const [repeat, setRepeat] = useState<CalendarEvent['repeat']>('none');
  const [reminder, setReminder] = useState(false);
  const [notes, setNotes] = useState('');

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const openAdd = (defaultDate: string) => {
    setEditing(null);
    setTitle('');
    setDate(defaultDate);
    setStartTime('19:00');
    setEndTime('20:00');
    setCategory('study');
    setRepeat('none');
    setReminder(false);
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (ev: CalendarEvent) => {
    setEditing(ev);
    setTitle(ev.title);
    setDate(ev.date);
    setStartTime(ev.startTime || '');
    setEndTime(ev.endTime || '');
    setCategory(ev.category);
    setRepeat(ev.repeat);
    setReminder(Boolean(ev.reminder));
    setNotes(ev.notes || '');
    setModalOpen(true);
  };

  const saveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload: CalendarEvent = {
      id: editing?.id || uid('ev'),
      title: title.trim(),
      date,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      category,
      color: CAT_COLORS[category],
      repeat,
      reminder,
      notes: notes.trim() || undefined,
    };
    updateData((prev) => ({
      ...prev,
      events: editing
        ? prev.events.map((x) => (x.id === editing.id ? payload : x))
        : [...prev.events, payload],
    }));
    addToast(editing ? 'Event updated' : 'Event created', 'success');
    setModalOpen(false);
  };

  const deleteEvent = (id: string) => {
    mutateWithUndo('Event deleted', (prev) => ({
      ...prev,
      events: prev.events.filter((x) => x.id !== id),
    }));
    setModalOpen(false);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const eventId = String(event.active.id);
    const targetDate = event.over ? String(event.over.id) : null;
    if (!targetDate || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return;
    const found = data.events.find((e) => e.id === eventId);
    if (!found || found.date === targetDate) return;
    updateData((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, date: targetDate } : e)),
    }));
    addToast(`Moved "${found.title}" to ${targetDate}`, 'success');
  };

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: data.profile.weekStartsOn });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: data.profile.weekStartsOn });
    return eachDayOfInterval({ start, end });
  }, [cursor, data.profile.weekStartsOn]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(cursor, { weekStartsOn: data.profile.weekStartsOn });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [cursor, data.profile.weekStartsOn]);

  const holidaysByDate = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const h of data.holidays) {
      map[h.date] = [...(map[h.date] || []), h.name];
    }
    return map;
  }, [data.holidays]);

  const scoreCellColor = (score: number) => {
    if (score >= 75) return 'bg-emerald-500';
    if (score >= 45) return 'bg-cyan-500/80';
    if (score >= 15) return 'bg-indigo-500/60';
    return 'bg-slate-900/10 dark:bg-white/10';
  };

  const todayKey = TODAY_ISO();
  const dayNames = data.profile.weekStartsOn === 1
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Calendar"
        subtitle="Year heatmap, Month, Week & Day views · Drag events across dates to reschedule"
        actions={
          <>
            <div className="flex glass-panel rounded-xl p-1 gap-1">
              {(['year', 'month', 'week', 'day'] as CalView[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition ${
                    view === v ? 'bg-accent text-white shadow-glow' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <GlassButton variant="primary" size="sm" onClick={() => openAdd(toDateKey(cursor))}>
              <Plus className="w-4 h-4" /> Event
            </GlassButton>
          </>
        }
      />

      {/* Nav Bar */}
      <GlassCard className="flex items-center justify-between py-3">
        <div className="flex items-center gap-2">
          <GlassButton
            size="sm"
            onClick={() =>
              setCursor((c) =>
                view === 'month' ? subMonths(c, 1) : view === 'week' ? addDays(c, -7) : addDays(c, -1),
              )
            }
          >
            <ChevronLeft className="w-4 h-4" />
          </GlassButton>
          <span className="font-extrabold text-sm sm:text-base min-w-[140px] text-center">
            {view === 'year'
              ? '2027 Year Heatmap'
              : view === 'month'
              ? format(cursor, 'MMMM yyyy')
              : view === 'week'
              ? `${format(weekDays[0], 'd MMM')} – ${format(weekDays[6], 'd MMM yyyy')}`
              : format(cursor, 'EEE, d MMM yyyy')}
          </span>
          <GlassButton
            size="sm"
            onClick={() =>
              setCursor((c) =>
                view === 'month' ? addMonths(c, 1) : view === 'week' ? addDays(c, 7) : addDays(c, 1),
              )
            }
          >
            <ChevronRight className="w-4 h-4" />
          </GlassButton>
        </div>
        <GlassButton size="sm" onClick={() => setCursor(parseISO(todayKey))}>
          Today
        </GlassButton>
      </GlassCard>

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        {view === 'year' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {Array.from({ length: 12 }, (_, m) => {
              const first = new Date(2027, m, 1);
              const days = eachDayOfInterval({ start: first, end: endOfMonth(first) });
              return (
                <GlassCard key={m} className="p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <button
                      onClick={() => {
                        setCursor(first);
                        setView('month');
                      }}
                      className="font-bold text-xs hover:text-accent"
                    >
                      {format(first, 'MMMM')}
                    </button>
                    <span className="text-[10px] text-slate-500">
                      {data.holidays.filter((h) => h.date.startsWith(format(first, 'yyyy-MM'))).length} holidays
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {days.map((dObj) => {
                      const key = toDateKey(dObj);
                      const score = computeDateScoreFromState(data, key);
                      const isHol = Boolean(holidaysByDate[key]);
                      return (
                        <button
                          key={key}
                          onClick={() => {
                            setCursor(dObj);
                            setView('day');
                          }}
                          title={`${key} · Score: ${score}${isHol ? ` · ${holidaysByDate[key].join(', ')}` : ''}`}
                          className={`aspect-square rounded-[5px] ${scoreCellColor(score)} ${
                            isHol ? 'ring-1 ring-amber-400' : ''
                          } transition hover:scale-110`}
                        />
                      );
                    })}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}

        {view === 'month' && (
          <GlassCard className="p-2 sm:p-4 overflow-x-auto">
            <div className="min-w-[320px]">
              <div className="grid grid-cols-7 gap-1 mb-1.5">
                {dayNames.map((n) => (
                  <div key={n} className="text-center text-[10px] font-bold text-slate-500 py-1">
                    {n}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {monthDays.map((dObj) => {
                  const key = toDateKey(dObj);
                  const inMonth = isSameMonth(dObj, cursor);
                  const dayEvents = data.events.filter((e) => e.date === key);
                  const hols = holidaysByDate[key] || [];
                  return (
                    <DroppableDayCell
                      key={key}
                      dateKey={key}
                      onClick={() => openAdd(key)}
                      className={`min-h-[76px] sm:min-h-[96px] rounded-xl p-1 sm:p-1.5 border transition cursor-pointer ${
                        key === todayKey
                          ? 'border-accent bg-accent/10'
                          : 'border-slate-900/8 dark:border-white/8 bg-white/30 dark:bg-white/[0.03]'
                      } ${!inMonth ? 'opacity-40' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold">{format(dObj, 'd')}</span>
                        {hols.length > 0 && (
                          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" title={hols.join(', ')} />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        {hols.slice(0, 1).map((hn) => (
                          <div key={hn} className="text-[9px] font-bold text-amber-700 dark:text-amber-300 truncate bg-amber-500/15 px-1 rounded">
                            {hn}
                          </div>
                        ))}
                        {dayEvents.slice(0, 2).map((ev) => (
                          <DraggableEventChip key={ev.id} ev={ev} onClick={() => openEdit(ev)} />
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[9px] text-slate-500 font-semibold">+{dayEvents.length - 2} more</div>
                        )}
                      </div>
                    </DroppableDayCell>
                  );
                })}
              </div>
            </div>
          </GlassCard>
        )}

        {view === 'week' && (
          <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
            {weekDays.map((dObj) => {
              const key = toDateKey(dObj);
              const dayEvents = data.events.filter((e) => e.date === key);
              const hols = holidaysByDate[key] || [];
              return (
                <DroppableDayCell
                  key={key}
                  dateKey={key}
                  onClick={() => openAdd(key)}
                  className={`glass-panel rounded-2xl p-3 min-h-[160px] cursor-pointer ${
                    key === todayKey ? 'border-accent' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-extrabold">{format(dObj, 'EEE d')}</span>
                    <span className="text-[10px] text-slate-500">Score {computeDateScoreFromState(data, key)}</span>
                  </div>
                  <div className="space-y-1.5">
                    {hols.map((hn) => (
                      <Badge key={hn} tone="warning" className="w-full justify-start truncate">
                        {hn}
                      </Badge>
                    ))}
                    {dayEvents.map((ev) => (
                      <DraggableEventChip key={ev.id} ev={ev} onClick={() => openEdit(ev)} />
                    ))}
                  </div>
                </DroppableDayCell>
              );
            })}
          </div>
        )}

        {view === 'day' && (
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg">{format(cursor, 'EEEE, d MMMM yyyy')}</h3>
                <p className="text-xs text-slate-500">
                  Productivity score: {computeDateScoreFromState(data, toDateKey(cursor))} / 100
                </p>
              </div>
              <GlassButton size="sm" variant="primary" onClick={() => openAdd(toDateKey(cursor))}>
                <Plus className="w-4 h-4" /> Add Event
              </GlassButton>
            </div>
            {(holidaysByDate[toDateKey(cursor)] || []).map((hn) => (
              <Badge key={hn} tone="warning" className="mb-3">
                Holiday: {hn}
              </Badge>
            ))}
            <div className="space-y-2">
              {data.events.filter((e) => e.date === toDateKey(cursor)).length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No events on this day. Click Add Event to schedule something.</p>
              ) : (
                data.events
                  .filter((e) => e.date === toDateKey(cursor))
                  .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
                  .map((ev) => (
                    <button
                      key={ev.id}
                      onClick={() => openEdit(ev)}
                      className="w-full text-left flex items-center justify-between p-3 rounded-2xl bg-white/45 dark:bg-white/[0.06] hover:bg-white/75 dark:hover:bg-white/10"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: ev.color }} />
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate">{ev.title}</div>
                          <div className="text-xs text-slate-500">
                            {ev.startTime || 'All day'} {ev.endTime ? `– ${ev.endTime}` : ''} · {ev.category} · Repeat: {ev.repeat}
                          </div>
                        </div>
                      </div>
                      <Badge>{ev.category}</Badge>
                    </button>
                  ))
              )}
            </div>
          </GlassCard>
        )}
      </DndContext>

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Event' : 'Add Calendar Event'}>
        <form onSubmit={saveEvent} className="space-y-3">
          <input required placeholder="Event title" value={title} onChange={(e) => setTitle(e.target.value)} className="glass-input" />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="glass-input" />
            <select value={category} onChange={(e) => setCategory(e.target.value as EventCategory)} className="glass-input">
              <option value="study">Study</option>
              <option value="career">Career</option>
              <option value="fitness">Fitness</option>
              <option value="work">Work</option>
              <option value="health">Health</option>
              <option value="personal">Personal</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="glass-input" />
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="glass-input" />
            <select value={repeat} onChange={(e) => setRepeat(e.target.value as CalendarEvent['repeat'])} className="glass-input">
              <option value="none">No repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={reminder} onChange={(e) => setReminder(e.target.checked)} className="rounded accent-indigo-600" />
            Enable reminder notification
          </label>
          <textarea rows={2} placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} className="glass-input" />
          <div className="flex items-center justify-between pt-2">
            {editing ? (
              <GlassButton type="button" variant="danger" size="sm" onClick={() => deleteEvent(editing.id)}>
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </GlassButton>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <GlassButton type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</GlassButton>
              <GlassButton type="submit" variant="primary">Save</GlassButton>
            </div>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
