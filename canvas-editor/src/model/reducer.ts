import type { CanvasItem, ControlType, ItemPatch } from './types';
import { createItem, duplicateItemById, insertItemAt, moveItem, removeItemById, updateItemById } from './schema';

export interface EditorState {
  items: CanvasItem[];
  selectedId: string | null;
}

export type EditorAction =
  | { type: 'add'; controlType: ControlType; index?: number }
  | { type: 'select'; id: string | null }
  | { type: 'update'; id: string; patch: ItemPatch }
  | { type: 'duplicate'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'move'; from: number; to: number }
  | { type: 'reset' };

export const initialEditorState: EditorState = { items: [], selectedId: null };

/**
 * Centralized editor reducer. Every insertion path (tree click, Enter key and
 * drag-and-drop) goes through the same `add` action so behavior stays identical.
 */
export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'add': {
      const item = createItem(action.controlType);
      const index = action.index ?? state.items.length;
      return { items: insertItemAt(state.items, item, index), selectedId: item.id };
    }
    case 'select':
      return { ...state, selectedId: action.id };
    case 'update':
      return { ...state, items: updateItemById(state.items, action.id, action.patch) };
    case 'duplicate': {
      const result = duplicateItemById(state.items, action.id);
      if (!result) return state;
      return { items: result.items, selectedId: result.newId };
    }
    case 'remove': {
      const items = removeItemById(state.items, action.id);
      if (items.length === state.items.length) return state;
      return {
        items,
        selectedId: state.selectedId === action.id ? null : state.selectedId,
      };
    }
    case 'move': {
      const items = moveItem(state.items, action.from, action.to);
      return items === state.items ? state : { ...state, items };
    }
    case 'reset':
      return initialEditorState;
    default:
      return state;
  }
}