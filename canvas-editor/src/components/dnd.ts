import type { CollisionDetection, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import { closestCenter, pointerWithin } from '@dnd-kit/core';
import type { CanvasItem } from '../model/types';

export const CANVAS_DROP_ID = 'canvas-drop-zone';

export type ActiveDrag =
  | { kind: 'palette'; controlType: CanvasItem['type'] }
  | { kind: 'item'; item: CanvasItem };

/**
 * Palette drags prefer the item under the pointer (so insertion lands between
 * cards) and fall back to the canvas container. Canvas reordering uses
 * closestCenter restricted to the sortable cards.
 */
export const editorCollisionDetection: CollisionDetection = (args) => {
  const source = args.active.data.current?.source as string | undefined;
  if (source === 'palette') {
    const pointerCollisions = pointerWithin(args);
    const pool = pointerCollisions.length > 0 ? pointerCollisions : closestCenter(args);
    const itemCollisions = pool.filter((collision) => collision.id !== CANVAS_DROP_ID);
    return itemCollisions.length > 0 ? itemCollisions : pool;
  }
  return closestCenter({
    ...args,
    droppableContainers: args.droppableContainers.filter((container) => container.id !== CANVAS_DROP_ID),
  });
};

/**
 * Compute the insertion index for a palette drag: before/after the hovered
 * card depending on the dragged rect's center, or at the end over empty space.
 */
export function computeDropIndex(
  event: DragOverEvent | DragEndEvent,
  items: CanvasItem[],
): number | null {
  const { active, over } = event;
  if (!over) return null;
  if (over.id === CANVAS_DROP_ID) return items.length;
  const overIndex = items.findIndex((item) => item.id === over.id);
  if (overIndex === -1) return items.length;
  const rect = active.rect.current.translated;
  if (!rect) return overIndex;
  const draggedCenter = rect.top + rect.height / 2;
  const overCenter = over.rect.top + over.rect.height / 2;
  return draggedCenter > overCenter ? overIndex + 1 : overIndex;
}