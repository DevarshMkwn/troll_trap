import Phaser from 'phaser';
import { TEX_RES as R, SPRITE_SCALE, TILE } from '../constants';
import type { PopSpikesDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const SPIKE_H = 20;

/** Spikes hidden inside the floor that shoot up when you get close. */
export class PopSpikes extends Trap<PopSpikesDef> {
  private spikes: Phaser.Physics.Arcade.Image[] = [];
  private upY: number;

  constructor(scene: GameScene, def: PopSpikesDef) {
    super(scene, def);
    this.upY = (def.row + 1) * TILE; // bottom of spike sits on the floor surface
    const group = scene.physics.add.group({ allowGravity: false, immovable: true });
    for (let i = 0; i < def.length; i++) {
      const x = (def.col + i) * TILE + TILE / 2;
      const spike = scene.physics.add.image(x, this.upY + SPIKE_H, 'spike').setScale(SPRITE_SCALE).setOrigin(0.5, 1).setTint(scene.theme.solid).setDepth(1);
      group.add(spike);
      const body = spike.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false).setImmovable(true);
      body.setSize(26 * R, 12 * R).setOffset(3 * R, 8 * R); // forgiving hitbox (texture is R times bigger)
      body.enable = false;
      this.spikes.push(spike);
    }
    scene.physics.add.overlap(scene.player, group, () => scene.killPlayer());
  }

  protected onTrigger() {
    for (const spike of this.spikes) {
      (spike.body as Phaser.Physics.Arcade.Body).enable = true;
      this.scene.tweens.add({ targets: spike, y: this.upY, duration: 70, ease: 'Back.Out' });
    }
  }

  protected onReset() {
    for (const spike of this.spikes) {
      this.scene.tweens.killTweensOf(spike);
      spike.y = this.upY + SPIKE_H;
      (spike.body as Phaser.Physics.Arcade.Body).enable = false;
    }
  }
}
