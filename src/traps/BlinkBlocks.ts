import Phaser from 'phaser';
import { TILE } from '../constants';
import type { BlinkBlocksDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const WARN_MS = 500;

/**
 * Blocks that vanish and come back on a timer, flickering just before they go. A faint ghost
 * shows where they'll be. With a zone they stay solid until you step in, then start blinking.
 */
export class BlinkBlocks extends Trap<BlinkBlocksDef> {
  private block: Phaser.GameObjects.Rectangle;
  private start = 0;
  private running = false;

  constructor(scene: GameScene, def: BlinkBlocksDef) {
    super(scene, def);
    const w = def.length * TILE;
    this.block = scene.add.rectangle(def.col * TILE + w / 2, def.row * TILE + TILE / 2, w, TILE, scene.theme.solid).setDepth(2);
    scene.physics.add.existing(this.block, true);
    scene.physics.add.collider(scene.player, this.block);
    this.onReset();
  }

  private get body() {
    return this.block.body as Phaser.Physics.Arcade.StaticBody;
  }

  protected onTrigger() {
    this.running = true;
    this.start = this.scene.time.now;
  }

  update() {
    if (!this.running) return;
    const { on, off, offset = 0 } = this.def;
    const t = (this.scene.time.now - this.start + offset) % (on + off);
    const solid = t < on;
    this.body.enable = solid;
    this.body.checkCollision.none = !solid;
    if (!solid) this.block.setAlpha(0.12);
    else if (on - t < WARN_MS) this.block.setAlpha(Math.floor(this.scene.time.now / 70) % 2 ? 0.35 : 1);
    else this.block.setAlpha(1);
  }

  protected onReset() {
    this.running = false;
    this.body.enable = true;
    this.body.checkCollision.none = false;
    this.block.setAlpha(1);
    if (!this.def.zone) this.trigger();
  }
}
