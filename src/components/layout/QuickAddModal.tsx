import React, { useState } from 'react';
import { CheckSquare, Wallet, Droplets, BookOpen, Utensils } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { GlassButton, GlassModal } from '../ui/GlassUI';
import { TODAY_ISO, uid } from '../../utils/date';
import type { ExpenseCategory, MealSlot, TaskPriority } from '../../types';

type QuickTab = 'task' | 'expense' | 'water' | 'study' | 'meal';

export const QuickAddModal: React.FC = () => {
  const open = usePlannerStore((s) => s.quickAddOpen);
  const setOpen = usePlannerStore((s) => s.setQuickAddOpen);
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const addToast = usePlannerStore((s) => s.addToast);

  const [tab, setTab] = useState<QuickTab>('task');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [hours, setHours] = useState('1');
  const [foodId, setFoodId] = useState(data.foods[0]?.id ?? 'f23');
  const [qty, setQty] = useState('1');
  const [slot, setSlot] = useState<MealSlot>('snack');

  const today = TODAY_ISO();

  const handleClose = () => {
    setTitle('');
    setAmount('');
    setOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'task') {
      if (!title.trim()) return;
      updateData((prev) => ({
        ...prev,
        tasks: [
          {
            id: uid('task'),
            title: title.trim(),
            priority,
            status: 'todo',
            tags: ['Quick'],
            dueDate: today,
            isTop3: priority === 'high',
            recurring: 'none',
            subtasks: [],
            createdAt: new Date().toISOString(),
          },
          ...prev.tasks,
        ],
      }));
      addToast('Task added', 'success');
    } else if (tab === 'expense') {
      const amt = Number(amount);
      if (!title.trim() || !amt) return;
      updateData((prev) => ({
        ...prev,
        expenses: [
          { id: uid('exp'), date: today, title: title.trim(), category, amountInr: amt },
          ...prev.expenses,
        ],
      }));
      addToast(`Expense ₹${amt} logged`, 'success');
    } else if (tab === 'water') {
      const ml = Number(amount) || 250;
      updateData((prev) => ({
        ...prev,
        waterLogs: { ...prev.waterLogs, [today]: (prev.waterLogs[today] || 0) + ml },
      }));
      addToast(`+${ml} ml water logged`, 'success');
    } else if (tab === 'study') {
      const hrs = Number(hours) || 0.5;
      updateData((prev) => ({
        ...prev,
        studyHoursByDate: {
          ...prev.studyHoursByDate,
          [today]: Number(((prev.studyHoursByDate[today] || 0) + hrs).toFixed(2)),
        },
      }));
      addToast(`+${hrs}h GenAI study logged`, 'success');
    } else if (tab === 'meal') {
      const food = data.foods.find((f) => f.id === foodId);
      if (!food) return;
      const q = Math.max(0.25, Number(qty) || 1);
      updateData((prev) => ({
        ...prev,
        mealEntries: [
          ...prev.mealEntries,
          {
            id: uid('me'),
            date: today,
            slot,
            foodId: food.id,
            foodName: food.name,
            quantity: q,
            calories: Math.round(food.calories * q),
            proteinG: Number((food.proteinG * q).toFixed(1)),
            carbsG: Number((food.carbsG * q).toFixed(1)),
            fatG: Number((food.fatG * q).toFixed(1)),
            costInr: Math.round(food.costInr * q),
          },
        ],
      }));
      addToast(`Logged ${food.name}`, 'success');
    }
    handleClose();
  };

  const tabs: Array<{ id: QuickTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'task', label: 'Task', icon: CheckSquare },
    { id: 'meal', label: 'Meal', icon: Utensils },
    { id: 'water', label: 'Water', icon: Droplets },
    { id: 'study', label: 'Study', icon: BookOpen },
    { id: 'expense', label: 'Spend', icon: Wallet },
  ];

  return (
    <GlassModal open={open} onClose={handleClose} title="Quick Add">
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4 no-scrollbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all min-h-[38px] ${
                tab === t.id
                  ? 'bg-accent text-white shadow-glow'
                  : 'bg-white/50 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {tab === 'task' && (
          <>
            <input
              autoFocus
              required
              placeholder="What needs to get done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="glass-input"
            />
            <div className="flex gap-2">
              {(['high', 'medium', 'low'] as TaskPriority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize border ${
                    priority === p
                      ? 'bg-accent/20 border-accent text-accent'
                      : 'border-slate-900/10 dark:border-white/10'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </>
        )}

        {tab === 'expense' && (
          <>
            <input
              autoFocus
              required
              placeholder="Expense item (e.g., Eggs tray, Oats)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="glass-input"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="number"
                min={1}
                placeholder="Amount (₹)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="glass-input"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="glass-input"
              >
                <option value="food">Food</option>
                <option value="learning">Learning</option>
                <option value="supplements">Supplements</option>
                <option value="other">Other</option>
              </select>
            </div>
          </>
        )}

        {tab === 'water' && (
          <div className="space-y-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Today: {data.waterLogs[today] || 0} / {data.profile.dailyWaterTargetMl} ml
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[250, 500, 750].map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => setAmount(String(ml))}
                  className={`py-2.5 rounded-xl text-xs font-bold border ${
                    (amount || '250') === String(ml)
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-700 dark:text-cyan-300'
                      : 'border-slate-900/10 dark:border-white/10'
                  }`}
                >
                  +{ml} ml
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'study' && (
          <div className="space-y-2">
            <label className="text-xs font-medium">Hours to add for today</label>
            <input
              type="number"
              step="0.25"
              min="0.25"
              max="12"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="glass-input"
            />
          </div>
        )}

        {tab === 'meal' && (
          <>
            <select value={foodId} onChange={(e) => setFoodId(e.target.value)} className="glass-input">
              {data.foods.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.calories} kcal · {f.proteinG}g P)
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select value={slot} onChange={(e) => setSlot(e.target.value as MealSlot)} className="glass-input">
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="snack">Snack</option>
                <option value="dinner">Dinner</option>
              </select>
              <input
                type="number"
                step="0.5"
                min="0.25"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="Servings"
                className="glass-input"
              />
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <GlassButton type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </GlassButton>
          <GlassButton type="submit" variant="primary">
            Add to Today
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
