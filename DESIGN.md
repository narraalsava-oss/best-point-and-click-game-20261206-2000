# THE CLOCKMAKER'S LAST CHIME — Design & Verification Log

## Research summary (done before building)

Sources consulted from memory of the genre canon (Ludo Atlas genre handbook;
Bill Tiller / Larry Ahern's 21 adventure-game tips; Monkey Island, Broken
Sword, Machinarium conventions):

- Core loop: observe scene → pick up items, note clues → talk to NPCs →
  combine/use → solve → story advances. Story and puzzles interlock; puzzles
  are motivated by the story, never "combine everything with everything".
- No dead ends, player never dies; a hint is always available; every click
  gets a response (wrong-combination fallback lines are half the charm).
- Show the barrier BEFORE the way to overcome it; design puzzles backward
  from the locked goal.
- Context cursor (walk arrow vs hand/eye on hover) + hotspot name tooltip, so
  nobody pixel-hunts.
- Judge rubric for this bounty (from the kit, in order): (1) a complete
  point-and-click game shown in screenshots: painted scene with a character,
  three hotspots that look usable, a dialogue line, inventory strip with two
  objects; (2) fun/depth: puzzles solved from the story, an NPC who REMEMBERS
  what you did, a scene worth re-reading; (3) feel/polish: walking and using
  answer at once, a cursor that says what answers back, pacing that never
  leaves you waiting; (4) look/originality: backgrounds with a clear focal
  point, characters readable by silhouette, own art voice, nothing copied;
  (5) structure: source split into files with one clear job each, named for
  what they do.

## The game

Wren, apprentice clockmaker, must ring the Great Chime before midnight or the
town's Festival of Lights never begins. The chime hammer is missing and the
clock stopped at 11:47 — the barrier is shown first, on the title screen and
in the opening line.

Puzzle chain, designed backward from the locked goal (ring the chime):
1. Brass key hidden in the workbench drawer → unlocks the clock cabinet.
2. The cabinet holds the missing chime hammer (take it) and the stuck gear.
3. Oil can from the shelf frees the stuck gear → the clock runs again and the
   belfry door unlocks.
4. Climb to the belfry, pull the chime cord with the hammer restored →
   midnight chime, festival lights, win.

Master Bram, the old clockmaker, REMEMBERS: his dialogue has four distinct
states (before the key, after the key, after the gear is oiled, after the
chime). A Hint button (H) always gives Bram's contextual advice. No dead
ends, no fail state; every click answers with a line.

## Winning-standard checklist (criteria 1–5, concrete and checkable)

1. Complete game in screenshots: cover shows painted workshop, Wren, three
   usable hotspots (drawer, cabinet, Bram — marked with brass sparkle
   markers), a dialogue line in the dialogue bar, inventory strip with exactly
   two objects (brass key + oil can). Shot 2: key used on the cabinet.
   Shot 3: Bram's memory-state dialogue. Shot 4: belfry finale.
2. Depth: four-step story-driven chain; Bram's 4 memory states; wrong-use
   fallback lines; belfry scene worth re-reading (bell, cord, festival
   lights below).
3. Feel: click a hotspot and Wren walks there, THEN uses it — one click,
   walking and using answer at once; hover changes the cursor (arrow / hand /
   eye / talk bubble) and the tooltip bar names the hotspot; no waiting:
   walk speed 260 px/s, dialogue advances on click.
4. Look: warm brass/amber workshop against a deep-blue night window (the
   focal contrast), the Great Clock as the clear focal point; Wren reads by
   silhouette (tall pointed cap + red scarf); Bram reads by silhouette
   (white beard + hunched coat); all art drawn in code, no borrowed images.
5. Structure: one job per file — config, random, audio, input, cursor,
   dialogue, inventory, puzzles, scenes, world, render, shots, main — named
   for what they do.

## Verification log

