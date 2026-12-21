import type { ControlType, EditorSchema, FormItem } from './types';

export const STORAGE_KEY = 'canvas-editor-schema';

export const controlMeta: Record<ControlType, { label: string; defaultLabel: string; placeholder?: string }> = {
  text: { label: '单行文本', defaultLabel: '姓名', placeholder: '请输入姓名' },
  textarea: { label: '多行文本', defaultLabel: '备注', placeholder: '请输入备注' },
  number: { label: '数字输入', defaultLabel: '数量', placeholder: '请输入数字' },
  select: { label: '下拉选择', defaultLabel: '所在城市' },
  radio: { label: '单选框组', defaultLabel: '性别' },
  checkbox: { label: '多选框组', defaultLabel: '兴趣爱好' },
};

export function createItem(type: ControlType, id = crypto.randomUUID()): FormItem {
  const meta = controlMeta[type];
  return {
    id,
    type,
    label: meta.defaultLabel,
    ...(meta.placeholder !== undefined ? { placeholder: meta.placeholder } : {}),
    required: false,
    ...(['select', 'radio', 'checkbox'].includes(type)
      ? { options: type === 'radio' ? ['男', '女'] : type === 'checkbox' ? ['阅读', '运动', '音乐'] : ['北京', '上海', '广州'] }
      : {}),
  };
}

export function insertItem(schema: EditorSchema, type: ControlType, index = schema.length, id?: string): EditorSchema {
  const next = [...schema];
  next.splice(Math.max(0, Math.min(index, schema.length)), 0, createItem(type, id));
  return next;
}

export function duplicateItem(schema: EditorSchema, id: string): EditorSchema {
  const index = schema.findIndex((item) => item.id === id);
  if (index < 0) return schema;
  const copy = { ...schema[index], id: crypto.randomUUID(), options: schema[index].options ? [...schema[index].options] : undefined };
  const next = [...schema];
  next.splice(index + 1, 0, copy);
  return next;
}

export function serializeSchema(schema: EditorSchema): string {
  return JSON.stringify(schema, null, 2);
}
