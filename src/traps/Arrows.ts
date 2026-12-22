import Phaser from 'phaser';
import { TILE } from '../constants';
import type { ArrowsDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] } as const;

interface Dart {
  shape: Phaser.GameObjects.Rectangle;
  from: { col: number; row: number };
}

/**
 * A turret in a wall that keeps shooting darts. Without a zone it shoots from the start;
 * with a zone it wakes up when you get close. Darts stop at the first solid block.
 */
export class Arrows extends Trap<ArrowsDef> {
  private darts: Dart[] = [];
  private timers: Phaser.Time.TimerEvent[] = [];
  private readonly dx: number;
  private readonly dy: number;

  constructor(scene: GameScene, def: ArrowsDef) {
    super(scene, def);
    [this.dx, this.dy] = DIRS[def.dir];
    if (!def.hidden) {
      // A dark slot on the face of the block the darts come out of.
      const cx = def.col * TILE + TILE / 2 + (this.dx * TILE) / 2 - this.dx * 2;
      const cy = def.row * TILE + TILE / 2 + (this.dy * TILE) / 2 - this.dy * 2;
      const w = this.dx !== 0 ? 4 : 16;
      const h = this.dx !== 0 ? 16 : 4;
      scene.add.rectangle(cx, cy, w, h, scene.theme.bg).setDepth(3);
    }
    if (!def.zone) scene.time.delayedCall(0, () => this.trigger());
  }

  protected onTrigger() {
    this.timers.push(
      this.scene.time.delayedCall(this.def.delay ?? 0, () => {
        this.fire();
        this.timers.push(this.scene.time.addEvent({ delay: this.def.every, loop: true, callback: () => this.fire() }));
      }),
    );
  }

  private fire() {
    const d = this.def;
    const len = 20;
    const thick = 4;
    const x = d.col * TILE + TILE / 2 + this.dx * (TILE / 2 - len / 2 + 6);
    const y = d.row * TILE + TILE / 2 + this.dy * (TILE / 2 - len / 2 + 6);
    const shape = this.scene.add
      .rectangle(x, y, this.dx !== 0 ? len : thick, this.dx !== 0 ? thick : len, this.scene.theme.solid)
      .setDepth(4);
    this.scene.cameras.getCamera('ui')?.ignore(shape);
    this.darts.push({ shape, from: { col: d.col, row: d.row } });
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (!this.darts.length) return;
    const step = this.def.speed * TILE * (this.scene.game.loop.delta / 1000);
    const keep: Dart[] = [];
    for (const dart of this.darts) {
      const s = dart.shape;
      s.x += this.dx * step;
      s.y += this.dy * step;
      // The tip of the dart: stop at the first solid block that isn't the turret's own.
      const tipX = s.x + (this.dx * s.width) / 2;
      const tipY = s.y + (this.dy * s.height) / 2;
      const col = Math.floor(tipX / TILE);
      const row = Math.floor(tipY / TILE);
      const own = col === dart.from.col && row === dart.from.row;
      const gone = tipX < -40 || tipY < -40 || tipX > this.scene.physics.world.bounds.width + 40 || tipY > this.scene.levelRows * TILE + 40;
      if ((!own && this.scene.isSolid(col, row)) || gone) {
        if (!gone) this.scene.puff(tipX, tipY, 4);
        s.destroy();
        continue;
      }
      if (alive && Phaser.Geom.Intersects.RectangleToRectangle(s.getBounds(), playerBounds)) this.scene.killPlayer();
      keep.push(dart);
    }
    this.darts = keep;
  }

  protected onReset() {
    for (const t of this.timers) t.remove();
    this.timers = [];
    for (const d of this.darts) d.shape.destroy();
    this.darts = [];
    if (!this.def.zone) this.trigger();
  }
}
