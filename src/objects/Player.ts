import Phaser from 'phaser';
import { TEX_RES as R, SPRITE_SCALE } from '../constants';
import type { InputState } from '../input/InputState';

// Movement feel — tweak these to change how the game controls.
const RUN_SPEED = 260;
const ACCEL_GROUND = 2600;
const ACCEL_AIR = 1700;
const DECEL_GROUND = 3200;
const DECEL_AIR = 900;
const JUMP_VELOCITY = 560;
const JUMP_CUT = 0.45; // releasing jump early multiplies upward speed by this
const COYOTE_MS = 90; // can still jump this long after walking off a ledge
const BUFFER_MS = 110; // jump pressed this long before landing still counts
const MAX_FALL = 900;
const RUN = ['run0', 'run1', 'run2', 'run1'];

function approach(value: number, target: number, step: number) {
  return value < target ? Math.min(value + step, target) : Math.max(value - step, target);
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  private lastGrounded = -1000;
  private lastJumpPress = -1000;
  private jumpCut = false;
  private now = 0;
  /** While launched by a spring: not grounded, no jump cut. */
  private launchUntil = -1000;
  /** Sideways launches ignore left/right for a moment so the fling actually happens. */
  private lockUntil = -1000;
  /** Sideways push from wind (px/s), set by the scene every frame. */
  wind = 0;
  private appliedWind = 0;
  /** Gravity points up (flipGravity trap): the ceiling is the floor. */
  private flipped = false;
  /** Running speed multiplier (speed trap). */
  speedFactor = 1;
  /** Grip on the ground: 1 = normal, small = ice (ice trap). */
  grip = 1;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player', 'idle');
    this.setScale(SPRITE_SCALE);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    // Hitbox: 22x26 inside the 24x28 sprite, bottom-aligned and centered (so flipping is safe).
    this.arcadeBody.setSize(22 * R, 26 * R).setOffset(1 * R, 2 * R);
    this.setCollideWorldBounds(true);
    this.setMaxVelocity(2000, MAX_FALL);
    this.setDepth(5);
  }

  get arcadeBody() {
    return this.body as Phaser.Physics.Arcade.Body;
  }

  tick(input: InputState, time: number, dtSec: number) {
    const body = this.arcadeBody;
    this.now = time;
    // touching.down covers standing on moving/dynamic tiles (falling floor)
    const onSurface = this.flipped ? body.blocked.up || body.touching.up : body.blocked.down || body.touching.down;
    const grounded = time >= this.launchUntil && onSurface;
    const up = this.flipped ? -1 : 1; // multiply "upward" velocities by this
    if (grounded) {
      this.lastGrounded = time;
      this.jumpCut = false;
    }
    if (input.jumpPressed) this.lastJumpPress = time;

    // Horizontal movement with acceleration
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    // Work with the cat's own speed; the wind is added on top at the end.
    let vx = body.velocity.x - this.appliedWind;
    if (time < this.lockUntil) {
      // flung by a spring: keep the launch speed
    } else if (dir !== 0) {
      const turning = vx !== 0 && Math.sign(vx) !== dir;
      const accel = (grounded ? ACCEL_GROUND * this.grip : ACCEL_AIR) * (turning ? 1.6 : 1);
      vx = approach(vx, dir * RUN_SPEED * this.speedFactor, accel * dtSec);
      this.setFlipX(dir < 0);
    } else {
      vx = approach(vx, 0, (grounded ? DECEL_GROUND * this.grip : DECEL_AIR) * dtSec);
    }
    body.setVelocityX(vx + this.wind);
    this.appliedWind = this.wind;

    // Jump (with coyote time + jump buffer)
    if (time - this.lastJumpPress <= BUFFER_MS && time - this.lastGrounded <= COYOTE_MS) {
      body.setVelocityY(-JUMP_VELOCITY * up);
      this.lastJumpPress = -1000;
      this.lastGrounded = -1000;
      this.jumpCut = false;
    }

    // Pixel animation: no rotation, just frames
    if (!grounded) this.setFrame(body.velocity.y * up < 0 ? 'jump' : 'fall');
    else if (Math.abs(vx) > 20) this.setFrame(RUN[Math.floor(time / 80) % RUN.length]);
    else this.setFrame('idle');

    // Variable jump height: let go early = short hop
    if (!input.jumpHeld && !this.jumpCut && body.velocity.y * up < -150) {
      body.setVelocityY(body.velocity.y * JUMP_CUT);
      this.jumpCut = true;
    }
  }

  /** Fling the player (springs). Velocities in px/s; negative y is up. */
  launch(vx: number, vy: number, lockMs = 350) {
    this.arcadeBody.setVelocity(vx, this.flipped ? -vy : vy);
    this.jumpCut = true;
    this.lastGrounded = -1000;
    this.lastJumpPress = -1000;
    this.launchUntil = this.now + 150;
    this.lockUntil = vx !== 0 ? this.now + lockMs : -1000;
    if (vx !== 0) this.setFlipX(vx < 0);
  }

  /** Walk on the ceiling (true) or the floor (false). */
  setFlipped(flipped: boolean) {
    this.flipped = flipped;
    this.setFlipY(flipped);
    // Keep the hitbox against the surface the cat stands on.
    this.arcadeBody.setOffset(1 * R, flipped ? 0 : 2 * R);
  }

  respawn(x: number, y: number) {
    this.setFlipped(false);
    this.launchUntil = -1000;
    this.lockUntil = -1000;
    this.appliedWind = 0;
    this.lastGrounded = -1000;
    this.lastJumpPress = -1000;
    this.setFlipX(false);
    this.setFrame('idle');
    this.setVisible(true);
    this.arcadeBody.enable = true;
    this.arcadeBody.reset(x, y);
  }

  kill() {
    this.setVisible(false);
    this.arcadeBody.stop();
    this.arcadeBody.enable = false;
  }
}
