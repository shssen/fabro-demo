import { describe, expect, it } from 'vitest';
import { CONTROL_CATALOG, getDefinition } from '../model/catalog';
import { editorReducer, initialEditorState } from '../model/reducer';
import type { EditorState } from '../model/reducer';
import {
  createItem,
  duplicateItemById,
  insertItemAt,
  moveItem,
  parseSchema,
  removeItemById,
  serializeSchema,
  updateItemById,
} from '../model/schema';
import { CONTROL_TYPES } from '../model/types';
import type { CanvasItem } from '../model/types';

function makeItems(count: number): CanvasItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `item-${index}`,
    type: 'text' as const,
    label: `字段 ${index}`,
    required: false,
  }));
}

describe('createItem', () => {
  it('creates every control type with Chinese defaults and unique ids', () => {
    const ids = new Set<string>();
    for (const type of CONTROL_TYPES) {
      const item = createItem(type);
      const definition = getDefinition(type);
      expect(item.type).toBe(type);
      expect(item.label).toBe(definition.defaults.label);
      expect(item.label).toMatch(/[\u4e00-\u9fff]/);
      expect(item.required).toBe(false);
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      if (definition.hasOptions) {
        expect(item.options).toEqual(definition.defaults.options);
      }
      if (definition.hasPlaceholder) {
        expect(typeof item.placeholder).toBe('string');
      }
    }
    expect(ids.size).toBe(CONTROL_TYPES.length);
  });

  it('does not share option arrays between instances', () => {
    const a = createItem('radio');
    const b = createItem('radio');
    a.options?.push('额外选项');
    expect(b.options).toHaveLength(3);
  });
});

describe('insertItemAt (shared insertion logic)', () => {
  it('inserts at the requested position', () => {
    const items = makeItems(2);
    const extra = createItem('select');
    expect(insertItemAt(items, extra, 0).map((item) => item.id)).toEqual([extra.id, 'item-0', 'item-1']);
    expect(insertItemAt(items, extra, 1).map((item) => item.id)).toEqual(['item-0', extra.id, 'item-1']);
    expect(insertItemAt(items, extra, 2).map((item) => item.id)).toEqual(['item-0', 'item-1', extra.id]);
  });

  it('clamps out-of-range indexes and never mutates the input', () => {
    const items = makeItems(2);
    const extra = createItem('text');
    expect(insertItemAt(items, extra, 99)).toHaveLength(3);
    expect(insertItemAt(items, extra, -5)[0].id).toBe(extra.id);
    expect(items).toHaveLength(2);
  });
});

describe('duplicateItemById', () => {
  it('places a copy with a fresh id right after the original', () => {
    const items = [createItem('checkbox'), createItem('text')];
    const result = duplicateItemById(items, items[0].id);
    expect(result).not.toBeNull();
    const { items: next, newId } = result!;
    expect(next).toHaveLength(3);
    expect(next[1].id).toBe(newId);
    expect(newId).not.toBe(items[0].id);
    expect(next[1].label).toBe(items[0].label);
    expect(next[1].options).toEqual(items[0].options);
    expect(next[1].options).not.toBe(items[0].options);
  });

  it('returns null for unknown ids', () => {
    expect(duplicateItemById(makeItems(1), 'missing')).toBeNull();
  });
});

describe('removeItemById / moveItem / updateItemById', () => {
  it('removes by id without mutating', () => {
    const items = makeItems(3);
    const next = removeItemById(items, 'item-1');
    expect(next.map((item) => item.id)).toEqual(['item-0', 'item-2']);
    expect(items).toHaveLength(3);
  });

  it('reorders forwards and backwards', () => {
    const items = makeItems(3);
    expect(moveItem(items, 0, 2).map((item) => item.id)).toEqual(['item-1', 'item-2', 'item-0']);
    expect(moveItem(items, 2, 0).map((item) => item.id)).toEqual(['item-2', 'item-0', 'item-1']);
  });

  it('treats invalid or identical indexes as no-ops', () => {
    const items = makeItems(2);
    expect(moveItem(items, 1, 1)).toBe(items);
    expect(moveItem(items, -1, 0)).toBe(items);
    expect(moveItem(items, 0, 5)).toBe(items);
  });

  it('patches only the targeted item and keeps others referentially equal', () => {
    const items = makeItems(2);
    const next = updateItemById(items, 'item-1', { label: '新标签', required: true });
    expect(next[1].label).toBe('新标签');
    expect(next[1].required).toBe(true);
    expect(next[0]).toBe(items[0]);
    expect(items[1].label).toBe('字段 1');
  });
});

