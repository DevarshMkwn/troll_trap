import Phaser from 'phaser';
import { TILE } from '../constants';
import type { DoorPatrolDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/**
 * The real door won't hold still: it glides back and forth between its home and `to`, forever.
 * Without a zone it moves from the start; with a zone it starts when you get close.
 */
export class DoorPatrol extends Trap<DoorPatrolDef> {
  constructor(scene: GameScene, def: DoorPatrolDef) {
    super(scene, def);
    if (!this.auto) this.defaultSay = 'catch me!';
    // The door is created before traps, so it is safe to start right away.
    if (this.auto) this.scene.time.delayedCall(0, () => this.trigger());
  }

  /** Moves from the start unless it has a zone or waits to be chained. */
  private get auto() {
    return !this.def.zone && !this.def.manual;
  }

  protected onTrigger() {
    const door = this.scene.door;
    const tx = this.def.to.col * TILE + TILE / 2;
    const ty = (this.def.to.row + 1) * TILE;
    const dist = Phaser.Math.Distance.Between(door.x, door.y, tx, ty);
    this.scene.tweens.add({
      targets: door,
      x: tx,
      y: ty,
      duration: (dist / (this.def.speed * TILE)) * 1000,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
  }

  protected onReset() {
    this.scene.tweens.killTweensOf(this.scene.door);
    if (this.auto) this.trigger();
  }
}
