import { useEffect, useRef } from 'react';
import { usePlannerStore } from '../store/usePlannerStore';
import {
  getSupabaseClient,
  isSupabaseConfigured,
  pullStateFromCloud,
  pushStateToCloud,
  subscribeToCloudState,
} from '../db/supabase';

/**
 * Automatic two-way Supabase cloud sync:
 * 1. Pulls on startup / login / tab focus / reconnect if cloud timestamp is newer.
 * 2. Pushes debounced (2s) after every local edit when signed in & online.
 * 3. Listens to Supabase Realtime so open phone + PC update each other live.
 *
 * Does nothing (stays cleanly 'local') when Supabase env vars are not set.
 */
export function useAutoCloudSync() {
  const hydrated = usePlannerStore((s) => s.hydrated);
  const autoSyncEnabled = usePlannerStore((s) => s.autoSyncEnabled);
  const lastLocalChangeAt = usePlannerStore((s) => s.lastLocalChangeAt);
  const setSyncStatus = usePlannerStore((s) => s.setSyncStatus);
  const setLastSyncedAt = usePlannerStore((s) => s.setLastSyncedAt);
  const setCloudUserEmail = usePlannerStore((s) => s.setCloudUserEmail);
  const applyRemoteData = usePlannerStore((s) => s.applyRemoteData);

  const userIdRef = useRef<string | null>(null);
  const lastPushedRef = useRef<string | null>(null);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auth listener + initial pull + Realtime subscription
  useEffect(() => {
    if (!hydrated) return;
    if (!isSupabaseConfigured) {
      setSyncStatus('local');
      return;
    }

    const client = getSupabaseClient();
    if (!client) return;

    let unsubscribeRealtime: (() => void) | null = null;
    let cancelled = false;

    const reconcileWithCloud = async (userId: string) => {
      if (!navigator.onLine) {
        setSyncStatus('offline');
        return;
      }
      if (!usePlannerStore.getState().autoSyncEnabled) {
        setSyncStatus('idle');
        return;
      }
      setSyncStatus('syncing');
      try {
        const remote = await pullStateFromCloud();
        if (cancelled) return;
        const local = usePlannerStore.getState().data;
        const localTime = Date.parse(local.updatedAt || '0');
        const remoteTime = remote ? Date.parse(remote.updatedAt || '0') : 0;

        if (remote && remoteTime > localTime + 500) {
          lastPushedRef.current = remote.updatedAt;
          await applyRemoteData(remote.data, remote.updatedAt);
        } else {
          // Local is newer (or cloud empty) -> push local up so cloud stays current
          const res = await pushStateToCloud(local);
          lastPushedRef.current = res.updatedAt;
          setLastSyncedAt(res.updatedAt);
          setSyncStatus('synced');
        }
      } catch {
        if (!cancelled) setSyncStatus('error');
      }
      void userId;
    };

    const attachSession = async (user: { id: string; email?: string | null } | null) => {
      if (unsubscribeRealtime) {
        unsubscribeRealtime();
        unsubscribeRealtime = null;
      }
      if (!user) {
        userIdRef.current = null;
        setCloudUserEmail(null);
        setSyncStatus('idle');
        return;
      }
      userIdRef.current = user.id;
      setCloudUserEmail(user.email ?? null);
      await reconcileWithCloud(user.id);

      if (cancelled) return;
      unsubscribeRealtime = subscribeToCloudState(user.id, (remoteData, remoteUpdatedAt) => {
        if (!usePlannerStore.getState().autoSyncEnabled) return;
        if (remoteUpdatedAt === lastPushedRef.current) return;
        const localTime = Date.parse(usePlannerStore.getState().data.updatedAt || '0');
        const remoteTime = Date.parse(remoteUpdatedAt || '0');
        if (remoteTime > localTime + 200) {
          lastPushedRef.current = remoteUpdatedAt;
          void applyRemoteData(remoteData, remoteUpdatedAt);
        }
      });
    };

    void client.auth.getUser().then(({ data }) => {
      if (!cancelled) void attachSession(data.user);
    });

    const { data: authSub } = client.auth.onAuthStateChange((_event, session) => {
      if (!cancelled) void attachSession(session?.user ?? null);
    });

    const onFocusOrOnline = () => {
      if (!userIdRef.current) return;
      if (!navigator.onLine) {
        setSyncStatus('offline');
        return;
      }
      void reconcileWithCloud(userIdRef.current);
    };

    window.addEventListener('focus', onFocusOrOnline);
    window.addEventListener('online', onFocusOrOnline);
    window.addEventListener('offline', () => setSyncStatus('offline'));

    return () => {
      cancelled = true;
      if (unsubscribeRealtime) unsubscribeRealtime();
      authSub.subscription.unsubscribe();
      window.removeEventListener('focus', onFocusOrOnline);
      window.removeEventListener('online', onFocusOrOnline);
    };
  }, [hydrated, autoSyncEnabled, applyRemoteData, setCloudUserEmail, setLastSyncedAt, setSyncStatus]);

  // Debounced auto-push on local edits
  useEffect(() => {
    if (!hydrated || !isSupabaseConfigured || !autoSyncEnabled) return;
    if (!lastLocalChangeAt || !userIdRef.current) return;
    if (lastLocalChangeAt === lastPushedRef.current) return;

    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }

    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    pushTimerRef.current = setTimeout(async () => {
      if (!userIdRef.current || !navigator.onLine) return;
      const snapshot = usePlannerStore.getState().data;
      setSyncStatus('syncing');
      try {
        const res = await pushStateToCloud(snapshot);
        lastPushedRef.current = res.updatedAt;
        setLastSyncedAt(res.updatedAt);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }, 1800);

    return () => {
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    };
  }, [hydrated, autoSyncEnabled, lastLocalChangeAt, setLastSyncedAt, setSyncStatus]);
}
