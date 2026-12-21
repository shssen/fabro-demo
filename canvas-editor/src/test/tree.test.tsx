import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { CONTROL_CATALOG } from '../model/catalog';

describe('component tree', () => {
  it('renders an accessible tree with Basic and Form Controls groups', () => {
    render(<App />);
    const tree = screen.getByRole('tree', { name: '组件库' });
    expect(tree).toBeInTheDocument();

    const basic = within(tree).getByRole('button', { name: /基础组件/ });
    const form = within(tree).getByRole('button', { name: /表单控件/ });
    expect(basic).toHaveAttribute('aria-expanded', 'true');
    expect(form).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows all six control leaves with Chinese labels and icons', () => {
    render(<App />);
    const tree = screen.getByRole('tree', { name: '组件库' });
    for (const definition of CONTROL_CATALOG) {
      const leaf = within(tree).getByRole('treeitem', { name: definition.label });
      expect(leaf).toBeInTheDocument();
      expect(leaf.querySelector('svg')).not.toBeNull();
    }
    expect(CONTROL_CATALOG).toHaveLength(6);
  });

  it('collapses and expands groups via click and keyboard', async () => {
    const user = userEvent.setup();
    render(<App />);
    const tree = screen.getByRole('tree', { name: '组件库' });
    const basicHeader = within(tree).getByRole('button', { name: /基础组件/ });

    await user.click(basicHeader);
    expect(basicHeader).toHaveAttribute('aria-expanded', 'false');
    expect(within(tree).queryByRole('treeitem', { name: '单行文本' })).not.toBeInTheDocument();
    // Form controls group stays open.
    expect(within(tree).getByRole('treeitem', { name: '下拉选择' })).toBeInTheDocument();

    basicHeader.focus();
    await user.keyboard('{Enter}');
    expect(basicHeader).toHaveAttribute('aria-expanded', 'true');
    expect(within(tree).getByRole('treeitem', { name: '单行文本' })).toBeInTheDocument();
  });

  it('supports arrow-key navigation between tree nodes', async () => {
    const user = userEvent.setup();
    render(<App />);
    const tree = screen.getByRole('tree', { name: '组件库' });
    const basicHeader = within(tree).getByRole('button', { name: /基础组件/ });

    basicHeader.focus();
    await user.keyboard('{ArrowDown}');
    expect(within(tree).getByRole('treeitem', { name: '单行文本' })).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(within(tree).getByRole('treeitem', { name: '数字输入' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(within(tree).getByRole('treeitem', { name: '多行文本' })).toHaveFocus();
  });
});