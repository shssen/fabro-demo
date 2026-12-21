import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { CONTROL_CATALOG } from '../model/catalog';
import { serializeSchema } from '../model/schema';

const STORAGE_KEY = 'canvas-editor.schema.v1';

function canvas() {
  return within(screen.getByTestId('canvas-drop'));
}

function canvasItems() {
  return screen.getAllByTestId('canvas-item');
}

/** jsdom's Blob lacks .text(); FileReader is fully supported. */
function blobToText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

async function addByClick(user: ReturnType<typeof userEvent.setup>, label: string) {
  const tree = screen.getByRole('tree', { name: '组件库' });
  await user.click(within(tree).getByRole('treeitem', { name: label }));
}

describe('canvas editor integration', () => {
  it('shows the empty-canvas hint and an empty inspector initially', () => {
    render(<App />);
    expect(screen.getByTestId('empty-hint')).toHaveTextContent('画布为空');
    expect(screen.getByTestId('inspector-empty')).toBeInTheDocument();
    expect(screen.getByTestId('item-count')).toHaveTextContent('0 个组件');
  });

  it('adds every control type through the shared insertion logic (leaf click)', async () => {
    const user = userEvent.setup();
    render(<App />);

    for (const definition of CONTROL_CATALOG) {
      await addByClick(user, definition.label);
    }

    expect(canvasItems()).toHaveLength(6);
    expect(screen.queryByTestId('empty-hint')).not.toBeInTheDocument();

    const field = canvas();
    expect(field.getByRole('textbox', { name: '单行文本' })).toBeInTheDocument();
    expect(field.getByRole('textbox', { name: '多行文本' }).tagName).toBe('TEXTAREA');
    expect(field.getByRole('spinbutton', { name: '数字输入' })).toBeInTheDocument();
    expect(field.getByRole('combobox', { name: '下拉选择' })).toBeInTheDocument();
    expect(field.getAllByRole('radio')).toHaveLength(3);
    expect(field.getAllByRole('checkbox')).toHaveLength(3);
    expect(field.getByRole('option', { name: '选项一' })).toBeInTheDocument();
  });

  it('appends a control when a leaf is activated with Enter', async () => {
    const user = userEvent.setup();
    render(<App />);
    const tree = screen.getByRole('tree', { name: '组件库' });
    const leaf = within(tree).getByRole('treeitem', { name: '多行文本' });

    leaf.focus();
    await user.keyboard('{Enter}');

    expect(canvasItems()).toHaveLength(1);
    expect(canvas().getByRole('textbox', { name: '多行文本' })).toBeInTheDocument();
  });

  it('renders dropped controls as usable inputs', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addByClick(user, '单行文本');
    await addByClick(user, '单选组');

    const input = canvas().getByRole('textbox', { name: '单行文本' });
    await user.type(input, '你好');
    expect(input).toHaveValue('你好');

    const radio = canvas().getAllByRole('radio')[1];
    await user.click(radio);
    expect(radio).toBeChecked();
  });

  it('selects items on click and marks the selected card visually', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addByClick(user, '单行文本');
    await addByClick(user, '数字输入');

    const items = canvasItems();
    expect(items[1]).toHaveAttribute('data-selected', 'true');
    expect(items[0]).toHaveAttribute('data-selected', 'false');

    await user.click(items[0]);
    expect(canvasItems()[0]).toHaveAttribute('data-selected', 'true');
    expect(canvasItems()[1]).toHaveAttribute('data-selected', 'false');
    expect(screen.getByLabelText('标签')).toHaveValue('单行文本');
  });

  it('edits label, placeholder and required state with immediate canvas updates', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addByClick(user, '单行文本');

    const labelInput = screen.getByLabelText('标签');
    await user.clear(labelInput);
    await user.type(labelInput, '姓名');
    expect(canvas().getByRole('textbox', { name: /姓名/ })).toBeInTheDocument();

    const placeholderInput = screen.getByLabelText('占位提示');
    await user.clear(placeholderInput);
    await user.type(placeholderInput, '请输入姓名');
    expect(canvas().getByRole('textbox', { name: /姓名/ })).toHaveAttribute('placeholder', '请输入姓名');

    await user.click(screen.getByLabelText('必填'));
    expect(canvas().getByRole('textbox', { name: /姓名/ })).toBeRequired();
    expect(screen.getByTestId('canvas-item')).toHaveTextContent('*');
  });

  it('hides the placeholder field for controls without placeholders', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addByClick(user, '单选组');
    expect(screen.queryByLabelText('占位提示')).not.toBeInTheDocument();
    expect(screen.getByLabelText('标签')).toHaveValue('单选组');
  });

  it('edits, adds and removes options for choice controls', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addByClick(user, '下拉选择');

    const firstOption = screen.getByLabelText('选项 1');
    await user.clear(firstOption);
    await user.type(firstOption, '北京');
    expect(canvas().getByRole('option', { name: '北京' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '＋ 添加选项' }));
    expect(canvas().getByRole('option', { name: '选项4' })).toBeInTheDocument();
    expect(screen.getByLabelText('选项 4')).toHaveValue('选项4');

    await user.click(screen.getByRole('button', { name: '删除选项 4' }));
    expect(canvas().queryByRole('option', { name: '选项4' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('选项 4')).not.toBeInTheDocument();
  });

  it('duplicates and deletes canvas items', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addByClick(user, '单行文本');

    await user.click(screen.getByRole('button', { name: '复制：单行文本' }));
    expect(canvasItems()).toHaveLength(2);
    // The copy is selected and placed right after the original.
    expect(canvasItems()[1]).toHaveAttribute('data-selected', 'true');

    await user.click(screen.getAllByRole('button', { name: '删除：单行文本' })[0]);
    expect(canvasItems()).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: '删除：单行文本' }));
    expect(screen.queryAllByTestId('canvas-item')).toHaveLength(0);
    expect(screen.getByTestId('empty-hint')).toBeInTheDocument();
    expect(screen.getByTestId('inspector-empty')).toBeInTheDocument();
  });

  it('exports the current schema as a JSON download', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addByClick(user, '单行文本');
    await addByClick(user, '下拉选择');
    await user.type(screen.getByLabelText('标签'), '城市');

    let captured: Blob | null = null;
    const downloads: string[] = [];
    URL.createObjectURL = vi.fn((blob: Blob) => {
      captured = blob;
      return 'blob:mock-url';
    });
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloads.push(this.download);
    });

    await user.click(screen.getByRole('button', { name: /导出 JSON/ }));

    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(downloads).toEqual(['form-schema.json']);
    expect(captured).not.toBeNull();
    const json = await blobToText(captured as unknown as Blob);
    const parsed = JSON.parse(json);
    expect(parsed.version).toBe(1);
    expect(parsed.items).toHaveLength(2);
    expect(parsed.items[0].type).toBe('text');
    expect(parsed.items[1].type).toBe('select');
    expect(parsed.items[1].label).toBe('下拉选择城市');
    // Export must match the persisted serialization exactly.
    expect(json).toBe(window.localStorage.getItem(STORAGE_KEY));
    expect(json).toBe(serializeSchema(parsed.items));
  });

  it('persists the schema to localStorage and restores it on reload', async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await addByClick(user, '数字输入');
    await user.clear(screen.getByLabelText('标签'));
    await user.type(screen.getByLabelText('标签'), '年龄');

    const stored = window.localStorage.getItem(STORAGE_KEY);
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored!).items[0].label).toBe('年龄');

    first.unmount();
    render(<App />);
    expect(canvasItems()).toHaveLength(1);
    expect(canvas().getByRole('spinbutton', { name: '年龄' })).toBeInTheDocument();
  });

  it('recovers gracefully from corrupted storage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{"items": [broken');
    render(<App />);
    expect(screen.getByTestId('empty-hint')).toBeInTheDocument();
  });

  it('reset clears the canvas, selection and persisted schema', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addByClick(user, '单行文本');
    await addByClick(user, '多选组');
    expect(canvasItems()).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: /重置演示/ }));

    expect(screen.queryAllByTestId('canvas-item')).toHaveLength(0);
    expect(screen.getByTestId('empty-hint')).toBeInTheDocument();
    expect(screen.getByTestId('inspector-empty')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).items).toEqual([]);
  });
});