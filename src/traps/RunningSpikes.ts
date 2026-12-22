import Phaser from 'phaser';
import { TEX_RES as R, SPRITE_SCALE, TILE } from '../constants';
import type { RunningSpikesDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const SPIKE_H = 20;

/**
 * Spikes hidden in the floor that burst up, then run back and forth along the ground forever,
 * turning around at walls (or where the floor ends). Jump them!
 */
export class RunningSpikes extends Trap<RunningSpikesDef> {
  private spikes: Phaser.Physics.Arcade.Image[] = [];
  private upY: number;
  private startX: number; // x of the first spike's centre when hidden
  private minX: number;
  private maxX: number;
  private dir = -1; // first run goes left (toward a player coming from the left)
  private running = false;
  private popTimer?: Phaser.Time.TimerEvent;

  constructor(scene: GameScene, def: RunningSpikesDef) {
    super(scene, def);
    this.upY = (def.row + 1) * TILE;
    this.startX = def.col * TILE + TILE / 2;

    // Work out how far the spikes can run: until a wall, or until the floor below ends.
    const free = (col: number) => !scene.isSolid(col, def.row) && scene.isSolid(col, def.row + 1);
    let left = def.col;
    while (free(left - 1)) left--;
    let right = def.col + def.length - 1;
    while (free(right + 1)) right++;
    this.minX = left * TILE + TILE / 2;
    this.maxX = (right - def.length + 1) * TILE + TILE / 2;

    const group = scene.physics.add.group({ allowGravity: false, immovable: true });
    for (let i = 0; i < def.length; i++) {
      const spike = scene.physics.add
        .image(this.startX + i * TILE, this.upY + SPIKE_H, 'spike')
        .setScale(SPRITE_SCALE)
        .setOrigin(0.5, 1)
        .setTint(scene.theme.solid)
        .setDepth(1);
      group.add(spike);
      const body = spike.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false).setImmovable(true);
      body.setSize(26 * R, 12 * R).setOffset(3 * R, 8 * R); // forgiving hitbox
      body.enable = false;
      this.spikes.push(spike);
    }
    scene.physics.add.overlap(scene.player, group, () => scene.killPlayer());
  }

  protected onTrigger() {
    for (const spike of this.spikes) {
      (spike.body as Phaser.Physics.Arcade.Body).enable = true;
      this.scene.tweens.add({ targets: spike, y: this.upY, duration: 90, ease: 'Back.Out' });
    }
    // Short pause after bursting out, then start running.
    this.popTimer = this.scene.time.delayedCall(220, () => (this.running = true));
  }

  update() {
    if (!this.running) return;
    const dt = this.scene.game.loop.delta / 1000;
    let x = this.spikes[0].x + this.dir * this.def.speed * TILE * dt;
    if (x <= this.minX) {
      x = this.minX;
      this.dir = 1;
    } else if (x >= this.maxX) {
      x = this.maxX;
      this.dir = -1;
    }
    this.spikes.forEach((spike, i) => (spike.x = x + i * TILE));
  }

  protected onReset() {
    this.popTimer?.remove();
    this.running = false;
    this.dir = -1;
    this.spikes.forEach((spike, i) => {
      this.scene.tweens.killTweensOf(spike);
      spike.setPosition(this.startX + i * TILE, this.upY + SPIKE_H);
      (spike.body as Phaser.Physics.Arcade.Body).enable = false;
    });
  }
}
