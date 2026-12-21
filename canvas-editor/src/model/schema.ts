import { getDefinition } from './catalog';
import type { CanvasItem, ControlType, FormSchema, ItemPatch } from './types';
import { isControlType } from './types';

/** Generate a stable unique id (crypto.randomUUID with a safe fallback). */
export function uid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Create a new canvas item with sensible defaults for its type. */
export function createItem(type: ControlType): CanvasItem {
  const definition = getDefinition(type);
  const item: CanvasItem = {
    id: uid(),
    type,
    label: definition.defaults.label,
    required: false,
  };
  if (definition.hasPlaceholder && definition.defaults.placeholder !== undefined) {
    item.placeholder = definition.defaults.placeholder;
  }
  if (definition.hasOptions && definition.defaults.options) {
    item.options = [...definition.defaults.options];
  }
  return item;
}

function clampIndex(index: number, length: number): number {
  if (Number.isNaN(index)) return length;
  return Math.max(0, Math.min(index, length));
}

/** Insert `item` at `index` (clamped to the array bounds). Returns a new array. */
export function insertItemAt(items: CanvasItem[], item: CanvasItem, index: number): CanvasItem[] {
  const at = clampIndex(index, items.length);
  const next = [...items];
  next.splice(at, 0, item);
  return next;
}

export function removeItemById(items: CanvasItem[], id: string): CanvasItem[] {
  return items.filter((item) => item.id !== id);
}

/** Duplicate the item with `id`, placing the copy right after the original. */
export function duplicateItemById(
  items: CanvasItem[],
  id: string,
): { items: CanvasItem[]; newId: string } | null {
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const source = items[index];
  const copy: CanvasItem = { ...source, id: uid() };
  if (source.options) {
    copy.options = [...source.options];
  }
  return { items: insertItemAt(items, copy, index + 1), newId: copy.id };
}

/** Reorder by moving the item at `from` to `to`. Returns the same array for no-ops. */
export function moveItem(items: CanvasItem[], from: number, to: number): CanvasItem[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= items.length ||
    to >= items.length
  ) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Apply a property patch to one item. Returns a new array; unknown ids are a no-op. */
export function updateItemById(items: CanvasItem[], id: string, patch: ItemPatch): CanvasItem[] {
  let changed = false;
  const next = items.map((item) => {
    if (item.id !== id) return item;
    changed = true;
    return { ...item, ...patch };
  });
  return changed ? next : items;
}

/** Serialize the current canvas into the exported / persisted JSON document. */
export function serializeSchema(items: CanvasItem[]): string {
  const schema: FormSchema = { version: 1, items };
  return JSON.stringify(schema, null, 2);
}

/**
 * Parse and validate a serialized schema. Returns null when the document is
 * malformed so callers can fall back to a clean state instead of crashing.
 */
export function parseSchema(raw: string): CanvasItem[] | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    const candidate = (data as { items?: unknown }).items;
    if (!Array.isArray(candidate)) return null;

    const seen = new Set<string>();
    const items: CanvasItem[] = [];
    for (const entry of candidate) {
      if (!entry || typeof entry !== 'object') return null;
      const record = entry as Record<string, unknown>;
      if (typeof record.id !== 'string' || record.id.length === 0 || seen.has(record.id)) {
        return null;
      }
      if (!isControlType(record.type) || typeof record.label !== 'string') return null;

      const item: CanvasItem = {
        id: record.id,
        type: record.type,
        label: record.label,
        required: record.required === true,
      };
      if (typeof record.placeholder === 'string') {
        item.placeholder = record.placeholder;
      }
      if (Array.isArray(record.options) && record.options.every((option) => typeof option === 'string')) {
        item.options = [...(record.options as string[])];
      }
      seen.add(item.id);
      items.push(item);
    }
    return items;
  } catch {
    return null;
  }
}