import type { CanvasItem } from './types';
import { parseSchema, serializeSchema } from './schema';

const STORAGE_KEY = 'canvas-editor.schema.v1';

/** Restore the persisted schema; corrupted or missing data yields an empty canvas. */
export function loadItems(): CanvasItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return parseSchema(raw) ?? [];
  } catch {
    return [];
  }
}

/** Persist the current schema. Storage failures (quota / privacy mode) are non-fatal. */
export function saveItems(items: CanvasItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeSchema(items));
  } catch {
    // Ignore storage errors so the editor keeps working.
  }
}