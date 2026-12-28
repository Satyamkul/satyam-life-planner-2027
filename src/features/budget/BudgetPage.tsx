import React, { useMemo, useState } from 'react';
import { Wallet, Plus, Trash2, AlertTriangle } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';
import { getDaysInMonth, getDate } from 'date-fns';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, ProgressRing, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, formatInr, uid } from '../../utils/date';
import type { ExpenseCategory } from '../../types';

const CAT_COLORS: Record<ExpenseCategory, string> = {
  food: '#10b981',
  learning: '#4f46e5',
  supplements: '#f59e0b',
  other: '#06b6d4',
};

export const BudgetPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [date, setDate] = useState(TODAY_ISO());

  const limit = data.profile.monthlyBudgetInr;
  const currentMonth = TODAY_ISO().slice(0, 7);

  const monthExpenses = useMemo(
    () => data.expenses.filter((e) => e.date.startsWith(currentMonth)),
    [data.expenses, currentMonth],
  );
  const totalSpent = monthExpenses.reduce((s, e) => s + e.amountInr, 0);
  const remaining = limit - totalSpent;
  const pct = limit > 0 ? Math.round((totalSpent / limit) * 100) : 0;

  const now = new Date();
  const daysLeftInMonth = Math.max(1, getDaysInMonth(now) - getDate(now) + 1);
  const safePerDay = Math.max(0, Math.round(remaining / daysLeftInMonth));

  const pieData = useMemo(() => {
    const map: Record<ExpenseCategory, number> = { food: 0, learning: 0, supplements: 0, other: 0 };
    for (const e of monthExpenses) map[e.category] += e.amountInr;
    return (Object.keys(map) as ExpenseCategory[])
      .filter((k) => map[k] > 0)
      .map((k) => ({ name: k, value: map[k], color: CAT_COLORS[k] }));
  }, [monthExpenses]);

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!title.trim() || amt <= 0) return;
    updateData((prev) => ({
      ...prev,
      expenses: [
        { id: uid('exp'), date, title: title.trim(), category, amountInr: amt },
        ...prev.expenses,
      ],
    }));
    setTitle('');
    setAmount('');
    addToast(`Logged ₹${amt}`, 'success');
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Budget Tracker (₹)"
        subtitle={`Monthly limit ${formatInr(limit)} — editable anytime in Settings`}
        actions={
          <div className="flex items-center gap-2 text-xs">
            <span>Limit ₹</span>
            <input
              type="number"
              min={500}
              step={100}
              value={limit}
              onChange={(e) =>
                updateData((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, monthlyBudgetInr: Math.max(500, Number(e.target.value) || 4000) },
                }))
              }
              className="glass-input w-28 py-1.5"
            />
          </div>
        }
      />

      {pct >= 85 && (
        <GlassCard className="py-3 bg-rose-500/15 border-rose-500/35 flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {pct >= 100
            ? `Budget exceeded by ${formatInr(Math.abs(remaining))}! Stick strictly to free resources & staples.`
            : `Heads up: ${pct}% of your monthly budget is already used. Keep spend tight!`}
        </GlassCard>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="flex items-center gap-4">
          <ProgressRing
            value={Math.min(100, pct)}
            size={84}
            strokeWidth={8}
            color={pct >= 90 ? '#e11d48' : pct >= 70 ? '#f59e0b' : '#10b981'}
            label={`${pct}%`}
            sublabel="Used"
          />
          <div>
            <div className="text-xs text-slate-500">Spent This Month</div>
            <div className="text-2xl font-extrabold">{formatInr(totalSpent)}</div>
            <div className="text-[11px] text-slate-500">of {formatInr(limit)}</div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5" /> Remaining Balance
          </div>
          <div className={`text-3xl font-extrabold mt-1 ${remaining < 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {formatInr(remaining)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{daysLeftInMonth} days left in month</div>
        </GlassCard>

        <GlassCard>
          <div className="text-xs text-slate-500">Safe Daily Spend Runway</div>
          <div className="text-3xl font-extrabold mt-1 text-accent">{formatInr(safePerDay)}/day</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Tip: Courses & APIs = ₹0 (free tiers)
          </div>
        </GlassCard>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard>
          <h3 className="font-bold text-sm mb-2">Category Split (Pie)</h3>
          <div className="h-[220px]">
            {pieData.length === 0 ? (
              <p className="text-xs text-slate-500 text-center pt-20">No expenses logged this month.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={4}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => formatInr(v)}
                    contentStyle={{ borderRadius: 12, background: 'rgba(15,23,42,0.88)', border: 'none', color: '#fff', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2 text-xs">
            {pieData.map((p) => (
              <span key={p.name} className="inline-flex items-center gap-1 capitalize font-semibold">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                {p.name}: {formatInr(p.value)}
              </span>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-bold text-sm mb-2">Category Spend (Bar)</h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pieData}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  formatter={(v: number) => formatInr(v)}
                  contentStyle={{ borderRadius: 12, background: 'rgba(15,23,42,0.88)', border: 'none', color: '#fff', fontSize: 12 }}
                />
                <Bar dataKey="value" radius={[8, 8, 4, 4]}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Add Expense Form */}
      <GlassCard>
        <h3 className="font-bold text-sm mb-3">Log Expense</h3>
        <form onSubmit={addExpense} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input required placeholder="Item (e.g., Eggs, Soya, Oats)" value={title} onChange={(e) => setTitle(e.target.value)} className="glass-input sm:col-span-4" />
          <input required type="number" min={1} placeholder="₹ Amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="glass-input sm:col-span-2" />
          <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="glass-input sm:col-span-2">
            <option value="food">Food</option>
            <option value="learning">Learning</option>
            <option value="supplements">Supplements</option>
            <option value="other">Other</option>
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="glass-input sm:col-span-2" />
          <GlassButton type="submit" variant="primary" className="sm:col-span-2">
            <Plus className="w-4 h-4" /> Add
          </GlassButton>
        </form>
      </GlassCard>

      {/* Expenses List */}
      <GlassCard>
        <h3 className="font-bold text-sm mb-2">Expenses Log ({data.expenses.length})</h3>
        <div className="space-y-1.5 max-h-80 overflow-y-auto">
          {data.expenses.map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/40 dark:bg-white/[0.05] text-xs">
              <div className="min-w-0">
                <div className="font-bold truncate">{e.title}</div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                  <span>{e.date}</span>
                  <Badge>{e.category}</Badge>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-extrabold">{formatInr(e.amountInr)}</span>
                <button
                  onClick={() =>
                    mutateWithUndo(`Removed ${e.title}`, (prev) => ({
                      ...prev,
                      expenses: prev.expenses.filter((x) => x.id !== e.id),
                    }))
                  }
                  className="text-rose-500 p-1.5 hover:bg-rose-500/15 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
