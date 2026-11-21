import { Type } from '@angular/core';
import { BubblePopToy } from './bubble-pop/bubble-pop.toy';
import { RageSmashToy } from './rage-smash/rage-smash.toy';
import { ComplimentRouletteToy } from './compliment-roulette/compliment-roulette.toy';
import { ColorSpillToy } from './color-spill/color-spill.toy';
import { MoodMeterToy } from './mood-meter/mood-meter.toy';
import { CatChaosToy } from './cat-chaos/cat-chaos.toy';
import { DrawDoodleToy } from './draw-doodle/draw-doodle.toy';
import { OddOneToy } from './odd-one/odd-one.toy';
import { FactBlastToy } from './fact-blast/fact-blast.toy';
import { DecisionDoomToy } from './decision-doom/decision-doom.toy';
import { FidgetOrbToy } from './fidget-orb/fidget-orb.toy';
import { EmojiStormToy } from './emoji-storm/emoji-storm.toy';
import { TypingDashToy } from './typing-dash/typing-dash.toy';
import { PixelPetToy } from './pixel-pet/pixel-pet.toy';
import { SoundPadToy } from './sound-pad/sound-pad.toy';
import { MazeMinuteToy } from './maze-minute/maze-minute.toy';
import { FocusTimerToy } from './focus-timer/focus-timer.toy';
import { ScratchPadToy } from './scratch-pad/scratch-pad.toy';
import { NamePickerToy } from './name-picker/name-picker.toy';
import { PasswordForgeToy } from './password-forge/password-forge.toy';
import { UnitLabToy } from './unit-lab/unit-lab.toy';
import { CoinFlipToy } from './coin-flip/coin-flip.toy';
import { MemoryGridToy } from './memory-grid/memory-grid.toy';
import { ReactionLabToy } from './reaction-lab/reaction-lab.toy';

export const TOY_COMPONENT_MAP: Record<string, Type<unknown>> = {
  'bubble-pop': BubblePopToy,
  'rage-smash': RageSmashToy,
  'compliment-roulette': ComplimentRouletteToy,
  'color-spill': ColorSpillToy,
  'mood-meter': MoodMeterToy,
  'cat-chaos': CatChaosToy,
  'draw-doodle': DrawDoodleToy,
  'odd-one': OddOneToy,
  'fact-blast': FactBlastToy,
  'decision-doom': DecisionDoomToy,
  'fidget-orb': FidgetOrbToy,
  'emoji-storm': EmojiStormToy,
  'typing-dash': TypingDashToy,
  'pixel-pet': PixelPetToy,
  'sound-pad': SoundPadToy,
  'maze-minute': MazeMinuteToy,
  'focus-timer': FocusTimerToy,
  'scratch-pad': ScratchPadToy,
  'name-picker': NamePickerToy,
  'password-forge': PasswordForgeToy,
  'unit-lab': UnitLabToy,
  'coin-flip': CoinFlipToy,
  'memory-grid': MemoryGridToy,
  'reaction-lab': ReactionLabToy,
};
