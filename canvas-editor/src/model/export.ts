import type { CanvasItem } from './types';
import { serializeSchema } from './schema';

/** Download the current schema as a JSON file. */
export function downloadSchema(items: CanvasItem[], fileName = 'form-schema.json'): void {
  const json = serializeSchema(items);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}