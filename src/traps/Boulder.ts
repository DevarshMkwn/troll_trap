import Phaser from 'phaser';
import { TEX_RES as R, SPRITE_SCALE, TILE } from '../constants';
import type { BoulderDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/**
 * A big rolling ball. Appears, rolls along the ground (and drops into pits), smashes against
 * walls. With `every`, more keep coming. Jump over it.
 */
export class Boulder extends Trap<BoulderDef> {
  private group: Phaser.Physics.Arcade.Group;
  private timer?: Phaser.Time.TimerEvent;
  private readonly r: number;
  private readonly key: string;

  constructor(scene: GameScene, def: BoulderDef) {
    super(scene, def);
    this.defaultSay = 'RUN';
    this.r = def.radius ?? 22;
    this.key = `boulder${this.r}`;
    if (!scene.textures.exists(this.key)) {
      // White art (tinted per level), drawn big and shown scaled down so it stays sharp.
      const s = this.r * R;
      const g = scene.make.graphics({}, false);
      g.fillStyle(0xffffff).fillCircle(s, s, s);
      g.fillStyle(0x000000, 0.28);
      g.fillCircle(s * 0.55, s * 0.6, s * 0.18).fillCircle(s * 1.35, s * 0.8, s * 0.13);
      g.fillCircle(s * 1.0, s * 1.4, s * 0.2).fillCircle(s * 0.5, s * 1.25, s * 0.1);
      g.generateTexture(this.key, s * 2, s * 2);
      g.destroy();
    }
    this.group = scene.physics.add.group();
    scene.physics.add.collider(this.group, scene.blocks);
    scene.physics.add.overlap(scene.player, this.group, () => scene.killPlayer());
    if (!def.zone && !def.manual) scene.time.delayedCall(0, () => this.trigger());
  }

  protected onTrigger() {
    this.spawn();
    if (this.def.every) this.timer = this.scene.time.addEvent({ delay: this.def.every, loop: true, callback: () => this.spawn() });
  }

  private spawn() {
    const d = this.def;
    // Never drop one right on top of the player (e.g. walking past the spot it comes from).
    const p = this.scene.player;
    const sx = d.col * TILE + TILE / 2;
    const sy = d.row * TILE + TILE / 2;
    if (Math.abs(p.x - sx) < this.r + 3 * TILE && Math.abs(p.y - sy) < this.r + 3 * TILE) return;
    const b = this.group.create(sx, sy, this.key) as Phaser.Physics.Arcade.Image;
    b.setScale(SPRITE_SCALE).setTint(this.scene.theme.solid).setDepth(4);
    const body = b.body as Phaser.Physics.Arcade.Body;
    // A slightly smaller circle than the art, so near-misses feel fair.
    const s = this.r * R;
    body.setCircle(s * 0.85, s * 0.15, s * 0.15);
    body.setMaxVelocity(2000, 900);
    b.setData('dir', d.dir === 'left' ? -1 : 1);
    this.scene.cameras.getCamera('ui')?.ignore(b);
  }

  update() {
    const dt = this.scene.game.loop.delta / 1000;
    const worldH = this.scene.levelRows * TILE;
    const worldW = this.scene.physics.world.bounds.width;
    for (const obj of [...this.group.getChildren()]) {
      const b = obj as Phaser.Physics.Arcade.Image;
      const body = b.body as Phaser.Physics.Arcade.Body;
      const dir = b.getData('dir') as number;
      // Smashed into a wall (or fell out of the world): gone.
      const out = b.y > worldH + 60 || b.x < -80 || b.x > worldW + 80;
      if (out || (dir < 0 && body.blocked.left) || (dir > 0 && body.blocked.right)) {
        if (!out) this.scene.puff(b.x, b.y, 14);
        b.destroy();
        continue;
      }
      body.setVelocityX(dir * this.def.speed * TILE);
      b.rotation += (dir * this.def.speed * TILE * dt) / this.r;
    }
  }

  protected onReset() {
    this.timer?.remove();
    this.timer = undefined;
    this.group.clear(true, true);
    if (!this.def.zone && !this.def.manual) this.trigger();
  }
}
