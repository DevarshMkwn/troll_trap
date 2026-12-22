import Phaser from 'phaser';
import { TILE } from '../constants';
import type { CheckpointDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/**
 * A flag. Touch it and you respawn here from now on. A fake one looks and acts exactly the same,
 * right up until you die and find yourself back at the start.
 */
export class Checkpoint extends Trap<CheckpointDef> {
  private flag: Phaser.GameObjects.Graphics;
  private hitArea: Phaser.Geom.Rectangle;
  private reached = false;
  private readonly baseY: number;

  constructor(scene: GameScene, def: CheckpointDef) {
    super(scene, def);
    const x = def.col * TILE + TILE / 2;
    const floorY = (def.row + 1) * TILE;
    this.baseY = floorY;
    const pole = scene.add.graphics().setDepth(1);
    pole.fillStyle(scene.theme.solid).fillRect(x - 2, floorY - 52, 4, 52).fillRect(x - 7, floorY - 4, 14, 4);
    // The flag: a pennant that starts at the bottom of the pole and runs up it when you touch it.
    this.flag = scene.add.graphics().setDepth(1);
    this.flag.fillStyle(scene.theme.solid).fillTriangle(0, 0, 22, 7, 0, 14);
    this.flag.setPosition(x + 2, floorY - 20);
    this.hitArea = new Phaser.Geom.Rectangle(def.col * TILE, floorY - 2 * TILE, TILE, 2 * TILE);
  }

  checkTrigger(playerBounds: Phaser.Geom.Rectangle) {
    if (this.triggered || !this.armed()) return;
    if (Phaser.Geom.Intersects.RectangleToRectangle(this.hitArea, playerBounds)) this.trigger();
  }

  protected onTrigger() {
    if (this.reached) return; // already our respawn point
    this.reached = true;
    this.scene.tweens.add({ targets: this.flag, y: this.baseY - 52, duration: 350, ease: 'Back.Out' });
    this.scene.popText(this.flag.x, this.baseY - 80, 'CHECKPOINT!');
    if (this.def.fake) this.scene.fakeCheckpoint();
    else this.scene.setCheckpoint(this.def.col * TILE + TILE / 2, this.baseY - 16);
  }

  protected onReset() {
    // A real flag stays up. A fake one quietly goes back down, ready to lie again.
    if (!this.def.fake) return;
    this.reached = false;
    this.scene.tweens.killTweensOf(this.flag);
    this.flag.y = this.baseY - 20;
  }
}
