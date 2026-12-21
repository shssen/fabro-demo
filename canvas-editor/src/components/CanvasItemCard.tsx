import type { KeyboardEvent, MouseEvent } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getDefinition } from '../model/catalog';
import type { CanvasItem } from '../model/types';
import { ControlField } from './ControlField';
import { ControlIcon, CopyIcon, GripIcon, TrashIcon } from './Icons';

interface CanvasItemCardProps {
  item: CanvasItem;
  selected: boolean;
  onSelect: (id: string) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
}

export function CanvasItemCard({ item, selected, onSelect, onDuplicate, onRemove }: CanvasItemCardProps) {
  const definition = getDefinition(item.type);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    data: { source: 'canvas' },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(item.id);
    }
  };

  const stop = (event: MouseEvent) => event.stopPropagation();

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`canvas-item${selected ? ' selected' : ''}${isDragging ? ' dragging' : ''}`}
      data-testid="canvas-item"
      data-selected={selected}
      role="group"
      aria-label={`${item.label}（${definition.label}）`}
      tabIndex={0}
      onClick={() => onSelect(item.id)}
      onKeyDown={handleKeyDown}
    >
      <div className="item-toolbar">
        <button
          type="button"
          className="icon-btn drag-handle"
          aria-label={`拖动排序：${item.label}`}
          title="拖动排序（也可用空格键拾起，方向键移动）"
          {...attributes}
          {...listeners}
        >
          <GripIcon />
        </button>
        <span className="item-type">
          <ControlIcon type={item.type} size={13} />
          {definition.label}
        </span>
        <span className="spacer" />
        <button
          type="button"
          className="icon-btn"
          aria-label={`复制：${item.label}`}
          title="复制组件"
          onClick={(event) => {
            stop(event);
            onDuplicate(item.id);
          }}
        >
          <CopyIcon />
        </button>
        <button
          type="button"
          className="icon-btn danger"
          aria-label={`删除：${item.label}`}
          title="删除组件"
          onClick={(event) => {
            stop(event);
            onRemove(item.id);
          }}
        >
          <TrashIcon />
        </button>
      </div>
      <div className="item-body">
        <ControlField item={item} />
      </div>
    </li>
  );
}