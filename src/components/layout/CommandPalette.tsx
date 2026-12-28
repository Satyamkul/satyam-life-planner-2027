import React, { useMemo, useState, useEffect } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { NAV_ITEMS } from './navConfig';
import { GlassModal } from '../ui/GlassUI';

export const CommandPalette: React.FC = () => {
  const open = usePlannerStore((s) => s.commandPaletteOpen);
  const setOpen = usePlannerStore((s) => s.setCommandPaletteOpen);
  const setActiveModule = usePlannerStore((s) => s.setActiveModule);
  const data = usePlannerStore((s) => s.data);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: Array<{ id: string; title: string; subtitle: string; onSelect: () => void }> = [];

    for (const nav of NAV_ITEMS) {
      if (!q || nav.label.toLowerCase().includes(q) || nav.group.toLowerCase().includes(q)) {
        list.push({
          id: `nav_${nav.id}`,
          title: nav.label,
          subtitle: `Jump to module · ${nav.group}`,
          onSelect: () => {
            setActiveModule(nav.id);
            setOpen(false);
          },
        });
      }
    }

    if (q) {
      for (const t of data.tasks) {
        if (t.title.toLowerCase().includes(q)) {
          list.push({
            id: `task_${t.id}`,
            title: t.title,
            subtitle: `Task · ${t.priority} priority`,
            onSelect: () => {
              setActiveModule('tasks');
              setOpen(false);
            },
          });
        }
      }
      for (const h of data.holidays) {
        if (h.name.toLowerCase().includes(q)) {
          list.push({
            id: `hol_${h.id}`,
            title: h.name,
            subtitle: `Holiday · ${h.date}`,
            onSelect: () => {
              setActiveModule('holidays');
              setOpen(false);
            },
          });
        }
      }
      for (const iq of data.interviewQuestions) {
        if (iq.question.toLowerCase().includes(q) || iq.category.toLowerCase().includes(q)) {
          list.push({
            id: `iq_${iq.id}`,
            title: iq.question,
            subtitle: `Interview Q · ${iq.category}`,
            onSelect: () => {
              setActiveModule('jobs');
              setOpen(false);
            },
          });
        }
      }
      for (const food of data.foods) {
        if (food.name.toLowerCase().includes(q)) {
          list.push({
            id: `food_${food.id}`,
            title: food.name,
            subtitle: `Food · ${food.calories} kcal, ${food.proteinG}g protein`,
            onSelect: () => {
              setActiveModule('nutrition');
              setOpen(false);
            },
          });
        }
      }
      for (const job of data.jobs) {
        if (job.company.toLowerCase().includes(q) || job.role.toLowerCase().includes(q)) {
          list.push({
            id: `job_${job.id}`,
            title: `${job.company} — ${job.role}`,
            subtitle: `Job · ${job.stage}`,
            onSelect: () => {
              setActiveModule('jobs');
              setOpen(false);
            },
          });
        }
      }
    }

    return list.slice(0, 14);
  }, [query, data, setActiveModule, setOpen]);

  return (
    <GlassModal open={open} onClose={() => setOpen(false)} title="Search & Command Palette" maxWidthClass="max-w-xl">
      <div className="relative mb-3">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to module, task, food, holiday, interview question..."
          className="glass-input pl-10"
        />
      </div>
      <div className="max-h-72 overflow-y-auto space-y-1">
        {results.length === 0 ? (
          <p className="text-center text-xs text-slate-500 py-6">No matches for "{query}"</p>
        ) : (
          results.map((r) => (
            <button
              key={r.id}
              onClick={r.onSelect}
              className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-accent/15 flex items-center justify-between gap-2 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{r.title}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{r.subtitle}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))
        )}
      </div>
      <div className="mt-3 pt-2 border-t border-slate-900/10 dark:border-white/10 text-[11px] text-slate-500 flex justify-between">
        <span>Tip: Press Ctrl/Cmd + K anytime</span>
        <span>ESC to close</span>
      </div>
    </GlassModal>
  );
};
