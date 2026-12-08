import { assets } from '../game/data/assets';
import defaultLevel from '../game/data/defaultLevel.json';
import { sceneConfig, sceneObjects } from '../game/config/sceneConfig';
import type { SceneObjectConfig } from '../game/config/sceneConfig';
import { editorConfig } from './editorConfig';
import { parseLevel } from './levelData';
import type { LevelData } from './levelData';

export interface EditorState {
  level: LevelData;
  selectedId: string | null;
  mode: 'editor' | 'play';
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;
  notice: string;
  storageNotice: string;
}

export class EditorSession {
  private readonly listeners = new Set<() => void>();
  private state: EditorState;

  constructor() {
    let level = parseLevel(defaultLevel);
    if (!level.objects.length && sceneObjects.length) level = parseLevel({ ...level, objects: sceneObjects });
    let storageNotice = 'Черновик сохраняется в этом браузере';
    try {
      const saved = localStorage.getItem(editorConfig.storageKey);
      if (saved) level = parseLevel(JSON.parse(saved));
    } catch {
      storageNotice = 'Черновик не прочитан. Используйте экспорт JSON для сохранения.';
    }
    this.state = {
      level, selectedId: null, mode: 'editor', showGrid: true, snapToGrid: false,
      gridSize: editorConfig.defaultGridSize, notice: 'Выберите PNG в каталоге, чтобы добавить его на сцену.', storageNotice,
    };
  }

  getSnapshot = (): EditorState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private update(patch: Partial<EditorState>): void {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener();
  }

  private commit(level: LevelData, patch: Partial<EditorState> = {}): void {
    let storageNotice = 'Черновик сохранён в этом браузере';
    try { localStorage.setItem(editorConfig.storageKey, JSON.stringify(level)); }
    catch { storageNotice = 'Автосохранение недоступно. Скачайте JSON, чтобы сохранить работу.'; }
    this.update({ level, storageNotice, ...patch });
  }

  setMode(mode: EditorState['mode']): void {
    this.update({ mode });
  }

  setGrid(patch: Partial<Pick<EditorState, 'showGrid' | 'snapToGrid' | 'gridSize'>>): void {
    this.update(patch);
  }

  select(selectedId: string | null): void {
    if (this.state.selectedId !== selectedId) this.update({ selectedId });
  }

  notify(notice: string): void { this.update({ notice }); }

  snap(value: number): number {
    return this.state.snapToGrid ? Math.round(value / this.state.gridSize) * this.state.gridSize : Math.round(value);
  }

  add(assetKey: string): void {
    if (this.state.level.objects.length >= editorConfig.maxObjects) {
      this.notify(`Достигнут лимит: ${editorConfig.maxObjects} объектов.`);
      return;
    }
    const asset = assets.find(asset => asset.key === assetKey);
    if (!asset) return;
    const scale = Math.min(editorConfig.newObjectSize / asset.width, editorConfig.newObjectSize / asset.height);
    const objects = this.state.level.objects;
    const depth = Math.min(editorConfig.maxDepth, Math.max(-1, ...objects.map(object => object.depth)) + 1);
    const object: SceneObjectConfig = {
      id: crypto.randomUUID(), assetKey,
      x: this.snap(sceneConfig.width / 2), y: this.snap(sceneConfig.height / 2),
      width: Math.max(1, Math.round(asset.width * scale)), height: Math.max(1, Math.round(asset.height * scale)),
      depth, rotation: 0, interactive: false, draggable: false, locked: false,
    };
    this.commit({ ...this.state.level, objects: [...objects, object] }, {
      selectedId: object.id, notice: 'Объект добавлен. Переместите его мышью или измените свойства справа.',
    });
  }

  changeObject(id: string, patch: Partial<SceneObjectConfig>): void {
    const objects = this.state.level.objects.map(object => object.id === id ? { ...object, ...patch } : object);
    try {
      this.commit(parseLevel({ ...this.state.level, objects }));
    } catch (error) {
      this.notify(error instanceof Error ? error.message : 'Не удалось изменить объект.');
    }
  }

  removeSelected(): void {
    if (!this.state.selectedId) return;
    this.commit({ ...this.state.level, objects: this.state.level.objects.filter(object => object.id !== this.state.selectedId) }, {
      selectedId: null, notice: 'Объект удалён из расстановки. Исходный PNG остаётся в каталоге.',
    });
  }

  importLevel(text: string): void {
    const level = parseLevel(JSON.parse(text));
    const missing = level.objects.filter(object => !assets.some(asset => asset.key === object.assetKey)).length;
    this.commit(level, {
      selectedId: null,
      notice: missing ? `Уровень загружен. У ${missing} объектов отсутствуют PNG: проверьте список объектов.` : 'Уровень загружен из JSON.',
    });
  }
}
