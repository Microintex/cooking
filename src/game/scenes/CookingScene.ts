import Phaser from 'phaser';
import { assets } from '../data/assets';
import { sceneConfig } from '../config/sceneConfig';
import { createSceneObject } from '../objects/createSceneObject';
import { CookingSystem } from '../systems/CookingSystem';
import { DragSystem } from '../systems/DragSystem';
import { PlacementEditor } from '../systems/PlacementEditor';
import type { EditorSession } from '../../editor/EditorSession';

export class CookingScene extends Phaser.Scene {
  constructor(private readonly session: EditorSession) {
    super('CookingScene');
  }

  preload(): void {
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.warn(`Не удалось загрузить ассет: ${file.key}. Проверьте путь в src/game/data/assets.ts.`);
    });
    for (const asset of assets) {
      if (asset.path.trim()) this.load.image(asset.key, asset.path);
    }
  }

  create(): void {
    const mode = this.session.getSnapshot().mode;
    const unsubscribe = this.session.subscribe(() => {
      if (this.session.getSnapshot().mode !== mode) this.scene.restart();
    });
    this.events.once('shutdown', unsubscribe);
    if (mode === 'editor') {
      const editor = new PlacementEditor(this, this.session);
      this.events.once('shutdown', () => editor.destroy());
      return;
    }
    const config = sceneConfig;
    const colors = config.colors;
    const zone = config.workZone;
    const cooking = new CookingSystem();
    const area = new Phaser.Geom.Rectangle(zone.x - zone.width / 2, zone.y - zone.height / 2, zone.width, zone.height);
    const zoneView = this.add.rectangle(zone.x, zone.y, zone.width, zone.height, colors.zone)
      .setStrokeStyle(3, colors.outline).setDepth(zone.depth);
    this.add.text(zone.x, zone.y + config.zoneLabel.offsetY, 'Рабочая зона', {
      fontFamily: 'Arial', fontSize: config.zoneLabel.fontSize, color: colors.text,
    }).setOrigin(0.5).setDepth(zone.depth);
    const feedback = this.add.text(config.feedback.x, config.feedback.y, 'Зажмите квадрат и перенесите его в рабочую зону', {
      fontFamily: 'Arial', fontSize: config.feedback.fontSize, color: colors.text,
      align: 'center', wordWrap: { width: config.width - 80 },
    }).setOrigin(0.5).setDepth(config.dragDepth + 1);

    const drag = new DragSystem(
      this,
      new Phaser.Geom.Rectangle(0, 0, config.width, config.height),
      area,
      config.dragDepth,
      (objectId, inside, x, y) => {
        zoneView.setStrokeStyle(3, inside ? colors.success : colors.outline);
        feedback.setText(inside ? 'Объект в рабочей зоне' : 'Объект вне рабочей зоны — возвращён на прежнее место');
        if (inside) cooking.recordPlacement({ type: 'placed', objectId, zoneId: 'work-zone', x, y });
      },
    );

    for (const definition of this.session.getSnapshot().level.objects) {
      const object = createSceneObject(this, definition);
      if (!object) {
        console.warn(`Объект ${definition.id} пропущен: ассет ${definition.assetKey} не загружен.`);
        continue;
      }
      if (definition.interactive || definition.draggable) {
        object.on('pointerover', () => object.setTint(colors.hover));
        object.on('pointerout', () => object.clearTint());
        object.on('pointerdown', () => feedback.setText(`Выбран объект: ${definition.id}`));
      }
      if (definition.draggable) drag.register(object, definition.id);
    }

    const test = config.testObject;
    const object = this.add.rectangle(test.x, test.y, test.width, test.height, colors.object)
      .setDepth(test.depth).setName(test.id).setInteractive({ useHandCursor: true });
    object.on('pointerover', () => object.setFillStyle(colors.hover));
    object.on('pointerout', () => object.setFillStyle(colors.object));
    object.on('pointerdown', () => feedback.setText('Тестовый объект выбран'));
    drag.register(object, test.id);
  }
}
