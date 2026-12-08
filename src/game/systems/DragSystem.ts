import Phaser from 'phaser';

type DraggableObject = Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;

export class DragSystem {
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly bounds: Phaser.Geom.Rectangle,
    private readonly zone: Phaser.Geom.Rectangle,
    private readonly dragDepth: number,
    private readonly onDrop: (id: string, inside: boolean, x: number, y: number) => void,
  ) {}

  register(object: DraggableObject, id: string): void {
    this.scene.input.setDraggable(object);
    let startX = object.x;
    let startY = object.y;
    let depth = object.depth;

    object.on('dragstart', () => {
      startX = object.x;
      startY = object.y;
      depth = object.depth;
      object.setDepth(this.dragDepth);
      object.setAlpha(0.8);
    });
    object.on('drag', (_pointer: Phaser.Input.Pointer, x: number, y: number) => {
      const halfWidth = object.displayWidth / 2;
      const halfHeight = object.displayHeight / 2;
      object.setPosition(
        Phaser.Math.Clamp(x, this.bounds.left + halfWidth, this.bounds.right - halfWidth),
        Phaser.Math.Clamp(y, this.bounds.top + halfHeight, this.bounds.bottom - halfHeight),
      );
    });
    object.on('dragend', () => {
      const inside = this.zone.contains(object.x, object.y);
      const { x, y } = object;
      if (!inside) object.setPosition(startX, startY);
      object.setDepth(depth).setAlpha(1);
      this.onDrop(id, inside, x, y);
    });
  }
}
