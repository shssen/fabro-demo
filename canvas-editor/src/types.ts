export type ControlType = 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'checkbox';

export interface FormItem {
  id: string;
  type: ControlType;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
}

export type EditorSchema = FormItem[];
