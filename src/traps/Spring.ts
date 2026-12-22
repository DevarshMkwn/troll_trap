import Phaser from 'phaser';
import { TILE } from '../constants';
import type { SpringDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const REARM_MS = 450;

/**
 * A floor tile that is secretly a spring. Stand on it and you get flung (often somewhere bad).
 * Only fires when you are standing on it, so hopping over it is safe. Re-arms after a moment.
 */
export class Spring extends Trap<SpringDef> {
  private plate: Phaser.GameObjects.Rectangle;
  private coil: Phaser.GameObjects.Graphics;
  private surfaceY: number;
  private x0: number;
  private x1: number;
  private rearm?: Phaser.Time.TimerEvent;

  constructor(scene: GameScene, def: SpringDef) {
    super(scene, def);
    this.defaultSay = 'BOING!';
    this.surfaceY = def.row * TILE;
    this.x0 = def.col * TILE;
    this.x1 = this.x0 + TILE;
    const cx = this.x0 + TILE / 2;
    // Zig-zag coil + plate, hidden inside the floor (behind the terrain) until it fires.
    this.coil = scene.add.graphics({ x: cx, y: this.surfaceY }).setDepth(1);
    this.coil.lineStyle(3, scene.theme.solid);
    this.coil.beginPath();
    this.coil.moveTo(0, 0);
    for (let i = 1; i <= 4; i++) this.coil.lineTo(i % 2 ? -9 : 9, -i * 4);
    this.coil.lineTo(0, -18);
    this.coil.strokePath();
    this.coil.setScale(1, 0.01).setVisible(false); // a squashed stroke still peeks out, so hide it
    this.plate = scene.add.rectangle(cx, this.surfaceY + 4, TILE - 2, 8, scene.theme.solid).setDepth(1);
  }

  /** Fires only when the cat is standing on the tile, not when jumping over it. */
  checkTrigger(b: Phaser.Geom.Rectangle) {
    if (this.triggered || !this.armed()) return;
    const body = this.scene.player.arcadeBody;
    const standing = body.blocked.down || body.touching.down;
    const cx = b.centerX;
    if (standing && cx >= this.x0 && cx <= this.x1 && Math.abs(b.bottom - this.surfaceY) < 4) this.trigger();
  }

  protected onTrigger() {
    const { x, y } = this.def.launch;
    this.scene.player.launch(x * TILE, -y * TILE);
    this.scene.tweens.killTweensOf([this.plate, this.coil]);
    this.plate.y = this.surfaceY - 18;
    this.coil.setVisible(true).scaleY = 1;
    this.scene.tweens.add({ targets: this.plate, y: this.surfaceY + 4, delay: 160, duration: 260, ease: 'Back.In' });
    this.scene.tweens.add({ targets: this.coil, scaleY: 0.01, delay: 160, duration: 260, ease: 'Back.In', onComplete: () => this.coil.setVisible(false) });
    this.rearm = this.scene.time.delayedCall(REARM_MS, () => (this.triggered = false));
  }

  protected onReset() {
    this.rearm?.remove();
    this.scene.tweens.killTweensOf([this.plate, this.coil]);
    this.plate.y = this.surfaceY + 4;
    this.coil.setVisible(false).scaleY = 0.01;
  }
}