describe('editorReducer', () => {
  it('adds every control type through the shared add action and selects it', () => {
    let state: EditorState = initialEditorState;
    for (const definition of CONTROL_CATALOG) {
      state = editorReducer(state, { type: 'add', controlType: definition.type });
      const last = state.items[state.items.length - 1];
      expect(last.type).toBe(definition.type);
      expect(state.selectedId).toBe(last.id);
    }
    expect(state.items).toHaveLength(CONTROL_TYPES.length);
  });

  it('honors an explicit insertion index (drop position)', () => {
    let state: EditorState = initialEditorState;
    state = editorReducer(state, { type: 'add', controlType: 'text' });
    state = editorReducer(state, { type: 'add', controlType: 'radio', index: 0 });
    expect(state.items.map((item) => item.type)).toEqual(['radio', 'text']);
  });

  it('duplicate selects the copy; remove clears selection when needed', () => {
    let state = editorReducer(initialEditorState, { type: 'add', controlType: 'select' });
    const originalId = state.items[0].id;
    state = editorReducer(state, { type: 'duplicate', id: originalId });
    expect(state.items).toHaveLength(2);
    expect(state.selectedId).toBe(state.items[1].id);
    state = editorReducer(state, { type: 'remove', id: state.selectedId! });
    expect(state.items).toHaveLength(1);
    expect(state.selectedId).toBeNull();
  });

  it('move reorders and reset returns to the initial state', () => {
    let state: EditorState = initialEditorState;
    state = editorReducer(state, { type: 'add', controlType: 'text' });
    state = editorReducer(state, { type: 'add', controlType: 'number' });
    state = editorReducer(state, { type: 'move', from: 1, to: 0 });
    expect(state.items.map((item) => item.type)).toEqual(['number', 'text']);
    state = editorReducer(state, { type: 'reset' });
    expect(state).toEqual(initialEditorState);
  });
});

describe('schema serialization', () => {
  it('round-trips a mixed schema', () => {
    const items = [createItem('text'), createItem('select'), createItem('checkbox')];
    items[0].label = '姓名';
    items[0].required = true;
    const json = serializeSchema(items);
    const parsed = parseSchema(json);
    expect(parsed).toEqual(items);
    expect(JSON.parse(json).version).toBe(1);
  });

  it('produces stable, pretty-printed JSON with version and items', () => {
    const items: CanvasItem[] = [
      { id: 'a', type: 'text', label: '标题', required: false, placeholder: '请输入' },
    ];
    expect(serializeSchema(items)).toBe(JSON.stringify({ version: 1, items }, null, 2));
  });

  it('rejects malformed documents', () => {
    expect(parseSchema('not json')).toBeNull();
    expect(parseSchema('{}')).toBeNull();
    expect(parseSchema('{"items": [{}]}')).toBeNull();
    expect(parseSchema('{"items": [{"id":"a","type":"unknown","label":"x"}]}')).toBeNull();
    expect(
      parseSchema('{"items": [{"id":"a","type":"text","label":"x"},{"id":"a","type":"text","label":"y"}]}'),
    ).toBeNull();
  });

  it('normalizes optional fields defensively', () => {
    const parsed = parseSchema('{"items":[{"id":"a","type":"radio","label":"单选"}]}');
    expect(parsed).toEqual([{ id: 'a', type: 'radio', label: '单选', required: false }]);
  });
});