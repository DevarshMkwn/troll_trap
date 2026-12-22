import type { ReverseControlsDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** Invisible zone that swaps left and right for a few seconds. Standing still is always safe. */
export class ReverseControls extends Trap<ReverseControlsDef> {
  constructor(scene: GameScene, def: ReverseControlsDef) {
    super(scene, def);
    this.defaultSay = '?!';
  }

  protected onTrigger() {
    this.scene.reverseControls(this.def.duration ?? 3000);
  }

  protected onReset() {
    // GameScene clears the reversal on respawn.
  }
}
