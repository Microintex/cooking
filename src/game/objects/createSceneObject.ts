import Phaser from 'phaser';
import type { SceneObjectConfig } from '../config/sceneConfig';
import { fitInside } from '../../utils/fitInside';

export function createSceneObject(scene: Phaser.Scene, config: SceneObjectConfig) {
  if (!scene.textures.exists(config.assetKey)) return undefined;

  const object = scene.add.image(config.x, config.y, config.assetKey).setDepth(config.depth);
  object.setName(config.id);
  object.setAngle(config.rotation ?? 0);
  object.setScale(fitInside(object.width, object.height, config.width, config.height));

  if (config.interactive || config.draggable) {
    if (config.hitArea) {
      const width = config.hitArea.width / object.scaleX;
      const height = config.hitArea.height / object.scaleY;
      object.setInteractive(
        new Phaser.Geom.Rectangle((object.width - width) / 2, (object.height - height) / 2, width, height),
        Phaser.Geom.Rectangle.Contains,
      );
      object.input!.cursor = 'pointer';
    } else {
      object.setInteractive({ useHandCursor: true });
    }
  }

  return object;
}
