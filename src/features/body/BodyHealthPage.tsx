import React, { useEffect, useMemo, useState } from 'react';
import { Camera, Droplets, Plus, Scale, Trash2, Moon, Smile } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from 'recharts';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, SectionHeader } from '../../components/ui/GlassUI';
import { TODAY_ISO, uid } from '../../utils/date';
import { analyzeWeightGainRate, calculateBmi, getBmiCategory } from '../../utils/nutrition';
import { deletePhoto, loadPhotos, savePhoto } from '../../db/dexie';
import type { BodyMetricEntry, ProgressPhotoMeta } from '../../types';

export const BodyHealthPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const mutateWithUndo = usePlannerStore((s) => s.mutateWithUndo);
  const addToast = usePlannerStore((s) => s.addToast);

  const today = TODAY_ISO();
  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState('');
  const [chest, setChest] = useState('');
  const [arms, setArms] = useState('');
  const [waist, setWaist] = useState('');
  const [thighs, setThighs] = useState('');
  const [sleepHours, setSleepHours] = useState('8');
  const [sleepQuality, setSleepQuality] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [mood, setMood] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [energy, setEnergy] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [notes, setNotes] = useState('');

  const [photos, setPhotos] = useState<ProgressPhotoMeta[]>([]);
  const [photoLabel, setPhotoLabel] = useState('');

  useEffect(() => {
    void loadPhotos().then(setPhotos);
  }, []);

  const sortedMetrics = useMemo(
    () => [...data.bodyMetrics].sort((a, b) => a.date.localeCompare(b.date)),
    [data.bodyMetrics],
  );
  const latestWeight =
    [...sortedMetrics].reverse().find((m) => m.weightKg)?.weightKg ?? data.profile.startWeightKg;
  const bmi = calculateBmi(latestWeight, data.profile.heightCm);
  const bmiCat = getBmiCategory(bmi);
  const gainAnalysis = useMemo(() => analyzeWeightGainRate(data.bodyMetrics), [data.bodyMetrics]);

  const weightChartData = sortedMetrics
    .filter((m) => m.weightKg)
    .map((m) => ({ date: m.date.slice(5), weight: m.weightKg }));

  const todayWater = data.waterLogs[today] || 0;

  const logEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: BodyMetricEntry = {
      id: uid('bm'),
      date,
      weightKg: weight ? Number(weight) : undefined,
      chestCm: chest ? Number(chest) : undefined,
      armsCm: arms ? Number(arms) : undefined,
      waistCm: waist ? Number(waist) : undefined,
      thighsCm: thighs ? Number(thighs) : undefined,
      sleepHours: sleepHours ? Number(sleepHours) : undefined,
      sleepQuality,
      mood,
      energy,
      notes: notes.trim() || undefined,
    };
    updateData((prev) => ({
      ...prev,
      bodyMetrics: [...prev.bodyMetrics.filter((m) => m.date !== date), entry],
    }));
    setWeight('');
    setNotes('');
    addToast('Body & health check-in saved!', 'success');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      addToast('Keep photo under 4 MB for fast local IndexedDB storage.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const photo: ProgressPhotoMeta = {
        id: uid('photo'),
        date: today,
        label: photoLabel.trim() || `Check-in ${today}`,
        weightKg: latestWeight,
        dataUrl: String(reader.result),
      };
      await savePhoto(photo);
      setPhotos((prev) => [photo, ...prev]);
      setPhotoLabel('');
      addToast('Progress photo saved locally (never uploaded to cloud)', 'success');
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = async (id: string) => {
    await deletePhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    addToast('Photo deleted', 'info');
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Body & Health Tracker"
        subtitle={`Height ${data.profile.heightCm} cm · Lean bulk goal ${data.profile.startWeightKg} kg → ${data.profile.goalWeightKg} kg`}
      />

      {/* Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <GlassCard className="p-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <Scale className="w-3.5 h-3.5" /> Current Weight
          </div>
          <div className="text-2xl font-extrabold mt-1">{latestWeight} kg</div>
          <div className="text-[11px] text-slate-500">
            {(data.profile.goalWeightKg - latestWeight).toFixed(1)} kg to goal
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-500">BMI</div>
          <div className="text-2xl font-extrabold mt-1">{bmi}</div>
          <Badge tone={bmiCat.tone === 'success' ? 'success' : 'warning'}>{bmiCat.label}</Badge>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-500">Gain Pace</div>
          <div className="text-2xl font-extrabold mt-1">
            {gainAnalysis.ratePerWeekKg > 0 ? '+' : ''}
            {gainAnalysis.ratePerWeekKg} <span className="text-xs font-semibold">kg/wk</span>
          </div>
          <Badge
            tone={
              gainAnalysis.status === 'ideal'
                ? 'success'
                : gainAnalysis.status === 'insufficient'
                ? 'default'
                : 'warning'
            }
          >
            {gainAnalysis.status}
          </Badge>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-cyan-500" /> Water Today
          </div>
          <div className="text-2xl font-extrabold mt-1">{(todayWater / 1000).toFixed(2)} L</div>
          <div className="flex gap-1 mt-1.5">
            {[250, 500].map((ml) => (
              <button
                key={ml}
                onClick={() =>
                  updateData((p) => ({
                    ...p,
                    waterLogs: { ...p.waterLogs, [today]: (p.waterLogs[today] || 0) + ml },
                  }))
                }
                className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold"
              >
                +{ml}ml
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Gentle Gain Feedback */}
      <GlassCard
        className={`py-3 text-xs font-medium ${
          gainAnalysis.status === 'ideal'
            ? 'bg-emerald-500/12 border-emerald-500/30'
            : gainAnalysis.status === 'insufficient'
            ? ''
            : 'bg-amber-500/12 border-amber-500/30'
        }`}
      >
        💡 {gainAnalysis.message}
      </GlassCard>

      {/* Weight Chart */}
      <GlassCard>
        <h2 className="font-bold text-sm mb-3">Weight Trend vs Goal ({data.profile.goalWeightKg} kg)</h2>
        <div className="h-[230px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightChartData}>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis domain={['dataMin - 1', Math.max(data.profile.goalWeightKg, latestWeight + 2)]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  background: 'rgba(15,23,42,0.88)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  fontSize: 12,
                }}
              />
              <ReferenceLine y={data.profile.goalWeightKg} stroke="#10b981" strokeDasharray="5 5" label={{ value: 'Goal', fill: '#10b981', fontSize: 11 }} />
              <Line type="monotone" dataKey="weight" stroke="rgb(var(--accent-rgb))" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Log Check-in Form */}
        <GlassCard>
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
            <Plus className="w-4 h-4 text-accent" /> Log Body & Recovery Check-in
          </h3>
          <form onSubmit={logEntry} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <label>
                Date
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="glass-input mt-1" />
              </label>
              <label>
                Weight (kg)
                <input type="number" step="0.1" placeholder={String(latestWeight)} value={weight} onChange={(e) => setWeight(e.target.value)} className="glass-input mt-1" />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label>Chest (cm)<input type="number" step="0.1" value={chest} onChange={(e) => setChest(e.target.value)} className="glass-input mt-1" /></label>
              <label>Arms (cm)<input type="number" step="0.1" value={arms} onChange={(e) => setArms(e.target.value)} className="glass-input mt-1" /></label>
              <label>Waist (cm)<input type="number" step="0.1" value={waist} onChange={(e) => setWaist(e.target.value)} className="glass-input mt-1" /></label>
              <label>Thighs (cm)<input type="number" step="0.1" value={thighs} onChange={(e) => setThighs(e.target.value)} className="glass-input mt-1" /></label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label>
                <span className="flex items-center gap-1"><Moon className="w-3 h-3" /> Sleep (h)</span>
                <input type="number" step="0.5" min="0" max="14" value={sleepHours} onChange={(e) => setSleepHours(e.target.value)} className="glass-input mt-1" />
              </label>
              <label>
                Sleep Q (1-5)
                <input type="number" min="1" max="5" value={sleepQuality} onChange={(e) => setSleepQuality(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="glass-input mt-1" />
              </label>
              <label>
                <span className="flex items-center gap-1"><Smile className="w-3 h-3" /> Mood</span>
                <input type="number" min="1" max="5" value={mood} onChange={(e) => setMood(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="glass-input mt-1" />
              </label>
              <label>
                Energy (1-5)
                <input type="number" min="1" max="5" value={energy} onChange={(e) => setEnergy(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="glass-input mt-1" />
              </label>
            </div>
            <input placeholder="Notes (e.g., empty stomach weigh-in)" value={notes} onChange={(e) => setNotes(e.target.value)} className="glass-input" />
            <GlassButton type="submit" variant="primary" className="w-full">Save Check-in</GlassButton>
          </form>
        </GlassCard>

        {/* Progress Photos (Local IndexedDB Only) */}
        <GlassCard>
          <h3 className="font-bold text-sm mb-2 flex items-center gap-2">
            <Camera className="w-4 h-4 text-accent" /> Progress Photos (100% Local Private)
          </h3>
          <p className="text-[11px] text-slate-500 mb-3">
            Stored strictly in your browser’s IndexedDB — never uploaded anywhere.
          </p>
          <div className="flex flex-wrap gap-2 mb-3">
            <input
              placeholder="Label (e.g., Week 1 Front)"
              value={photoLabel}
              onChange={(e) => setPhotoLabel(e.target.value)}
              className="glass-input flex-1 min-w-[140px]"
            />
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-xs font-bold shadow-glow hover:brightness-110">
              <Camera className="w-4 h-4" /> Upload
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          {photos.length === 0 ? (
            <div className="text-center text-xs text-slate-500 py-8 border border-dashed border-slate-900/15 dark:border-white/15 rounded-2xl">
              No progress photos yet. Take one every 4 weeks in the same lighting!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {photos.map((p) => (
                <div key={p.id} className="relative rounded-xl overflow-hidden border border-white/15 group">
                  <img src={p.dataUrl} alt={p.label} className="w-full h-32 object-cover" />
                  <div className="p-1.5 bg-slate-950/75 text-white text-[10px] flex justify-between items-center">
                    <span className="truncate">{p.label} · {p.weightKg}kg</span>
                    <button onClick={() => void removePhoto(p.id)} className="text-rose-400">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* History Table */}
      <GlassCard>
        <h3 className="font-bold text-sm mb-2">Recent Logs</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[520px]">
            <thead>
              <tr className="border-b border-slate-900/10 dark:border-white/10 text-slate-500 text-left">
                <th className="py-2">Date</th>
                <th className="py-2">Weight</th>
                <th className="py-2">Chest/Arms/Waist/Thighs</th>
                <th className="py-2">Sleep</th>
                <th className="py-2">Mood/Energy</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {[...sortedMetrics].reverse().map((m) => (
                <tr key={m.id} className="border-b border-slate-900/5 dark:border-white/5">
                  <td className="py-2 font-semibold">{m.date}</td>
                  <td className="py-2">{m.weightKg ? `${m.weightKg} kg` : '—'}</td>
                  <td className="py-2 text-slate-500">
                    {m.chestCm || '—'} / {m.armsCm || '—'} / {m.waistCm || '—'} / {m.thighsCm || '—'}
                  </td>
                  <td className="py-2">{m.sleepHours ? `${m.sleepHours}h (Q${m.sleepQuality || '-'})` : '—'}</td>
                  <td className="py-2">{m.mood || '-'}/{m.energy || '-'}</td>
                  <td className="py-2 text-right">
                    <button
                      onClick={() =>
                        mutateWithUndo('Metric deleted', (prev) => ({
                          ...prev,
                          bodyMetrics: prev.bodyMetrics.filter((x) => x.id !== m.id),
                        }))
                      }
                      className="text-rose-500 p-1 hover:bg-rose-500/15 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};
