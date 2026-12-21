import { Fragment } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { CanvasItem } from '../model/types';
import { CanvasItemCard } from './CanvasItemCard';
import { CANVAS_DROP_ID } from './dnd';
import { EmptyIcon } from './Icons';

interface CanvasProps {
  items: CanvasItem[];
  selectedId: string | null;
  /** Insertion position for an in-flight palette drag (null = no indicator). */
  dropIndex: number | null;
  paletteActive: boolean;
  onSelect: (id: string) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
}

export function Canvas({
  items,
  selectedId,
  dropIndex,
  paletteActive,
  onSelect,
  onDuplicate,
  onRemove,
}: CanvasProps) {
  const { setNodeRef, isOver } = useDroppable({ id: CANVAS_DROP_ID });
  const highlight = paletteActive && isOver;

  return (
    <section className="panel canvas-panel" aria-label="画布">
      <div className="panel-header">
        <span>画布</span>
        <span className="panel-hint" data-testid="item-count">
          {items.length} 个组件
        </span>
      </div>
      <div className="panel-body canvas-body">
        <div
          ref={setNodeRef}
          className={`canvas-sheet${highlight ? ' drop-active' : ''}`}
          data-testid="canvas-drop"
        >
          {items.length === 0 ? (
            <div className="empty-hint" data-testid="empty-hint">
              <EmptyIcon />
              <p className="empty-title">画布为空</p>
              <p>从左侧拖拽组件到此处，或点击 / 回车添加组件。</p>
            </div>
          ) : (
            <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
              <ol className="canvas-list">
                {items.map((item, index) => (
                  <Fragment key={item.id}>
                    {dropIndex === index && <li className="drop-indicator" aria-hidden="true" data-testid="drop-indicator" />}
                    <CanvasItemCard
                      item={item}
                      selected={item.id === selectedId}
                      onSelect={onSelect}
                      onDuplicate={onDuplicate}
                      onRemove={onRemove}
                    />
                  </Fragment>
                ))}
                {dropIndex === items.length && <li className="drop-indicator" aria-hidden="true" data-testid="drop-indicator" />}
              </ol>
            </SortableContext>
          )}
        </div>
      </div>
    </section>
  );
}