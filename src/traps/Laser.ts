import Phaser from 'phaser';
import { TILE } from '../constants';
import type { LaserDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const WARN_MS = 450;

/**
 * A beam that switches on and off on a timer. Just before it turns on, a thin line flickers
 * where it will be. Without a zone it runs from the level start; with one, from when you enter it.
 */
export class Laser extends Trap<LaserDef> {
  private beam: Phaser.GameObjects.Graphics;
  private hit: Phaser.Geom.Rectangle;
  private start = 0;
  private running = false;
  private x0: number;
  private y0: number;
  private x1: number;
  private y1: number;

  constructor(scene: GameScene, def: LaserDef) {
    super(scene, def);
    const h = def.dir === 'h';
    this.x0 = def.col * TILE + (h ? 0 : TILE / 2);
    this.y0 = def.row * TILE + (h ? TILE / 2 : 0);
    this.x1 = this.x0 + (h ? def.length * TILE : 0);
    this.y1 = this.y0 + (h ? 0 : def.length * TILE);
    const t = 8; // deadly thickness
    this.hit = h
      ? new Phaser.Geom.Rectangle(this.x0, this.y0 - t / 2, this.x1 - this.x0, t)
      : new Phaser.Geom.Rectangle(this.x0 - t / 2, this.y0, t, this.y1 - this.y0);
    // Emitters: little blocks at both ends of the beam, so you can see where it lives.
    const ends = scene.add.graphics().setDepth(3).fillStyle(scene.theme.solid);
    for (const [x, y] of [[this.x0, this.y0], [this.x1, this.y1]]) ends.fillRect(x - 6, y - 6, 12, 12);
    this.beam = scene.add.graphics().setDepth(4);
    if (!def.zone) this.begin();
  }

  private begin() {
    this.start = this.scene.time.now - (this.def.offset ?? 0);
    this.running = true;
  }

  protected onTrigger() {
    if (this.def.zone) this.begin();
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    this.beam.clear();
    if (!this.running) return;
    const { on, off } = this.def;
    const t = (this.scene.time.now - this.start) % (on + off);
    const c = this.scene.theme.solid;
    if (t < on) {
      // Live beam: thick core with a soft edge.
      this.beam.lineStyle(10, c, 0.25).lineBetween(this.x0, this.y0, this.x1, this.y1);
      this.beam.lineStyle(5, c, 1).lineBetween(this.x0, this.y0, this.x1, this.y1);
      if (alive && Phaser.Geom.Intersects.RectangleToRectangle(this.hit, playerBounds)) this.scene.killPlayer();
    } else if (t > on + off - WARN_MS && Math.floor(t / 60) % 2 === 0) {
      // Warning flicker.
      this.beam.lineStyle(1.5, c, 0.7).lineBetween(this.x0, this.y0, this.x1, this.y1);
    }
  }

  protected onReset() {
    this.running = false;
    this.beam.clear();
    if (!this.def.zone) this.begin();
  }
}
