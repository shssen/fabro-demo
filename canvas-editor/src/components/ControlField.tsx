import type { CanvasItem } from '../model/types';

/** Renders a canvas item as a real, usable form control. */
export function ControlField({ item }: { item: CanvasItem }) {
  const fieldId = `field-${item.id}`;
  const requiredMark = item.required ? (
    <span className="required-mark" aria-hidden="true">
      {' '}
      *
    </span>
  ) : null;
  const options = item.options ?? [];

  switch (item.type) {
    case 'text':
    case 'number':
      return (
        <div className="field">
          <label htmlFor={fieldId}>
            {item.label}
            {requiredMark}
          </label>
          <input
            id={fieldId}
            type={item.type === 'number' ? 'number' : 'text'}
            placeholder={item.placeholder}
            required={item.required}
          />
        </div>
      );
    case 'textarea':
      return (
        <div className="field">
          <label htmlFor={fieldId}>
            {item.label}
            {requiredMark}
          </label>
          <textarea id={fieldId} rows={3} placeholder={item.placeholder} required={item.required} />
        </div>
      );
    case 'select':
      return (
        <div className="field">
          <label htmlFor={fieldId}>
            {item.label}
            {requiredMark}
          </label>
          <select id={fieldId} required={item.required} defaultValue="">
            <option value="">{item.placeholder || '请选择'}</option>
            {options.map((option, index) => (
              <option key={`${index}-${option}`} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      );
    case 'radio':
    case 'checkbox': {
      const isRadio = item.type === 'radio';
      return (
        <fieldset className="field choice-field" aria-required={item.required}>
          <legend>
            {item.label}
            {requiredMark}
          </legend>
          {options.length === 0 ? (
            <span className="muted">暂无选项，请在右侧属性面板添加。</span>
          ) : (
            options.map((option, index) => (
              <label key={`${index}-${option}`} className="choice">
                <input
                  type={isRadio ? 'radio' : 'checkbox'}
                  name={fieldId}
                  value={option}
                  required={isRadio && item.required}
                />
                <span>{option}</span>
              </label>
            ))
          )}
        </fieldset>
      );
    }
  }
}