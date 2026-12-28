import Dexie, { type Table } from 'dexie';
import type { PlannerState, ProgressPhotoMeta } from '../types';

interface StateRecord {
  id: string;
  data: PlannerState;
  updatedAt: string;
}

class LifePlannerDB extends Dexie {
  appState!: Table<StateRecord, string>;
  photos!: Table<ProgressPhotoMeta, string>;

  constructor() {
    super('SatyamLifePlanner2027');
    this.version(1).stores({
      appState: 'id, updatedAt',
      photos: 'id, date',
    });
  }
}

export const db = new LifePlannerDB();

const STATE_KEY = 'primary_state';

export async function loadPersistedState(): Promise<PlannerState | null> {
  try {
    const rec = await db.appState.get(STATE_KEY);
    return rec?.data ?? null;
  } catch (err) {
    console.warn('IndexedDB read failed:', err);
    return null;
  }
}

export async function savePersistedState(state: PlannerState): Promise<void> {
  try {
    await db.appState.put({
      id: STATE_KEY,
      data: state,
      updatedAt: state.updatedAt,
    });
  } catch (err) {
    console.warn('IndexedDB save failed:', err);
  }
}

export async function clearPersistedState(): Promise<void> {
  await db.appState.delete(STATE_KEY);
}

export async function loadPhotos(): Promise<ProgressPhotoMeta[]> {
  try {
    return await db.photos.orderBy('date').reverse().toArray();
  } catch {
    return [];
  }
}

export async function savePhoto(photo: ProgressPhotoMeta): Promise<void> {
  await db.photos.put(photo);
}

export async function deletePhoto(id: string): Promise<void> {
  await db.photos.delete(id);
}
