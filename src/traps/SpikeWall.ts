import Phaser from 'phaser';
import { TILE } from '../constants';
import type { SpikeWallDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const SLAB_W = 40;
const SPIKE_LEN = 16;
const SPIKE_H = 16;

/** A wall of spikes that appears behind you and chases you to the right. RUN. */
export class SpikeWall extends Trap<SpikeWallDef> {
  private g: Phaser.GameObjects.Graphics;
  private startX: number;
  private endX: number;
  private top: number;
  private height: number;
  private moving = false;
  private hit = new Phaser.Geom.Rectangle();

  constructor(scene: GameScene, def: SpikeWallDef) {
    super(scene, def);
    this.defaultSay = 'RUN!';
    this.startX = def.col * TILE;
    this.endX = def.toCol * TILE;
    this.top = (def.topRow ?? 1) * TILE;
    this.height = ((def.bottomRow ?? 13) + 1) * TILE - this.top;

    // Drawn with the tips at x = 0, slab to the left.
    const g = (this.g = scene.add.graphics({ x: this.startX, y: this.top }).setDepth(4));
    g.fillStyle(scene.theme.solid);
    g.fillRect(-SLAB_W - SPIKE_LEN, 0, SLAB_W, this.height);
    for (let y = 0; y < this.height; y += SPIKE_H) {
      g.fillTriangle(-SPIKE_LEN, y, 0, y + SPIKE_H / 2, -SPIKE_LEN, y + SPIKE_H);
    }
    this.onReset();
  }

  protected onTrigger() {
    this.g.setVisible(true).setAlpha(1);
    this.scene.cameras.main.shake(160, 0.006);
    this.moving = true;
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (!this.moving) return;
    const dt = this.scene.game.loop.delta / 1000;
    this.g.x = Math.min(this.endX, this.g.x + this.def.speed * TILE * dt);
    if (alive) {
      this.hit.setTo(this.g.x - SLAB_W - SPIKE_LEN, this.top, SLAB_W + SPIKE_LEN - 5, this.height);
      if (Phaser.Geom.Intersects.RectangleToRectangle(this.hit, playerBounds)) this.scene.killPlayer();
    }
    if (this.g.x >= this.endX) {
      // Out of breath: sink away.
      this.moving = false;
      this.scene.tweens.add({ targets: this.g, alpha: 0, duration: 350, onComplete: () => this.g.setVisible(false) });
    }
  }

  protected onReset() {
    this.scene.tweens.killTweensOf(this.g);
    this.moving = false;
    this.g.setPosition(this.startX, this.top).setVisible(false).setAlpha(1);
  }
}