- 2026-12-07 ~03:40 WIB — Full playthrough in headless Chromium (Playwright,
  1280x900): title → Begin → talk to Bram (state 0) → drawer (brass key) →
  oil can → select key → cabinet (opens, hammer + gear revealed) → take
  hammer → select oil → gear (clock ticks, second hand runs, belfry door
  unlocks) → Hint button (contextual line) → door → belfry → cord → win
  screen ("THE CHIME RINGS!", "49s to spare", Play Again). Zero console
  errors, zero page errors, zero external requests (56 local requests only).
- 2026-12-07 ~04:10 WIB — Inventory-label fix (bug 11 below): slots moved
  up 4 px, label baseline moved up to 887. All 4 screenshots retaken
  (1280x900 JPEG, 61–80 KiB, ≤256 KiB); pixel check: labels end at row 889
  in every shot, 11 px clear margin to the bottom edge; "Brass Key" and
  "Oil Can" fully readable including the 'y' descender. Full playthrough
  re-run (title → Begin → Bram → key → oil → cabinet → hammer → gear →
  Hint → door → cord → win), zero console errors. `MAKEFUN_OUTPUT_DIR=out
  node main.ts` run twice → byte-identical output (`diff -r` clean).
- Keyboard: H shows a contextual hint, M mutes ("Muted." announced), Esc
  pauses with overlay and resumes.
- Screenshots: 4 real renders via ?shot=cover|key|bram|finale (autopilot
  drives the real walk-then-use actions), 1280x900 JPEG, 63–83 KiB each
  (limit 256 KiB), no console errors on capture.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` run twice → byte-identical output
  (`diff -r` clean). dossier.json 485,950 bytes (limit 1.5 MiB).
- Grep of game/: no http://, https://, fetch(, XMLHttpRequest, eval,
  new Function, service worker or cookie — the only URL is the favicon
  data: URI.
- vendor/makefun-game.ts verified byte-identical to the kit starter's copy.

### Bugs found and fixed during verification
1. Playtest 1 failed to pick up the key: the test clicked a second hotspot
   before Wren finished a 3 s walk, cancelling the pending action. Game
   behaviour is correct (a new click overrides), the test's waits were too
   short — lengthened to 6 s per long walk; full chain then passed.
2. Moon rendered as a pale egg (two overlapping light circles). Fixed:
   crescent is now a moon disc with a sky-coloured bite taken out.
3. Inventory item labels clipped at the strip's bottom edge (slot geometry).
   Fixed: slots 60 px at y+8, labels at y+73.
4. Dialogue second line cramped against the strip divider. Fixed: 20 px
   font, 24 px line height.
5. Bram was drawn in the belfry scene too. Fixed: Bram draws only in the
   workshop.
6. The bell read as a lampshade (narrow crown, straight sides). Redrawn
   with a wider crown, curved skirt and flared lip; golden overlay softened
   (0.45 → 0.22 alpha); ringing shimmer changed to faint rim arcs.
7. Belfry arches rendered as giant grey semicircles. Replaced with stone
   columns + top beam; stairs given per-step edges.
8. Esc pause showed no overlay: the pause lived in main.js's local `screen`
   while the renderer read `world.state.screen`. Fixed with a `setScreen`
   helper that keeps both in step (also used for visibilitychange pause);
   verified the "Paused" overlay now appears.
9. Star positions were re-randomised every frame (flicker). Fixed with a
   deterministic index-based star function.
10. First capture had one 404 console error (favicon). Fixed with
    `<link rel="icon" href="data:,">`; captures now report zero issues.
11. Inventory labels STILL half-clipped at the canvas bottom edge in all 4
    screenshots (main-session review of the 03:40 captures): bug 3's fix
    (slots at y+8, labels at y+73 → baseline 893) left only ~4 px below
    the 'y' descender, so the labels read as cut off. Fixed properly:
    slots moved up to STRIP_Y+4 (816–876) and the label baseline moved up
    to y+SLOT_SIZE+11 = 887 (render.js, drawInventoryStrip). Labels now
    end at row 889 with 11 px clear margin; verified by pixel check on
    all 4 retaken screenshots and by viewing the cover.
