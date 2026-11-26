import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'word-ladder';

const DICT = new Set([
  'ABLE', 'ACHE', 'ACID', 'AGED', 'AIDE', 'ARMY', 'ARTS', 'ATOM', 'AUNT', 'BACK', 'BAKE', 'BALD', 'BALL', 'BAND', 'BANK',
  'BARE', 'BARK', 'BARN', 'BASE', 'BATH', 'BEAD', 'BEAM', 'BEAN', 'BEAR', 'BEAT', 'BEEF', 'BEEN', 'BELL', 'BELT', 'BEND',
  'BENT', 'BEST', 'BIKE', 'BILL', 'BIND', 'BIRD', 'BITE', 'BLOW', 'BLUE', 'BOAT', 'BODY', 'BOLD', 'BOLT', 'BOND', 'BONE',
  'BOOK', 'BOOM', 'BOOT', 'BORE', 'BORN', 'BOSS', 'BOTH', 'BOWL', 'BURN', 'BUSH', 'BUSY', 'CAKE', 'CALF', 'CALL', 'CALM',
  'CAME', 'CAMP', 'CARD', 'CARE', 'CARP', 'CART', 'CASE', 'CASH', 'CAST', 'CAVE', 'CELL', 'CHAT', 'CHEF', 'CHIN', 'CHIP',
  'CITY', 'CLAD', 'CLAM', 'CLAP', 'CLAY', 'CLIP', 'CLUB', 'CLUE', 'COAL', 'COAT', 'CODE', 'COIN', 'COLD', 'COME', 'CONE',
  'COOK', 'COOL', 'COPE', 'COPY', 'CORD', 'CORE', 'CORK', 'CORN', 'COST', 'COZY', 'CRAB', 'CREW', 'CROP', 'CROW', 'CUBE',
  'CURE', 'CUTE', 'DAMP', 'DARE', 'DARK', 'DARN', 'DART', 'DASH', 'DATA', 'DATE', 'DAWN', 'DAYS', 'DEAD', 'DEAF', 'DEAL',
  'DEAR', 'DEBT', 'DECK', 'DEED', 'DEEP', 'DEER', 'DESK', 'DIAL', 'DICE', 'DIET', 'DIME', 'DINE', 'DIRE', 'DIRT', 'DISH',
  'DOCK', 'DOES', 'DOLL', 'DOME', 'DONE', 'DOOR', 'DOSE', 'DOVE', 'DOWN', 'DRAG', 'DRAW', 'DREW', 'DROP', 'DRUM', 'DUCK',
  'DUDE', 'DUEL', 'DUKE', 'DULL', 'DUMB', 'DUMP', 'DUNE', 'DUSK', 'DUST', 'DUTY', 'EACH', 'EARN', 'EASE', 'EAST', 'EASY',
  'EDGE', 'EDIT', 'ELSE', 'EVEN', 'EVER', 'EVIL', 'EXIT', 'FACE', 'FACT', 'FADE', 'FAIL', 'FAIR', 'FAKE', 'FALL', 'FAME',
  'FANG', 'FARE', 'FARM', 'FAST', 'FATE', 'FEAR', 'FEAT', 'FEED', 'FEEL', 'FEET', 'FELL', 'FELT', 'FERN', 'FILE', 'FILL',
  'FILM', 'FIND', 'FINE', 'FIRE', 'FIRM', 'FISH', 'FIST', 'FIVE', 'FLAG', 'FLAP', 'FLAT', 'FLAW', 'FLEA', 'FLED', 'FLEW',
  'FLIP', 'FLOW', 'FOAM', 'FOLD', 'FOLK', 'FOND', 'FONT', 'FOOD', 'FOOL', 'FOOT', 'FORD', 'FORE', 'FORK', 'FORM', 'FORT',
  'FOUL', 'FOUR', 'FREE', 'FROG', 'FROM', 'FUEL', 'FULL', 'FUME', 'FUND', 'FURY', 'FUSE', 'GAIN', 'GALE', 'GAME', 'GANG',
  'GATE', 'GAVE', 'GAZE', 'GEAR', 'GENE', 'GIFT', 'GIRL', 'GIVE', 'GLAD', 'GLOW', 'GLUE', 'GOAL', 'GOAT', 'GOLD', 'GOLF',
  'GONE', 'GOOD', 'GOWN', 'GRAB', 'GRAY', 'GREW', 'GRID', 'GRIM', 'GRIN', 'GRIP', 'GROW', 'GULF', 'GUST', 'HACK', 'HAIL',
  'HAIR', 'HALF', 'HALL', 'HALT', 'HAND', 'HANG', 'HARD', 'HARE', 'HARM', 'HARP', 'HATE', 'HAUL', 'HAVE', 'HAWK', 'HAZE',
  'HEAD', 'HEAL', 'HEAP', 'HEAR', 'HEAT', 'HEED', 'HEEL', 'HEIR', 'HELD', 'HELL', 'HELP', 'HERB', 'HERD', 'HERE', 'HERO',
  'HIDE', 'HIGH', 'HIKE', 'HILL', 'HINT', 'HIRE', 'HOLD', 'HOLE', 'HOLY', 'HOME', 'HOOD', 'HOOK', 'HOOP', 'HOPE', 'HORN',
  'HOSE', 'HOST', 'HOUR', 'HOWL', 'HUGE', 'HULL', 'HUNG', 'HUNT', 'HURT', 'HUSH', 'HYMN', 'IDEA', 'IDLE', 'INCH', 'INTO',
  'IRON', 'ISLE', 'ITEM', 'JADE', 'JAIL', 'JAZZ', 'JERK', 'JOIN', 'JOKE', 'JOLT', 'JUMP', 'JUNE', 'JURY', 'JUST', 'KEEN',
  'KEEP', 'KELP', 'KEPT', 'KICK', 'KIDS', 'KILL', 'KIND', 'KING', 'KISS', 'KITE', 'KNEE', 'KNEW', 'KNIT', 'KNOT', 'KNOW',
  'LACE', 'LACK', 'LADY', 'LAID', 'LAKE', 'LAMB', 'LAME', 'LAMP', 'LAND', 'LANE', 'LARK', 'LAST', 'LATE', 'LAWN', 'LAZY',
  'LEAD', 'LEAF', 'LEAK', 'LEAN', 'LEAP', 'LEFT', 'LEND', 'LENS', 'LENT', 'LESS', 'LICE', 'LICK', 'LIFE', 'LIFT', 'LIKE',
  'LIME', 'LINE', 'LINK', 'LINT', 'LION', 'LIST', 'LIVE', 'LOAD', 'LOAF', 'LOAN', 'LOCK', 'LOFT', 'LONE', 'LONG', 'LOOK',
  'LOOP', 'LORD', 'LORE', 'LOSE', 'LOSS', 'LOST', 'LOUD', 'LOVE', 'LUCK', 'LULL', 'LUMP', 'LURE', 'LURK', 'LUSH', 'MADE',
  'MAID', 'MAIL', 'MAIN', 'MAKE', 'MALE', 'MALL', 'MALT', 'MANE', 'MANY', 'MAPS', 'MARE', 'MARK', 'MARS', 'MASH', 'MASK',
  'MASS', 'MAST', 'MATE', 'MAZE', 'MEAD', 'MEAL', 'MEAN', 'MEAT', 'MEEK', 'MEET', 'MELT', 'MEMO', 'MEND', 'MENU', 'MERE',
  'MESH', 'MESS', 'MICE', 'MILD', 'MILE', 'MILK', 'MILL', 'MIND', 'MINE', 'MINT', 'MIRE', 'MISS', 'MIST', 'MITT', 'MOAN',
  'MOAT', 'MOCK', 'MODE', 'MOLD', 'MOLE', 'MOLT', 'MONK', 'MOOD', 'MOON', 'MOOR', 'MORE', 'MORN', 'MOSS', 'MOST', 'MOTH',
  'MOVE', 'MUCH', 'MUCK', 'MULE', 'MUSE', 'MUSH', 'MUSK', 'MUST', 'MUTE', 'MYTH', 'NAIL', 'NAME', 'NAVY', 'NEAR', 'NEAT',
  'NECK', 'NEED', 'NEST', 'NEWS', 'NEWT', 'NEXT', 'NICE', 'NINE', 'NODE', 'NOON', 'NORM', 'NOSE', 'NOTE', 'NOUN', 'NUDE',
  'NUMB', 'OATH', 'OBEY', 'ODDS', 'ODOR', 'OILS', 'OKAY', 'OMEN', 'ONCE', 'ONLY', 'ONTO', 'OOZE', 'OPAL', 'OPEN', 'ORCA',
  'OVEN', 'OVER', 'PACE', 'PACK', 'PACT', 'PAGE', 'PAID', 'PAIL', 'PAIN', 'PAIR', 'PALE', 'PALM', 'PANE', 'PANG', 'PANT',
  'PARK', 'PART', 'PASS', 'PAST', 'PATH', 'PAVE', 'PAWN', 'PEAK', 'PEAL', 'PEAR', 'PEAS', 'PEAT', 'PECK', 'PEEK', 'PEEL',
  'PEER', 'PELT', 'PEND', 'PERK', 'PEST', 'PICK', 'PIER', 'PIKE', 'PILE', 'PILL', 'PINE', 'PINK', 'PINT', 'PIPE', 'PITY',
  'PLAN', 'PLAY', 'PLEA', 'PLOD', 'PLOT', 'PLOW', 'PLOY', 'PLUG', 'PLUM', 'PLUS', 'POEM', 'POET', 'POKE', 'POLE', 'POLL',
  'POND', 'PONY', 'POOL', 'POOR', 'POPE', 'PORK', 'PORT', 'POSE', 'POST', 'POUR', 'PRAY', 'PREP', 'PREY', 'PROD', 'PROP',
  'PROW', 'PUFF', 'PULL', 'PULP', 'PUMP', 'PUNK', 'PURE', 'PUSH', 'QUIT', 'QUIZ', 'RACE', 'RACK', 'RAFT', 'RAGE', 'RAID',
  'RAIL', 'RAIN', 'RAKE', 'RAMP', 'RANG', 'RANK', 'RANT', 'RARE', 'RASH', 'RATE', 'RAVE', 'READ', 'REAL', 'REAM', 'REAP',
  'REAR', 'REED', 'REEF', 'REEL', 'REIN', 'RELY', 'RENT', 'REST', 'RICE', 'RICH', 'RIDE', 'RIFT', 'RING', 'RIOT', 'RIPE',
  'RISE', 'RISK', 'ROAD', 'ROAM', 'ROAR', 'ROBE', 'ROCK', 'RODE', 'ROLE', 'ROLL', 'ROOF', 'ROOK', 'ROOM', 'ROOT', 'ROPE',
  'ROSE', 'ROSY', 'ROUT', 'ROVE', 'RUDE', 'RUIN', 'RULE', 'RUMP', 'RUNG', 'RUSE', 'RUSH', 'RUST', 'RUTH', 'SACK', 'SAFE',
  'SAGE', 'SAID', 'SAIL', 'SAKE', 'SALE', 'SALT', 'SAME', 'SAND', 'SANE', 'SANG', 'SANK', 'SASH', 'SAVE', 'SAWN', 'SCAM',
  'SCAN', 'SCAR', 'SEAL', 'SEAM', 'SEAT', 'SECT', 'SEED', 'SEEK', 'SEEM', 'SEEN', 'SELF', 'SELL', 'SEND', 'SENT', 'SHED',
  'SHIN', 'SHIP', 'SHOD', 'SHOE', 'SHOP', 'SHOT', 'SHOW', 'SHUN', 'SHUT', 'SICK', 'SIDE', 'SIFT', 'SIGH', 'SIGN', 'SILK',
  'SILL', 'SILT', 'SING', 'SINK', 'SIRE', 'SITE', 'SIZE', 'SKID', 'SKIM', 'SKIN', 'SKIP', 'SLAB', 'SLAG', 'SLAM', 'SLAP',
  'SLAT', 'SLAW', 'SLAY', 'SLED', 'SLEW', 'SLID', 'SLIM', 'SLIP', 'SLIT', 'SLOB', 'SLOP', 'SLOT', 'SLOW', 'SLUG', 'SLUM',
  'SLUR', 'SMOG', 'SNAP', 'SNIP', 'SNOB', 'SNOW', 'SNUG', 'SOAK', 'SOAP', 'SOAR', 'SOCK', 'SODA', 'SOFA', 'SOFT', 'SOIL',
  'SOLD', 'SOLE', 'SOME', 'SONG', 'SOON', 'SOOT', 'SORE', 'SORT', 'SOUL', 'SOUP', 'SOUR', 'SPAN', 'SPAR', 'SPAT', 'SPEC',
  'SPED', 'SPIN', 'SPIT', 'SPOT', 'SPRY', 'SPUD', 'SPUN', 'SPUR', 'STAB', 'STAG', 'STAR', 'STAY', 'STEM', 'STEP', 'STEW',
  'STIR', 'STOP', 'STOW', 'STUB', 'STUD', 'STUN', 'SUCH', 'SUDS', 'SUIT', 'SULK', 'SUMP', 'SUNG', 'SUNK', 'SURE', 'SURF',
  'SWAB', 'SWAM', 'SWAN', 'SWAP', 'SWAT', 'SWAY', 'SWIM', 'SWUM', 'TACK', 'TACT', 'TAIL', 'TAKE', 'TALE', 'TALK', 'TALL',
  'TAME', 'TANK', 'TAPE', 'TAPS', 'TART', 'TASK', 'TAUT', 'TAXI', 'TEAK', 'TEAL', 'TEAM', 'TEAR', 'TECH', 'TEEM', 'TEEN',
  'TELL', 'TEMP', 'TEND', 'TENT', 'TERM', 'TEST', 'TEXT', 'THAN', 'THAT', 'THAW', 'THEM', 'THEN', 'THEY', 'THIN', 'THIS',
  'THUD', 'THUG', 'TICK', 'TIDE', 'TIDY', 'TIED', 'TIER', 'TILE', 'TILL', 'TILT', 'TIME', 'TINE', 'TINT', 'TINY', 'TIRE',
  'TOAD', 'TOIL', 'TOLD', 'TOLL', 'TOMB', 'TOME', 'TONE', 'TONG', 'TOOK', 'TOOL', 'TOOT', 'TOPS', 'TORE', 'TORN', 'TORT',
  'TOSS', 'TOTE', 'TOUR', 'TOUT', 'TOWN', 'TRAM', 'TRAP', 'TRAY', 'TREE', 'TREK', 'TRIM', 'TRIO', 'TRIP', 'TROD', 'TROT',
  'TRUE', 'TUBA', 'TUBE', 'TUCK', 'TUFT', 'TUNE', 'TURF', 'TURN', 'TUSK', 'TWIG', 'TWIN', 'TWIT', 'TYPE', 'UGLY', 'UNDO',
  'UNIT', 'UNTO', 'UPON', 'URGE', 'USED', 'USER', 'VAIN', 'VALE', 'VAMP', 'VANE', 'VARY', 'VASE', 'VAST', 'VEIL', 'VEIN',
  'VENT', 'VERB', 'VERY', 'VEST', 'VETO', 'VIAL', 'VICE', 'VIEW', 'VILE', 'VINE', 'VISA', 'VISE', 'VOID', 'VOLT', 'VOTE',
  'WADE', 'WAGE', 'WAIL', 'WAIT', 'WAKE', 'WALK', 'WALL', 'WAND', 'WANE', 'WANT', 'WARD', 'WARE', 'WARM', 'WARN', 'WARP',
  'WART', 'WARY', 'WASH', 'WASP', 'WAVE', 'WAVY', 'WAXY', 'WEAK', 'WEAL', 'WEAN', 'WEAR', 'WEED', 'WEEK', 'WEEP', 'WELD',
  'WELL', 'WELT', 'WENT', 'WEPT', 'WERE', 'WEST', 'WHAT', 'WHEN', 'WHET', 'WHEW', 'WHIM', 'WHIP', 'WHIR', 'WHIT', 'WHOM',
  'WICK', 'WIDE', 'WIFE', 'WILD', 'WILL', 'WILT', 'WILY', 'WIMP', 'WIND', 'WINE', 'WING', 'WINK', 'WIPE', 'WIRE', 'WISE',
  'WISH', 'WISP', 'WITH', 'WOKE', 'WOLF', 'WOMB', 'WOOD', 'WOOF', 'WOOL', 'WORD', 'WORE', 'WORK', 'WORM', 'WORN', 'WOVE',
  'WRAP', 'WREN', 'WRIT', 'YANK', 'YARD', 'YARN', 'YAWN', 'YEAR', 'YELL', 'YELP', 'YOGA', 'YOKE', 'YOLK', 'YOUR', 'ZEAL',
  'ZERO', 'ZEST', 'ZINC', 'ZING', 'ZONE', 'ZOOM',
]);

