import Phaser from 'phaser';
import { SPRITE_SCALE, TILE } from '../constants';
import type { FakeDoorDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** Looks exactly like the exit door. It is not. Touch it and you die. */
export class FakeDoor extends Trap<FakeDoorDef> {
  private door: Phaser.GameObjects.Image;

  constructor(scene: GameScene, def: FakeDoorDef) {
    super(scene, def);
    this.door = scene.add
      .image(def.col * TILE + TILE / 2, (def.row + 1) * TILE, 'door')
      .setScale(SPRITE_SCALE)
      .setOrigin(0.5, 1)
      .setDepth(1);
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (!alive) return;
    const b = this.door.getBounds();
    Phaser.Geom.Rectangle.Inflate(b, -6, -4);
    if (Phaser.Geom.Intersects.RectangleToRectangle(b, playerBounds)) {
      this.trigger();
      this.scene.killPlayer();
    }
  }

  protected onTrigger() {
    this.scene.popText(this.door.x, this.door.y - 70, 'NOPE!');
    this.scene.tweens.add({ targets: this.door, angle: { from: -8, to: 8 }, duration: 50, yoyo: true, repeat: 3, onComplete: () => this.door.setAngle(0) });
  }

  protected onReset() {}
}
