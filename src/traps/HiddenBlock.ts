import Phaser from 'phaser';
import { TILE } from '../constants';
import type { HiddenBlockDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/**
 * An invisible solid block. You find it the hard way: bump into it (usually mid-jump over a pit)
 * and it appears. Hidden again after every respawn — you have to remember where it was.
 */
export class HiddenBlock extends Trap<HiddenBlockDef> {
  private block: Phaser.GameObjects.Rectangle;

  constructor(scene: GameScene, def: HiddenBlockDef) {
    super(scene, def);
    this.defaultSay = 'BONK!';
    const w = (def.length ?? 1) * TILE;
    this.block = scene.add
      .rectangle(def.col * TILE + w / 2, def.row * TILE + TILE / 2, w, TILE, scene.theme.solid)
      .setDepth(2)
      .setAlpha(0);
    scene.physics.add.existing(this.block, true);
    scene.physics.add.collider(scene.player, this.block, () => this.trigger());
  }

  protected onTrigger() {
    this.scene.tweens.add({ targets: this.block, alpha: 1, duration: 60 });
    this.scene.tweens.add({ targets: this.block, scaleX: 1.12, scaleY: 1.12, duration: 70, yoyo: true });
    this.scene.cameras.main.shake(80, 0.004);
  }

  protected onReset() {
    this.scene.tweens.killTweensOf(this.block);
    this.block.setAlpha(0).setScale(1);
  }
}