export function bfsLadder(start: string, target: string): string[] | null {
  if (start === target) return [start];
  const queue: string[][] = [[start]];
  const visited = new Set<string>([start]);
  while (queue.length) {
    const path = queue.shift()!;
    const cur = path[path.length - 1]!;
    for (let i = 0; i < cur.length; i++) {
      for (let code = 65; code <= 90; code++) {
        const ch = String.fromCharCode(code);
        if (ch === cur[i]) continue;
        const next = cur.slice(0, i) + ch + cur.slice(i + 1);
        if (!DICT.has(next) || visited.has(next)) continue;
        const nextPath = [...path, next];
        if (next === target) return nextPath;
        visited.add(next);
        queue.push(nextPath);
      }
    }
  }
  return null;
}

export function isOneLetterDiff(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff += 1;
  return diff === 1;
}

const PAIRS: Array<[string, string]> = [
  ['COLD', 'WARM'],
  ['HEAD', 'TAIL'],
  ['DARK', 'DAWN'],
  ['LOVE', 'HATE'],
  ['WORK', 'PLAY'],
  ['FOUR', 'FIVE'],
  ['SHIP', 'DOCK'],
  ['HARD', 'EASY'],
  ['MOON', 'STAR'],
  ['MILK', 'CAKE'],
  ['GOLD', 'COIN'],
  ['MIND', 'BODY'],
  ['SLOW', 'FAST'],
  ['SAND', 'DUNE'],
];

