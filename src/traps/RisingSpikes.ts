import Phaser from 'phaser';
import { TILE } from '../constants';
import type { CrushingCeilingDef, RisingSpikesDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const SPIKE_W = 16;
const SPIKE_H = 14;

/**
 * A floor of spikes that rises out of the ground and keeps climbing (risingSpikes),
 * or a spiked ceiling that comes down on you (crushingCeiling).
 */
export class RisingSpikes extends Trap<RisingSpikesDef | CrushingCeilingDef> {
  private down: boolean;
  private g: Phaser.GameObjects.Graphics;
  private startY: number;
  private endY: number;
  private left: number;
  private width: number;
  private moving = false;
  private hit = new Phaser.Geom.Rectangle();

  constructor(scene: GameScene, def: RisingSpikesDef | CrushingCeilingDef) {
    super(scene, def);
    this.down = def.type === 'crushingCeiling';
    this.defaultSay = this.down ? 'duck!' : 'UP! UP! UP!';
    this.startY = def.row * TILE;
    this.endY = def.toRow * TILE;
    this.left = def.col * TILE;
    this.width = (def.toCol - def.col + 1) * TILE;

    // Drawn with the spike tips at y = 0 and a slab reaching far below (or far above, coming down).
    const g = (this.g = scene.add.graphics({ x: this.left, y: this.startY }).setDepth(4));
    g.fillStyle(scene.theme.solid);
    if (this.down) {
      g.fillRect(0, -SPIKE_H - 24 * TILE, this.width, 24 * TILE);
      for (let x = 0; x < this.width; x += SPIKE_W) g.fillTriangle(x, -SPIKE_H, x + SPIKE_W / 2, 0, x + SPIKE_W, -SPIKE_H);
    } else {
      g.fillRect(0, SPIKE_H, this.width, 24 * TILE);
      for (let x = 0; x < this.width; x += SPIKE_W) g.fillTriangle(x, SPIKE_H, x + SPIKE_W / 2, 0, x + SPIKE_W, SPIKE_H);
    }
    this.onReset();
  }

  protected onTrigger() {
    this.moving = true;
    this.scene.cameras.main.shake(200, 0.005);
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (!this.triggered) return;
    if (this.moving) {
      const dt = this.scene.game.loop.delta / 1000;
      const step = this.def.speed * TILE * dt;
      this.g.y = this.down ? Math.min(this.endY, this.g.y + step) : Math.max(this.endY, this.g.y - step);
      if (this.g.y === this.endY) this.moving = false;
    }
    if (!alive) return;
    if (this.down) this.hit.setTo(this.left, this.g.y - 24 * TILE, this.width, 24 * TILE - 6);
    else this.hit.setTo(this.left, this.g.y + 6, this.width, 24 * TILE);
    if (Phaser.Geom.Intersects.RectangleToRectangle(this.hit, playerBounds)) this.scene.killPlayer();
  }

  protected onReset() {
    this.moving = false;
    this.g.y = this.startY;
  }
}
