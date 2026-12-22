import type { GravityDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** Changes gravity until the next gravity trap (or respawn). Moon jumps, or barely-jumps. */
export class Gravity extends Trap<GravityDef> {
  constructor(scene: GameScene, def: GravityDef) {
    super(scene, def);
    this.defaultSay = def.factor < 1 ? 'wheee' : def.factor > 1 ? 'oof... heavy' : 'back to normal';
  }

  protected onTrigger() {
    this.scene.setGravity(this.def.factor);
  }

  protected onReset() {
    // GameScene resets gravity on respawn.
  }
}
