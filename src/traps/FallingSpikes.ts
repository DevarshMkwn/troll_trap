import Phaser from 'phaser';
import { SPRITE_SCALE, TILE } from '../constants';
import type { FallingSpikesDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const SPIKE_H = 20;
const GRAVITY = 2600; // px/s², faster than the cat falls, so it feels like a slam
const WARN_MS = 380; // how long they hang and shake before dropping

interface Drop {
  img: Phaser.GameObjects.Image;
  floorY: number;
  vy: number;
  done: boolean;
}

/**
 * Spikes hidden inside the ceiling. When triggered they poke out, wobble for a moment,
 * then drop and shatter on the floor. They hit anyone who stops underneath to think.
 */
export class FallingSpikes extends Trap<FallingSpikesDef> {
  private drops: Drop[] = [];
  private hiddenY: number;
  private outY: number;
  private falling = false;
  private timer?: Phaser.Time.TimerEvent;
  private hit = new Phaser.Geom.Rectangle();

  constructor(scene: GameScene, def: FallingSpikesDef) {
    super(scene, def);
    this.outY = (def.row + 1) * TILE; // spike bases hang from the ceiling's underside
    this.hiddenY = this.outY - SPIKE_H; // tucked inside the ceiling, behind the terrain
    const rows = scene.levelRows;
    for (let i = 0; i < def.length; i++) {
      const col = def.col + i;
      let r = def.row + 1;
      while (r < rows && !scene.isSolid(col, r)) r++;
      const img = scene.add
        .image(col * TILE + TILE / 2, this.hiddenY, 'spike')
        .setScale(SPRITE_SCALE)
        .setOrigin(0.5, 0)
        .setFlipY(true)
        .setTint(scene.theme.solid)
        .setDepth(1);
      this.drops.push({ img, floorY: r < rows ? r * TILE : rows * TILE + 200, vy: 0, done: false });
    }
  }

  protected onTrigger() {
    for (const d of this.drops) {
      this.scene.tweens.add({ targets: d.img, y: this.outY, duration: 90, ease: 'Back.Out' });
      this.scene.tweens.add({ targets: d.img, angle: { from: -6, to: 6 }, delay: 90, duration: 45, yoyo: true, repeat: 3 });
    }
    this.timer = this.scene.time.delayedCall(WARN_MS, () => {
      for (const d of this.drops) d.img.setAngle(0);
      this.falling = true;
    });
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (!this.falling) return;
    const dt = this.scene.game.loop.delta / 1000;
    for (const d of this.drops) {
      if (d.done) continue;
      d.vy += GRAVITY * dt;
      d.img.y += d.vy * dt;
      if (d.img.y + SPIKE_H >= d.floorY) {
        d.done = true;
        d.img.setVisible(false);
        this.scene.puff(d.img.x, d.floorY);
        this.scene.cameras.main.shake(70, 0.004);
        continue;
      }
      if (!alive) continue;
      // Forgiving hitbox: the pointy lower part only.
      this.hit.setTo(d.img.x - 12, d.img.y + 6, 24, SPIKE_H - 6);
      if (Phaser.Geom.Intersects.RectangleToRectangle(this.hit, playerBounds)) this.scene.killPlayer();
    }
  }

  protected onReset() {
    this.timer?.remove();
    this.falling = false;
    for (const d of this.drops) {
      this.scene.tweens.killTweensOf(d.img);
      d.img.setPosition(d.img.x, this.hiddenY).setAngle(0).setVisible(true);
      d.vy = 0;
      d.done = false;
    }
  }
}
