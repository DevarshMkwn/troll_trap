import Phaser from 'phaser';
import { platform } from '../platform';

/** iPhone / iPod (and iPads posing as Macs). Their browsers can't make a page fullscreen. */
const IS_IOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Already running from the home screen (no browser bars). */
function isStandalone() {
  return (navigator as Navigator & { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
}

/**
 * Fullscreen toggle for the web / itch.io builds. Portals like CrazyGames have their own
 * fullscreen button (and forbid games adding one), so it never shows there.
 * On iPhone no browser can go fullscreen, so the button explains "Add to Home Screen" instead.
 */
export function addFullscreenButton(scene: Phaser.Scene, x: number, y: number, color: number) {
  if (platform.name !== 'web') return undefined;
  const native = scene.scale.fullscreen.available;
  const iosTip = !native && IS_IOS && !isStandalone();
  if (!native && !iosTip) return undefined;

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
    if (iosTip) {
      showHomeScreenTip();
      return;
    }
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

/** A plain HTML card (above the game canvas) explaining how to play fullscreen on iPhone. */
function showHomeScreenTip() {
  if (document.getElementById('fs-tip')) return;
  const tip = document.createElement('div');
  tip.id = 'fs-tip';
  tip.style.cssText =
    'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);z-index:10;font-family:"Segoe UI",Helvetica,Arial,sans-serif;';
  tip.innerHTML = `
    <div style="background:#fff;color:#1d1f27;border-radius:14px;padding:20px 24px;max-width:340px;text-align:center;line-height:1.45">
      <div style="font-size:19px;font-weight:700;margin-bottom:8px">Play fullscreen on iPhone</div>
      <div style="font-size:15px">iPhone browsers can't go fullscreen.<br>Tap <b>Share</b> <span style="font-size:17px">&#x2191;&#xFE0E;</span> then
        <b>Add to Home Screen</b>, and open Troll Trap from its icon.</div>
      <div style="font-size:14px;margin-top:14px;opacity:.6">Tap anywhere to close</div>
    </div>`;
  const close = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    tip.remove();
  };
  tip.addEventListener('pointerup', close);
  tip.addEventListener('touchend', close);
  document.body.appendChild(tip);
}
