import type { TrapDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Crusher } from './Crusher';
import { DoorPatrol } from './DoorPatrol';
import { FakeWin } from './FakeWin';
import { Gravity } from './Gravity';
import { HomingSaw } from './HomingSaw';
import { Wind } from './Wind';
import { FallingSpikes } from './FallingSpikes';
import { HiddenBlock } from './HiddenBlock';
import { LightsOut } from './LightsOut';
import { RisingSpikes } from './RisingSpikes';
import { ReverseControls } from './ReverseControls';
import { SpikeWall } from './SpikeWall';
import { Spring } from './Spring';
import { FakeDoor } from './FakeDoor';
import { Platform } from './Platform';
import { FallingFloor } from './FallingFloor';
import { PopSpikes } from './PopSpikes';
import { RunawayDoor } from './RunawayDoor';
import { RunningSpikes } from './RunningSpikes';
import { Saw } from './Saw';
import { Arrows } from './Arrows';
import { BlinkBlocks } from './BlinkBlocks';
import { Checkpoint } from './Checkpoint';
import { Portal } from './Portal';
import { FlipGravity, FlipScreen, Zoom } from './ScreenTricks';
import { Laser } from './Laser';
import { Boulder } from './Boulder';
import { Dizzy, Ice, Invisible, Lag, Speed } from './Effects';
import type { Trap } from './Trap';

export function createTrap(scene: GameScene, def: TrapDef): Trap {
  switch (def.type) {
    case 'laser':
      return new Laser(scene, def);
    case 'boulder':
      return new Boulder(scene, def);
    case 'invisible':
      return new Invisible(scene, def);
    case 'lag':
      return new Lag(scene, def);
    case 'dizzy':
      return new Dizzy(scene, def);
    case 'speed':
      return new Speed(scene, def);
    case 'ice':
      return new Ice(scene, def);
    case 'checkpoint':
      return new Checkpoint(scene, def);
    case 'arrows':
      return new Arrows(scene, def);
    case 'blinkBlocks':
      return new BlinkBlocks(scene, def);
    case 'flipScreen':
      return new FlipScreen(scene, def);
    case 'portal':
      return new Portal(scene, def);
    case 'flipGravity':
      return new FlipGravity(scene, def);
    case 'zoom':
      return new Zoom(scene, def);
    case 'fallingFloor':
      return new FallingFloor(scene, def);
    case 'popSpikes':
      return new PopSpikes(scene, def);
    case 'runawayDoor':
      return new RunawayDoor(scene, def);
    case 'crusher':
      return new Crusher(scene, def);
    case 'saw':
      return new Saw(scene, def);
    case 'fakeDoor':
      return new FakeDoor(scene, def);
    case 'platform':
      return new Platform(scene, def);
    case 'runningSpikes':
      return new RunningSpikes(scene, def);
    case 'fallingSpikes':
      return new FallingSpikes(scene, def);
    case 'hiddenBlock':
      return new HiddenBlock(scene, def);
    case 'spring':
      return new Spring(scene, def);
    case 'reverseControls':
      return new ReverseControls(scene, def);
    case 'spikeWall':
      return new SpikeWall(scene, def);
    case 'risingSpikes':
    case 'crushingCeiling':
      return new RisingSpikes(scene, def);
    case 'gravity':
      return new Gravity(scene, def);
    case 'wind':
      return new Wind(scene, def);
    case 'homingSaw':
      return new HomingSaw(scene, def);
    case 'doorPatrol':
      return new DoorPatrol(scene, def);
    case 'fakeWin':
      return new FakeWin(scene, def);
    case 'lightsOut':
      return new LightsOut(scene, def);
  }
}
