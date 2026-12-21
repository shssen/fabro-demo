import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CONTROL_GROUPS, definitionsForGroup } from '../model/catalog';
import type { ControlDefinition, GroupId } from '../model/catalog';
import type { ControlType } from '../model/types';
import { ChevronIcon, ControlIcon } from './Icons';

interface ControlTreeProps {
  onAdd: (type: ControlType) => void;
}

interface PaletteLeafProps {
  definition: ControlDefinition;
  onAdd: (type: ControlType) => void;
}

function PaletteLeaf({ definition, onAdd }: PaletteLeafProps) {
  const { listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${definition.type}`,
    data: { source: 'palette', controlType: definition.type },
  });

  // Keyboard activation appends the control (the keyboard drag sensor is
  // intentionally not wired to leaves; canvas cards support keyboard sorting).
  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onAdd(definition.type);
    }
  };

  return (
    <li
      ref={setNodeRef}
      role="treeitem"
      tabIndex={0}
      data-tree-node
      data-control-type={definition.type}
      className={`palette-leaf${isDragging ? ' dragging' : ''}`}
      title="拖拽到画布，或点击 / 回车添加"
      onClick={() => onAdd(definition.type)}
      {...listeners}
      onKeyDown={handleKeyDown}
    >
      <span className="palette-icon">
        <ControlIcon type={definition.type} />
      </span>
      <span className="palette-label">{definition.label}</span>
    </li>
  );
}

/**
 * Accessible component tree: groups are expandable treeitems, leaves are
 * draggable and can also be activated with click / Enter / Space.
 */
export function ControlTree({ onAdd }: ControlTreeProps) {
  const [expanded, setExpanded] = useState<Record<GroupId, boolean>>({ basic: true, form: true });
  const treeRef = useRef<HTMLUListElement>(null);

  const toggleGroup = (group: GroupId) => {
    setExpanded((current) => ({ ...current, [group]: !current[group] }));
  };

  const focusableNodes = (): HTMLElement[] => {
    if (!treeRef.current) return [];
    return Array.from(treeRef.current.querySelectorAll<HTMLElement>('[data-tree-node]'));
  };

  const handleTreeKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const target = event.target as HTMLElement;
    const node = target.closest<HTMLElement>('[data-tree-node]');
    if (!node) return;
    const nodes = focusableNodes();
    const index = nodes.indexOf(node);
    if (index === -1) return;

    const group = node.dataset.group as GroupId | undefined;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        nodes[Math.min(index + 1, nodes.length - 1)]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        nodes[Math.max(index - 1, 0)]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        nodes[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        nodes[nodes.length - 1]?.focus();
        break;
      case 'ArrowRight':
        if (group && !expanded[group]) {
          event.preventDefault();
          toggleGroup(group);
        }
        break;
      case 'ArrowLeft':
        if (group && expanded[group]) {
          event.preventDefault();
          toggleGroup(group);
        } else if (!group) {
          event.preventDefault();
          const parentGroup = node.closest('[data-group-id]');
          const header = parentGroup?.querySelector<HTMLElement>('[data-group]');
          header?.focus();
        }
        break;
      default:
        break;
    }
  };

  return (
    <aside className="panel tree-panel" aria-label="组件库">
      <div className="panel-header">
        <span>组件库</span>
        <span className="panel-hint">拖拽 / 点击添加</span>
      </div>
      <div className="panel-body">
        <ul ref={treeRef} role="tree" aria-label="组件库" className="component-tree" onKeyDown={handleTreeKeyDown}>
          {CONTROL_GROUPS.map((group) => {
            const definitions = definitionsForGroup(group.id);
            const isOpen = expanded[group.id];
            return (
              <li key={group.id} role="treeitem" aria-expanded={isOpen} data-group-id={group.id} className="tree-group">
                <button
                  type="button"
                  className="tree-group-header"
                  data-tree-node
                  data-group={group.id}
                  aria-expanded={isOpen}
                  onClick={() => toggleGroup(group.id)}
                >
                  <span className={`tree-chevron${isOpen ? ' open' : ''}`}>
                    <ChevronIcon />
                  </span>
                  <span>{group.label}</span>
                  <span className="tree-count">{definitions.length}</span>
                </button>
                {isOpen && (
                  <ul role="group" aria-label={group.label} className="tree-leaves">
                    {definitions.map((definition) => (
                      <PaletteLeaf key={definition.type} definition={definition} onAdd={onAdd} />
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}