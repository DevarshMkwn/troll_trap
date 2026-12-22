import type { FlipGravityDef, FlipScreenDef, ZoomDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** Turns the whole view upside down for a while. The controls stay the same... */
export class FlipScreen extends Trap<FlipScreenDef> {
  constructor(scene: GameScene, def: FlipScreenDef) {
    super(scene, def);
    this.defaultSay = 'whoops';
  }

  protected onTrigger() {
    this.scene.flipScreen(this.def.duration ?? 4000);
  }

  protected onReset() {}
}

/** Gravity points up: you fall onto the ceiling and walk on it (and fall off the top of the world). */
export class FlipGravity extends Trap<FlipGravityDef> {
  protected onTrigger() {
    this.scene.setFlipped(this.def.flip);
  }

  protected onReset() {}
}

/** The camera zooms in, so you can't see what's coming. */
export class Zoom extends Trap<ZoomDef> {
  protected onTrigger() {
    this.scene.setZoomFactor(this.def.factor);
  }

  protected onReset() {}
}
