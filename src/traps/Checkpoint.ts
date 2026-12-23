import Phaser from 'phaser';
import { TILE } from '../constants';
import type { CheckpointDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/**
 * A flag. Touch it and you respawn here from now on. A fake one looks and acts exactly the same,
 * right up until you die and find yourself back at the start. A runaway one (`runTo`) slides
 * off when you get close (its `zone`), and has to be caught where it stops.
 */
export class Checkpoint extends Trap<CheckpointDef> {
  private pole: Phaser.GameObjects.Graphics;
  private flag: Phaser.GameObjects.Graphics;
  private hitArea: Phaser.Geom.Rectangle;
  private reached = false;
  private ran = false;
  private col: number;
  private readonly baseY: number;

  constructor(scene: GameScene, def: CheckpointDef) {
    super(scene, def);
    this.col = def.col;
    const floorY = (def.row + 1) * TILE;
    this.baseY = floorY;
    // Drawn around x = 0 so the whole flag can be moved (runaway flags).
    this.pole = scene.add.graphics().setDepth(1);
    this.pole.fillStyle(scene.theme.solid).fillRect(-2, floorY - 52, 4, 52).fillRect(-7, floorY - 4, 14, 4);
    // The flag: a pennant that starts at the bottom of the pole and runs up it when you touch it.
    this.flag = scene.add.graphics().setDepth(1);
    this.flag.fillStyle(scene.theme.solid).fillTriangle(0, 0, 22, 7, 0, 14);
    this.hitArea = new Phaser.Geom.Rectangle(0, floorY - 2 * TILE, TILE, 2 * TILE);
    this.placeAt(def.col);
  }

  private placeAt(col: number) {
    this.col = col;
    const x = col * TILE + TILE / 2;
    this.pole.x = x;
    this.flag.setPosition(x + 2, this.reached ? this.baseY - 52 : this.baseY - 20);
    this.hitArea.x = col * TILE;
  }

  private get zoneRect() {
    const z = this.def.zone!;
    return new Phaser.Geom.Rectangle(z.col * TILE, z.row * TILE, z.w * TILE, z.h * TILE);
  }

  checkTrigger(playerBounds: Phaser.Geom.Rectangle) {
    if (!this.armed()) return;
    const d = this.def;
    if (d.runTo !== undefined && !this.ran && d.zone) {
      if (Phaser.Geom.Intersects.RectangleToRectangle(this.zoneRect, playerBounds)) this.runAway(d.runTo);
      return;
    }
    if (this.triggered) return;
    if (Phaser.Geom.Intersects.RectangleToRectangle(this.hitArea, playerBounds)) this.trigger();
  }

  private runAway(toCol: number) {
    this.ran = true;
    const toX = toCol * TILE + TILE / 2;
    this.scene.popText(this.pole.x, this.baseY - 80, 'not yet');
    this.scene.tweens.add({ targets: this.pole, x: toX, duration: 700, ease: 'Quad.InOut' });
    this.scene.tweens.add({
      targets: this.flag,
      x: toX + 2,
      duration: 700,
      ease: 'Quad.InOut',
      onComplete: () => this.placeAt(toCol),
    });
  }

  protected onTrigger() {
    if (this.reached) return; // already our respawn point
    this.reached = true;
    this.scene.tweens.add({ targets: this.flag, y: this.baseY - 52, duration: 350, ease: 'Back.Out' });
    this.scene.popText(this.flag.x, this.baseY - 80, 'CHECKPOINT!');
    if (this.def.fake) this.scene.fakeCheckpoint();
    else this.scene.setCheckpoint(this.col * TILE + TILE / 2, this.baseY - 16);
  }

  protected onReset() {
    // A real flag stays up (and stays where it was caught). A fake one quietly goes back down,
    // ready to lie again. A runaway flag nobody caught goes home, ready to run again.
    if (this.reached && !this.def.fake) {
      this.triggered = true;
      return;
    }
    this.reached = false;
    this.scene.tweens.killTweensOf(this.flag);
    this.scene.tweens.killTweensOf(this.pole);
    if (this.ran && this.def.runTo !== undefined) this.ran = false;
    this.placeAt(this.def.col);
  }
}
