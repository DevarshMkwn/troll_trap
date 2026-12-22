import Phaser from 'phaser';
import { TILE } from '../constants';
import type { PortalDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/**
 * Step in, come out somewhere else (keeping your speed). Sometimes a shortcut, sometimes it
 * sends you all the way back. A hidden one is just a stretch of level that teleports you.
 */
export class Portal extends Trap<PortalDef> {
  private hitArea: Phaser.Geom.Rectangle;

  constructor(scene: GameScene, def: PortalDef) {
    super(scene, def);
    const w = def.width ?? 1;
    const x = def.col * TILE + (w * TILE) / 2;
    const y = def.row * TILE; // centre: between this row and the one above
    // A hidden one is just the floor row (so a hop clears it); a visible one is as tall as its ring.
    this.hitArea = def.hidden
      ? new Phaser.Geom.Rectangle(def.col * TILE + 6, def.row * TILE + 8, w * TILE - 12, TILE - 8)
      : new Phaser.Geom.Rectangle(def.col * TILE + 6, (def.row - 1) * TILE + 4, w * TILE - 12, 2 * TILE - 4);
    if (def.hidden) return;
    const c = scene.theme.solid;
    const ring = scene.add.graphics().setDepth(1).setPosition(x, y);
    ring.lineStyle(4, c).strokeEllipse(0, 0, 26, 60);
    ring.lineStyle(2, c, 0.6).strokeEllipse(0, 0, 14, 40);
    ring.fillStyle(c, 0.25).fillEllipse(0, 0, 10, 30);
    scene.tweens.add({ targets: ring, scaleX: { from: 1, to: 0.7 }, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  // Works every time you step in (the zone/trigger is only used for `say` and `chain`).
  checkTrigger() {}

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (!alive || !Phaser.Geom.Intersects.RectangleToRectangle(this.hitArea, playerBounds)) return;
    const to = this.def.to;
    if (this.scene.teleport(to.col * TILE + TILE / 2, (to.row + 1) * TILE - 16)) this.trigger();
  }

  protected onTrigger() {}

  protected onReset() {}
}
