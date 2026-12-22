import Phaser from 'phaser';
import { TEX_RES as R } from '../constants';

const PIXEL = 2; // world pixels per art pixel
const PLAYER_W = 24;
const PLAYER_H = 28;
const PIXEL_COLORS: Record<string, number> = { K: 0x15161c, W: 0xffffff };

const HEAD = ['....KKKK....', '...KKKKKK...', '...KKKKWK...', '...KKKKKK...', '....KKKK....'];

/** Frame names in strip order. Each frame is 12x14 art pixels, facing right. */
export const PLAYER_FRAME_NAMES = ['idle', 'run0', 'run1', 'run2', 'jump', 'fall'] as const;
const PLAYER_FRAMES: string[][] = [
  // idle
  [...HEAD, '.....KK.....', '...KKKKKK...', '..KKKKKKKK..', '..K.KKKK.K..', '..K.KKKK.K..', '....KKKK....', '....KK.KK...', '....KK.KK...', '...KKK.KKK..'],
  // run0: stride, front arm forward
  [...HEAD, '.....KK.....', '....KKKKK.K.', '...KKKKKKKK.', '..KK.KKKK...', '..K..KKKK...', '.....KKKK...', '....KK..KK..', '...KK....KK.', '..KK......K.'],
  // run1: legs passing
  [...HEAD, '.....KK.....', '....KKKKK...', '....KKKKKK..', '....KKKKK...', '....KKKK....', '....KKKK....', '.....KKK....', '.....KK.K...', '.....KK.KK..'],
  // run2: stride, other arm forward
  [...HEAD, '.....KK.....', '..K.KKKKK...', '..KKKKKKKK..', '....KKKK.KK.', '....KKKK..K.', '....KKKK....', '...KK..KK...', '..KK....KK..', '..K......KK.'],
  // jump: arms out, knees tucked
  [...HEAD, '.K...KK...K.', '.KKKKKKKKKK.', '.....KKKK...', '.....KKKK...', '.....KKKK...', '....KKKKK...', '...KK...KK..', '...K.....KK.', '..........K.'],
  // fall: arms up
  ['....KKKK....', '.K.KKKKKK.K.', '.K.KKKKWK.K.', '.KKKKKKKKKK.', '....KKKK....', '.....KK.....', '....KKKK....', '....KKKK....', '....KKKK....', '....KKKK....', '....KK.KK...', '...KK...KK..', '...K.....K..', '...K.....K..'],
];


/**
 * Generates all placeholder art in code (no image files yet).
 * Everything is drawn R times larger than its in-game size so it stays crisp when zoomed.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    const g = this.make.graphics({}, false);
    const done = (key: string, w: number, h: number) => {
      g.generateTexture(key, w * R, h * R);
      g.clear();
    };

    // Player: chunky pixel-art runner (12x14 art pixels, 2 world px each = 24x28).
    // One strip of frames; the hitbox is the 22x26 middle, so flipping is safe.
    {
      const P = PIXEL * R;
      PLAYER_FRAMES.forEach((rows, f) => {
        const ox = f * PLAYER_W * R;
        rows.forEach((line, y) =>
          [...line].forEach((ch, x) => {
            const color = PIXEL_COLORS[ch];
            if (color !== undefined) g.fillStyle(color).fillRect(ox + x * P, y * P, P, P);
          }),
        );
      });
    }
    done('player', PLAYER_W * PLAYER_FRAMES.length, PLAYER_H);
    {
      const tex = this.textures.get('player');
      PLAYER_FRAME_NAMES.forEach((name, f) => tex.add(name, 0, f * PLAYER_W * R, 0, PLAYER_W * R, PLAYER_H * R));
      tex.setFilter(Phaser.Textures.FilterMode.NEAREST); // keep the pixels hard-edged
    }

    // Spike: WHITE so each level can tint it to its wall colour (traps blend in)
    g.fillStyle(0xffffff);
    g.fillTriangle(0, 20 * R, 8 * R, 0, 16 * R, 20 * R);
    g.fillTriangle(16 * R, 20 * R, 24 * R, 0, 32 * R, 20 * R);
    done('spike', 32, 20);

    // Door: flat arch — dark frame, cream inside (looks right on every theme)
    g.fillStyle(0x23232e).fillRoundedRect(0, 0, 32 * R, 48 * R, { tl: 16 * R, tr: 16 * R, bl: 0, br: 0 });
    g.fillStyle(0xfff6e4).fillRoundedRect(5 * R, 5 * R, 22 * R, 43 * R, { tl: 11 * R, tr: 11 * R, bl: 0, br: 0 });
    done('door', 32, 48);

    // Chakra / saw blade: WHITE silhouette with teeth and a hole, tinted per level
    {
      const c = 24 * R;
      g.fillStyle(0xffffff);
      const teeth = 12;
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        const b = a + (Math.PI * 2) / teeth;
        g.fillTriangle(
          c + Math.cos(a) * 17 * R, c + Math.sin(a) * 17 * R,
          c + Math.cos(a) * 24 * R, c + Math.sin(a) * 24 * R,
          c + Math.cos(b) * 17 * R, c + Math.sin(b) * 17 * R,
        );
      }
      g.fillCircle(c, c, 18 * R);
    }
    done('saw', 48, 48);

    // Lights-out sheet: white (tinted per level) with a soft see-through hole in the middle.
    {
      const tex = this.textures.createCanvas('dark', 256, 256)!;
      const ctx = tex.getContext();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 256, 256);
      ctx.globalCompositeOperation = 'destination-out';
      const grad = ctx.createRadialGradient(128, 128, 7, 128, 128, 15);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      tex.refresh();
    }

    // Particle dot for death burst
    g.fillStyle(0xffffff).fillRect(0, 0, 6 * R, 6 * R);
    done('dot', 6, 6);
    g.destroy();

    this.scene.start('Menu');
  }
}
