import type { DizzyDef, IceDef, InvisibleDef, LagDef, SpeedDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** The cat goes invisible: only faint footprints show where it is. */
export class Invisible extends Trap<InvisibleDef> {
  constructor(scene: GameScene, def: InvisibleDef) {
    super(scene, def);
    this.defaultSay = 'where did you go?';
  }

  protected onTrigger() {
    this.scene.setInvisible(this.def.duration ?? 5000);
  }

  protected onReset() {}
}

/** "Lag spike": every input arrives late for a while. */
export class Lag extends Trap<LagDef> {
  constructor(scene: GameScene, def: LagDef) {
    super(scene, def);
    this.defaultSay = 'lag spike lol';
  }

  protected onTrigger() {
    this.scene.setLag(this.def.delay, this.def.duration);
  }

  protected onReset() {}
}

/** The view sways from side to side. */
export class Dizzy extends Trap<DizzyDef> {
  constructor(scene: GameScene, def: DizzyDef) {
    super(scene, def);
    this.defaultSay = 'woozy';
  }

  protected onTrigger() {
    this.scene.setDizzy(this.def.duration, this.def.amount ?? 0.18);
  }

  protected onReset() {}
}

/** Legs too fast (or too slow) until the next speed trap or respawn. */
export class Speed extends Trap<SpeedDef> {
  constructor(scene: GameScene, def: SpeedDef) {
    super(scene, def);
    if (def.factor > 1) this.defaultSay = 'zoom zoom';
    else if (def.factor < 1) this.defaultSay = 'sloooow';
  }

  protected onTrigger() {
    this.scene.setSpeed(this.def.factor);
  }

  protected onReset() {}
}

/** Slippery ground until the next ice trap or respawn. */
export class Ice extends Trap<IceDef> {
  constructor(scene: GameScene, def: IceDef) {
    super(scene, def);
    if (def.grip < 1) this.defaultSay = 'slippy';
  }

  protected onTrigger() {
    this.scene.setGrip(this.def.grip);
  }

  protected onReset() {}
}
