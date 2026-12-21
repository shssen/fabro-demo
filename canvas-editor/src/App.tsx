import { useEffect, useReducer, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Canvas } from './components/Canvas';
import { ControlTree } from './components/ControlTree';
import { Inspector } from './components/Inspector';
import { ControlIcon, DownloadIcon, GripIcon, LogoIcon, ResetIcon } from './components/Icons';
import { CANVAS_DROP_ID, computeDropIndex, editorCollisionDetection } from './components/dnd';
import type { ActiveDrag } from './components/dnd';
import { getDefinition } from './model/catalog';
import { downloadSchema } from './model/export';
import { editorReducer, initialEditorState } from './model/reducer';
import type { EditorState } from './model/reducer';
import { loadItems, saveItems } from './model/storage';
import type { ControlType } from './model/types';

function initEditorState(): EditorState {
  return { ...initialEditorState, items: loadItems() };
}

export default function App() {
  const [state, dispatch] = useReducer(editorReducer, undefined, initEditorState);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Persist every schema change so reloads restore the current canvas.
  useEffect(() => {
    saveItems(state.items);
  }, [state.items]);

  const selectedItem = state.items.find((item) => item.id === state.selectedId) ?? null;

  const addControl = (controlType: ControlType, index?: number) => {
    dispatch({ type: 'add', controlType, index });
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.source === 'palette') {
      setActiveDrag({ kind: 'palette', controlType: data.controlType as ControlType });
    } else {
      const item = state.items.find((entry) => entry.id === event.active.id);
      if (item) setActiveDrag({ kind: 'item', item });
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    if (event.active.data.current?.source === 'palette') {
      setDropIndex(computeDropIndex(event, state.items));
    } else if (dropIndex !== null) {
      setDropIndex(null);
    }
  };

  const clearDrag = () => {
    setActiveDrag(null);
    setDropIndex(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over) {
      if (active.data.current?.source === 'palette') {
        // Shared insertion logic: identical to click / Enter on a tree leaf.
        const index = computeDropIndex(event, state.items) ?? state.items.length;
        addControl(active.data.current.controlType as ControlType, index);
      } else if (active.id !== over.id && over.id !== CANVAS_DROP_ID) {
        const from = state.items.findIndex((item) => item.id === active.id);
        const to = state.items.findIndex((item) => item.id === over.id);
        if (from !== -1 && to !== -1) {
          dispatch({ type: 'move', from, to });
        }
      }
    }
    clearDrag();
  };

  const handleReset = () => {
    clearDrag();
    dispatch({ type: 'reset' });
  };

  const overlayDefinition = activeDrag?.kind === 'palette' ? getDefinition(activeDrag.controlType) : null;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-logo">
            <LogoIcon />
          </span>
          <div className="brand-text">
            <h1>表单画布编辑器</h1>
            <p>拖拽组件 · 可视化编排 · JSON 导出</p>
          </div>
        </div>
        <div className="topbar-actions">
          <button type="button" className="btn" onClick={handleReset}>
            <ResetIcon />
            重置演示
          </button>
          <button type="button" className="btn primary" onClick={() => downloadSchema(state.items)}>
            <DownloadIcon />
            导出 JSON
          </button>
        </div>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={editorCollisionDetection}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={clearDrag}
      >
        <div className="workspace">
          <ControlTree onAdd={(type) => addControl(type)} />
          <Canvas
            items={state.items}
            selectedId={state.selectedId}
            dropIndex={dropIndex}
            paletteActive={activeDrag?.kind === 'palette'}
            onSelect={(id) => dispatch({ type: 'select', id })}
            onDuplicate={(id) => dispatch({ type: 'duplicate', id })}
            onRemove={(id) => dispatch({ type: 'remove', id })}
          />
          <Inspector
            item={selectedItem}
            onUpdate={(patch) => {
              if (selectedItem) dispatch({ type: 'update', id: selectedItem.id, patch });
            }}
          />
        </div>
        <DragOverlay dropAnimation={null}>
          {activeDrag?.kind === 'palette' && overlayDefinition ? (
            <div className="drag-chip">
              <ControlIcon type={overlayDefinition.type} />
              {overlayDefinition.label}
            </div>
          ) : activeDrag?.kind === 'item' ? (
            <div className="drag-chip">
              <GripIcon />
              {activeDrag.item.label}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}