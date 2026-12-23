import Phaser from 'phaser';
import { CONTROLS_H, view } from '../constants';

interface Button {
  x: number;
  y: number;
  r: number;
}

/** On-screen buttons for phones. Supports holding a direction and jumping at the same time. */
export class TouchControls {
  left = false;
  right = false;
  jump = false;
  readonly enabled: boolean;

  // In the strip along the bottom of the screen (phones), so the buttons never cover the level.
  // Positions are set by layout() for the current screen shape.
  private leftBtn: Button = { x: 0, y: 0, r: 48 };
  private rightBtn: Button = { x: 0, y: 0, r: 48 };
  private jumpBtn: Button = { x: 0, y: 0, r: 50 };
  private icons = new Map<Button, Phaser.GameObjects.Graphics>();
  /** Other buttons in the strip (menu, fullscreen): touching them must not count as a jump. */
  readonly exclude: Button[] = [];
  private kinds = new Map<Button, 'left' | 'right' | 'up'>();

  /** Display objects (so the game can put them on the fixed UI camera). */
  get objects() {
    return [...this.icons.values()];
  }

  constructor(private scene: Phaser.Scene) {
    this.enabled = scene.sys.game.device.input.touch && CONTROLS_H > 0;
    if (!this.enabled) return;

    for (const [btn, kind] of [[this.leftBtn, 'left'], [this.rightBtn, 'right'], [this.jumpBtn, 'up']] as const) {
      this.icons.set(btn, scene.add.graphics().setDepth(100));
      this.kinds.set(btn, kind);
    }
    this.layout();
  }

  /** Put the buttons in the bottom corners of the screen (call again when the screen changes). */
  layout() {
    if (!this.enabled) return;
    const y = view.h - CONTROLS_H / 2;
    Object.assign(this.leftBtn, { x: 78, y });
    Object.assign(this.rightBtn, { x: 196, y });
    Object.assign(this.jumpBtn, { x: view.w - 90, y });
    // Vector shapes (not images) so they're always sharp. Light buttons on the dark strip.
    for (const [btn, g] of this.icons) {
      const { x, r } = btn;
      g.clear();
      g.fillStyle(0xffffff, 0.14).fillCircle(x, y, r);
      g.lineStyle(2, 0xffffff, 0.35).strokeCircle(x, y, r);
      g.fillStyle(0xffffff, 0.85);
      const s = r * 0.38;
      const icon = this.kinds.get(btn);
      if (icon === 'left') g.fillTriangle(x - s, y, x + s * 0.7, y - s, x + s * 0.7, y + s);
      if (icon === 'right') g.fillTriangle(x + s, y, x - s * 0.7, y - s, x - s * 0.7, y + s);
      if (icon === 'up') g.fillTriangle(x, y - s, x - s, y + s * 0.7, x + s, y + s * 0.7);
    }
  }

  update() {
    this.left = this.right = this.jump = false;
    if (!this.enabled) return;
    const cam = this.scene.cameras.getCamera('ui') ?? this.scene.cameras.main;
    for (const p of this.scene.input.manager.pointers) {
      if (!p.isDown) continue;
      const w = cam.getWorldPoint(p.x, p.y); // screen pixels -> world coordinates
      if (this.hit(w, this.leftBtn)) this.left = true;
      else if (this.hit(w, this.rightBtn)) this.right = true;
      else if (this.exclude.some((b) => this.hit(w, b))) continue;
      else if (w.x > view.w / 2 && w.y > 70) this.jump = true; // right half = jump (top strip is for the HUD buttons)
    }
    for (const [btn, g] of this.icons) {
      const pressed = (btn === this.leftBtn && this.left) || (btn === this.rightBtn && this.right) || (btn === this.jumpBtn && this.jump);
      g.setAlpha(pressed ? 1 : 0.6);
    }
  }

  // Generous hit areas (1.4x radius) so thumbs don't miss.
  private hit(p: { x: number; y: number }, b: Button) {
    return Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) <= b.r * 1.4;
  }
}
