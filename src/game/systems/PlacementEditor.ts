import Phaser from 'phaser';
import { EditorSession } from '../../editor/EditorSession';
import { editorConfig } from '../../editor/editorConfig';
import { sceneConfig } from '../config/sceneConfig';
import { fitInside } from '../../utils/fitInside';

export class PlacementEditor {
  private readonly images = new Map<string, Phaser.GameObjects.Image>();
  private readonly grid: Phaser.GameObjects.Graphics;
  private readonly selection: Phaser.GameObjects.Graphics;
  private readonly unsubscribe: () => void;
  private gridSignature = '';

  constructor(private readonly scene: Phaser.Scene, private readonly session: EditorSession) {
    this.grid = scene.add.graphics().setDepth(editorConfig.overlayDepth);
    this.selection = scene.add.graphics().setDepth(editorConfig.overlayDepth + 1);
    scene.input.on('pointerdown', this.onBackgroundClick);
    scene.input.on('dragstart', this.onDragStart);
    scene.input.on('drag', this.onDrag);
    scene.input.on('dragend', this.onDragEnd);
    this.unsubscribe = session.subscribe(() => this.sync());
    this.sync();
  }

  private onBackgroundClick = (_pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
    if (!over.length) this.session.select(null);
  };

  private onDragStart = (_pointer: Phaser.Input.Pointer, object: Phaser.GameObjects.Image) => {
    this.session.select(object.name);
    object.setAlpha(0.8);
  };

  private onDrag = (_pointer: Phaser.Input.Pointer, object: Phaser.GameObjects.Image, x: number, y: number) => {
    object.setPosition(
      Phaser.Math.Clamp(this.session.snap(x), 0, sceneConfig.width),
      Phaser.Math.Clamp(this.session.snap(y), 0, sceneConfig.height),
    );
    this.drawSelection();
  };

  private onDragEnd = (_pointer: Phaser.Input.Pointer, object: Phaser.GameObjects.Image) => {
    object.setAlpha(1);
    this.session.changeObject(object.name, { x: object.x, y: object.y });
    this.session.notify('Положение объекта обновлено.');
  };

  private sync(): void {
    const state = this.session.getSnapshot();
    const ids = new Set(state.level.objects.map(object => object.id));
    for (const [id, image] of this.images) {
      if (!ids.has(id)) { image.destroy(); this.images.delete(id); }
    }
    for (const definition of state.level.objects) {
      let image = this.images.get(definition.id);
      if (!this.scene.textures.exists(definition.assetKey)) {
        image?.destroy();
        this.images.delete(definition.id);
        continue;
      }
      if (!image) {
        image = this.scene.add.image(definition.x, definition.y, definition.assetKey).setName(definition.id);
        image.on('pointerdown', () => this.session.select(definition.id));
        this.images.set(definition.id, image);
      }
      if (image.texture.key !== definition.assetKey) image.setTexture(definition.assetKey);
      image.setPosition(definition.x, definition.y).setDepth(definition.depth).setAngle(definition.rotation ?? 0);
      image.setScale(fitInside(image.width, image.height, definition.width, definition.height));
      if (definition.locked) image.disableInteractive();
      else if (!image.input?.enabled) {
        // Прозрачные поля PNG не перекрывают нажатия на предметы под ними.
        image.setInteractive({ pixelPerfect: true, alphaTolerance: 1, useHandCursor: true });
        this.scene.input.setDraggable(image);
      }
    }
    const signature = `${state.showGrid}:${state.gridSize}`;
    if (signature !== this.gridSignature) {
      this.gridSignature = signature;
      this.grid.clear();
      if (state.showGrid) {
        this.grid.lineStyle(1, editorConfig.gridColor, editorConfig.gridAlpha);
        for (let x = 0; x <= sceneConfig.width; x += state.gridSize) this.grid.lineBetween(x, 0, x, sceneConfig.height);
        for (let y = 0; y <= sceneConfig.height; y += state.gridSize) this.grid.lineBetween(0, y, sceneConfig.width, y);
      }
    }
    this.drawSelection();
  }

  private drawSelection(): void {
    this.selection.clear();
    const image = this.images.get(this.session.getSnapshot().selectedId ?? '');
    if (!image) return;
    const points = [image.getTopLeft(), image.getTopRight(), image.getBottomRight(), image.getBottomLeft()];
    this.selection.lineStyle(2, editorConfig.selectionColor).strokePoints(points, true);
  }

  destroy(): void {
    this.unsubscribe();
    this.scene.input.off('pointerdown', this.onBackgroundClick);
    this.scene.input.off('dragstart', this.onDragStart);
    this.scene.input.off('drag', this.onDrag);
    this.scene.input.off('dragend', this.onDragEnd);
    this.images.clear();
  }
}
