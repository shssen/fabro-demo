/** All supported form control types. */
export const CONTROL_TYPES = ['text', 'textarea', 'number', 'select', 'radio', 'checkbox'] as const;

export type ControlType = (typeof CONTROL_TYPES)[number];

/** A single control instance placed on the canvas. */
export interface CanvasItem {
  /** Stable unique id. */
  id: string;
  type: ControlType;
  label: string;
  required: boolean;
  /** Only meaningful for controls whose definition has `hasPlaceholder`. */
  placeholder?: string;
  /** Only meaningful for controls whose definition has `hasOptions`. */
  options?: string[];
}

/** The exported / persisted document format. */
export interface FormSchema {
  version: 1;
  items: CanvasItem[];
}

/** Editable properties of a canvas item (id and type are immutable). */
export type ItemPatch = Partial<Pick<CanvasItem, 'label' | 'required' | 'placeholder' | 'options'>>;

export function isControlType(value: unknown): value is ControlType {
  return typeof value === 'string' && (CONTROL_TYPES as readonly string[]).includes(value);
}