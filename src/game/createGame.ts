import Phaser from 'phaser';
import { CookingScene } from './scenes/CookingScene';
import { sceneConfig } from './config/sceneConfig';
import type { EditorSession } from '../editor/EditorSession';

export function createGame(parent: HTMLElement, session: EditorSession): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: sceneConfig.width,
    height: sceneConfig.height,
    backgroundColor: '#242b30',
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      expandParent: false,
    },
    scene: [new CookingScene(session)],
  });
}
