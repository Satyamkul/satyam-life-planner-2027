import { create } from 'zustand';
import type { NavModule, PlannerState, ToastMessage } from '../types';
import { createInitialSeedState } from '../data/seed/plannerDefaults';
import { clearPersistedState, loadPersistedState, savePersistedState } from '../db/dexie';
import { TODAY_ISO, uid } from '../utils/date';
import { calculateStreaks } from '../utils/metrics';
import { fireConfetti } from '../utils/effects';

export type SyncStatus = 'local' | 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleSave(state: PlannerState) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    void savePersistedState(state);
  }, 220);
}

interface PlannerStore {
  hydrated: boolean;
  data: PlannerState;
  activeModule: NavModule;
  selectedDate: string;
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  quickAddOpen: boolean;
  toasts: ToastMessage[];
  lastSyncedAt: string | null;
  syncStatus: SyncStatus;
  autoSyncEnabled: boolean;
  cloudUserEmail: string | null;
  lastLocalChangeAt: string | null;

  hydrate: () => Promise<void>;
  setActiveModule: (mod: NavModule) => void;
  setSelectedDate: (date: string) => void;
  toggleSidebar: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setQuickAddOpen: (open: boolean) => void;
  setLastSyncedAt: (iso: string | null) => void;
  setSyncStatus: (status: SyncStatus) => void;
  setAutoSyncEnabled: (enabled: boolean) => void;
  setCloudUserEmail: (email: string | null) => void;

  /**
   * Primary immutable state updater. Persists to IndexedDB, updates timestamp,
   * and evaluates unlockable badges automatically.
   */
  updateData: (updater: (prev: PlannerState) => PlannerState, options?: { celebrate?: boolean }) => void;

  /**
   * Applies remote state pulled from Supabase without re-triggering an immediate push.
   */
  applyRemoteData: (remote: PlannerState, syncedAt: string) => Promise<void>;

  /**
   * Delete helper that captures a snapshot before mutating and provides an Undo toast.
   */
  mutateWithUndo: (label: string, updater: (prev: PlannerState) => PlannerState) => void;

  replaceAllData: (next: PlannerState) => Promise<void>;
  resetToDefaults: () => Promise<void>;

  addToast: (message: string, tone?: ToastMessage['tone'], undoAction?: () => void) => void;
  dismissToast: (id: string) => void;
}

function evaluateBadges(state: PlannerState): string[] {
  const unlocked = new Set(state.unlockedBadges);
  const today = TODAY_ISO();

  const anyHabit = state.habits.some((h) => Object.values(h.completions).some(Boolean));
  if (anyHabit) unlocked.add('first_habit');

  const has7Streak = state.habits.some((h) => calculateStreaks(h.completions, today).best >= 7);
  if (has7Streak) unlocked.add('streak_7');

  if (state.workoutLogs.length >= 1) unlocked.add('first_workout');
  if (state.workoutLogs.length >= 10) unlocked.add('workouts_10');

  const todayProt = state.mealEntries
    .filter((m) => m.date === today)
    .reduce((s, m) => s + m.proteinG, 0);
  if (todayProt >= state.profile.dailyProteinTargetG) unlocked.add('protein_target');

  const totalStudy = Object.values(state.studyHoursByDate).reduce((s, v) => s + v, 0);
  if (totalStudy >= 10) unlocked.add('study_10h');

  if (state.projects.some((p) => p.status === 'deployed')) unlocked.add('project_shipped');
  if (state.jobs.length >= 5) unlocked.add('jobs_5');
  if (state.reviews.length >= 1) unlocked.add('first_review');
  if (state.expenses.length >= 5) unlocked.add('budget_smart');

  return Array.from(unlocked);
}

const AUTO_SYNC_KEY = 'satyam2027_auto_sync';

function readAutoSyncPref(): boolean {
  try {
    const raw = localStorage.getItem(AUTO_SYNC_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export const usePlannerStore = create<PlannerStore>((set, get) => ({
  hydrated: false,
  data: createInitialSeedState(),
  activeModule: 'dashboard',
  selectedDate: TODAY_ISO(),
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  quickAddOpen: false,
  toasts: [],
  lastSyncedAt: null,
  syncStatus: 'local',
  autoSyncEnabled: readAutoSyncPref(),
  cloudUserEmail: null,
  lastLocalChangeAt: null,

  hydrate: async () => {
    const persisted = await loadPersistedState();
    if (persisted && persisted.profile && persisted.habits) {
      set({ data: persisted, hydrated: true });
    } else {
      const seed = createInitialSeedState();
      await savePersistedState(seed);
      set({ data: seed, hydrated: true });
    }
  },

  setActiveModule: (mod) => set({ activeModule: mod }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setQuickAddOpen: (open) => set({ quickAddOpen: open }),
  setLastSyncedAt: (iso) => set({ lastSyncedAt: iso }),
  setSyncStatus: (status) => set({ syncStatus: status }),
  setAutoSyncEnabled: (enabled) => {
    try {
      localStorage.setItem(AUTO_SYNC_KEY, String(enabled));
    } catch {
      // ignore storage errors
    }
    set({ autoSyncEnabled: enabled });
  },
  setCloudUserEmail: (email) => set({ cloudUserEmail: email }),

  updateData: (updater, options) => {
    set((store) => {
      const updated = updater(store.data);
      const nextBadges = evaluateBadges(updated);
      const earnedNew = nextBadges.length > store.data.unlockedBadges.length;
      const nowIso = new Date().toISOString();
      const stamped: PlannerState = {
        ...updated,
        unlockedBadges: nextBadges,
        updatedAt: nowIso,
      };
      scheduleSave(stamped);
      if (options?.celebrate || earnedNew) {
        fireConfetti();
      }
      return { data: stamped, lastLocalChangeAt: nowIso };
    });
  },

  applyRemoteData: async (remote, syncedAt) => {
    await savePersistedState(remote);
    set({
      data: remote,
      lastSyncedAt: syncedAt,
      syncStatus: 'synced',
    });
  },

  mutateWithUndo: (label, updater) => {
    const snapshot = get().data;
    get().updateData(updater);
    get().addToast(label, 'info', () => {
      const restoredAt = new Date().toISOString();
      const restored = { ...snapshot, updatedAt: restoredAt };
      set({ data: restored, lastLocalChangeAt: restoredAt });
      scheduleSave(restored);
      get().addToast('Change undone', 'success');
    });
  },

  replaceAllData: async (next) => {
    const nowIso = new Date().toISOString();
    const stamped: PlannerState = {
      ...next,
      updatedAt: nowIso,
    };
    await savePersistedState(stamped);
    set({ data: stamped, lastLocalChangeAt: nowIso });
  },

  resetToDefaults: async () => {
    await clearPersistedState();
    const fresh = createInitialSeedState();
    await savePersistedState(fresh);
    set({ data: fresh, lastLocalChangeAt: fresh.updatedAt });
    get().addToast('Planner reset to default 2027 seed data', 'success');
  },

  addToast: (message, tone = 'info', undoAction) => {
    const id = uid('toast');
    set((s) => ({
      toasts: [...s.toasts.slice(-3), { id, message, tone, undoAction }],
    }));
    setTimeout(() => {
      get().dismissToast(id);
    }, undoAction ? 5200 : 3200);
  },

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
}));
