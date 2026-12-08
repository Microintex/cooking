import type { SceneObjectConfig } from '../game/config/sceneConfig';
import { sceneConfig } from '../game/config/sceneConfig';
import { editorConfig } from './editorConfig';

export interface LevelData {
  version: 1;
  width: number;
  height: number;
  objects: SceneObjectConfig[];
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function number(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

export function parseLevel(value: unknown): LevelData {
  if (!record(value) || value.version !== 1 || value.width !== sceneConfig.width || value.height !== sceneConfig.height) {
    throw new Error('Нужен файл уровня версии 1 с размером 1280 × 720.');
  }
  if (!Array.isArray(value.objects) || value.objects.length > editorConfig.maxObjects) {
    throw new Error(`В уровне должно быть не больше ${editorConfig.maxObjects} объектов.`);
  }
  const ids = new Set<string>();
  const objects = value.objects.map((item: unknown, index: number): SceneObjectConfig => {
    const error = () => new Error(`Некорректные данные объекта №${index + 1}. Проверьте координаты, размеры и идентификатор.`);
    if (!record(item) || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id)
      || typeof item.assetKey !== 'string' || !item.assetKey.trim()
      || !number(item.x, -editorConfig.maxDimension, editorConfig.maxDimension)
      || !number(item.y, -editorConfig.maxDimension, editorConfig.maxDimension)
      || !number(item.width, 1, editorConfig.maxDimension) || !number(item.height, 1, editorConfig.maxDimension)
      || !number(item.depth, -editorConfig.maxDepth, editorConfig.maxDepth)
      || typeof item.interactive !== 'boolean' || typeof item.draggable !== 'boolean'
      || (item.rotation !== undefined && !number(item.rotation, -360, 360))
      || (item.locked !== undefined && typeof item.locked !== 'boolean')) throw error();
    let hitArea: SceneObjectConfig['hitArea'];
    if (item.hitArea !== undefined) {
      if (!record(item.hitArea) || !number(item.hitArea.width, 1, editorConfig.maxDimension)
        || !number(item.hitArea.height, 1, editorConfig.maxDimension)) throw error();
      hitArea = { width: item.hitArea.width, height: item.hitArea.height };
    }
    ids.add(item.id);
    return {
      id: item.id, assetKey: item.assetKey, x: item.x, y: item.y,
      width: item.width, height: item.height, depth: item.depth,
      interactive: item.interactive, draggable: item.draggable,
      rotation: item.rotation ?? 0, locked: item.locked ?? false,
      ...(hitArea ? { hitArea } : {}),
    };
  });
  return { version: 1, width: sceneConfig.width, height: sceneConfig.height, objects };
}
