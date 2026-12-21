import type { ControlType } from './types';

export type GroupId = 'basic' | 'form';

export interface ControlDefinition {
  type: ControlType;
  /** Chinese display name shown in the tree and on the canvas. */
  label: string;
  group: GroupId;
  hasPlaceholder: boolean;
  hasOptions: boolean;
  defaults: {
    label: string;
    placeholder?: string;
    options?: string[];
  };
}

export const CONTROL_GROUPS: ReadonlyArray<{ id: GroupId; label: string }> = [
  { id: 'basic', label: '基础组件' },
  { id: 'form', label: '表单控件' },
];

const DEFAULT_OPTIONS = ['选项一', '选项二', '选项三'];

export const CONTROL_CATALOG: readonly ControlDefinition[] = [
  {
    type: 'text',
    label: '单行文本',
    group: 'basic',
    hasPlaceholder: true,
    hasOptions: false,
    defaults: { label: '单行文本', placeholder: '请输入内容' },
  },
  {
    type: 'textarea',
    label: '多行文本',
    group: 'basic',
    hasPlaceholder: true,
    hasOptions: false,
    defaults: { label: '多行文本', placeholder: '请输入内容' },
  },
  {
    type: 'number',
    label: '数字输入',
    group: 'basic',
    hasPlaceholder: true,
    hasOptions: false,
    defaults: { label: '数字输入', placeholder: '请输入数字' },
  },
  {
    type: 'select',
    label: '下拉选择',
    group: 'form',
    hasPlaceholder: true,
    hasOptions: true,
    defaults: { label: '下拉选择', placeholder: '请选择', options: [...DEFAULT_OPTIONS] },
  },
  {
    type: 'radio',
    label: '单选组',
    group: 'form',
    hasPlaceholder: false,
    hasOptions: true,
    defaults: { label: '单选组', options: [...DEFAULT_OPTIONS] },
  },
  {
    type: 'checkbox',
    label: '多选组',
    group: 'form',
    hasPlaceholder: false,
    hasOptions: true,
    defaults: { label: '多选组', options: [...DEFAULT_OPTIONS] },
  },
];

export function getDefinition(type: ControlType): ControlDefinition {
  const definition = CONTROL_CATALOG.find((entry) => entry.type === type);
  if (!definition) {
    throw new Error(`Unknown control type: ${type}`);
  }
  return definition;
}

export function definitionsForGroup(group: GroupId): ControlDefinition[] {
  return CONTROL_CATALOG.filter((entry) => entry.group === group);
}