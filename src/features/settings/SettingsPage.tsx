import React, { useEffect, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Cloud,
  CloudOff,
  Bell,
  Smartphone,
  LogOut,
  Check,
} from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Badge, GlassButton, GlassCard, SectionHeader } from '../../components/ui/GlassUI';
import { ACCENT_PRESETS, downloadJson } from '../../utils/effects';
import { TODAY_ISO } from '../../utils/date';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import {
  getCurrentUser,
  isSupabaseConfigured,
  pullStateFromCloud,
  pushStateToCloud,
  signInWithEmail,
  signOutSupabase,
  signUpWithEmail,
} from '../../db/supabase';
import type { AccentColorKey, PlannerState, ThemeMode } from '../../types';

export const SettingsPage: React.FC = () => {
  const data = usePlannerStore((s) => s.data);
  const updateData = usePlannerStore((s) => s.updateData);
  const replaceAllData = usePlannerStore((s) => s.replaceAllData);
  const resetToDefaults = usePlannerStore((s) => s.resetToDefaults);
  const addToast = usePlannerStore((s) => s.addToast);
  const lastSyncedAt = usePlannerStore((s) => s.lastSyncedAt);
  const setLastSyncedAt = usePlannerStore((s) => s.setLastSyncedAt);
  const autoSyncEnabled = usePlannerStore((s) => s.autoSyncEnabled);
  const setAutoSyncEnabled = usePlannerStore((s) => s.setAutoSyncEnabled);
  const syncStatus = usePlannerStore((s) => s.syncStatus);
  const cloudUserEmail = usePlannerStore((s) => s.cloudUserEmail);
  const setCloudUserEmail = usePlannerStore((s) => s.setCloudUserEmail);

  const { canInstall, isInstalled, promptInstall } = usePWAInstall();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void getCurrentUser().then((u) => setCloudUserEmail(u?.email ?? null));
  }, [setCloudUserEmail]);

  const handleExport = () => {
    downloadJson(`satyam-2027-backup-${TODAY_ISO()}.json`, data);
    addToast('Backup JSON exported!', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PlannerState;
        if (!parsed.profile || !parsed.habits || !parsed.studyWeeks) {
          throw new Error('Invalid backup file');
        }
        await replaceAllData(parsed);
        addToast('Backup imported successfully!', 'success');
      } catch {
        addToast('Could not parse backup JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const requestNotifications = async () => {
    if (!('Notification' in window)) {
      addToast('Browser does not support Notifications API.', 'warning');
      return;
    }
    const perm = await Notification.requestPermission();
    updateData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        notifications: { ...prev.settings.notifications, enabled: perm === 'granted' },
      },
    }));
    addToast(perm === 'granted' ? 'Notifications enabled!' : 'Permission denied', perm === 'granted' ? 'success' : 'warning');
  };

  const handleCloudAuth = async (mode: 'signin' | 'signup') => {
    setSyncBusy(true);
    try {
      const res = mode === 'signin'
        ? await signInWithEmail(email, password)
        : await signUpWithEmail(email, password);
      if (res.error) throw res.error;
      setCloudUserEmail(res.data.user?.email ?? email);
      addToast(mode === 'signin' ? 'Signed in to Supabase!' : 'Account created — check email if confirm enabled', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Auth failed', 'error');
    } finally {
      setSyncBusy(false);
    }
  };

  const handlePush = async () => {
    setSyncBusy(true);
    try {
      const res = await pushStateToCloud(data);
      setLastSyncedAt(res.updatedAt);
      addToast('Synced local state → Supabase cloud!', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Push failed', 'error');
    } finally {
      setSyncBusy(false);
    }
  };

  const handlePull = async () => {
    setSyncBusy(true);
    try {
      const res = await pullStateFromCloud();
      if (!res) {
        addToast('No cloud backup found yet — push first.', 'info');
      } else {
        await replaceAllData(res.data);
        setLastSyncedAt(res.updatedAt);
        addToast('Pulled latest state from Supabase cloud!', 'success');
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Pull failed', 'error');
    } finally {
      setSyncBusy(false);
    }
  };

  const updateProfile = (patch: Partial<typeof data.profile>) =>
    updateData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Settings, Backup & Sync"
        subtitle="Customize theme, accent, targets, offline backups & optional Supabase cloud sync"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Theme & Accent */}
        <GlassCard className="space-y-4">
          <h2 className="font-bold text-base">Appearance & PWA</h2>
          <div>
            <div className="text-xs font-semibold mb-1.5">Theme Mode</div>
            <div className="grid grid-cols-3 gap-2">
              {(['system', 'light', 'dark'] as ThemeMode[]).map((t) => (
                <button
                  key={t}
                  onClick={() => updateData((p) => ({ ...p, settings: { ...p.settings, theme: t } }))}
                  className={`py-2 rounded-xl text-xs font-bold capitalize border transition ${
                    data.settings.theme === t
                      ? 'bg-accent text-white border-transparent shadow-glow'
                      : 'bg-white/40 dark:bg-white/[0.06] border-slate-900/10 dark:border-white/10'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold mb-1.5">Accent Color</div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(ACCENT_PRESETS) as AccentColorKey[]).map((key) => {
                const preset = ACCENT_PRESETS[key];
                const active = data.settings.accent === key;
                return (
                  <button
                    key={key}
                    onClick={() => updateData((p) => ({ ...p, settings: { ...p.settings, accent: key } }))}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      active ? 'border-white ring-2 ring-accent' : 'border-slate-900/10 dark:border-white/10'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: preset.hex }} />
                    {preset.label}
                    {active && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-900/10 dark:border-white/10">
            <div className="text-xs">
              <div className="font-bold flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-accent" /> Install as App (PWA)
              </div>
              <div className="text-slate-500">
                {isInstalled ? 'Already installed on this device!' : 'Works offline on phone & desktop.'}
              </div>
            </div>
            {canInstall ? (
              <GlassButton size="sm" variant="primary" onClick={() => void promptInstall()}>
                Install
              </GlassButton>
            ) : (
              <Badge tone={isInstalled ? 'success' : 'default'}>
                {isInstalled ? 'Installed' : 'Use browser menu'}
              </Badge>
            )}
          </div>
        </GlassCard>

        {/* Notifications */}
        <GlassCard className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Bell className="w-4 h-4 text-accent" /> Reminders
            </h2>
            <GlassButton size="sm" onClick={() => void requestNotifications()}>
              {data.settings.notifications.enabled ? 'Enabled ✓' : 'Enable Browser Alerts'}
            </GlassButton>
          </div>
          {[
            { key: 'morningBriefing', label: 'Morning briefing (6:00 AM)' },
            { key: 'studyBlockReminder', label: 'Evening GenAI study block (8:30 PM)' },
            { key: 'hydrationReminder', label: 'Hydration check-in' },
            { key: 'eveningReview', label: 'Evening journal & tomorrow plan' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between p-2.5 rounded-xl bg-white/40 dark:bg-white/[0.05] text-xs font-medium cursor-pointer"
            >
              <span>{item.label}</span>
              <input
                type="checkbox"
                checked={data.settings.notifications[item.key as keyof typeof data.settings.notifications]}
                onChange={(e) =>
                  updateData((p) => ({
                    ...p,
                    settings: {
                      ...p.settings,
                      notifications: { ...p.settings.notifications, [item.key]: e.target.checked },
                    },
                  }))
                }
                className="accent-indigo-600"
              />
            </label>
          ))}
        </GlassCard>

        {/* Profile & Targets */}
        <GlassCard className="space-y-3 lg:col-span-2">
          <h2 className="font-bold text-base">Profile & Targets</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <label>Name<input value={data.profile.name} onChange={(e) => updateProfile({ name: e.target.value })} className="glass-input mt-1" /></label>
            <label>Target Role<input value={data.profile.targetRole} onChange={(e) => updateProfile({ targetRole: e.target.value })} className="glass-input mt-1" /></label>
            <label>Job Switch Target<input type="date" value={data.profile.jobSwitchTargetDate} onChange={(e) => updateProfile({ jobSwitchTargetDate: e.target.value })} className="glass-input mt-1" /></label>
            <label>Goal Weight (kg)<input type="number" step="0.5" value={data.profile.goalWeightKg} onChange={(e) => updateProfile({ goalWeightKg: Number(e.target.value) })} className="glass-input mt-1" /></label>
            <label>Height (cm)<input type="number" value={data.profile.heightCm} onChange={(e) => updateProfile({ heightCm: Number(e.target.value) })} className="glass-input mt-1" /></label>
            <label>Daily Calories<input type="number" step="50" value={data.profile.dailyCalorieTarget} onChange={(e) => updateProfile({ dailyCalorieTarget: Number(e.target.value) })} className="glass-input mt-1" /></label>
            <label>Daily Protein (g)<input type="number" step="5" value={data.profile.dailyProteinTargetG} onChange={(e) => updateProfile({ dailyProteinTargetG: Number(e.target.value) })} className="glass-input mt-1" /></label>
            <label>Monthly Budget (₹)<input type="number" step="100" value={data.profile.monthlyBudgetInr} onChange={(e) => updateProfile({ monthlyBudgetInr: Number(e.target.value) })} className="glass-input mt-1" /></label>
            <label>Office Start<input type="time" value={data.profile.officeStart} onChange={(e) => updateProfile({ officeStart: e.target.value })} className="glass-input mt-1" /></label>
            <label>Office End<input type="time" value={data.profile.officeEnd} onChange={(e) => updateProfile({ officeEnd: e.target.value })} className="glass-input mt-1" /></label>
            <label>Daily Study Target (h)<input type="number" step="0.5" value={data.profile.dailyStudyTargetHrs} onChange={(e) => updateProfile({ dailyStudyTargetHrs: Number(e.target.value) })} className="glass-input mt-1" /></label>
            <label>
              Week Starts On
              <select
                value={data.profile.weekStartsOn}
                onChange={(e) => updateProfile({ weekStartsOn: Number(e.target.value) as 0 | 1 })}
                className="glass-input mt-1"
              >
                <option value={1}>Monday</option>
                <option value={0}>Sunday</option>
              </select>
            </label>
          </div>
        </GlassCard>

        {/* Data Export / Import / Reset */}
        <GlassCard className="space-y-3">
          <h2 className="font-bold text-base">Local Data Backup (JSON)</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            All data lives locally in IndexedDB. Export JSON anytime to back up or transfer between PC and phone manually.
          </p>
          <div className="flex flex-wrap gap-2">
            <GlassButton variant="primary" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4" /> Export JSON
            </GlassButton>
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white/60 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 hover:bg-white/80">
              <Upload className="w-4 h-4" /> Import JSON
              <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
            </label>
            <GlassButton
              variant="danger"
              size="sm"
              onClick={() => {
                if (window.confirm('Reset ALL data back to default 2027 seed? Export a backup first if needed.')) {
                  void resetToDefaults();
                }
              }}
            >
              <RotateCcw className="w-4 h-4" /> Reset Defaults
            </GlassButton>
          </div>
        </GlassCard>

        {/* Optional Supabase Cloud Sync */}
        <GlassCard className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-2">
              {isSupabaseConfigured ? (
                <Cloud className="w-4 h-4 text-emerald-500" />
              ) : (
                <CloudOff className="w-4 h-4 text-slate-400" />
              )}
              Cloud Sync (Optional Supabase)
            </h2>
            <Badge tone={isSupabaseConfigured ? 'success' : 'default'}>
              {isSupabaseConfigured ? 'Configured' : 'Local-only mode'}
            </Badge>
          </div>

          {!isSupabaseConfigured ? (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Running cleanly in <b>100% offline local-only mode</b>. To sync PC ↔ phone via free Supabase tier, add{' '}
              <code className="px-1 rounded bg-slate-900/10 dark:bg-white/10">VITE_SUPABASE_URL</code> and{' '}
              <code className="px-1 rounded bg-slate-900/10 dark:bg-white/10">VITE_SUPABASE_ANON_KEY</code> in{' '}
              <code>.env</code> (see <code>/docs/DEPLOY.md</code>).
            </p>
          ) : cloudUserEmail ? (
            <div className="space-y-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
                <span>Signed in: <b>{cloudUserEmail}</b></span>
                <button
                  onClick={() => {
                    void signOutSupabase();
                    setCloudUserEmail(null);
                  }}
                  className="inline-flex items-center gap-1 font-bold hover:underline"
                >
                  <LogOut className="w-3.5 h-3.5" /> Out
                </button>
              </div>
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/40 dark:bg-white/[0.05] text-xs font-medium cursor-pointer">
                <span>Auto-sync changes (Live PC ↔ Phone)</span>
                <input
                  type="checkbox"
                  checked={autoSyncEnabled}
                  onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                  className="accent-indigo-600"
                />
              </label>
              <div className="flex items-center gap-2">
                <GlassButton size="sm" variant="primary" disabled={syncBusy} onClick={() => void handlePush()}>
                  Push Now
                </GlassButton>
                <GlassButton size="sm" disabled={syncBusy} onClick={() => void handlePull()}>
                  Pull Now
                </GlassButton>
                <Badge tone={syncStatus === 'synced' ? 'success' : syncStatus === 'error' ? 'danger' : 'info'}>
                  {syncStatus}
                </Badge>
              </div>
              {lastSyncedAt && (
                <div className="text-[11px] text-slate-500">
                  Last synced: {new Date(lastSyncedAt).toLocaleString('en-IN')}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="glass-input" />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="glass-input" />
              <div className="flex gap-2">
                <GlassButton size="sm" variant="primary" disabled={syncBusy} onClick={() => void handleCloudAuth('signin')}>
                  Sign In
                </GlassButton>
                <GlassButton size="sm" disabled={syncBusy} onClick={() => void handleCloudAuth('signup')}>
                  Sign Up
                </GlassButton>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
};
