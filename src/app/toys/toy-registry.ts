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
import { Twenty48Toy } from './twenty48/twenty48.toy';
import { DailyWordToy } from './daily-word/daily-word.toy';
import { MinesweeperToy } from './minesweeper/minesweeper.toy';
import { MiniSudokuToy } from './mini-sudoku/mini-sudoku.toy';
import { SnakeToy } from './snake/snake.toy';
import { BrickBreakerToy } from './brick-breaker/brick-breaker.toy';
import { SimonToy } from './simon/simon.toy';
import { TicTacToeToy } from './tic-tac-toe/tic-tac-toe.toy';
import { HangmanToy } from './hangman/hangman.toy';
import { WordScrambleToy } from './word-scramble/word-scramble.toy';
import { SlideTilesToy } from './slide-tiles/slide-tiles.toy';
import { LightsOutToy } from './lights-out/lights-out.toy';
import { ColorSortToy } from './color-sort/color-sort.toy';
import { DeskClickerToy } from './desk-clicker/desk-clicker.toy';
import { MoleMashToy } from './mole-mash/mole-mash.toy';
import { BubbleWrapToy } from './bubble-wrap/bubble-wrap.toy';
import { TriviaBiteToy } from './trivia-bite/trivia-bite.toy';
import { DiceTrayToy } from './dice-tray/dice-tray.toy';
import { HigherLowerToy } from './higher-lower/higher-lower.toy';
import { NonogramToy } from './nonogram/nonogram.toy';
import { FourInRowToy } from './four-in-row/four-in-row.toy';
import { WordGroupsToy } from './word-groups/word-groups.toy';
import { WordLadderToy } from './word-ladder/word-ladder.toy';
import { StackTowerToy } from './stack-tower/stack-tower.toy';
import { TargetTapToy } from './target-tap/target-tap.toy';
import { BlockFitToy } from './block-fit/block-fit.toy';
import { PipeLinkToy } from './pipe-link/pipe-link.toy';
import { DeskCafeToy } from './desk-cafe/desk-cafe.toy';
import { ColorLabToy } from './color-lab/color-lab.toy';
import { TextLabToy } from './text-lab/text-lab.toy';
import { CalcTapeToy } from './calc-tape/calc-tape.toy';
import { WorldClocksToy } from './world-clocks/world-clocks.toy';
import { SpinWheelToy } from './spin-wheel/spin-wheel.toy';
import { BoxBreatheToy } from './box-breathe/box-breathe.toy';
import { ZenSandToy } from './zen-sand/zen-sand.toy';
import { AmbientMixerToy } from './ambient-mixer/ambient-mixer.toy';
import { TinyAlchemyToy } from './tiny-alchemy/tiny-alchemy.toy';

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
  twenty48: Twenty48Toy,
  'daily-word': DailyWordToy,
  minesweeper: MinesweeperToy,
  'mini-sudoku': MiniSudokuToy,
  snake: SnakeToy,
  'brick-breaker': BrickBreakerToy,
  simon: SimonToy,
  'tic-tac-toe': TicTacToeToy,
  hangman: HangmanToy,
  'word-scramble': WordScrambleToy,
  'slide-tiles': SlideTilesToy,
  'lights-out': LightsOutToy,
  'color-sort': ColorSortToy,
  'desk-clicker': DeskClickerToy,
  'mole-mash': MoleMashToy,
  'bubble-wrap': BubbleWrapToy,
  'trivia-bite': TriviaBiteToy,
  'dice-tray': DiceTrayToy,
  'higher-lower': HigherLowerToy,
  nonogram: NonogramToy,
  'four-in-row': FourInRowToy,
  'word-groups': WordGroupsToy,
  'word-ladder': WordLadderToy,
  'stack-tower': StackTowerToy,
  'target-tap': TargetTapToy,
  'block-fit': BlockFitToy,
  'pipe-link': PipeLinkToy,
  'desk-cafe': DeskCafeToy,
  'color-lab': ColorLabToy,
  'text-lab': TextLabToy,
  'calc-tape': CalcTapeToy,
  'world-clocks': WorldClocksToy,
  'spin-wheel': SpinWheelToy,
  'box-breathe': BoxBreatheToy,
  'zen-sand': ZenSandToy,
  'ambient-mixer': AmbientMixerToy,
  'tiny-alchemy': TinyAlchemyToy,
};
