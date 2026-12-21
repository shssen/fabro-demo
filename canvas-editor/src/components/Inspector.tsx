import { getDefinition } from '../model/catalog';
import type { CanvasItem, ItemPatch } from '../model/types';
import { ControlIcon, TrashIcon } from './Icons';

interface InspectorProps {
  item: CanvasItem | null;
  onUpdate: (patch: ItemPatch) => void;
}

interface OptionsEditorProps {
  options: string[];
  onChange: (options: string[]) => void;
}

function OptionsEditor({ options, onChange }: OptionsEditorProps) {
  return (
    <fieldset className="options-editor">
      <legend>选项</legend>
      {options.map((option, index) => (
        <div className="option-row" key={index}>
          <input
            type="text"
            aria-label={`选项 ${index + 1}`}
            value={option}
            onChange={(event) => {
              const next = options.map((value, i) => (i === index ? event.target.value : value));
              onChange(next);
            }}
          />
          <button
            type="button"
            className="icon-btn danger"
            aria-label={`删除选项 ${index + 1}`}
            title="删除该选项"
            disabled={options.length <= 1}
            onClick={() => onChange(options.filter((_, i) => i !== index))}
          >
            <TrashIcon />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn small"
        onClick={() => onChange([...options, `选项${options.length + 1}`])}
      >
        ＋ 添加选项
      </button>
    </fieldset>
  );
}

/** Compact property inspector for the currently selected canvas item. */
export function Inspector({ item, onUpdate }: InspectorProps) {
  const definition = item ? getDefinition(item.type) : null;

  return (
    <aside className="panel inspector-panel" aria-label="属性面板">
      <div className="panel-header">
        <span>属性</span>
        {item && definition && <span className="panel-hint">{definition.label}</span>}
      </div>
      <div className="panel-body">
        {!item || !definition ? (
          <p className="muted inspector-empty" data-testid="inspector-empty">
            在画布中选择一个组件，即可在此编辑它的标签、占位提示、必填状态与选项。
          </p>
        ) : (
          <div className="inspector-form" key={item.id}>
            <div className="inspector-type">
              <ControlIcon type={item.type} />
              <span>{definition.label}</span>
              <span className="id-chip" title={item.id}>
                ID {item.id.slice(0, 8)}
              </span>
            </div>

            <div className="field">
              <label htmlFor="prop-label">标签</label>
              <input
                id="prop-label"
                type="text"
                value={item.label}
                onChange={(event) => onUpdate({ label: event.target.value })}
              />
            </div>

            {definition.hasPlaceholder && (
              <div className="field">
                <label htmlFor="prop-placeholder">占位提示</label>
                <input
                  id="prop-placeholder"
                  type="text"
                  value={item.placeholder ?? ''}
                  onChange={(event) => onUpdate({ placeholder: event.target.value })}
                />
              </div>
            )}

            <label className="check-row">
              <input
                type="checkbox"
                checked={item.required}
                onChange={(event) => onUpdate({ required: event.target.checked })}
              />
              <span>必填</span>
            </label>

            {definition.hasOptions && (
              <OptionsEditor options={item.options ?? []} onChange={(options) => onUpdate({ options })} />
            )}
          </div>
        )}
      </div>
    </aside>
  );
}