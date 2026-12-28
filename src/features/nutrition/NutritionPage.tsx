import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Search, ShoppingBag, CheckCircle2, Circle, Utensils } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, GlassModal, ProgressRing, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, formatInr, uid } from '../../utils/date';
import { sumMacros } from '../../utils/nutrition';
import type { FoodItem, MealSlot } from '../../types';

export const NutritionPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const addToast = usePlannerStore((s) => s.addToast);

  const [tab, setTab] = useState<'log' | 'foods' | 'plan' | 'grocery' | 'supplements'>('log');
  const [dateKey, setDateKey] = useState(TODAY_ISO());
  const [search, setSearch] = useState('');
  const [addSlot, setAddSlot] = useState<MealSlot>('breakfast');
  const [selectedFoodId, setSelectedFoodId] = useState(data.foods[0]?.id || 'f23');
  const [qty, setQty] = useState('1');
  const [customModal, setCustomModal] = useState(false);

  const [cfName, setCfName] = useState('');
  const [cfServing, setCfServing] = useState('1 serving');
  const [cfCal, setCfCal] = useState('200');
  const [cfProt, setCfProt] = useState('10');
  const [cfCarbs, setCfCarbs] = useState('25');
  const [cfFat, setCfFat] = useState('5');
  const [cfCost, setCfCost] = useState('15');
  const [cfVeg, setCfVeg] = useState(true);

  const foodById = useMemo(() => Object.fromEntries(data.foods.map((f) => [f.id, f])), [data.foods]);
  const dayMeals = useMemo(
    () => data.mealEntries.filter((m) => m.date === dateKey),
    [data.mealEntries, dateKey],
  );
  const macros = useMemo(() => sumMacros(dayMeals), [dayMeals]);

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.foods.filter((f) => !q || f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q));
  }, [data.foods, search]);

  const groceryList = useMemo(() => {
    const totals: Record<string, { food: FoodItem; count: number; cost: number }> = {};
    for (const dayPlan of data.mealPlanTemplate) {
      for (const slot of ['breakfast', 'lunch', 'snack', 'dinner'] as MealSlot[]) {
        for (const item of dayPlan.slots[slot]) {
          const food = foodById[item.foodId];
          if (!food) continue;
          if (!totals[food.id]) totals[food.id] = { food, count: 0, cost: 0 };
          totals[food.id].count += item.quantity;
          totals[food.id].cost += food.costInr * item.quantity;
        }
      }
    }
    return Object.values(totals).sort((a, b) => b.cost - a.cost);
  }, [data.mealPlanTemplate, foodById]);

  const weeklyPlanCost = groceryList.reduce((s, x) => s + x.cost, 0);

  const logFood = (foodId: string, slot: MealSlot, quantity: number) => {
    const f = foodById[foodId];
    if (!f) return;
    updateData((prev) => ({
      ...prev,
      mealEntries: [
        ...prev.mealEntries,
        {
          id: uid('me'),
          date: dateKey,
          slot,
          foodId: f.id,
          foodName: f.name,
          quantity,
          calories: Math.round(f.calories * quantity),
          proteinG: Number((f.proteinG * quantity).toFixed(1)),
          carbsG: Number((f.carbsG * quantity).toFixed(1)),
          fatG: Number((f.fatG * quantity).toFixed(1)),
          costInr: Math.round(f.costInr * quantity),
        },
      ],
    }));
    addToast(`Logged ${f.name}`, 'success');
  };

  const applyTemplateDay = (dayName: string) => {
    const tpl = data.mealPlanTemplate.find((t) => t.day === dayName);
    if (!tpl) return;
    const entries = (['breakfast', 'lunch', 'snack', 'dinner'] as MealSlot[]).flatMap((slot) =>
      tpl.slots[slot]
        .map((it) => {
          const f = foodById[it.foodId];
          if (!f) return null;
          return {
            id: uid('me'),
            date: dateKey,
            slot,
            foodId: f.id,
            foodName: f.name,
            quantity: it.quantity,
            calories: Math.round(f.calories * it.quantity),
            proteinG: Number((f.proteinG * it.quantity).toFixed(1)),
            carbsG: Number((f.carbsG * it.quantity).toFixed(1)),
            fatG: Number((f.fatG * it.quantity).toFixed(1)),
            costInr: Math.round(f.costInr * it.quantity),
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    );
    updateData((prev) => ({
      ...prev,
      mealEntries: [...prev.mealEntries.filter((m) => m.date !== dateKey), ...entries],
    }));
    addToast(`Applied ${dayName} budget meal plan to ${dateKey}`, 'success');
  };

  const saveCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfName.trim()) return;
    const newFood: FoodItem = {
      id: uid('cf'),
      name: cfName.trim(),
      serving: cfServing.trim() || '1 serving',
      calories: Number(cfCal) || 0,
      proteinG: Number(cfProt) || 0,
      carbsG: Number(cfCarbs) || 0,
      fatG: Number(cfFat) || 0,
      costInr: Number(cfCost) || 0,
      isVeg: cfVeg,
      category: 'meal',
      custom: true,
    };
    updateData((prev) => ({ ...prev, foods: [newFood, ...prev.foods] }));
    setCfName('');
    setCustomModal(false);
    addToast('Custom food added!', 'success');
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Meals & Nutrition"
        subtitle={`${data.foods.length} cheap Indian foods · Target ${data.profile.dailyCalorieTarget} kcal / ${data.profile.dailyProteinTargetG}g protein`}
        actions={
          <>
            <input
              type="date"
              value={dateKey}
              onChange={(e) => setDateKey(e.target.value)}
              className="glass-input w-auto py-1.5 text-xs"
            />
            <GlassButton variant="primary" size="sm" onClick={() => setCustomModal(true)}>
              <Plus className="w-4 h-4" /> Custom Food
            </GlassButton>
          </>
        }
      />

      {/* Macro Rings Card */}
      <GlassCard className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        <div className="flex items-center gap-3">
          <ProgressRing
            value={(macros.calories / data.profile.dailyCalorieTarget) * 100}
            size={72}
            strokeWidth={7}
            color="#f59e0b"
            label={`${macros.calories}`}
          />
          <div>
            <div className="text-xs font-bold">Calories</div>
            <div className="text-[11px] text-slate-500">/ {data.profile.dailyCalorieTarget} kcal</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ProgressRing
            value={(macros.proteinG / data.profile.dailyProteinTargetG) * 100}
            size={72}
            strokeWidth={7}
            color="#10b981"
            label={`${macros.proteinG}g`}
          />
          <div>
            <div className="text-xs font-bold">Protein</div>
            <div className="text-[11px] text-slate-500">/ {data.profile.dailyProteinTargetG} g</div>
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Carbs / Fat</div>
          <div className="text-lg font-extrabold">
            {macros.carbsG}g / {macros.fatG}g
          </div>
          <div className="text-[11px] text-slate-500">Lean-bulk macro fuel</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Est. Cost Today</div>
          <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatInr(macros.costInr)}
          </div>
          <div className="text-[11px] text-slate-500">
            Avg 7-day plan: ~{formatInr(weeklyPlanCost / 7)}/day
          </div>
        </div>
      </GlassCard>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'log', label: 'Daily Log' },
          { id: 'foods', label: `Food DB (${data.foods.length})` },
          { id: 'plan', label: '7-Day Budget Plan' },
          { id: 'grocery', label: 'Grocery List' },
          { id: 'supplements', label: 'Supplements' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 ${
              tab === t.id ? 'bg-accent text-white shadow-glow' : 'glass-panel'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'log' && (
        <div className="space-y-4">
          <GlassCard>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                value={addSlot}
                onChange={(e) => setAddSlot(e.target.value as MealSlot)}
                className="glass-input sm:col-span-2"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="snack">Snack</option>
                <option value="dinner">Dinner</option>
              </select>
              <select
                value={selectedFoodId}
                onChange={(e) => setSelectedFoodId(e.target.value)}
                className="glass-input sm:col-span-6"
              >
                {data.foods.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} — {f.calories} kcal, {f.proteinG}g P, ₹{f.costInr}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.5"
                min="0.25"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="glass-input sm:col-span-2"
                placeholder="Qty"
              />
              <GlassButton
                variant="primary"
                className="sm:col-span-2"
                onClick={() => logFood(selectedFoodId, addSlot, Math.max(0.25, Number(qty) || 1))}
              >
                <Plus className="w-4 h-4" /> Log
              </GlassButton>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(['breakfast', 'lunch', 'snack', 'dinner'] as MealSlot[]).map((slot) => {
              const items = dayMeals.filter((m) => m.slot === slot);
              const sub = sumMacros(items);
              return (
                <GlassCard key={slot} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-sm capitalize flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-accent" /> {slot}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {sub.calories} kcal · {sub.proteinG}g P · ₹{sub.costInr}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {items.length === 0 ? (
                      <p className="text-xs text-slate-500 py-2">No entries logged.</p>
                    ) : (
                      items.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/40 dark:bg-white/[0.05] text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold truncate">
                              {m.foodName} × {m.quantity}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {m.calories} kcal · {m.proteinG}g P · ₹{m.costInr}
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              updateData((prev) => ({
                                ...prev,
                                mealEntries: prev.mealEntries.filter((x) => x.id !== m.id),
                              }))
                            }
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15 shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'foods' && (
        <GlassCard>
          <div className="relative mb-3">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search soya, eggs, paneer, sattu, oats..."
              className="glass-input pl-10"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[540px]">
              <thead>
                <tr className="border-b border-slate-900/10 dark:border-white/10 text-slate-500">
                  <th className="py-2 pr-2">Food</th>
                  <th className="py-2 px-2">Serving</th>
                  <th className="py-2 px-2">kcal</th>
                  <th className="py-2 px-2">Protein</th>
                  <th className="py-2 px-2">Cost</th>
                  <th className="py-2 pl-2 text-right">Quick Add</th>
                </tr>
              </thead>
              <tbody>
                {filteredFoods.map((f) => (
                  <tr key={f.id} className="border-b border-slate-900/5 dark:border-white/5">
                    <td className="py-2 pr-2 font-semibold">
                      {f.name}{' '}
                      {f.isEgg ? (
                        <Badge tone="warning">Egg</Badge>
                      ) : f.isVeg ? (
                        <Badge tone="success">Veg</Badge>
                      ) : null}
                    </td>
                    <td className="py-2 px-2 text-slate-500">{f.serving}</td>
                    <td className="py-2 px-2">{f.calories}</td>
                    <td className="py-2 px-2 font-bold text-emerald-600 dark:text-emerald-400">{f.proteinG}g</td>
                    <td className="py-2 px-2">₹{f.costInr}</td>
                    <td className="py-2 pl-2 text-right">
                      <button
                        onClick={() => logFood(f.id, addSlot, 1)}
                        className="px-2.5 py-1 rounded-lg bg-accent/15 text-accent font-bold hover:bg-accent/25"
                      >
                        + Log
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {tab === 'plan' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.mealPlanTemplate.map((day) => {
            const items = (['breakfast', 'lunch', 'snack', 'dinner'] as MealSlot[]).flatMap((s) => day.slots[s]);
            const totals = items.reduce(
              (acc, it) => {
                const f = foodById[it.foodId];
                if (!f) return acc;
                return {
                  kcal: acc.kcal + f.calories * it.quantity,
                  p: acc.p + f.proteinG * it.quantity,
                  cost: acc.cost + f.costInr * it.quantity,
                };
              },
              { kcal: 0, p: 0, cost: 0 },
            );
            return (
              <GlassCard key={day.day} className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <div className="font-extrabold text-sm">{day.day} Plan</div>
                    <div className="text-[11px] text-slate-500">
                      ~{Math.round(totals.kcal)} kcal · ~{Math.round(totals.p)}g P · ~₹{Math.round(totals.cost)}
                    </div>
                  </div>
                  <GlassButton size="sm" variant="primary" onClick={() => applyTemplateDay(day.day)}>
                    Apply to {dateKey.slice(5)}
                  </GlassButton>
                </div>
                {day.eggFreeNote && (
                  <Badge tone="success" className="mb-2">
                    {day.eggFreeNote}
                  </Badge>
                )}
                <div className="space-y-1 text-xs">
                  {(['breakfast', 'lunch', 'snack', 'dinner'] as MealSlot[]).map((slot) => (
                    <div key={slot}>
                      <span className="font-bold capitalize text-accent">{slot}: </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {day.slots[slot]
                          .map((it) => `${foodById[it.foodId]?.name ?? it.foodId} ×${it.quantity}`)
                          .join(', ')}
                      </span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {tab === 'grocery' && (
        <GlassCard>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-accent" /> Auto-Generated Weekly Grocery List
            </h3>
            <Badge tone="success">
              Weekly est. {formatInr(weeklyPlanCost)} (~{formatInr(weeklyPlanCost / 7)}/day)
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {groceryList.map((g) => (
              <div
                key={g.food.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/40 dark:bg-white/[0.05] text-xs"
              >
                <div>
                  <div className="font-semibold">{g.food.name}</div>
                  <div className="text-[10px] text-slate-500">
                    {g.count.toFixed(1)} × {g.food.serving}
                  </div>
                </div>
                <span className="font-bold">₹{Math.round(g.cost)}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 mt-3">
            Note: Household staples (roti flour, rice, dal, sabzi) are often already covered at home; out-of-pocket protein add-ons (eggs, soya, chana, peanuts, bananas, milk, oats) fit comfortably within ₹2,000–3,000/month.
          </p>
        </GlassCard>
      )}

      {tab === 'supplements' && (
        <div className="space-y-3">
          {data.supplements.map((sup) => {
            const taken = Boolean(sup.takenDates[dateKey]);
            return (
              <GlassCard key={sup.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        supplements: prev.supplements.map((s) =>
                          s.id === sup.id
                            ? { ...s, takenDates: { ...s.takenDates, [dateKey]: !taken } }
                            : s,
                        ),
                      }))
                    }
                  >
                    {taken ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" />
                    )}
                  </button>
                  <div>
                    <div className="font-bold text-sm flex flex-wrap items-center gap-2">
                      {sup.name}
                      <Badge tone={sup.optional ? 'warning' : 'success'}>
                        {sup.optional ? 'Optional' : 'Essential'}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-500">{sup.dose} · ~₹{sup.monthlyCostInr}/mo</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{sup.costNote}</p>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <GlassModal open={customModal} onClose={() => setCustomModal(false)} title="Add Custom Indian Food">
        <form onSubmit={saveCustomFood} className="space-y-3">
          <input required placeholder="Food name" value={cfName} onChange={(e) => setCfName(e.target.value)} className="glass-input" />
          <input placeholder="Serving size (e.g., 1 bowl)" value={cfServing} onChange={(e) => setCfServing(e.target.value)} className="glass-input" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <input type="number" placeholder="kcal" value={cfCal} onChange={(e) => setCfCal(e.target.value)} className="glass-input" />
            <input type="number" step="0.5" placeholder="Protein g" value={cfProt} onChange={(e) => setCfProt(e.target.value)} className="glass-input" />
            <input type="number" step="0.5" placeholder="Carbs g" value={cfCarbs} onChange={(e) => setCfCarbs(e.target.value)} className="glass-input" />
            <input type="number" step="0.5" placeholder="Fat g" value={cfFat} onChange={(e) => setCfFat(e.target.value)} className="glass-input" />
            <input type="number" placeholder="Cost ₹" value={cfCost} onChange={(e) => setCfCost(e.target.value)} className="glass-input" />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={cfVeg} onChange={(e) => setCfVeg(e.target.checked)} />
            Vegetarian
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" variant="ghost" onClick={() => setCustomModal(false)}>Cancel</GlassButton>
            <GlassButton type="submit" variant="primary">Save Food</GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};
