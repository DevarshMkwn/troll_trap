import Phaser from 'phaser';
import { platform } from '../platform';

/**
 * Fullscreen toggle for the web / itch.io builds. Portals like CrazyGames have their own
 * fullscreen button (and forbid games adding one), so it never shows there.
 * Also hidden where the browser can't do it (e.g. iPhone Safari).
 */
export function addFullscreenButton(scene: Phaser.Scene, x: number, y: number, color: number) {
  if (platform.name !== 'web' || !scene.scale.fullscreen.available) return undefined;

  const g = scene.add.graphics();
  const draw = () => {
    const inward = scene.scale.isFullscreen;
    const s = 10; // half size
    const l = 6; // corner arm length
    g.clear().lineStyle(3, color);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      // Corner brackets pointing out (go fullscreen) or in (leave it).
      const cx = inward ? sx * (s - l) : sx * s;
      const cy = inward ? sy * (s - l) : sy * s;
      const dx = inward ? sx * l : -sx * l;
      const dy = inward ? sy * l : -sy * l;
      g.lineBetween(cx, cy, cx + dx, cy).lineBetween(cx, cy, cx, cy + dy);
    }
  };
  draw();

  const btn = scene.add.container(x, y, [g]).setSize(32, 32).setDepth(55);
  btn.setInteractive({ useHandCursor: true });
  btn.on('pointerover', () => btn.setScale(1.1));
  btn.on('pointerout', () => btn.setScale(1));
  btn.on('pointerup', () => {
    if (scene.scale.isFullscreen) {
      scene.scale.stopFullscreen();
      return;
    }
    scene.scale.startFullscreen();
    // Phones: stay sideways while in fullscreen (ignored where not supported).
    const orientation = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    orientation.lock?.('landscape').catch(() => {});
  });
  scene.scale.on('enterfullscreen', draw);
  scene.scale.on('leavefullscreen', draw);
  scene.events.once('shutdown', () => {
    scene.scale.off('enterfullscreen', draw);
    scene.scale.off('leavefullscreen', draw);
  });
  return btn;
}
