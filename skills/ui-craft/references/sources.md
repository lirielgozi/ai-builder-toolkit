# Sources and credits

This skill grew from a study of ten public reels in December 2026. Their ideas shaped the rules and
the choice of effects. The snippets were rebuilt from scratch, by watching how each effect behaves
and then writing new code for it. No source files, paid material or prompts from the creators were
used, and none of them has reviewed or endorsed this skill.

| No. | Creator | What it contributed | Link |
|---|---|---|---|
| 1 | David Mraz (@davidm_ai) | Animation and UX principles shown as small interface moments | https://www.facebook.com/reel/1606757094808793 |
| 2 | DucTuyen Design | A catalogue of looping micro animations in light and dark, and the diagonal theme wipe | https://www.facebook.com/reel/3480126862197702 |
| 3 | Nathan Cole (nathancole.ai) | Seventeen polish fixes for a site that looks vibe coded | https://www.facebook.com/reel/4455632431417608 |
| 4 | Charles Liu | Ten CSS design rules, with the code shown on screen | https://www.facebook.com/reel/1115590641265228 |
| 5 | Ania Kubow | The button lit from above, built from four shadow layers and a press state | https://www.facebook.com/reel/28231143453248417 |
| 6 | Braxton Bruzzy | Ten component transitions that need asking for | https://www.facebook.com/reel/2286968352177796 |
| 7 | David Mraz, who also made reel 1 | A bento grid whose named areas change at each width, in a frame you can resize | https://www.facebook.com/reel/2391411825139165 |
| 8 | Charles Liu, who also made reel 4 | Gradients of several colours grown from a pale base, with grain. He credits Palak and Mai (`mai_designlabo`) for inspiration | https://www.facebook.com/reel/2260751424834691 |
| 9 | Charles Liu | Twenty principles of UX and animation, before and after. He credits Raphael Salaja, The Illusion of Life, Laws of UX by Jon Yablonski and Emil Kowalski | https://www.facebook.com/reel/2159540624770411 |
| 10 | Calvin Moses. The poster is credited on screen to @awe0_io | 36 Ways to Change a Number: digits that roll by direction, a price that drops, and a total followed by its change | https://www.facebook.com/share/v/1PjQavcpq7/ |

A few short CSS rules are close to what reels 4 and 5 showed on screen, because the technique is the
rule itself: the radius subtraction, the carousel mask and the four shadow layers. The same goes for
moving tiles by rewriting `grid-template-areas`, seen in reel 7, though the maps here are different.
They are credited here for that reason.

The comment at the top of each snippet names its reel, or says `added` where the effect did not come
from one.

## Where this skill differs from the reels

| Reel said | This skill says | Why |
|---|---|---|
| Use `100svh` (3), use `100dvh` (4) | `100svh` for heroes, `100dvh` for app shells and overlays | `dvh` changes as the address bar moves, which shifts a page that scrolls |
| Borders in black at 12 percent | Light transparent borders in dark mode, and stronger ones on form fields | Black almost disappears on dark, and a field's outline needs contrast |
| Inner radius is outer minus padding | The same, with a floor of zero | The gap can be larger than the radius |
| Blend gradients in OKLCH | Start with OKLab, use OKLCH when the extra hues are wanted | OKLCH goes round the colour wheel |
| Multiply product photos | Only on light surfaces | It darkens everything below it |
| Slashed zeros in codes | The same, after checking the font | Many fonts do not have the shape |
| 24 frames a second or more | Aim for the screen's own rate | 24 suits film, not direct control |
| Resize the grid with `@media` (7) | `@container` | A frame or a narrow column changes width while the window does not |
| The areas put tiles in a different order at each width (7) | Maps that all read in the order of the source | Areas do not change the Tab or reading order |
| One set of colours for each feeling: warm, trustworthy, expensive, futuristic (8) | Take the colours from the subject | What a colour means depends on culture, trade, contrast and type |
| Keep animation under 300 ms, never at a constant speed (9) | A good default for small moves. Large and rare moves take longer, and progress is linear | His own best examples run longer, and a bar that eases misreports the work |
| 24 by 24 px shown as the bad target (9) | 24 is the WCAG 2.2 AA minimum, 44 is AAA and our recommendation | Small is allowed, large is kinder |
| Accept whatever people type (9) | Accept it, show what was understood, and ask when it can mean two things | 03/04 is April in one country and March in another |
| Totals that count up through every value (10) | The real value at once, and only the changed digits roll | A count up shows numbers that were never true |
| Scramble, slot machine, blur and particles shown beside everyday numbers (10) | Only for games and posters | They hide the number while they run |
| 300 ms highlighted as the right duration | Depends on size, distance and how often it is seen | One number does not fit a toggle and a side panel |

## References used for checking

- MDN: [@starting-style](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style),
  [light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark),
  [linear()](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear),
  [animation-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline),
  [font-variant-numeric](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric)
- web.dev: [viewport units](https://web.dev/blog/viewport-units),
  [animation performance](https://web.dev/articles/animations-guide),
  [reduced motion](https://web.dev/articles/prefers-reduced-motion),
  [view transitions](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available)
- W3C: [colour interpolation](https://www.w3.org/TR/css-color-4/#interpolation),
  [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html),
  [non text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- [Web features explorer](https://web-platform-dx.github.io/web-features-explorer/) and
  [Can I use](https://caniuse.com/) for browser support
- Nielsen Norman Group: [animation duration](https://www.nngroup.com/articles/animation-duration/)
