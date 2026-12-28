import { createClient, type RealtimeChannel, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { PlannerState } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return cachedClient;
}

export async function getCurrentUser(): Promise<User | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data.user ?? null;
}

export async function signInWithEmail(email: string, password: string) {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.');
  return client.auth.signInWithPassword({ email, password });
}

export async function signUpWithEmail(email: string, password: string) {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured.');
  return client.auth.signUp({ email, password });
}

export async function signOutSupabase() {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

export async function pushStateToCloud(
  state: PlannerState,
  userOverride?: User | null,
): Promise<{ updatedAt: string }> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured.');
  const user = userOverride ?? (await getCurrentUser());
  if (!user) throw new Error('Please sign in first to sync.');

  const updatedAt = state.updatedAt || new Date().toISOString();
  const { error } = await client.from('user_state').upsert(
    {
      user_id: user.id,
      payload: { ...state, updatedAt },
      updated_at: updatedAt,
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
  return { updatedAt };
}

export async function pullStateFromCloud(
  userOverride?: User | null,
): Promise<{ data: PlannerState; updatedAt: string } | null> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured.');
  const user = userOverride ?? (await getCurrentUser());
  if (!user) throw new Error('Please sign in first to sync.');

  const { data, error } = await client
    .from('user_state')
    .select('payload, updated_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data?.payload) return null;
  return { data: data.payload as PlannerState, updatedAt: data.updated_at };
}

/**
 * Subscribe to live changes on public.user_state for this user so edits
 * made on phone reflect on PC (and vice versa) within seconds.
 */
export function subscribeToCloudState(
  userId: string,
  onRemoteUpdate: (remote: PlannerState, updatedAt: string) => void,
): () => void {
  const client = getSupabaseClient();
  if (!client) return () => undefined;

  const channel: RealtimeChannel = client
    .channel(`user_state_${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_state',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        const nextRow = payload.new as { payload?: PlannerState; updated_at?: string } | null;
        if (nextRow?.payload && nextRow.updated_at) {
          onRemoteUpdate(nextRow.payload, nextRow.updated_at);
        }
      },
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
