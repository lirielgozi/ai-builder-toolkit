# Choosing a direction

Read this before designing any new page, and whenever the complaint is "it looks generic" or "it
looks like AI". The goal is a look that this subject asked for.

Contents: [Method](#method) · [Type](#type) · [Colour](#colour) · [Layout](#layout) ·
[Pictures](#pictures) · [Words](#words) · [No customers yet](#no-customers-yet) · [Worked examples](#worked-examples) ·
[Checking a direction](#checking-a-direction)

## Method

1. **Collect the subject's own things.** List ten to fifteen concrete nouns from its world: tools,
   materials, places, paperwork, packaging, uniforms, signs, times of day. For a bakery: proving
   baskets, flour sacks, the slate with today's loaves, string, oven doors, five in the morning.
   Skip abstract words such as trust, growth and innovation. They have no colour or shape.
2. **Find what it already looks like.** Every trade has printed matter and screens of its own:
   timetables, seed packets, lab notebooks, ticket stubs, ledgers, score sheets. These carry
   layouts and type styles that its audience knows.
3. **Pick one idea to lead.** One, not a blend. A direction with three references turns into
   average.
4. **Turn it into four decisions:** type, colour, one picture, layout.
5. **Decide what to leave out.** Naming what the page will not have (no cards, no icons, no second
   colour) keeps it specific while you build.
6. **Match the volume to the job.** A festival can shout. A tax form, a clinic and a tool people
   use all day should be quiet, and their character comes from type, spacing and wording.

If you can, think of two or three different directions, then choose. The first idea is usually
the most common one.

An existing brand settles much of this. Then the direction is how to use its colours and type with
more conviction, not a replacement.

## Type

Type does more for character than any effect, because it is on every part of the page.

- **Choose the voice first.** Ask how the subject would sound read aloud: dry, warm, exact, loud.
  Then look for a typeface that sounds like that.
- **Two families are enough.** One with character for headings, one that is comfortable for
  reading. One family with a wide range of weights also works.
- **Pair by contrast or by kinship.** A narrow heavy sans with a calm serif is contrast. A sans and
  a serif from one designer or one superfamily is kinship. Two similar sans faces look like a
  mistake.
- **Check the letters you need.** Accents, other scripts, currency signs, tabular figures and a
  slashed zero are missing from many fonts. Set the real headline and a real table before
  committing.
- **Use size with nerve.** A headline three to six times the body size, with little in between,
  reads as a decision. Five sizes close to each other read as indecision.
- **Do not reach for the same face every time.** If it was in the last three projects, choose
  something else.

| Voice | Look for | Kind of place |
|---|---|---|
| Exact, technical | Grotesque with open figures, a mono for data only | Instruments, developer tools |
| Printed, considered | Text serif with real italics, small sizes that hold up | Publishing, archives, law |
| Loud, physical | Condensed heavy sans, tight setting | Sport, posters, markets |
| Warm, hand made | Soft serif or a humanist sans with uneven rhythm | Food, craft, care |
| Civic, plain | Sturdy sans made for signs | Transport, health, public services |

Load only the weights you use, prefer `woff2`, and set `font-display: swap` with a fallback of
similar width so the page does not jump.

## Colour

- **Take it from an object.** Not "blue for trust" but the blue of an enamel sign, a work jacket or
  a swimming pool floor. An object gives a precise shade and usually its partner as well.
- **Let one colour lead.** Give it a real area of the page, not only the buttons. A page that is
  mostly one confident colour is remembered better than a white page with five accents.
- **Give the accent one job.** If it marks what can be clicked, it does not also decorate headings.
- **Watch the drift in software and money topics.** Left alone, they slide to green or blue with an orange
  accent. If you are heading there, look away from the screen: at the paper the work used to be done on,
  the place it happens, the goods being counted, the stamp, the folder, the van. Take the colour from
  one of those, and be able to say which.
- **Then the neutrals follow.** Tint them toward the leading hue. See `color-and-depth.md`.

## Layout

Take the layout from how the content is used, not from a template:

- Things compared across the same facts make a **table**.
- Things done in order make a **sequence**, and only then do numbers belong beside them.
- One thing looked at closely makes a **large picture with notes**.
- Things browsed for pleasure make a **wall of uneven sizes**.
- An argument makes **text in one good column**.

The default page is a centred hero, a logo row, three cards, alternating picture and text, quotes,
a price table and a footer. Any of these can be right. All of them in that order means no one
decided. For each section ask what a visitor wants to know at that point, and delete the section if
there is no answer.

**A bento grid is a default too.** Tiles of mixed sizes with an icon and two lines in each are three equal
cards in a new shape. Use one only when the tiles hold truly different things, such as a picture, a price
list, a map and a date, and one clearly leads. See `bento-reflow`.

Show the product or the thing itself on the first screen whenever it exists.

Two more defaults to question: **text on the left with a product picture on the right**, and a **closing
band with copy beside a form card**. For software, try one of these instead:

- **The product is the first screen.** Full width and usable, with one line above it saying what it is.
- **One real case runs through the page.** A single order, claim or patient file moves from section to
  section, and each part shows what happens to it next. Label it as an example.
- **A document from the subject's world is the layout:** an invoice, a shift rota, an inspection sheet, a
  message thread. The page's own points sit where that document's entries would be.
- **The end grows out of the page.** Finish on the last step of the case, with the action in that step, or
  on one plain line and a button. A form card is worth it only if the form is short and really goes
  somewhere.

## Pictures

- **One picture that could belong to nobody else.** The real workshop, the real screen, a drawing
  made from the subject. It does more than a page of stock photos.
- **A live piece of the product** is often the best picture: a working calculator, today's
  timetable, a playable sample.
- **Drawing in code is fine when it means something**, such as a tide curve, a floor plan or a
  stitch pattern. Abstract blobs, floating shapes and grids of dots mean nothing.
- **Treat photos as a set:** same light, same crop logic, same colour temperature.
- **When there is no picture yet**, use strong type and a layout that is complete without one. Tell the
  user in your reply exactly what to photograph and where it would go. Never pass off a generated or stock person as staff or
  a customer.

## Words

Vague words make a page look generated faster than any gradient.

- **Headline:** what it is or does, for whom. "Tide times for twelve harbours, updated each
  morning" works. "Navigate your day with confidence" could sell anything.
- **Use the customer's nouns.** If they say "job sheet", do not say "workflow document".
- **Buttons say what happens:** "Book a table", "Download the PDF". "Get started" is a guess.
- **Cut** pairs of short slogans, "not just X but Y", lists of three adjectives, and words such as
  seamless, effortless, elevate, unlock and supercharge.
- **Two short sentences side by side are a slogan,** as in "Less admin. More baking." Write one full
  sentence that says something only this product could say.
- **Be exact, or be silent.** "Reply within one working day" only if it is true. When a fact is missing,
  leave the claim out of the page and list it for the user in your reply. The page should read as
  finished without it, with no gap and no placeholder.
- **Small text counts:** error messages, empty states, form hints and the footer are where care
  shows.

## No customers yet

A new product has no logos, quotes or numbers to show. That is fine to leave unsaid, and never something
to fill in.

- **Offer an action that is real.** "Try it with a sample order" when the example works on the page. "Join
  early access" only if there is a list and someone will write to it. "Start free trial" only if there is
  one. If nothing exists yet, ask the user what should happen, and say in your reply what is simulated.
- **Replace proof with evidence:** the product working on an example the visitor can change, a plain
  account of how it works and what it does with their data, its limits, and the price if it is known.
- **Say who makes it,** if the user supplied that. A real name and a reason for building it do more than a
  row of grey logos.
- **Never invent** a waiting list count, "trusted by", a rating, a launch date or a number of places left.

## Worked examples

These show the reasoning. The subjects are made up. Do not reuse the palettes or layouts, because
copying them brings back the problem this file is about.

**If your brief matches an example, or comes close, treat that example as used up.** Its idea is now the
first one everybody would have. Put it aside, along with its colours, type and picture, and start again
from this subject's own objects: what this business has on its bench, wall, van and paperwork that the
next one does not. The same goes for the tide table in `SKILL.md`.

### A workshop that restores pipe organs

- **From its world:** ranks of metal pipes, turned stop knobs with engraved labels, wind chests, felt.
- **Direction:** the stop knob. Each service is a round label with small engraved lettering.
- **Type:** an engraver's roman for names, with a plain serif for the long case histories.
- **Colour:** dull pipe metal and dark oak, with the red of the felt used once.
- **Picture:** one rank of pipes in height order, running the full width of the page.
- **Layout:** the pipes set the rhythm, so columns step down in height across the first screen. Below
  that, one restoration told in order, because clients choose on past work.
- **Motion:** a knob pulls out a few pixels when chosen. Nothing else moves.

### A clinic for sleep problems

- **From its world:** tired people reading at three in the morning, dim lamps, sleep diaries.
- **Direction:** a page that is kind to someone awake at night. Dark first, low glare, short lines.
- **Type:** a soft readable serif at a large size, one family only.
- **Colour:** deep warm brown and lamp amber. No clinical blue and no bright white.
- **Picture:** a real sleep diary page, filled in as a sample and labelled as one.
- **Layout:** one column, one question at a time, phone number always in view.
- **Motion:** none beyond focus and press. Calm is the message.

### An API for shipping rates

- **From its world:** packing slips, weight breaks, zone maps, barcodes, carrier cut off times.
- **Direction:** the rate table is the product, so the first screen is a real one that recalculates.
- **Type:** a crisp grotesque, a mono only for codes and numbers, tabular figures throughout.
- **Colour:** label white, thermal print black, parcel tape brown as the single accent.
- **Picture:** the live table. Change the weight and the prices change.
- **Layout:** dense and left aligned, with the request and the answer side by side.
- **Motion:** changed cells tint briefly so the eye finds them. No scroll effects.

### A weekend festival of folk music

- **From its world:** woodcut posters, wristbands, field maps, mud, dusk.
- **Direction:** a two colour printed poster that keeps going as you scroll.
- **Type:** a wide wood type face, huge, with a sturdy sans for times.
- **Colour:** two inks that overprint to make a third. The whole page is coloured.
- **Picture:** a woodcut of the actual field with its one oak.
- **Layout:** the running order as a poster, names sized by slot, then a plain map and a plain list.
- **Motion:** the page turns from day ink to night ink at the evening acts. That is the one moment.

### Bookkeeping software for small firms

- **From its world:** ledger ruling, carbon copies, red and black figures, month end.
- **Direction:** the ledger page. Rules and columns do the work that boxes and cards usually do.
- **Type:** a sans with excellent figures. Numbers are the heroes, right aligned.
- **Colour:** ledger green tint, dark green ink. Red is kept for what is owed.
- **Picture:** a real month being closed, using sample data that says it is sample data.
- **Layout:** full width tables, few boxes, totals on a double rule as accountants draw them.
- **Motion:** almost none, since people are here all day. Closing the month gets a small finish.

### A portfolio for a landscape photographer

- **From its world:** contact sheets, map references, weather, long drives, prints on a wall.
- **Direction:** the contact sheet. Frames, frame numbers, one circled.
- **Type:** one quiet sans, small. The photographs speak.
- **Colour:** neutral on purpose, so the page does not tint the prints.
- **Picture:** all of them, uncropped, in their own proportions.
- **Layout:** a dense sheet that opens to one frame filling the screen, with place and date.
- **Motion:** the chosen frame grows from its place on the sheet and returns to it.

## Checking a direction

- **Swap test:** put another company's name on it. If it still works, start again.
- **Glance test:** a stranger must understand the first screen or the banner at first glance, in about three
  seconds. A clever metaphor that needs explaining fails, however well it is drawn. Use the plain thing.
- **Insider test:** would someone in the trade smile at a detail, or see a cliche? The obvious
  symbol (a chef's hat, a gavel, a light bulb) is usually the cliche.
- **Habit test:** is this what you made last time, or what every new site looks like this year?
- **Use test:** does the idea help a visitor do the thing they came for? If it gets in the way, use
  it more quietly.
- **Accident test:** does it copy a living artist's or a competitor's recognisable design? Take
  structure from a trade's common forms, not from one person's work.
