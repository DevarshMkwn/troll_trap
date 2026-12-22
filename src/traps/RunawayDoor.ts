import { TILE } from '../constants';
import type { RunawayDoorDef } from '../levels/types';
import { Trap } from './Trap';

/** The exit door slides away just as you reach it. */
export class RunawayDoor extends Trap<RunawayDoorDef> {
  protected onTrigger() {
    const door = this.scene.door;
    this.scene.tweens.add({
      targets: door,
      x: this.def.toCol * TILE + TILE / 2,
      y: (this.def.toRow + 1) * TILE,
      duration: this.def.duration ?? 220,
      ease: 'Cubic.Out',
    });
  }

  protected onReset() {
    this.scene.tweens.killTweensOf(this.scene.door);
    // GameScene puts the door back at its home position.
  }
}
