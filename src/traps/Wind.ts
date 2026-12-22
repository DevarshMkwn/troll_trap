import { TILE } from '../constants';
import type { WindDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** Wind that pushes the cat sideways (on the ground and in the air), steady or in gusts. */
export class Wind extends Trap<WindDef> {
  constructor(scene: GameScene, def: WindDef) {
    super(scene, def);
    this.defaultSay = def.x === 0 ? 'calm' : 'windy!';
  }

  protected onTrigger() {
    this.scene.setWind(this.def.x * TILE, this.def.on, this.def.off);
  }

  protected onReset() {
    // GameScene stops the wind on respawn.
  }
}
