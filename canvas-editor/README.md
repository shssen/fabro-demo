# 表单画布编辑器（Canvas Editor Demo）

A desktop-first form canvas editor demo built with **React + TypeScript + Vite** and
**[dnd-kit](https://dndkit.com/)** for drag and drop. Frontend only — no backend.

## Features

- **组件库（左侧）**: accessible expandable tree with 基础组件 / 表单控件 groups and six
  controls — 单行文本、多行文本、数字输入、下拉选择、单选组、多选组 — each with an icon.
- **拖拽 / 点击 / 回车**: drag a leaf onto the canvas to insert it at the drop position
  (with a live drop indicator), or click / press Enter on a leaf to append it.
- **画布（中间）**: real usable form controls; select, drag-to-reorder (via the grip
  handle, keyboard sortable too), duplicate and delete items.
- **属性面板（右侧）**: edit label, placeholder (where applicable), required state and
  options for choice controls — changes apply immediately.
- **重置演示 / 导出 JSON**: reset the canvas or download the current schema as
  `form-schema.json`.
- **Persistence**: the schema is stored in `localStorage` and restored on reload.

## Run

Requires Node.js 20.19+ (or 22+).

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
```

## Checks

```bash
npm test         # Vitest + React Testing Library (non-interactive, single run)
npm run build    # type-check + production build into dist/
npm run preview  # preview the production build
```

## Structure

```
src/
  model/       typed item model, catalog, reducer, schema (de)serialization,
               localStorage persistence, JSON export
  components/  ControlTree, Canvas, CanvasItemCard, ControlField, Inspector,
               dnd helpers (collision detection + drop index), icons
  test/        Vitest setup + unit / integration tests
```