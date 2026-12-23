/**
 * Everything that differs between where the game is published.
 *
 *   npm run build              -> 'web'         (GitHub Pages, itch.io): no ads, optional tip link
 *   npm run build:crazygames   -> 'crazygames'  CrazyGames SDK: gameplay events, midgame + rewarded ads
 *
 * The rest of the game only talks to `platform`, never to an SDK directly.
 */

type Name = 'web' | 'crazygames';

interface CrazySdk {
  init(): Promise<void>;
  game: { gameplayStart(): void; gameplayStop(): void; loadingStart(): void; loadingStop(): void };
  ad: {
    requestAd(
      type: 'midgame' | 'rewarded',
      callbacks: { adStarted?: () => void; adFinished?: () => void; adError?: (e: unknown) => void },
    ): void;
  };
}

declare global {
  interface Window {
    CrazyGames?: { SDK: CrazySdk };
  }
}

const NAME: Name = import.meta.env.VITE_PLATFORM === 'crazygames' ? 'crazygames' : 'web';
const TIP_URL: string = import.meta.env.VITE_TIP_URL ?? '';

let sdk: CrazySdk | undefined;
let playing = false;
/** Called while an ad is on screen: the game must pause (and would mute, if it had sound). */
let onAdPause: (paused: boolean) => void = () => {};

function loadScript(src: string, timeoutMs: number) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    const timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
    s.onload = () => (clearTimeout(timer), resolve());
    s.onerror = () => (clearTimeout(timer), reject(new Error('load failed')));
    document.head.appendChild(s);
  });
}

function showAd(type: 'midgame' | 'rewarded') {
  return new Promise<boolean>((resolve) => {
    if (!sdk) return resolve(false);
    let paused = false;
    const done = (ok: boolean) => {
      if (paused) onAdPause(false);
      resolve(ok);
    };
    try {
      sdk.ad.requestAd(type, {
        adStarted: () => {
          paused = true;
          onAdPause(true);
        },
        adFinished: () => done(true),
        // Not filled, ad blocker, cooldown, ads off during Basic Launch... the game just carries on.
        adError: () => done(false),
      });
    } catch {
      done(false);
    }
  });
}

export const platform = {
  name: NAME,

  /** Load and start the SDK (if any). Never throws and never blocks the game for long. */
  async init() {
    if (NAME !== 'crazygames') return;
    try {
      await loadScript('https://sdk.crazygames.com/crazygames-sdk-v3.js', 6000);
      await window.CrazyGames!.SDK.init();
      sdk = window.CrazyGames!.SDK;
    } catch {
      sdk = undefined; // blocked or offline: play without the SDK
    }
  },

  /** True when this build can show ads at all (the SDK still decides if one is available). */
  get hasAds() {
    return !!sdk;
  },

  /** A "support the developer" link, only outside the portals (CrazyGames forbids promoting other sites). */
  get tipUrl() {
    return NAME === 'web' ? TIP_URL : '';
  },

  setAdPauseHandler(fn: (paused: boolean) => void) {
    onAdPause = fn;
  },

  /** The player is now actively playing (level start, resume). */
  gameplayStart() {
    if (playing) return;
    playing = true;
    sdk?.game.gameplayStart();
  },

  /** The player stopped playing (level end, pause screen, menu). */
  gameplayStop() {
    if (!playing) return;
    playing = false;
    sdk?.game.gameplayStop();
  },

  loadingStart() {
    sdk?.game.loadingStart();
  },

  loadingStop() {
    sdk?.game.loadingStop();
  },

  /** Ad between levels. Resolves when it is over (or there was none). The portal paces these itself. */
  async midgame() {
    await showAd('midgame');
  },

  /** Rewarded ad the player chose to watch. True only if they watched it to the end. */
  rewarded() {
    return showAd('rewarded');
  },
};
