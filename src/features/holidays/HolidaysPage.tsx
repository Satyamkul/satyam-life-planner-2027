import React, { useMemo, useState } from 'react';
import { CalendarHeart, Plus, Trash2, Pencil, AlertCircle, Sparkles } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, daysUntil, detectLongWeekends, formatDisplayDate, uid } from '../../utils/date';
import type { HolidayItem } from '../../types';

export const HolidaysPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const [filter, setFilter] = useState<'all' | 'national' | 'festival' | 'lunar'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HolidayItem | null>(null);
  const [name, setName] = useState('');
  const [date, setDate] = useState('2027-01-26');
  const [type, setType] = useState<HolidayItem['type']>('festival');
  const [isLunar, setIsLunar] = useState(false);
  const [notes, setNotes] = useState('');

  const today = TODAY_ISO();

  const sorted = useMemo(
    () =>
      [...data.holidays]
        .filter((h) => {
          if (filter === 'all') return true;
          if (filter === 'lunar') return h.isLunar;
          return h.type === filter;
        })
        .sort((a, b) => a.date.localeCompare(b.date)),
    [data.holidays, filter],
  );

  const nextHoliday = useMemo(
    () => [...data.holidays].filter((h) => h.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0],
    [data.holidays, today],
  );

  const longWeekends = useMemo(() => detectLongWeekends(data.holidays), [data.holidays]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setDate('2027-05-01');
    setType('festival');
    setIsLunar(false);
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (h: HolidayItem) => {
    setEditing(h);
    setName(h.name);
    setDate(h.date);
    setType(h.type);
    setIsLunar(h.isLunar);
    setNotes(h.notes || '');
    setModalOpen(true);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload: HolidayItem = {
      id: editing?.id || uid('hol'),
      name: name.trim(),
      date,
      type,
      isLunar,
      notes: notes.trim() || undefined,
    };
    updateData((prev) => ({
      ...prev,
      holidays: editing ? prev.holidays.map((x) => (x.id === editing.id ? payload : x)) : [...prev.holidays, payload],
    }));
    addToast(editing ? 'Holiday updated' : 'Holiday added', 'success');
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Holidays 2027 (India)"
        subtitle="Fixed national dates + major lunar festivals (flagged for date verification) · Edit to match your company list"
        actions={
          <GlassButton variant="primary" size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4" /> Add Holiday
          </GlassButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-accent flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Next Holiday
            </div>
            {nextHoliday ? (
              <>
                <div className="text-2xl font-extrabold mt-1">{nextHoliday.name}</div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {formatDisplayDate(nextHoliday.date)} · In <b>{daysUntil(nextHoliday.date)} days</b>
                </div>
                {nextHoliday.isLunar && (
                  <Badge tone="warning" className="mt-2">
                    <AlertCircle className="w-3 h-3" /> verify date (lunar)
                  </Badge>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-500 mt-1">All 2027 holidays passed.</p>
            )}
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
            <CalendarHeart className="w-7 h-7" />
          </div>
        </GlassCard>

        <GlassCard>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
            Long Weekends Detected ({longWeekends.length})
          </div>
          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {longWeekends.map((lw) => (
              <div
                key={lw.holiday.id}
                className="flex items-center justify-between gap-2 text-xs p-2 rounded-xl bg-white/40 dark:bg-white/[0.05]"
              >
                <span className="font-semibold truncate">{lw.holiday.name}</span>
                <Badge tone="success">{lw.label}</Badge>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'national', 'festival', 'lunar'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize border transition ${
              filter === f
                ? 'bg-accent text-white border-transparent shadow-glow'
                : 'glass-panel text-slate-700 dark:text-slate-300 border-transparent'
            }`}
          >
            {f === 'lunar' ? 'Verify Date (Lunar)' : f}
          </button>
        ))}
      </div>

      {/* Holiday List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sorted.map((h) => {
          const past = h.date < today;
          return (
            <GlassCard key={h.id} className={`p-4 flex items-center justify-between gap-3 ${past ? 'opacity-60' : ''}`}>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-sm">{h.name}</span>
                  <Badge tone={h.type === 'national' ? 'accent' : h.type === 'festival' ? 'info' : 'default'}>
                    {h.type}
                  </Badge>
                  {h.isLunar && (
                    <Badge tone="warning">
                      <AlertCircle className="w-3 h-3" /> verify date
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {formatDisplayDate(h.date)} {!past && `· in ${daysUntil(h.date)}d`}
                </div>
                {h.notes && <div className="text-[11px] text-slate-500 mt-0.5">{h.notes}</div>}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => openEdit(h)}
                  aria-label="Edit holiday"
                  className="p-2 rounded-xl hover:bg-slate-900/10 dark:hover:bg-white/10"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    mutateWithUndo(`Removed ${h.name}`, (prev) => ({
                      ...prev,
                      holidays: prev.holidays.filter((x) => x.id !== h.id),
                    }))
                  }
                  aria-label="Delete holiday"
                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/15"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Holiday' : 'Add Holiday'}>
        <form onSubmit={save} className="space-y-3">
          <input required placeholder="Holiday name" value={name} onChange={(e) => setName(e.target.value)} className="glass-input" />
          <div className="grid grid-cols-2 gap-2">
            <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="glass-input" />
            <select value={type} onChange={(e) => setType(e.target.value as HolidayItem['type'])} className="glass-input">
              <option value="national">National</option>
              <option value="festival">Festival</option>
              <option value="optional">Optional</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={isLunar} onChange={(e) => setIsLunar(e.target.checked)} className="rounded accent-amber-500" />
            Lunar/moveable festival (shows "verify date" badge)
          </label>
          <input placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} className="glass-input" />
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Save Holiday</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
