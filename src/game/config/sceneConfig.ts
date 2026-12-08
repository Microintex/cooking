export interface SceneObjectConfig {
  id: string;
  assetKey: string;
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  interactive: boolean;
  draggable: boolean;
  rotation?: number;
  locked?: boolean;
  hitArea?: { width: number; height: number };
}

export const sceneConfig = {
  width: 1280,
  height: 720,
  workZone: { x: 760, y: 380, width: 540, height: 300, depth: 10 },
  testObject: { id: 'test-object', x: 240, y: 380, width: 88, height: 88, depth: 20 },
  feedback: { x: 640, y: 620, fontSize: 24 },
  zoneLabel: { offsetY: -190, fontSize: 28 },
  dragDepth: 1000,
  colors: {
    zone: 0x35434b,
    outline: 0x9caeb8,
    object: 0xe9c779,
    hover: 0xffe6a3,
    success: 0x80cc9a,
    text: '#f0eee7',
  },
};

// Будущий фон, поверхности, зоны и предметы подключаются здесь.
// Пока список пуст: расположение игровых ассетов ещё не согласовано.
export const sceneObjects: SceneObjectConfig[] = [];
