import type { LightsOutDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** The lights go out: only a small circle around the cat stays visible for a few seconds. */
export class LightsOut extends Trap<LightsOutDef> {
  constructor(scene: GameScene, def: LightsOutDef) {
    super(scene, def);
    this.defaultSay = 'who turned off the lights';
  }

  protected onTrigger() {
    this.scene.lightsOut(this.def.duration ?? 3500);
  }

  protected onReset() {
    // GameScene turns the lights back on at respawn.
  }
}