@Component({
  selector: 'app-word-ladder-toy',
  standalone: true,
  imports: [FormsModule, GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Steps</span><strong>{{ steps.length - 1 }}</strong></div>
          <div class="toy-stat"><span>Par</span><strong>{{ par }}</strong></div>
          <div class="toy-stat"><span>Wins</span><strong>{{ wins }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="hint()" [disabled]="won">Hint</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="nextLadder()">New pair</button>
        </div>
      </div>

      <div class="stage-wrap">
        <div class="ends toy-panel toy-panel--flat">
          <div><small>Start</small><strong>{{ startWord }}</strong></div>
          <span class="arrow">→</span>
          <div><small>Target</small><strong>{{ targetWord }}</strong></div>
        </div>

        <div class="rung-list" aria-label="Word ladder steps">
          @for (word of steps; track $index) {
            <span class="rung" [class.target]="word === targetWord">{{ word }}</span>
          }
        </div>

        <form class="input-row" (submit)="$event.preventDefault(); submit()">
          <input
            type="text"
            class="bb-input"
            maxlength="4"
            [(ngModel)]="entry"
            name="entry"
            [disabled]="won"
            placeholder="Next 4-letter word…"
            autocomplete="off"
          />
          <button type="submit" class="bb-btn" [disabled]="won">Step</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="steps.length <= 1 || won">Undo</button>
        </form>

        @if (won) {
          <app-game-overlay
            eyebrow="Ladder complete"
            [title]="(steps.length - 1) + ' steps'"
            [detail]="startWord + ' → ' + targetWord + ' (par ' + par + ').'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="nextLadder()">Next ladder</button>
          </app-game-overlay>
        }
      </div>

      <p class="toy-hint" aria-live="polite">{{ message }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 460px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .stage-wrap {
        position: relative;
        display: grid;
        gap: 0.75rem;
      }
      .ends {
        display: flex;
        align-items: center;
        justify-content: space-around;
        text-align: center;
        padding: 0.9rem 1rem;
      }
      .ends small {
        display: block;
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--bb-muted);
        font-weight: 700;
      }
      .ends strong {
        font-family: var(--bb-font-display);
        font-size: 1.65rem;
        letter-spacing: 0.12em;
        color: var(--bb-navy);
      }
      .arrow {
        font-size: 1.4rem;
        color: var(--bb-muted);
      }
      .rung-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        padding: 0.75rem;
        border-radius: 18px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
      }
      .rung {
        padding: 0.4rem 0.75rem;
        border-radius: 10px;
        background: var(--bb-white);
        border: 1px solid var(--bb-line);
        font-family: var(--bb-font-display);
        font-weight: 700;
        letter-spacing: 0.1em;
        color: var(--bb-navy);
      }
      .rung.target {
        background: var(--bb-navy);
        color: var(--bb-white);
        border-color: var(--bb-navy);
      }
      .input-row {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .input-row .bb-input {
        flex: 1 1 160px;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        font-weight: 700;
      }
    `,
  ],
})
export class WordLadderToy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  pairIdx = Math.floor(Math.random() * PAIRS.length);
  startWord = '';
  targetWord = '';
  par = 4;
  steps: string[] = [];
  entry = '';
  wins = 0;
  won = false;
  newRecord = false;
  message = 'Change exactly one letter per step using real 4-letter words.';

  constructor() {
    this.setup();
  }

  submit(): void {
    if (this.won) return;
    const word = this.entry.trim().toUpperCase();
    if (word.length !== 4) {
      this.message = 'Enter a 4-letter word.';
      return;
    }
    const prev = this.steps[this.steps.length - 1]!;
    if (!isOneLetterDiff(prev, word)) {
      this.sound.bad();
      this.message = `Change only one letter from ${prev}.`;
      return;
    }
    if (!DICT.has(word) && word !== this.targetWord) {
      this.sound.bad();
      this.message = `${word} is not in the quick 4-letter dictionary.`;
      return;
    }
    if (this.steps.includes(word)) {
      this.message = `Already visited ${word}.`;
      return;
    }
    this.steps = [...this.steps, word];
    this.entry = '';
    if (word === this.targetWord) {
      this.won = true;
      this.wins += 1;
      this.newRecord = this.progress.reportScore(TOY_ID, this.wins, 'high');
      this.sound.chime();
      this.message = `Reached ${this.targetWord}!`;
      return;
    }
    this.sound.click();
    this.message = `Good step: ${word}.`;
  }

  undo(): void {
    if (this.steps.length <= 1 || this.won) return;
    this.steps = this.steps.slice(0, -1);
    this.message = 'Stepped back.';
  }

  hint(): void {
    if (this.won) return;
    const cur = this.steps[this.steps.length - 1]!;
    const path = bfsLadder(cur, this.targetWord);
    if (path && path.length > 1) {
      this.entry = path[1]!;
      this.message = `Suggested next word: ${path[1]}`;
    } else {
      this.message = 'Undo a step — dead end from here.';
    }
  }

  nextLadder(): void {
    this.pairIdx = (this.pairIdx + 1) % PAIRS.length;
    this.setup();
  }

  private setup(): void {
    const [start, target] = PAIRS[this.pairIdx]!;
    this.startWord = start;
    this.targetWord = target;
    this.steps = [start];
    this.entry = '';
    this.won = false;
    this.newRecord = false;
    const sol = bfsLadder(start, target);
    this.par = sol ? sol.length - 1 : 5;
    this.message = `Transform ${start} into ${target} one letter at a time.`;
  }
}
