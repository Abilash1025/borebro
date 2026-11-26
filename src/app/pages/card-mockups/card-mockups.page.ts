import { AfterViewInit, Component, ElementRef, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { animate, stagger } from 'motion';

/**
 * Advanced interactive card mockups only (home catalog unchanged).
 * Sources researched: Codrops 2025 clip-path grids, Vaelolab depth-tilt,
 * Awwwards hover cards, liquid-glass / specular sheen, proximity scale fields.
 */
@Component({
  selector: 'app-card-mockups-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page">
      <div class="bb-container">
        <div class="intro">
          <a class="back" routerLink="/">← Back to BoreBro</a>
          <p class="eyebrow">Live research mockups · home not changed</p>
          <h1>Advanced interactive cards</h1>
          <p class="lead">
            Scroll to the <strong>Proximity family</strong> for 5 richer icon + color variants.
            Home catalog is unchanged. Reply with a code when you like one.
          </p>
          <ul class="sources">
            <li>Codrops · GSAP clip-path product grid (2025)</li>
            <li>Vaelolab · layered 3D depth tilt</li>
            <li>Awwwards / modern hover systems</li>
            <li>Liquid-glass + specular cursor lighting</li>
          </ul>
        </div>

        <div class="board">
          <!-- H01 -->
          <section class="option">
            <div class="code">H01</div>
            <div class="copy">
              <h2>3D Depth Tilt</h2>
              <p>Pointer tilts the card; title/icon float on separate Z layers (Vaelolab pattern).</p>
              <div class="preview">
                <article
                  class="h01"
                  (pointermove)="tilt($event)"
                  (pointerleave)="untilt($event)"
                >
                  <div class="scene">
                    <div class="panel">
                      <span class="z1 badge">Game</span>
                      <div class="z2 icon">◆</div>
                      <h3 class="z3">2048</h3>
                      <p class="z2">Slide · merge · climb</p>
                    </div>
                  </div>
                </article>
                <article class="h01" (pointermove)="tilt($event)" (pointerleave)="untilt($event)">
                  <div class="scene">
                    <div class="panel tool">
                      <span class="z1 badge">Tool</span>
                      <div class="z2 icon">⌘</div>
                      <h3 class="z3">Focus Timer</h3>
                      <p class="z2">Real work sprints</p>
                    </div>
                  </div>
                </article>
                <article class="h01" (pointermove)="tilt($event)" (pointerleave)="untilt($event)">
                  <div class="scene">
                    <div class="panel chill">
                      <span class="z1 badge">Chill</span>
                      <div class="z2 icon">◌</div>
                      <h3 class="z3">Bubble Pop</h3>
                      <p class="z2">Tap · chain · breathe</p>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <!-- H02 -->
          <section class="option">
            <div class="code">H02</div>
            <div class="copy">
              <h2>Clip-path Cross Reveal</h2>
              <p>Codrops-style puzzle reveal: hover expands a clipped preview cross.</p>
              <div class="preview">
                <article class="h02" (pointerenter)="clipOn($event)" (pointerleave)="clipOff($event)">
                  <div class="base">
                    <h3>Snake</h3>
                    <p>Arcade classic</p>
                  </div>
                  <div class="reveal">
                    <strong>Play now</strong>
                    <span>Arrows · swipe · grow</span>
                  </div>
                </article>
                <article class="h02" (pointerenter)="clipOn($event)" (pointerleave)="clipOff($event)">
                  <div class="base">
                    <h3>Daily Word</h3>
                    <p>Five letters</p>
                  </div>
                  <div class="reveal">
                    <strong>Guess today</strong>
                    <span>Six tries · streak saved</span>
                  </div>
                </article>
                <article class="h02" (pointerenter)="clipOn($event)" (pointerleave)="clipOff($event)">
                  <div class="base">
                    <h3>Scratch Pad</h3>
                    <p>Desk tool</p>
                  </div>
                  <div class="reveal">
                    <strong>Open pad</strong>
                    <span>Autosave on this device</span>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <!-- H03 -->
          <section class="option">
            <div class="code">H03</div>
            <div class="copy">
              <h2>Specular Cursor Light</h2>
              <p>Moving highlight + soft glare tracks the pointer across glass cream.</p>
              <div class="preview">
                <article
                  class="h03"
                  (pointermove)="spot($event)"
                  (pointerleave)="unspot($event)"
                >
                  <h3>Minesweeper</h3>
                  <p>Clear the field. Don’t boom.</p>
                  <span>~4 min</span>
                </article>
                <article class="h03" (pointermove)="spot($event)" (pointerleave)="unspot($event)">
                  <h3>Password Forge</h3>
                  <p>Strong passwords, local only.</p>
                  <span>~1 min</span>
                </article>
                <article class="h03" (pointermove)="spot($event)" (pointerleave)="unspot($event)">
                  <h3>Pixel Pet</h3>
                  <p>Feed, pet, nap a tiny creature.</p>
                  <span>~2 min</span>
                </article>
              </div>
            </div>
          </section>

          <!-- H04 -->
          <section class="option">
            <div class="code">H04</div>
            <div class="copy">
              <h2>3D Flip Face</h2>
              <p>Modern flip card — hover/focus reveals the back with how-to.</p>
              <div class="preview">
                <article class="h04">
                  <div class="flip">
                    <div class="face front"><h3>Simon Says</h3><p>Hover to flip</p></div>
                    <div class="face back"><h3>How</h3><p>Watch pads, repeat the sequence.</p></div>
                  </div>
                </article>
                <article class="h04">
                  <div class="flip">
                    <div class="face front"><h3>Unit Lab</h3><p>Hover to flip</p></div>
                    <div class="face back"><h3>How</h3><p>Pick type, enter value, convert live.</p></div>
                  </div>
                </article>
                <article class="h04">
                  <div class="flip">
                    <div class="face front"><h3>Mood Meter</h3><p>Hover to flip</p></div>
                    <div class="face back"><h3>How</h3><p>Slide energy × chaos for a verdict.</p></div>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <!-- H05 -->
          <section class="option">
            <div class="code">H05</div>
            <div class="copy">
              <h2>Shear Slice Hover</h2>
              <p>Quai/Codrops sliced strips stagger into place on hover.</p>
              <div class="preview">
                <article class="h05">
                  <div class="slices" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                  <div class="copyx">
                    <h3>Brick Breaker</h3>
                    <p>Bounce · clear · level</p>
                  </div>
                </article>
                <article class="h05">
                  <div class="slices" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                  <div class="copyx">
                    <h3>Name Picker</h3>
                    <p>Paste list · pick one</p>
                  </div>
                </article>
                <article class="h05">
                  <div class="slices" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                  <div class="copyx">
                    <h3>Ink Spill</h3>
                    <p>Drop blots · undo</p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <!-- H06 -->
          <section class="option">
            <div class="code">H06</div>
            <div class="copy">
              <h2>Magnetic Pull</h2>
              <p>Whole card eases toward the pointer — modern magnetic UI.</p>
              <div class="preview">
                <article class="h06" (pointermove)="magnet($event)" (pointerleave)="unmagnet($event)">
                  <h3>Reaction Lab</h3>
                  <p>Measure milliseconds</p>
                </article>
                <article class="h06" (pointermove)="magnet($event)" (pointerleave)="unmagnet($event)">
                  <h3>Coin Flip</h3>
                  <p>History on device</p>
                </article>
                <article class="h06" (pointermove)="magnet($event)" (pointerleave)="unmagnet($event)">
                  <h3>Fact Blast</h3>
                  <p>Weird truths, one tap</p>
                </article>
              </div>
            </div>
          </section>

          <!-- H07 -->
          <section class="option">
            <div class="code">H07</div>
            <div class="copy">
              <h2>Parallax Layer Card</h2>
              <p>Background, emblem, and type move at different rates under the pointer.</p>
              <div class="preview">
                <article class="h07" (pointermove)="parallax($event)" (pointerleave)="unparallax($event)">
                  <div class="bg"></div>
                  <div class="emblem">▶</div>
                  <h3>Tic-tac-toe</h3>
                  <p>Beat the bot</p>
                </article>
                <article class="h07" (pointermove)="parallax($event)" (pointerleave)="unparallax($event)">
                  <div class="bg tool"></div>
                  <div class="emblem">⏱</div>
                  <h3>Focus Timer</h3>
                  <p>25 / 50 / break</p>
                </article>
                <article class="h07" (pointermove)="parallax($event)" (pointerleave)="unparallax($event)">
                  <div class="bg chill"></div>
                  <div class="emblem">●</div>
                  <h3>Sound Pad</h3>
                  <p>Record · loop</p>
                </article>
              </div>
            </div>
          </section>

          <!-- H08 original -->
          <section class="option">
            <div class="code">H08</div>
            <div class="copy">
              <h2>Proximity Field (base)</h2>
              <p>Cards scale by distance to cursor. Below: 5 prettier icon + color versions.</p>
              <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                <article class="prox h08"><h3>Mini Sudoku</h3><p>6×6</p></article>
                <article class="prox h08"><h3>Memory Grid</h3><p>Pairs</p></article>
                <article class="prox h08"><h3>Odd One Out</h3><p>Spot it</p></article>
              </div>
            </div>
          </section>

          <!-- H09 -->
          <section class="option">
            <div class="code">H09</div>
            <div class="copy">
              <h2>Liquid Glass Face</h2>
              <p>Frosted refraction look + edge fresnel highlight (liquid-glass web pattern).</p>
              <div class="preview">
                <article class="h09" (pointermove)="glass($event)" (pointerleave)="unglass($event)">
                  <div class="lens"></div>
                  <h3>Blank Canvas</h3>
                  <p>Doodle freely</p>
                </article>
                <article class="h09" (pointermove)="glass($event)" (pointerleave)="unglass($event)">
                  <div class="lens"></div>
                  <h3>Unit Lab</h3>
                  <p>Convert live</p>
                </article>
                <article class="h09" (pointermove)="glass($event)" (pointerleave)="unglass($event)">
                  <div class="lens"></div>
                  <h3>Cat Chaos</h3>
                  <p>Pet the cats</p>
                </article>
              </div>
            </div>
          </section>

          <!-- H10 -->
          <section class="option">
            <div class="code">H10</div>
            <div class="copy">
              <h2>Ripple Displace</h2>
              <p>Velocity-based ripple dent in a procedural navy field (Univeil-style interaction).</p>
              <div class="preview">
                <article class="h10" (pointermove)="ripple($event)" (pointerleave)="unripple($event)">
                  <canvas #c1 width="420" height="240"></canvas>
                  <div class="label"><h3>Rage Smash</h3><p>Hit hard</p></div>
                </article>
                <article class="h10" (pointermove)="ripple($event)" (pointerleave)="unripple($event)">
                  <canvas width="420" height="240"></canvas>
                  <div class="label"><h3>Emoji Storm</h3><p>Rain glyphs</p></div>
                </article>
                <article class="h10" (pointermove)="ripple($event)" (pointerleave)="unripple($event)">
                  <canvas width="420" height="240"></canvas>
                  <div class="label"><h3>Decision Doom</h3><p>Pick a fate</p></div>
                </article>
              </div>
            </div>
          </section>

          <!-- Proximity family: 5 richer designs -->
          <section class="family">
            <div class="family__head">
              <p class="eyebrow">Proximity family · move across each row</p>
              <h2>Icons, color, and a little dark</h2>
            </div>

            <section class="option">
              <div class="code">P01</div>
              <div class="copy">
                <h2>Icon Orb Field</h2>
                <p>Big colored icon orbs; nearest card blooms.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox p01 game">
                    <div class="orb" aria-hidden="true">▶</div>
                    <span class="tag">Game</span>
                    <h3>Snake</h3>
                    <p>Eat · grow · survive</p>
                  </article>
                  <article class="prox p01 tool">
                    <div class="orb" aria-hidden="true">⏱</div>
                    <span class="tag">Tool</span>
                    <h3>Focus Timer</h3>
                    <p>25m · 50m · break</p>
                  </article>
                  <article class="prox p01 chill">
                    <div class="orb" aria-hidden="true">◌</div>
                    <span class="tag">Chill</span>
                    <h3>Bubble Pop</h3>
                    <p>Tap · chain · breathe</p>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P02</div>
              <div class="copy">
                <h2>Soft Tint Panels</h2>
                <p>Kind-tinted cream washes with glyph badges.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox p02 game">
                    <div class="glyph">◆</div>
                    <h3>2048</h3>
                    <p>Merge to the top tile</p>
                    <span class="mins">~5 min</span>
                  </article>
                  <article class="prox p02 tool">
                    <div class="glyph">⌘</div>
                    <h3>Password Forge</h3>
                    <p>Strong passwords, local</p>
                    <span class="mins">~1 min</span>
                  </article>
                  <article class="prox p02 chill">
                    <div class="glyph">●</div>
                    <h3>Pixel Pet</h3>
                    <p>Feed · pet · nap</p>
                    <span class="mins">~2 min</span>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P03</div>
              <div class="copy">
                <h2>Medal Ring Field</h2>
                <p>Circular medals with orbit rings; proximity brightens the ring.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox p03 game">
                    <div class="medal"><i></i><span>▶</span></div>
                    <h3>Simon Says</h3>
                    <p>Repeat the pattern</p>
                  </article>
                  <article class="prox p03 tool">
                    <div class="medal"><i></i><span>⌘</span></div>
                    <h3>Unit Lab</h3>
                    <p>Length · weight · temp</p>
                  </article>
                  <article class="prox p03 chill">
                    <div class="medal"><i></i><span>◌</span></div>
                    <h3>Mood Meter</h3>
                    <p>Energy × chaos</p>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P04</div>
              <div class="copy">
                <h2>Accent Rail Field</h2>
                <p>Bold left color rail + icon tile. Clean and scannable.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox p04 game">
                    <div class="rail" aria-hidden="true"></div>
                    <div class="body">
                      <div class="ico">◆</div>
                      <h3>Daily Word</h3>
                      <p>Five letters · six tries</p>
                    </div>
                  </article>
                  <article class="prox p04 tool">
                    <div class="rail" aria-hidden="true"></div>
                    <div class="body">
                      <div class="ico">⌘</div>
                      <h3>Scratch Pad</h3>
                      <p>Notes that stay here</p>
                    </div>
                  </article>
                  <article class="prox p04 chill">
                    <div class="rail" aria-hidden="true"></div>
                    <div class="body">
                      <div class="ico">◌</div>
                      <h3>Ink Spill</h3>
                      <p>Drop blots · undo</p>
                    </div>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P05</div>
              <div class="copy">
                <h2>Glow Halo Field</h2>
                <p>Colored halo + icon; nearest card gets a luminous rim.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox p05 game">
                    <div class="halo" aria-hidden="true"></div>
                    <div class="ico">▶</div>
                    <h3>Brick Breaker</h3>
                    <p>Bounce · clear · level</p>
                  </article>
                  <article class="prox p05 tool">
                    <div class="halo" aria-hidden="true"></div>
                    <div class="ico">⏱</div>
                    <h3>Name Picker</h3>
                    <p>Fair random pick</p>
                  </article>
                  <article class="prox p05 chill">
                    <div class="halo" aria-hidden="true"></div>
                    <div class="ico">●</div>
                    <h3>Sound Pad</h3>
                    <p>Record · loop beeps</p>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P06</div>
              <div class="copy">
                <h2>Noir Neon</h2>
                <p>Solid dark panels + bright icon tiles. Scale only — no fade wash.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox dark p06 game">
                    <div class="neon" aria-hidden="true">▶</div>
                    <h3>Snake</h3>
                    <p>Night arcade mode</p>
                  </article>
                  <article class="prox dark p06 tool">
                    <div class="neon" aria-hidden="true">⌘</div>
                    <h3>Focus Timer</h3>
                    <p>Deep work clock</p>
                  </article>
                  <article class="prox dark p06 chill">
                    <div class="neon" aria-hidden="true">◌</div>
                    <h3>Bubble Pop</h3>
                    <p>Soft night taps</p>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P07</div>
              <div class="copy">
                <h2>Cut Moon</h2>
                <p>Diagonal dark slate with a moon-cut icon corner.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox dark p07 game">
                    <div class="moon" aria-hidden="true"><span>◆</span></div>
                    <div class="meta">
                      <h3>2048</h3>
                      <p>Merge under lamplight</p>
                    </div>
                  </article>
                  <article class="prox dark p07 tool">
                    <div class="moon" aria-hidden="true"><span>⏱</span></div>
                    <div class="meta">
                      <h3>Unit Lab</h3>
                      <p>Quiet conversions</p>
                    </div>
                  </article>
                  <article class="prox dark p07 chill">
                    <div class="moon" aria-hidden="true"><span>●</span></div>
                    <div class="meta">
                      <h3>Mood Meter</h3>
                      <p>Low-light check-in</p>
                    </div>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P08</div>
              <div class="copy">
                <h2>Terminal Field</h2>
                <p>Monospace night desk — cursor blinks on the nearest card.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox dark p08 game">
                    <span class="prompt">~/play</span>
                    <h3>Simon Says</h3>
                    <p>> pattern.exe<span class="cursor">_</span></p>
                  </article>
                  <article class="prox dark p08 tool">
                    <span class="prompt">~/tools</span>
                    <h3>Password Forge</h3>
                    <p>> forge --local<span class="cursor">_</span></p>
                  </article>
                  <article class="prox dark p08 chill">
                    <span class="prompt">~/chill</span>
                    <h3>Ink Spill</h3>
                    <p>> blot --soft<span class="cursor">_</span></p>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P09</div>
              <div class="copy">
                <h2>Ember Edge</h2>
                <p>Charcoal body with a warm ember edge that wakes on proximity.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox dark p09 game">
                    <div class="ember" aria-hidden="true"></div>
                    <div class="ico">▶</div>
                    <h3>Brick Breaker</h3>
                    <p>Ember arcade</p>
                  </article>
                  <article class="prox dark p09 tool">
                    <div class="ember" aria-hidden="true"></div>
                    <div class="ico">⌘</div>
                    <h3>Scratch Pad</h3>
                    <p>Late notes</p>
                  </article>
                  <article class="prox dark p09 chill">
                    <div class="ember" aria-hidden="true"></div>
                    <div class="ico">◌</div>
                    <h3>Pixel Pet</h3>
                    <p>Sleepy companion</p>
                  </article>
                </div>
              </div>
            </section>

            <section class="option">
              <div class="code">P10</div>
              <div class="copy">
                <h2>Constellation</h2>
                <p>Starfield cards; nearest one lights its constellation icon.</p>
                <div class="preview preview--field" (pointermove)="field($event)" (pointerleave)="unfield($event)">
                  <article class="prox dark p10 game">
                    <div class="stars" aria-hidden="true"></div>
                    <div class="const">✦</div>
                    <h3>Daily Word</h3>
                    <p>Night letters</p>
                  </article>
                  <article class="prox dark p10 tool">
                    <div class="stars" aria-hidden="true"></div>
                    <div class="const">✧</div>
                    <h3>Name Picker</h3>
                    <p>Orbit pick</p>
                  </article>
                  <article class="prox dark p10 chill">
                    <div class="stars" aria-hidden="true"></div>
                    <div class="const">⋆</div>
                    <h3>Sound Pad</h3>
                    <p>Quiet beeps</p>
                  </article>
                </div>
              </div>
            </section>
          </section>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .page {
        padding: 1.5rem 1.25rem 2.8rem;
      }
      .intro {
        margin-bottom: 1.35rem;
      }
      .back {
        display: inline-flex;
        margin-bottom: 0.85rem;
        font-weight: 700;
        padding: 0.5rem 0.85rem;
        border-radius: 999px;
        background: var(--bb-white);
        border: 1px solid var(--bb-line);
      }
      .eyebrow {
        margin: 0 0 0.35rem;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 700;
        color: var(--bb-muted);
      }
      h1 {
        margin: 0 0 0.4rem;
        font-size: clamp(2.2rem, 6vw, 3.2rem);
        color: var(--bb-navy);
      }
      .lead {
        margin: 0 0 0.75rem;
        max-width: 60ch;
        color: var(--bb-muted);
      }
      .sources {
        margin: 0;
        padding-left: 1.1rem;
        color: var(--bb-muted);
        font-size: 0.86rem;
      }
      .board {
        display: grid;
        gap: 1.1rem;
      }
      .option {
        opacity: 0;
        display: grid;
        grid-template-columns: 88px 1fr;
        gap: 1rem;
        padding: 1.1rem;
        border: 1px solid var(--bb-line);
        border-radius: 28px;
        background: var(--bb-white);
      }
      .code {
        display: grid;
        place-items: center;
        align-self: start;
        width: 72px;
        height: 72px;
        border-radius: 20px;
        background: var(--bb-navy);
        color: var(--bb-white);
        font-family: var(--bb-font-display);
        font-size: 1.1rem;
        font-weight: 700;
      }
      .copy > h2 {
        margin: 0 0 0.25rem;
        font-size: 1.55rem;
        color: var(--bb-navy);
      }
      .copy > p {
        margin: 0 0 0.95rem;
        color: var(--bb-muted);
      }
      .preview {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.85rem;
      }
      .preview article {
        min-height: 190px;
        cursor: pointer;
      }

      /* H01 Depth tilt */
      .h01 {
        perspective: 900px;
      }
      .h01 .scene {
        height: 100%;
        transform-style: preserve-3d;
      }
      .h01 .panel {
        height: 100%;
        min-height: 190px;
        border-radius: 22px;
        padding: 1.15rem;
        background: linear-gradient(160deg, #0b1f3a, #1c3354);
        color: #ffffff;
        transform-style: preserve-3d;
        transition: box-shadow 200ms ease;
        box-shadow: 0 18px 40px rgba(11, 31, 58, 0.2);
        display: grid;
        align-content: end;
        gap: 0.3rem;
      }
      .h01 .panel.tool {
        background: linear-gradient(160deg, #1a3660, #0b1f3a);
      }
      .h01 .panel.chill {
        background: linear-gradient(160deg, #5a3a1f, #0b1f3a);
      }
      .h01 .z1 {
        transform: translateZ(18px);
      }
      .h01 .z2 {
        transform: translateZ(32px);
      }
      .h01 .z3 {
        transform: translateZ(48px);
      }
      .h01 .badge {
        width: fit-content;
        font-size: 0.68rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 800;
        opacity: 0.8;
      }
      .h01 .icon {
        font-size: 1.6rem;
        margin: 0.4rem 0;
      }
      .h01 h3 {
        margin: 0;
        color: #ffffff;
        font-size: 1.45rem;
      }
      .h01 p {
        margin: 0;
        color: rgba(255, 255, 255, 0.72);
      }

      /* H02 Clip reveal */
      .h02 {
        position: relative;
        overflow: hidden;
        border-radius: 22px;
        background: var(--bb-panel);
        border: 1px solid var(--bb-line);
      }
      .h02 .base {
        height: 100%;
        min-height: 190px;
        padding: 1.15rem;
        display: grid;
        align-content: end;
        gap: 0.25rem;
      }
      .h02 .base h3 {
        margin: 0;
        font-size: 1.4rem;
      }
      .h02 .base p {
        margin: 0;
        color: var(--bb-muted);
      }
      .h02 .reveal {
        position: absolute;
        inset: 0;
        background: var(--bb-navy);
        color: #ffffff;
        display: grid;
        place-content: center;
        gap: 0.35rem;
        text-align: center;
        clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%);
        transition: clip-path 480ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .h02.on .reveal {
        clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
      }
      .h02 .reveal strong {
        font-family: var(--bb-font-display);
        font-size: 1.6rem;
      }

      /* H03 Specular */
      .h03 {
        position: relative;
        overflow: hidden;
        border-radius: 22px;
        padding: 1.15rem;
        background: var(--bb-panel);
        border: 1px solid var(--bb-line);
        display: grid;
        align-content: end;
        gap: 0.3rem;
        --sx: 50%;
        --sy: 50%;
      }
      .h03::before {
        content: '';
        position: absolute;
        inset: 0;
        background: radial-gradient(
          420px circle at var(--sx) var(--sy),
          rgba(255, 255, 255, 0.65),
          transparent 42%
        );
        opacity: 0;
        transition: opacity 200ms ease;
        pointer-events: none;
      }
      .h03:hover::before,
      .h03.lit::before {
        opacity: 1;
      }
      .h03 h3,
      .h03 p,
      .h03 span {
        position: relative;
        margin: 0;
      }
      .h03 h3 {
        font-size: 1.4rem;
      }
      .h03 p {
        color: var(--bb-muted);
      }
      .h03 span {
        font-weight: 700;
        color: var(--bb-navy);
        font-size: 0.8rem;
      }

      /* H04 Flip */
      .h04 {
        perspective: 1000px;
        min-height: 190px;
      }
      .h04 .flip {
        position: relative;
        height: 100%;
        min-height: 190px;
        transform-style: preserve-3d;
        transition: transform 620ms cubic-bezier(0.3, 0.7, 0.3, 1);
      }
      .h04:is(:hover, :focus-within) .flip {
        transform: rotateY(180deg);
      }
      .h04 .face {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        border-radius: 22px;
        padding: 1.15rem;
        display: grid;
        align-content: end;
        gap: 0.3rem;
        border: 1px solid var(--bb-line);
      }
      .h04 .front {
        background: var(--bb-panel);
      }
      .h04 .back {
        background: var(--bb-navy);
        color: #ffffff;
        transform: rotateY(180deg);
      }
      .h04 h3 {
        margin: 0;
        font-size: 1.4rem;
      }
      .h04 .front h3 {
        color: var(--bb-navy);
      }
      .h04 .back h3 {
        color: #ffffff;
      }
      .h04 p {
        margin: 0;
      }
      .h04 .front p {
        color: var(--bb-muted);
      }
      .h04 .back p {
        color: rgba(255, 255, 255, 0.75);
      }

      /* H05 Slices */
      .h05 {
        position: relative;
        overflow: hidden;
        border-radius: 22px;
        min-height: 200px;
        background: var(--bb-navy);
      }
      .h05 .slices {
        position: absolute;
        inset: 0;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
      }
      .h05 .slices i {
        background: linear-gradient(180deg, #1c3354, #0b1f3a);
        transform: translateY(110%);
        transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .h05 .slices i:nth-child(2) {
        transition-delay: 40ms;
        background: linear-gradient(180deg, #24375a, #0b1f3a);
      }
      .h05 .slices i:nth-child(3) {
        transition-delay: 80ms;
      }
      .h05 .slices i:nth-child(4) {
        transition-delay: 120ms;
        background: linear-gradient(180deg, #1c3354, #071526);
      }
      .h05:hover .slices i {
        transform: translateY(0);
      }
      .h05 .copyx {
        position: relative;
        z-index: 1;
        height: 100%;
        min-height: 200px;
        padding: 1.15rem;
        display: grid;
        align-content: end;
        gap: 0.25rem;
        color: #ffffff;
      }
      .h05 h3 {
        margin: 0;
        color: #ffffff;
        font-size: 1.4rem;
      }
      .h05 p {
        margin: 0;
        color: rgba(255, 255, 255, 0.72);
      }

      /* H06 Magnetic */
      .h06 {
        border-radius: 22px;
        padding: 1.15rem;
        min-height: 190px;
        background: var(--bb-panel);
        border: 1px solid var(--bb-line);
        display: grid;
        align-content: end;
        gap: 0.3rem;
        transition: transform 160ms linear;
        will-change: transform;
      }
      .h06 h3 {
        margin: 0;
        font-size: 1.4rem;
      }
      .h06 p {
        margin: 0;
        color: var(--bb-muted);
      }

      /* H07 Parallax */
      .h07 {
        position: relative;
        overflow: hidden;
        border-radius: 22px;
        min-height: 200px;
        padding: 1.15rem;
        display: grid;
        align-content: end;
        gap: 0.25rem;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
      }
      .h07 .bg {
        position: absolute;
        inset: -12%;
        background:
          radial-gradient(circle at 30% 30%, rgba(23, 138, 87, 0.25), transparent 40%),
          linear-gradient(145deg, #e8f5ee, #ffffff);
        transition: transform 120ms linear;
      }
      .h07 .bg.tool {
        background:
          radial-gradient(circle at 30% 30%, rgba(36, 87, 214, 0.22), transparent 40%),
          linear-gradient(145deg, #e8eefc, #ffffff);
      }
      .h07 .bg.chill {
        background:
          radial-gradient(circle at 30% 30%, rgba(181, 106, 44, 0.22), transparent 40%),
          linear-gradient(145deg, #f6eee4, #ffffff);
      }
      .h07 .emblem {
        position: relative;
        font-size: 1.8rem;
        transition: transform 120ms linear;
      }
      .h07 h3,
      .h07 p {
        position: relative;
        margin: 0;
        transition: transform 120ms linear;
      }
      .h07 h3 {
        font-size: 1.4rem;
      }
      .h07 p {
        color: var(--bb-muted);
      }

      /* Proximity shared */
      .family {
        display: grid;
        gap: 1.1rem;
        margin-top: 0.5rem;
        padding-top: 0.5rem;
        border-top: 1px dashed var(--bb-line);
      }
      .family__head h2 {
        margin: 0.25rem 0 0;
        font-size: clamp(1.8rem, 4vw, 2.4rem);
        color: var(--bb-navy);
      }
      .preview--field {
        align-items: stretch;
      }
      .prox {
        --accent: #0b1f3a;
        --soft: #d9e2ef;
        transform: scale(0.9);
        opacity: 0.7;
        transition: transform 180ms ease, opacity 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
      }
      .prox.game {
        --accent: #178a57;
        --soft: #d5f0e2;
      }
      .prox.tool {
        --accent: #2457d6;
        --soft: #d7e3ff;
      }
      .prox.chill {
        --accent: #b56a2c;
        --soft: #f3e0cc;
      }
      .prox.near {
        opacity: 1;
        box-shadow: 0 22px 44px color-mix(in srgb, var(--accent) 22%, transparent);
      }

      .h08 {
        border-radius: 22px;
        padding: 1.15rem;
        min-height: 180px;
        background: var(--bb-panel);
        border: 1px solid var(--bb-line);
        display: grid;
        align-content: end;
        gap: 0.25rem;
      }
      .h08 h3 {
        margin: 0;
        font-size: 1.35rem;
      }
      .h08 p {
        margin: 0;
        color: var(--bb-muted);
      }

      /* P01 Icon orb */
      .p01 {
        border-radius: 24px;
        padding: 1.1rem;
        min-height: 210px;
        background: linear-gradient(165deg, #ffffff, var(--soft));
        border: 1px solid color-mix(in srgb, var(--accent) 22%, transparent);
        display: grid;
        align-content: start;
        gap: 0.45rem;
      }
      .p01 .orb {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--accent);
        color: #ffffff;
        font-size: 1.35rem;
        box-shadow: 0 12px 24px color-mix(in srgb, var(--accent) 35%, transparent);
        margin-bottom: 0.25rem;
      }
      .p01 .tag {
        width: fit-content;
        font-size: 0.68rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        font-weight: 800;
        color: var(--accent);
      }
      .p01 h3 {
        margin: 0;
        font-size: 1.4rem;
        color: var(--bb-navy);
      }
      .p01 p {
        margin: 0;
        color: var(--bb-muted);
      }
      .p01.near .orb {
        transform: scale(1.08);
      }

      /* P02 Soft tint */
      .p02 {
        border-radius: 22px;
        padding: 1.15rem;
        min-height: 210px;
        background: var(--soft);
        border: 1px solid color-mix(in srgb, var(--accent) 18%, transparent);
        display: grid;
        align-content: end;
        gap: 0.35rem;
      }
      .p02 .glyph {
        width: 48px;
        height: 48px;
        border-radius: 14px;
        display: grid;
        place-items: center;
        background: var(--accent);
        color: #ffffff;
        font-size: 1.2rem;
        margin-bottom: auto;
      }
      .p02 h3 {
        margin: 0;
        font-size: 1.4rem;
      }
      .p02 p {
        margin: 0;
        color: var(--bb-muted);
      }
      .p02 .mins {
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--accent);
      }

      /* P03 Medal */
      .p03 {
        border-radius: 28px;
        padding: 1.2rem 1rem;
        min-height: 220px;
        background: #ffffff;
        border: 1px solid var(--bb-line);
        display: grid;
        justify-items: center;
        text-align: center;
        gap: 0.4rem;
      }
      .p03 .medal {
        position: relative;
        width: 78px;
        height: 78px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: radial-gradient(circle at 35% 30%, #fff, var(--soft) 55%, var(--accent) 125%);
        color: var(--bb-navy);
        font-size: 1.35rem;
        margin-bottom: 0.2rem;
      }
      .p03 .medal i {
        position: absolute;
        inset: -6px;
        border-radius: 50%;
        border: 2px dashed color-mix(in srgb, var(--accent) 45%, transparent);
        opacity: 0.55;
      }
      .p03.near .medal i {
        opacity: 1;
        border-color: var(--accent);
        animation: spin 10s linear infinite;
      }
      .p03 h3 {
        margin: 0;
        font-size: 1.3rem;
      }
      .p03 p {
        margin: 0;
        color: var(--bb-muted);
      }

      /* P04 Accent rail */
      .p04 {
        display: grid;
        grid-template-columns: 10px 1fr;
        min-height: 200px;
        border-radius: 20px;
        overflow: hidden;
        background: #ffffff;
        border: 1px solid color-mix(in srgb, var(--accent) 16%, transparent);
      }
      .p04 .rail {
        background: var(--accent);
      }
      .p04 .body {
        padding: 1.05rem 1rem;
        display: grid;
        align-content: center;
        gap: 0.35rem;
      }
      .p04 .ico {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        background: var(--soft);
        color: var(--accent);
        font-weight: 700;
      }
      .p04 h3 {
        margin: 0;
        font-size: 1.35rem;
      }
      .p04 p {
        margin: 0;
        color: var(--bb-muted);
      }
      .p04.near {
        border-color: color-mix(in srgb, var(--accent) 40%, transparent);
      }

      /* P05 Glow halo */
      .p05 {
        position: relative;
        overflow: hidden;
        border-radius: 24px;
        padding: 1.2rem 1.1rem;
        min-height: 210px;
        background: #ffffff;
        border: 1px solid var(--bb-line);
        display: grid;
        align-content: end;
        gap: 0.3rem;
      }
      .p05 .halo {
        position: absolute;
        width: 160px;
        height: 160px;
        border-radius: 50%;
        top: -40px;
        right: -30px;
        background: radial-gradient(circle, color-mix(in srgb, var(--accent) 35%, transparent), transparent 68%);
        opacity: 0.45;
        transition: opacity 200ms ease, transform 200ms ease;
      }
      .p05.near .halo {
        opacity: 1;
        transform: scale(1.15);
      }
      .p05 .ico {
        position: relative;
        width: 48px;
        height: 48px;
        border-radius: 14px;
        display: grid;
        place-items: center;
        background: var(--accent);
        color: #ffffff;
        font-size: 1.15rem;
        margin-bottom: 0.55rem;
      }
      .p05 h3,
      .p05 p {
        position: relative;
        margin: 0;
      }
      .p05 h3 {
        font-size: 1.4rem;
      }
      .p05 p {
        color: var(--bb-muted);
      }
      .p05.near {
        border-color: color-mix(in srgb, var(--accent) 45%, transparent);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 25%, transparent),
          0 22px 44px color-mix(in srgb, var(--accent) 18%, transparent);
      }

      /* Dark proximity accents */
      .prox.dark {
        --ink: #0a1220;
        --ink-2: #121c2e;
        --fog: rgba(255, 255, 255, 0.72);
        color: #ffffff;
      }
      .prox.dark.game {
        --accent: #3dffa8;
        --soft: rgba(61, 255, 168, 0.16);
      }
      .prox.dark.tool {
        --accent: #6ea8ff;
        --soft: rgba(110, 168, 255, 0.16);
      }
      .prox.dark.chill {
        --accent: #ffb86b;
        --soft: rgba(255, 184, 107, 0.16);
      }
      .prox.dark.near {
        box-shadow: 0 22px 48px rgba(0, 0, 0, 0.45), 0 0 0 1px color-mix(in srgb, var(--accent) 40%, transparent);
      }

      /* P06 Noir neon — solid dark, no wash */
      .p06 {
        position: relative;
        overflow: hidden;
        border-radius: 22px;
        min-height: 210px;
        padding: 1.15rem;
        opacity: 1;
        background: #0a1220;
        border: 1px solid #1c2a40;
        display: grid;
        align-content: end;
        gap: 0.3rem;
        box-shadow: none;
      }
      .p06.game {
        background: #081816;
        border-color: #1a3d32;
      }
      .p06.tool {
        background: #0a1220;
        border-color: #1c2e4a;
      }
      .p06.chill {
        background: #14100c;
        border-color: #3a2a1a;
      }
      .p06 .neon {
        width: 52px;
        height: 52px;
        border-radius: 16px;
        display: grid;
        place-items: center;
        margin-bottom: 0.7rem;
        color: #0a1220;
        font-size: 1.25rem;
        font-weight: 800;
        background: var(--accent);
        border: none;
        box-shadow: none;
      }
      .p06 h3 {
        margin: 0;
        font-size: 1.35rem;
        color: #ffffff;
      }
      .p06 p {
        margin: 0;
        color: #c8d0dc;
      }
      .p06.near {
        opacity: 1;
        border-color: var(--accent);
        box-shadow: 0 18px 36px rgba(0, 0, 0, 0.55);
      }
      .p06.near .neon {
        box-shadow: 0 0 18px color-mix(in srgb, var(--accent) 55%, transparent);
      }

      /* P07 Cut moon */
      .p07 {
        position: relative;
        overflow: hidden;
        border-radius: 24px;
        min-height: 210px;
        background: linear-gradient(145deg, #152238, #0a1220 60%);
        border: 1px solid rgba(255, 255, 255, 0.08);
        display: grid;
        align-content: end;
      }
      .p07 .moon {
        position: absolute;
        top: -18px;
        right: -18px;
        width: 110px;
        height: 110px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 35%, color-mix(in srgb, var(--accent) 55%, #1a2740), #0a1220 70%);
        display: grid;
        place-items: center;
        clip-path: polygon(0 0, 100% 0, 100% 100%, 18% 100%);
      }
      .p07 .moon span {
        color: #ffffff;
        font-size: 1.35rem;
        margin: 12px 0 0 8px;
      }
      .p07 .meta {
        position: relative;
        padding: 1.15rem;
        display: grid;
        gap: 0.25rem;
      }
      .p07 h3 {
        margin: 0;
        font-size: 1.35rem;
      }
      .p07 p {
        margin: 0;
        color: var(--fog);
      }
      .p07.near .moon {
        box-shadow: inset 0 0 40px color-mix(in srgb, var(--accent) 35%, transparent);
      }

      /* P08 Terminal */
      .p08 {
        border-radius: 16px;
        min-height: 200px;
        padding: 1rem 1.05rem;
        background: #070d16;
        border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
        font-family: ui-monospace, 'Cascadia Code', 'Segoe UI Mono', monospace;
        display: grid;
        align-content: start;
        gap: 0.45rem;
      }
      .p08 .prompt {
        color: var(--accent);
        font-size: 0.72rem;
        letter-spacing: 0.04em;
        opacity: 0.85;
      }
      .p08 h3 {
        margin: 0.35rem 0 0;
        font-size: 1.2rem;
        font-family: var(--bb-font-display);
        letter-spacing: 0.01em;
      }
      .p08 p {
        margin: 0;
        color: color-mix(in srgb, var(--accent) 70%, #ffffff);
        font-size: 0.86rem;
      }
      .p08 .cursor {
        opacity: 0;
      }
      .p08.near .cursor {
        opacity: 1;
        animation: blink 1s steps(1) infinite;
      }
      .p08.near {
        background: #0b1422;
        border-color: color-mix(in srgb, var(--accent) 55%, transparent);
      }

      /* P09 Ember edge */
      .p09 {
        position: relative;
        overflow: hidden;
        border-radius: 22px;
        min-height: 210px;
        padding: 1.15rem;
        background: linear-gradient(180deg, #16120f, #0c0a09);
        border: 1px solid rgba(255, 255, 255, 0.06);
        display: grid;
        align-content: end;
        gap: 0.25rem;
      }
      .p09 .ember {
        position: absolute;
        inset: auto 0 0 0;
        height: 3px;
        background: linear-gradient(90deg, transparent, var(--accent), transparent);
        opacity: 0.35;
        filter: blur(0.2px);
        transition: opacity 180ms ease, height 180ms ease;
      }
      .p09.near .ember {
        opacity: 1;
        height: 5px;
        box-shadow: 0 0 24px color-mix(in srgb, var(--accent) 55%, transparent);
      }
      .p09 .ico {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        margin-bottom: 0.65rem;
        background: color-mix(in srgb, var(--accent) 14%, transparent);
        color: var(--accent);
        border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
      }
      .p09 h3 {
        margin: 0;
        font-size: 1.35rem;
      }
      .p09 p {
        margin: 0;
        color: rgba(255, 255, 255, 0.68);
      }

      /* P10 Constellation */
      .p10 {
        position: relative;
        overflow: hidden;
        border-radius: 26px;
        min-height: 210px;
        padding: 1.2rem 1.1rem;
        background:
          radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 35%),
          linear-gradient(165deg, #10182a, #070b14);
        border: 1px solid rgba(255, 255, 255, 0.08);
        display: grid;
        align-content: end;
        gap: 0.25rem;
      }
      .p10 .stars {
        position: absolute;
        inset: 0;
        background-image:
          radial-gradient(1.5px 1.5px at 18% 28%, rgba(255, 255, 255, 0.55), transparent),
          radial-gradient(1.5px 1.5px at 72% 22%, rgba(255, 255, 255, 0.4), transparent),
          radial-gradient(1.2px 1.2px at 48% 48%, rgba(255, 255, 255, 0.35), transparent),
          radial-gradient(1.5px 1.5px at 82% 62%, rgba(255, 255, 255, 0.45), transparent),
          radial-gradient(1px 1px at 30% 70%, rgba(255, 255, 255, 0.3), transparent);
        opacity: 0.55;
        transition: opacity 180ms ease;
      }
      .p10.near .stars {
        opacity: 1;
      }
      .p10 .const {
        position: relative;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        margin-bottom: 0.55rem;
        color: var(--accent);
        font-size: 1.25rem;
        background: color-mix(in srgb, var(--accent) 12%, transparent);
        border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
        box-shadow: 0 0 20px color-mix(in srgb, var(--accent) 18%, transparent);
      }
      .p10.near .const {
        box-shadow: 0 0 28px color-mix(in srgb, var(--accent) 45%, transparent);
        transform: scale(1.06);
      }
      .p10 h3,
      .p10 p {
        position: relative;
        margin: 0;
      }
      .p10 h3 {
        font-size: 1.35rem;
      }
      .p10 p {
        color: var(--fog);
      }

      @keyframes blink {
        50% {
          opacity: 0;
        }
      }

      /* H09 Liquid glass */
      .h09 {
        position: relative;
        overflow: hidden;
        border-radius: 24px;
        min-height: 200px;
        padding: 1.15rem;
        display: grid;
        align-content: end;
        gap: 0.3rem;
        color: #ffffff;
        background: linear-gradient(145deg, #1a3660, #0b1f3a 55%, #071526);
        border: 1px solid rgba(255, 255, 255, 0.18);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 18px 36px rgba(11, 31, 58, 0.2);
        --gx: 30%;
        --gy: 20%;
      }
      .h09 .lens {
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.35), transparent 36%),
          linear-gradient(160deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.02));
        backdrop-filter: blur(16px) saturate(1.2);
        pointer-events: none;
      }
      .h09 h3,
      .h09 p {
        position: relative;
        margin: 0;
      }
      .h09 h3 {
        color: #ffffff;
        font-size: 1.4rem;
      }
      .h09 p {
        color: rgba(255, 255, 255, 0.72);
      }

      /* H10 Ripple canvas */
      .h10 {
        position: relative;
        overflow: hidden;
        border-radius: 22px;
        min-height: 200px;
        background: #0b1f3a;
      }
      .h10 canvas {
        display: block;
        width: 100%;
        height: 200px;
      }
      .h10 .label {
        position: absolute;
        left: 1rem;
        right: 1rem;
        bottom: 1rem;
        color: #ffffff;
      }
      .h10 h3 {
        margin: 0;
        color: #ffffff;
        font-size: 1.35rem;
      }
      .h10 p {
        margin: 0.2rem 0 0;
        color: rgba(255, 255, 255, 0.72);
      }

      @media (max-width: 960px) {
        .option {
          grid-template-columns: 1fr;
        }
        .preview {
          grid-template-columns: 1fr;
        }
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .option {
          opacity: 1;
        }
        .h01 .panel,
        .h04 .flip,
        .h05 .slices i,
        .h06,
        .prox {
          transition: none !important;
          transform: none !important;
        }
        .p03.near .medal i {
          animation: none !important;
        }
        .p08.near .cursor {
          animation: none !important;
          opacity: 1;
        }
      }
    `,
  ],
})
export class CardMockupsPage implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);

  ngAfterViewInit(): void {
    const root = this.host.nativeElement as HTMLElement;
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.querySelectorAll('.option').forEach((node) => ((node as HTMLElement).style.opacity = '1'));
      return;
    }
    animate(
      root.querySelectorAll('.option'),
      { opacity: [0, 1], y: [22, 0] },
      { duration: 0.48, delay: stagger(0.05), ease: [0.22, 1, 0.36, 1] }
    );
    this.paintRipples();
  }

  tilt(event: PointerEvent): void {
    const card = event.currentTarget as HTMLElement;
    const panel = card.querySelector('.panel') as HTMLElement | null;
    if (!panel) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 16;
    const ry = (x - 0.5) * 18;
    panel.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  }

  untilt(event: PointerEvent): void {
    const panel = (event.currentTarget as HTMLElement).querySelector('.panel') as HTMLElement | null;
    if (panel) panel.style.transform = 'rotateX(0deg) rotateY(0deg)';
  }

  clipOn(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).classList.add('on');
  }

  clipOff(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).classList.remove('on');
  }

  spot(event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--sx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty('--sy', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    el.classList.add('lit');
  }

  unspot(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).classList.remove('lit');
  }

  magnet(event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 14;
    el.style.transform = `translate(${x}px, ${y}px)`;
  }

  unmagnet(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).style.transform = 'translate(0, 0)';
  }

  parallax(event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    const bg = el.querySelector('.bg') as HTMLElement;
    const emblem = el.querySelector('.emblem') as HTMLElement;
    const title = el.querySelector('h3') as HTMLElement;
    if (bg) bg.style.transform = `translate(${x * -18}px, ${y * -14}px)`;
    if (emblem) emblem.style.transform = `translate(${x * 12}px, ${y * 10}px)`;
    if (title) title.style.transform = `translate(${x * 6}px, ${y * 5}px)`;
  }

  unparallax(event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement;
    el.querySelectorAll<HTMLElement>('.bg, .emblem, h3, p').forEach((node) => {
      node.style.transform = '';
    });
  }

  field(event: PointerEvent): void {
    const row = event.currentTarget as HTMLElement;
    const cards = Array.from(row.querySelectorAll('.prox')) as HTMLElement[];
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(event.clientX - cx, event.clientY - cy);
      const t = Math.max(0, 1 - dist / 300);
      const scale = 0.88 + t * 0.2;
      card.style.transform = `scale(${scale})`;
      card.classList.toggle('near', t > 0.42);
    });
  }

  unfield(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).querySelectorAll('.prox').forEach((node) => {
      const card = node as HTMLElement;
      card.style.transform = 'scale(0.9)';
      card.classList.remove('near');
    });
  }

  glass(event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty('--gy', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }

  unglass(event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement;
    el.style.setProperty('--gx', '30%');
    el.style.setProperty('--gy', '20%');
  }

  ripple(event: PointerEvent): void {
    const card = event.currentTarget as HTMLElement;
    const canvas = card.querySelector('canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    this.drawRipple(canvas, x, y, 1);
  }

  unripple(event: PointerEvent): void {
    const canvas = (event.currentTarget as HTMLElement).querySelector('canvas');
    if (canvas) this.drawRipple(canvas, canvas.width * 0.5, canvas.height * 0.5, 0);
  }

  private paintRipples(): void {
    const root = this.host.nativeElement as HTMLElement;
    root.querySelectorAll<HTMLCanvasElement>('.h10 canvas').forEach((canvas) => {
      this.drawRipple(canvas, canvas.width * 0.55, canvas.height * 0.45, 0);
    });
  }

  private drawRipple(canvas: HTMLCanvasElement, x: number, y: number, strength: number): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0b1f3a');
    grad.addColorStop(1, '#1c3354');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 10; i++) {
      const yy = (h / 10) * i + ((x + y) * 0.02) % 8;
      ctx.strokeStyle = `rgba(255, 255, 255,${0.04 + i * 0.01})`;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 6) {
        const dist = Math.hypot(px - x, yy - y);
        const bump = Math.exp(-dist / 70) * strength * 16;
        const wave = Math.sin(px * 0.04 + y * 0.02) * 3;
        const py = yy + wave - bump;
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    if (strength > 0) {
      const glow = ctx.createRadialGradient(x, y, 4, x, y, 90);
      glow.addColorStop(0, 'rgba(255, 255, 255,0.28)');
      glow.addColorStop(1, 'rgba(255, 255, 255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 90, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
