<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

# Scenery pack spec (schema 1, version 1.16.1; 1.17, 1.18, 1.18.1, 1.19, 1.20, 1.21, 1.22 and 1.23 in draft)

This is the contract between ForgeCoach's board scenery and an **art pack**: a
folder of images, sprite sheets and short loops, with one `scenery.json`
manifest, served from your own machine. ForgeCoach ships only the engine and a
built-in procedural fallback. Packs are never committed to this repository.

- Engine: `src/ambience/` (model, events, manifest validator, loader), `src/ui/ambience/` (renderer, preview page).
- Preview: open ForgeCoach at `#ambience` (no engine needed).
- The validator is strict: what it refuses is listed on `#ambience`, with the path of the field and why.

**Versions.** The `schema` number stays `1`; minor versions only add optional
fields, so a pack written for an earlier version keeps working unchanged.

| Version | What it added |
| --- | --- |
| 1.0 | Biomes, stages, layers (image, sprite, video), bloom, idle, strip. |
| 1.1 | Sprite `fit` and `anchor`; the moving-layer budget warning; Local Network Access notes (§5). |
| 1.2 | Optional one-shot **`effects`** (§2, *Effects*): creature enters, attack, damage to a player or a creature, landfall and stage up, for the whole pack or per biome; their budgets (§3) and reduced-motion behaviour (§4). An optional top-level `spec` field. A pack may now have effects and no stage art. |
| 1.3 | Optional **board accents** (§2, *Board accents*): per biome and stage, an `overlay` list of corner and edge pieces drawn in the player's area outside the strip, with `overlayMode` (`replace` / `add`) across stages; their budgets (§3); the rendering rules (beneath the cards, small widths, reduced motion, Settings → Board accents). A pack may have accents and no stage art. |
| 1.4 | One more accent piece, the **full-area** piece (§2, *Full-area accents*): `anchor: "area"`, one transparent picture across the whole player area, beneath the strip and the cards, with `fit`, an optional `safe` rect or `position`, `minWidthPx`; at most one per stage; its own budget (§3). Every other piece and every 1.0–1.3 pack is unchanged. |
| 1.5 | The **half board** (§2, *The half board*): the scenery fills each player's whole half of the board (Settings → Fill each side, on by default), split side by side in proportion to their lands, each biome at its own stage, both halves upright with a mist band along the centre line, and a soft dark scrim under the card rows. Optional per-stage **`half`** pictures (an opaque desktop picture and an optional portrait `phone` one, with the scene's `subjectBand` — and optional `focal` / `safe` — for the crop) and a top-level **`half`** layout (`seamRatio`, `minShare`, `mist`); their budget (§3). A 1.0–1.4 pack fills the half with its strip art, cover-cropped. |
| 1.7 | **Transition frames** (§2, *Transition frames*): an optional per-biome **`transitions`** with a few in-between pictures for each stage step (`from`, `frames` of a desktop `src` and a `phone`, a `holdMs` per frame and a `fadeMs`), played with hard cuts when a land steps the stage — limited animation, a drawing held ~200 ms, then one short fade into the new stage. A step without frames, and every 1.0–1.6 pack, cross-fades as in 1.6. |
| 1.8 | **Bridges across the seam** (§2, *Bridges across the seam*): an optional top-level **`bridges`** map keyed by a biome pair (`"forest+island"`; both orders find the one entry), each a transparent ground piece drawn over the seam where the two biomes meet on one side of the half board — a desktop `src` and a `phone` seam crop, an `anchor` on the seam (the centre's height, the width as a fraction of the half's) — faded in with the second biome, mirrored when the board has the pair the other way round; and `dualsWiden`: each of the pair's two-colour lands widens their seam (and the bridge with it). A 1.0–1.7 pack, and a pair with no bridge, keeps today's seam. |
| 1.9 | **Pair bands** (§2, *Pair bands*): a second, optional manifest, **`pairs.json`**, fetched beside `scenery.json` from a pairs URL of its own (ForgeCoach's comes with ForgeCoach's pack; `?pairs=<url>` or `off` for any page): per biome pair, the pair's own place (named for its `dual` and `shock`), three `stages` of 1.5 `half` pictures and 1.7 `transitions`, a `band` width rule (`min`, `perDual`, `max`) and a `stageMap`. Where two biomes meet on one side of the half board, the seam opens into that place, wider with every land that is both colours. Lands that make two colours count ½ / ½ as the shocks do, the Thriving lands included (§1). No pairs, or a pair without an entry, keeps the 1.8 seam. |
| 1.10 | **Calm seams** (§2, *Calm seams*), layout only, no new field: a half shows at most **three** panels (the rest fold into their nearest kept neighbour); a seam with a pair band draws **no bridge**; a half picture is never drawn half over its next stage; a full-area accent is drawn over **its own biome's panel** only; the seam mist lighter, none at a band. Every 1.0–1.9 pack and pairs manifest is read unchanged. |
| 1.11 | **Land rules** (§2, *Land rules*), classification only, no new field: a land that makes **no coloured mana** (a fetch land, Ancient Tomb, the Landscapes, Mutavault, Urza's Saga, the basic Wastes), or **any colour** (City of Brass, Exotic Orchard), draws **no biome**, and so opens no `wastes` slot; a fixed **three-colour** land splits into thirds as a Triome does; a **Pathway** (any multi-face land) counts as the face in play only; a typeless land with **no card data** draws nothing until its data loads. No land claims `wastes` any more; a pack may still paint one. |
| 1.12 | **Motifs** (§2, *Motifs*): a pair stage in `pairs.json` may carry a **`motif`**, a transparent picture painted for the band's own narrow, full-height shape (pairs-v3: the road, river or causeway both lands share, running up the seam to the horizon). A pair whose stages have a motif and **no `half`** is a *motif pair*: its seam stays the plain 1.10 seam and the motif is drawn **over** it, centred on the seam, `band` wide, so its own soft banks are the band's edges; its frames are `motifTransitions`. A band pair (1.9) may carry a motif too, drawn over its picture. Every 1.9–1.10 pairs manifest is read unchanged. |
| 1.13 | **Light and horizon** (§2, *The half board*): a stage's `half` picture (and its `phone`) may declare its **`horizon`**, and the stage its painted **`hour`** (0–24) and light **`key`** (`dawn` … `night`), so the two halves' horizons and light can be matched (ForgeCoach's pack: pack-v9.1, measured off each painting). A pack without them is read as before.
| 1.14 | **Pieces** (§2, *Pieces*): an optional top-level **`pieces`** for the scenery system of pc-results `scenery/SYSTEM.md`: per colour an **element** (a third colour inside the heaviest pair's picture) and a **front** (the weather a colour arrives in: a few frames, hard cuts, then a fade; backwards when it leaves), per card name a **landmark** (standing on the horizon), the end's **veils** (`won`, `lost`) and the **empty table** (a half picture for a side with no colour yet); each piece a transparent picture with a `place` (`sit`: `fill`, `horizon` or `ground`; `x`, `w`, `lift`); their budget (§3). Drawn on the half board only. A pack without `pieces` is read and drawn as before.
| 1.15 | **Whole-half pair panoramas** (§2, *Whole-half pair panoramas*), behind `?pairfull=1` only, default off (**on by default since pairs-v8, 2026-11-06; `?pairfull=0` turns it off**): a pair stage in `pairs.json` may carry a **`panorama`**, one picture of one place 1.6 × the half's 16 : 5 (and a 1.28 : 1 `phone`), the key's first biome the ground at its left end and the second at its right. A half of exactly two colours with a pair picture shows it across the **whole half** (the panorama, else the 1.9 `half`), and the land share **pans** it (the transition sits at the share) instead of widening a band; its stage from the two colours' total lands. Three colours: the heaviest pair's picture beside the third's panel (a placeholder until 1.14's element is drawn). `pairFullView` exposes the transition, each colour's ground and the horizon for 1.14's pieces. ForgeCoach's pairs under the flag: pairs-v4. |
| 1.16 | **Painted-in elements and one makeup rule** (§2, *Painted-in elements*), behind `?pairfull=1` for the pictures: a pair stage in `pairs.json` may carry **`elements`**, per colour that stage's panorama with the third colour's feature painted **into** the place; under the flag the half draws it instead of the panorama (a cross-fade, no cut-out on top), else the 1.14 cut-out element as before. And four corrections from the scenery review of 2026-10-24, reading the same manifests: **one makeup rule** for the panels, the pair picture and the pieces (four or five colours keep the three heaviest by their own weights; the colours dropped show nothing and **weigh nothing** in the pan or the pair choice, correcting 1.10's fold, while the stage still counts every coloured land); **pieces above every scenery layer** (the land pictures, every accent, the card-row scrim and the effects), below every card, label and control (correcting 1.14); a **front plays once its frames have loaded**; and a **load gate** for the whole-half picture (its panels until a picture of it has loaded; never blank). The pairs pack's 45 MB warning counts only the files in its own ref. Every 1.0–1.15 pack and pairs manifest is read unchanged. |
| 1.16.1 | **Sided painted-in elements** (§2, *Painted-in elements*, amended): an `elements[<colour>]` entry may give **`left`** and **`right`**, one painted panorama per pair colour's ground (the painter's `s<k>+<C>L` and `s<k>+<C>R`), and the reader draws the **heavier** pair colour's side (SYSTEM.md A5), chosen on the key's colours before any mirroring; 1.16's unsided `src` entry still reads. A picture's `phone` object may declare its own **`bytes`**, so each shape counts in the ref its own file lies in. A pairs manifest's `spec` may carry a third number (`"1.16.1"`). ForgeCoach's **pairs-v5** is the first pack written to it. |
| 1.17 (draft) | **The seam grid** (§2, *The seam grid*), behind `?pairfull=1`, whose default pairs are pairs-v8 (1.18, since 2026-11-06: the grid painted in oil, with phone cells and nothing painted in; pairs-v7.1 from 2026-11-02; pairs-v6, a grid on all ten pairs, desktop only, from 2026-10-27; the board without the flag keeps pairs-v3.1), for Justin's review on the live board: a pair in `pairs.json` may carry a **`grid`** of whole-half seam pictures keyed **`"<i>x<j>"`** by the two halves' own stages -- `i` the stage of the pair's colour earlier in the one geography (Island → Swamp → Plains → Forest → Mountain: the picture's left half), `j` the later one's -- each half its colour's mono picture at that colour's own stage (SYSTEM.md C, Option A), only the seam painted. Painted for \|i − j\| ≤ 1; further apart, the lighter half is raised to one stage below the heavier. A missing cell falls back to the pair's `stages`; a third colour on a grid picture draws nothing in the draft. Every 1.0–1.16.1 pack and pairs manifest is read unchanged. |
| 1.18 (draft) | **Phone cells and painted-in cells** (§2, *Phone cells and painted-in cells*), behind `?pairfull=1`, a draft amendment to 1.17 for the two painter lanes of 31 October 2026: a grid cell may carry a **`phone`** picture (a stage panorama's `phone` shape, 1638 × 1280) and painted-in **`elements`** (a stage's 1.16.1 sided shape, the sides in the **cell's** geography order). On a phone-shaped board a grid pair draws the cell the desktop would (the same pick) when that cell has a `phone`, and gives way to the `stages` exactly as 1.17 when it has not; a third colour on a cell draws the cell's painted-in picture on the heavier half when it has one, and nothing when it has not (1.17's rule). Warming adds the phone cells by 1.17's rules and the shown cell's painted-in pictures only. Every 1.0–1.17 pack and pairs manifest (pairs-v6 included) is read and drawn unchanged. ForgeCoach's **pairs-v7.1** (2026-11-02; pairs-v7 was the same tree, mislabelled, superseded the same day) is the first pack written to it, every cell with both, and was the flag's default until **pairs-v8** (2026-11-06: phone cells and no painted-in cells); its manifest is about 0.5 MB, so a pairs manifest may now be up to **1 MB** (256 KB until 1.18; a pack's `scenery.json` stays 256 KB). |
| 1.18.1 (draft) | **A phone's third colour on a painted cell** (§2, *Phone cells and painted-in cells*, amended), reader only, no new field: on a **phone-width screen**, where the cell shown has the third colour painted in on the heavier half but that picture has **no `phone`**, the half draws the plain cell's phone picture with the third colour's **1.14 cut-out element** (its `phone` piece; an element without one draws nothing) on the heavier pair colour's ground, placed and faded exactly as on a pair without a grid, and the caption says "swamp as an element". A desktop keeps the painted picture; a painted picture with its own `phone` is drawn on a phone as 1.18 says, never the cut-out. pairs-v7.1's 660 painted pictures have no phone picture, so on a phone every painted cell takes the cut-out. Every 1.0–1.18 pack and pairs manifest is read unchanged. |
| 1.19 (draft) | **Every colour, the base pair, no clamp** (§2, *Every colour, the base pair, no clamp (1.19)*), the owner's four rules of 2026-11-02 after the storyboard review (pc-results `scenery/STORYBOARD.md`), reader only, no new field: **(a) every colour visible** -- the fold to three is gone: a side with four or five colours keeps the pair's picture and the third colour's painted-in picture where it exists, and draws **every further colour as its 1.14 cut-out**, stacked on the pair's grounds (the heavier pair colour's holds two, side by side, the lighter's the rest), each faded by its share and never on the seam core, a phone drawing the phone pieces (1.18.1), the caption naming them; a third colour with nothing painted in draws its cut-out, else its 1.15 panel, never nothing; **(b) the pair is the base** -- the pair showing stays while both its colours are among the three heaviest, and changes only when one leaves the top three; **(c) no clamp** -- a seam grid with no cell for the two colours' own stages draws each colour's own mono picture side by side at the split, joined by the plain 1.10 seam, "island s1 \| forest s5, no seam cell", and a cell painted later is drawn with no code change; **(d) pack-v9.2 is ForgeCoach's default pack**, which turns on its batch-3 pieces -- five elements with phone pieces, fronts for W/U/B/G, the won/lost veils, the empty table -- on **every** board, with `?pairfull=1` and without. Every 1.0–1.18.1 pack and pairs manifest is read unchanged. *(Amended in 1.21, 2026-11-08: with a scenes manifest loaded, a half of two or more colours draws a scene -- its own or the nearest -- so (a) holds only on a board without scenes; on one with them a colour the nearest scene leaves out is not on the half, and the caption says "not yet painted in".)* |
| 1.20 (draft) | **Scenes** (§2, *Scenes (1.20)*): a third, optional manifest, **`scenes.json`**, fetched beside `scenery.json` from a scenes URL of its own (ForgeCoach's at `@scenes-v1`, with ForgeCoach's pack only, with `?pairfull=0` too): per exact state of a half -- its colours, each at its own stage, keyed `island2+forest3+mountain2` in the geography's order -- **one whole-half painting**, a 1.5 `half` that must carry its `phone` picture. When the half's state has a scene, the half draws that scene and nothing else -- no pair, no element, no cut-out, no band, no panel, no piece -- at a desktop and on a phone alike, never mirrored; the pair rule's memory is left alone. A state with no scene is drawn by 1.5–1.19 unchanged. Every 1.0–1.19 pack and pairs manifest is read unchanged. |
| 1.21 (draft) | **The nearest scene** (§2, *The nearest scene (1.21)*), reader only, no new field, the owner's ruling of 2026-11-08: a half of **two or more colours** whose state has no scene of its own draws the **nearest painted scene**, alone, exactly as a scene state draws (no pair, no seam cell, no cut-out, no element, no piece): the same colours at the nearest stages (the smallest largest move of any one colour; then the least total stage distance; then the heavier colours keep their stage; then below before above), else the **lightest** colour dropped and the search repeated, down to a pair and then one colour, whose own 1.5 picture is drawn as a scene. The caption names the state, the painting drawn and what is not painted yet; the scene slot carries `data-scene-for`. With a scenes manifest loaded the 1.15–1.19 pair picture, seam and cut-outs are no longer drawn for two or more colours; they stay for a board with no scenes (a pack of your own, `?scenery=procedural`, `?scenes=off`). A half of one colour is unchanged. Every 1.0–1.20 manifest is read unchanged. |
| 1.23 (draft) | **The place change is a camera move** (§2, *The place change (1.23)*), reader only, no new field: when a half's place changes and the two places share lands, the cross-fade zooms and slides the picture so every shared land in the largest subset standing in one left-to-right order in both travels from where it stands in the old place to where it stands in the new one (the rest cross-fade untracked); refused only with no shared land, other shapes, reduced motion or a scale outside [0.5, 2]. |
| 1.6 | **Growth between stages** (§2, *Growth between stages*): between two thresholds every land grows a biome a little toward its next stage — the next stage's still pictures cross-faded over the current ones by the progress, the accents thickened, the slot widened — with a short fade per land. On for every pack with no change; an optional top-level **`growth`** (`crossfade`, `seconds`) lets a pack opt out or tune the fade. |

## 1. How the scenery works

Each player's side of the board has a **strip** along its outer edge: the
bottom of your battlefield, and the far (top) edge of the opponent's, drawn
upright as a distant vista that dissolves at both ends. The strip sits *behind* the
cards. It never takes clicks and never covers cards, life, prompts or any
other game information.

- **Biomes.** There are six: `island`, `swamp`, `mountain`, `forest`, `plains`, `wastes` (from 1.11 no land claims `wastes`: §2, *Land rules*).
- **Classifying a land** (1.11; *Land rules* in §2 has the table).
  - Basic land types on the type line come first: `Land — Island Swamp` gives ½ island and ½ swamp, a Triome ⅓ each.
  - A land that chooses a colour as it enters (the Thriving lands: "Add {W} or one mana of the chosen color"): its fixed colour and the chosen one, ½ / ½, once the viewing seat's own choice is known; its fixed colour alone until then, and for an opponent's (1.9; before, it went to `wastes`).
  - A Pathway, or any card with a land face: the face in play only, so a Pathway is one colour (1.11; 1.9 counted both faces ½ / ½).
  - Otherwise, the colours the land taps for, when it makes one, two or three colours, split evenly (Seaside Citadel in thirds, 1.11).
  - Anything else is **not scenery**, like a mana rock: no coloured mana (a fetch land until it fetches, colourless lands, the basic Wastes), any colour (four or five), or no card data yet. Before 1.11 these went to `wastes`, the built-in scene.
- **Slots.** A biome claims the next slot, left to right, the first time one of its lands appears. It keeps that slot for the rest of the game. If all its lands leave, it shows a withered (greyed) stage 1.
- **Stages.** A biome's land count sets its stage:

  | Lands | Stage |
  | --- | --- |
  | 1 | 1 |
  | 2–3 | 2 |
  | 4–5 | 3 |
  | 6+ | 4 |

  A pack may change these thresholds and may define up to 6 stages. A slot past a pack's last stage shows that last stage.
- **Growth between stages (1.6).** Between two thresholds a biome also has a **progress** toward its next stage: the fraction of the way from its stage's threshold to the next one (3 lands is stage 2 at ½; 5 lands is stage 3 at ½; 6 or more is fully grown). Each land moves it, and the scene follows: the next stage's pictures fade in over the current ones by that much (§2, *Growth between stages*). A 2nd, 4th and 6th land arrive at a stage's own pictures exactly as before; the 3rd and 5th land halfway between.
- **Width.** Slot width grows a little with stage (+18% per stage), and from 1.6 smoothly with every land in between (stage plus progress), times the biome's `slot.weight`.
- **Bloom.** When a stage adds layers, the new layers *bloom in*. A layer whose `id` is also in the previous stage stays where it is and does not bloom again. Every land arrival also flashes its slot with a soft glow.
- **Events.** The scenery engine also emits *creature entered* (with the creature's colours), *attack declared* and *damage dealt* (to a player or to a creature). Each plays a short one-shot **effect**: the pack's own (§2, *Effects*), or else a built-in placeholder.
- **Accents (1.3).** Besides the strip, each player's area can carry a few **accents**: pictures in its corners and bands along its edges (vines creeping in as the forest grows, frost and spray for islands, ash for mountains). They grow with the same stages, sit beneath every card and control, and are a separate setting (Settings → Board accents, on whenever the scenery is on).
- **Full-area accents (1.4).** One more kind of accent: a single transparent picture over the whole player area, for sparse marks scattered beneath the cards (vines, dead branches, grass, sand and shells, lava) that thicken with the stage. It sits under the strip as well as under the cards, and the same setting covers it.
- **The half board (1.5).** With Settings → Fill each side (on by default), the strip grows into the player's whole half of the board: the same slots, side by side in proportion to the lands, each at its own stage, the cards on top, a soft dark band under each card row. A pack's `half` pictures are drawn where it has them; otherwise its strip art (or the built-in scene) is cover-cropped to the half. Off, the board shows the strip as in 1.4.
- **Bridges (1.8).** Where two biomes meet on one side of the half board, a pack may draw a **bridge** over their seam: a ground object that belongs to both (a river from the lagoon into the forest floor, a road from the plains up into the mountains). A two-colour land still counts ½ to each of its biomes, and also widens the seam between them a little, the bridge with it — the dual is the land that connects.
- **Pair bands (1.9).** A second, optional manifest may give each pair a place of its own: where the two biomes meet on one side of the half board, the seam opens into a third panel, the pair's landscape (named for its dual land), which widens with every land that is both colours.
- **Calm seams (1.10).** A half shows at most three biomes; a seam with a band has no bridge; a half picture changes only at a stage; a full-area accent stays over its own biome.
- **Motifs (1.12).** A pair can be a road up the seam instead of a third picture: drawn over the plain seam, so nothing is cut.
- **Whole-half pair panoramas (1.15; on by default since pairs-v8, 2026-11-06, off with `?pairfull=0`).** A half of two colours shows one picture of their pair's place across the whole half, panned by the land share; until pairs-v8 it was behind `?pairfull=1` and off for players.
- **Hidden information.** Only the viewing seat's redacted battlefield is read, so the scenery never shows anything the board does not.

## 2. Manifest format

`scenery.json` at the pack's root. Every field below is optional unless
marked **required**. Unknown fields are ignored, so you may add notes or
fields for your own tools. Two kinds of unknown *key* do get a warning, since a
typo there would silently do nothing: a key under `biomes` that is not a biome,
and a key under `effects` that is not an effect event.

### Top level

| Field | Type | Default | Notes |
| --- | --- | --- | --- |
| `schema` | `1` | — | **Required.** |
| `spec` | `"1.4"` | — | The version the pack was written for. Informational; a newer minor version than this ForgeCoach reads gets a warning (its new fields are ignored). |
| `name` | string ≤ 80 | "Untitled pack" | Shown on `#ambience`. |
| `author`, `license` | string ≤ 80 | — | Shown on `#ambience`. |
| `strip` | object | see below | Applies to the whole strip. |
| `stageThresholds` | 1–6 increasing numbers, 0.5–40 | `[1, 2, 4, 6]` | Land weight at which stage 1, 2, … begins. |
| `biomes` | object | — | **Required.** Keyed by biome name, with at least one usable biome (or at least one effect, or one accent piece). Biomes left out use the built-in scene. |
| `effects` | object | — | 1.2. One-shot effects for every biome, and `maxConcurrent`. See *Effects*. |
| `half` | object | see *The half board* | 1.5. How each half is shared between biomes and meets the other half. |
| `growth` | object | `{ "crossfade": true, "seconds": 1.2 }` | 1.6. The growth between stages: whether the next stage cross-fades in land by land, and how long one land's fade takes. See *Growth between stages*. |
| `bridges` | object | — | 1.8. A ground piece per biome pair, drawn across the seam where the two meet, and how the pair's dual lands widen that seam. See *Bridges across the seam*. |
| `pieces` | object | — | 1.14. Elements, landmarks, colour fronts, the end's veils and the empty table, drawn over a half. See *Pieces*. |

1.9's pair bands are not a field here: they are a manifest of their own, `pairs.json` (*Pair bands*).

### `strip`

| Field | Range | Default | Notes |
| --- | --- | --- | --- |
| `heightRatio` | 0.08–0.6 | 0.46 | The strip's height as a fraction of the battlefield's height… |
| `minHeightPx`, `maxHeightPx` | 24–400 / 24–600 | 64 / 280 | …clamped to these pixel bounds. |
| `seamPx` | 0–256 | 120 | The width of the gradient mask where two biomes meet (capped at 14% of the viewport width on phones). |
| `fadeRatio` | 0–1 | 0.38 | How much of the strip, measured from its inner edge (towards the board's centre), fades into the board. |
| `order` | `arrival` \| `preference` | `arrival` | `preference` puts biomes with `slot.prefer: "left"` first and `"right"` last, keeping arrival order within each group. |

### `biomes.<name>`

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `label` | string ≤ 60 | — | |
| `slot.prefer` | `any` \| `left` \| `right` | `any` | Used only with `strip.order: "preference"`. |
| `slot.weight` | 0.5–3 | 1 | Relative width. |
| `stages` | 1–6 stage objects | — | **Required.** `stages[0]` is stage 1. |
| `bloom.kind` | `rise` \| `fade` \| `grow` \| `wipe` \| `none` | `rise` | How new layers arrive. |
| `bloom.durationMs` | 0–5000 | 1400 | |
| `bloom.staggerMs` | 0–1000 | 120 | The delay between layers, back to front. |
| `idle.kind` | `sway` \| `drift` \| `breathe` \| `none` | `drift` | A gentle loop on layers with `idle: true`. |
| `idle.periodMs` | 1000–60000 | 9000 | One swing (the loop alternates). |
| `idle.amplitude` | 0–1 | 0.3 | Scaled by each layer's `depth`. At 1, `sway` is ±2°, `drift` is ±3% and `breathe` is +4%. |
| `effects` | object | — | 1.2. This biome's own effects; they win over the top-level ones. A biome may have `effects` and no `stages`: it then keeps the built-in scene and plays your effects. |
| `transitions` | object | — | 1.7. In-between pictures per stage step, played when a land steps the stage. See *Transition frames*. |

### A stage

A stage is `{ "layers": [ … ] }`, with at most **8 layers**; any extra layers
are dropped. Each stage lists its *complete* set of layers. To keep a layer
across stages, repeat it with the same `id`.

1.3: a stage may also have an `overlay` list and an `overlayMode`; see
*Board accents* below. A biome whose stages all have `overlay` and none has
`layers` keeps the built-in scene in its strip and draws your accents.

### A layer

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `id` | `[A-Za-z0-9][\w.-]*`, ≤ 40 | — | **Required**, and unique within the stage. |
| `kind` | `image` \| `sprite` \| `video` | — | **Required.** |
| `src` | URL | — | **Required.** For `image` and `sprite`: `.webp` `.avif` `.png` `.jpg` `.svg`. For `video`: `.webm` or `.mp4`. |
| `src2x` | URL | — | `image` / `sprite`: the 2x file (used through `srcset`). |
| `fallback` | URL (`.mp4`) | — | `video`: for browsers without webm alpha (Safari). |
| `poster` | URL (image) | — | `video` / `sprite`: the still shown with reduced motion. |
| `frames`, `cols`, `rows`, `fps` | 1–120, 1–32, 1–32, 1–60 | — | `sprite` only, and required for it. `frames` must equal `cols × rows`. Frames run left to right, then top to bottom. |
| `depth` | 0–1 | 0.5 | Parallax factor: 0 is far and barely moves, 1 is near. Scales the idle motion and how far the layer travels when it blooms. |
| `blend` | `normal` `screen` `multiply` `overlay` `lighten` `darken` `soft-light` `color-dodge` `plus-lighter` | `normal` | CSS `mix-blend-mode`. |
| `z` | −100–100 (whole) | 0 | Stacking within the slot; higher is nearer. |
| `opacity` | 0–1 | 1 | |
| `x`, `y` | −1–1 | 0 | The box's left edge and bottom edge, as fractions of the slot's width and the strip's height. |
| `w`, `h` | 0.01–2 | 1 | The box's size, in the same fractions. |
| `fit` | `cover` \| `contain` \| `fill` | `cover` | How the picture fills the box, as CSS `object-fit`. Applies to every kind: a sprite's frame window keeps the frame's natural aspect (sheet width ÷ `cols` by sheet height ÷ `rows`) with `contain` and `cover`, and only `fill` stretches it. |
| `anchor` | `center` `top` `bottom` `left` `right` `top-left` `top-right` `bottom-left` `bottom-right` | `center` | Where the picture sits in its box with `contain` (or which part is kept with `cover`), as CSS `object-position`: `bottom` is `50% 100%`, `bottom-left` is `0% 100%`. Ignored with `fill`. Use `bottom` for objects that stand on the ground, such as palms in a narrow box, so they don't float. |
| `idle` | boolean | true | Whether the layer takes part in the biome's idle loop. |

**URLs** are either relative, resolved against the folder holding
`scenery.json`, or absolute `http://` / `https://`. Refused:
- any other scheme (`data:`, `javascript:`, `blob:`, `file:`);
- protocol-relative `//host`;
- user names or passwords in the URL;
- spaces, quotes, brackets, backslashes or control characters;
- anything over 512 characters.

**Out-of-range numbers** and unknown names (`fit`, `anchor`, `blend`, …) fall back to their defaults, with a warning. A layer
with a bad URL or sprite grid is dropped. A biome with no usable layer falls
back to the built-in scene. A manifest over 256 KB is refused. A stage
with more than 2 moving layers (sprites and videos) gets a warning, as it is
over budget (§3), but its layers are kept.

### Worked example: the island biome

<!-- example-manifest -->
```json
{
  "schema": 1,
  "name": "Justin's tidewater",
  "author": "Justin",
  "license": "private, not for redistribution",
  "strip": { "heightRatio": 0.46, "minHeightPx": 64, "maxHeightPx": 280, "seamPx": 120, "fadeRatio": 0.38, "order": "arrival" },
  "stageThresholds": [1, 2, 4, 6],
  "biomes": {
    "island": {
      "label": "Tidewater isles",
      "slot": { "prefer": "left", "weight": 1.1 },
      "bloom": { "kind": "rise", "durationMs": 1600, "staggerMs": 140 },
      "idle": { "kind": "drift", "periodMs": 9000, "amplitude": 0.35 },
      "stages": [
        {
          "layers": [
            { "id": "sky", "kind": "image", "src": "island/s1-sky.webp", "src2x": "island/s1-sky@2x.webp", "depth": 0, "z": 0, "idle": false },
            { "id": "sea", "kind": "video", "src": "island/sea-loop.webm", "fallback": "island/sea-loop.mp4", "poster": "island/sea-still.webp", "depth": 0.3, "z": 10, "y": 0, "h": 0.45 }
          ]
        },
        {
          "layers": [
            { "id": "sky", "kind": "image", "src": "island/s1-sky.webp", "src2x": "island/s1-sky@2x.webp", "depth": 0, "z": 0, "idle": false },
            { "id": "sea", "kind": "video", "src": "island/sea-loop.webm", "fallback": "island/sea-loop.mp4", "poster": "island/sea-still.webp", "depth": 0.3, "z": 10, "y": 0, "h": 0.45 },
            { "id": "shore", "kind": "image", "src": "island/s2-shore.webp", "src2x": "island/s2-shore@2x.webp", "depth": 0.7, "z": 20, "x": 0, "y": 0, "w": 0.7, "h": 0.4, "fit": "contain", "anchor": "bottom-left" }
          ]
        },
        {
          "layers": [
            { "id": "sky", "kind": "image", "src": "island/s3-sky-sun.webp", "src2x": "island/s3-sky-sun@2x.webp", "depth": 0, "z": 0, "idle": false },
            { "id": "sea", "kind": "video", "src": "island/sea-loop.webm", "fallback": "island/sea-loop.mp4", "poster": "island/sea-still.webp", "depth": 0.3, "z": 10, "y": 0, "h": 0.45 },
            { "id": "shore", "kind": "image", "src": "island/s2-shore.webp", "src2x": "island/s2-shore@2x.webp", "depth": 0.7, "z": 20, "x": 0, "y": 0, "w": 0.7, "h": 0.4, "fit": "contain", "anchor": "bottom-left" },
            { "id": "palms", "kind": "sprite", "src": "island/s3-palms-sheet.webp", "poster": "island/s3-palms.webp", "frames": 24, "cols": 6, "rows": 4, "fps": 12, "depth": 1, "z": 30, "x": 0.02, "y": 0, "w": 0.4, "h": 0.95, "fit": "contain", "anchor": "bottom", "idle": false }
          ]
        },
        {
          "layers": [
            { "id": "sky", "kind": "image", "src": "island/s3-sky-sun.webp", "src2x": "island/s3-sky-sun@2x.webp", "depth": 0, "z": 0, "idle": false },
            { "id": "sea", "kind": "video", "src": "island/sea-loop.webm", "fallback": "island/sea-loop.mp4", "poster": "island/sea-still.webp", "depth": 0.3, "z": 10, "y": 0, "h": 0.45 },
            { "id": "lagoon", "kind": "image", "src": "island/s4-shore-lagoon.webp", "src2x": "island/s4-shore-lagoon@2x.webp", "depth": 0.7, "z": 20, "x": 0, "y": 0, "w": 0.75, "h": 0.42, "fit": "contain", "anchor": "bottom-left" },
            { "id": "palms", "kind": "sprite", "src": "island/s3-palms-sheet.webp", "poster": "island/s3-palms.webp", "frames": 24, "cols": 6, "rows": 4, "fps": 12, "depth": 1, "z": 30, "x": 0.02, "y": 0, "w": 0.4, "h": 0.95, "fit": "contain", "anchor": "bottom", "idle": false },
            { "id": "glints", "kind": "image", "src": "island/s4-glints.webp", "blend": "screen", "opacity": 0.8, "depth": 0.4, "z": 15, "y": 0, "h": 0.45 },
            { "id": "gulls", "kind": "image", "src": "island/s4-gulls.webp", "src2x": "island/s4-gulls@2x.webp", "depth": 0.5, "z": 25, "x": 0.5, "y": 0.5, "w": 0.4, "h": 0.4, "fit": "contain", "anchor": "top" }
          ]
        }
      ]
    }
  }
}
```

Stage 4 has two moving layers, the sea loop and the palms sprite, which is the
budget (§3); the gulls are a still that drifts with the idle loop. The palms
sprite is `contain` in a narrow box (the frame is taller than it is wide), so
`anchor: "bottom"` stands it on the shore.

`src/ambience/manifest.test.ts` validates this exact block. If you change it,
it must stay error- and warning-free.

### Effects (1.2)

Effects are short one-shots that play on a player's strip when something
happens on the board. A pack may give them for every biome (top-level
`effects`), per biome (`biomes.<name>.effects`, which wins), or not at all.
Any event the pack leaves out plays ForgeCoach's built-in placeholder.

**Events.**

| Event | When | Plays on | Biome used | Default `at` | Built-in placeholder |
| --- | --- | --- | --- | --- | --- |
| `creatureEnter` | A creature the viewer can see enters the battlefield. | Its controller's strip. | The creature's colour's biome (W plains, U island, B swamp, R mountain, G forest; colourless wastes) if that player has the slot, else their largest biome. | `card` | `shimmer`: a soft rising shimmer in the biome's colour. |
| `attack` | Attackers are declared (one effect per attacking player, however many bands). | The attacker's strip. | The attacker's largest biome. | `slot` | `sweep`: a crescent driving toward the other side. |
| `damagePlayer` | A player is dealt damage (merged per player per frame). | That player's strip. | Their largest biome. | `strip` | `flash`: a red-gold flash from the strip's ground. |
| `damageCreature` | A creature is dealt damage (merged per creature per frame). | Its controller's strip. | Their largest biome. | `card` | `crack`: a gold crack over an ember glow. |
| `landfall` | A land enters. | Its controller's strip. | The land's biome. | `slot` | None: the slot's own glow. A pack's `landfall` replaces that glow. |
| `stageUp` | A land lifts a claimed slot to its next stage. | Its controller's strip. | The slot's biome. | `slot` | None: the new layers bloom. |

Only the viewing seat's redacted states feed the events, so an effect never
shows what the board does not (a face-down creature plays nothing).

**An effect.**

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `kind` | `sprite` \| `video` \| `particles` | — | **Required.** |
| `src` | URL | — | **Required** for `sprite` (an image: `.webp` preferred) and `video` (`.webm` or `.mp4`). Same URL rules as layers. |
| `src2x` | URL | — | `sprite`: the 2x sheet. |
| `fallback` | URL (`.mp4`) | — | `video`: for browsers without webm alpha. |
| `poster` | URL (image) | — | A still for reduced motion (`reduced: "poster"`). |
| `frames`, `cols`, `rows`, `fps` | 1–120, 1–32, 1–32, 1–60 | — | `sprite` only, and required for it, as for layers. Played **once**: left to right, top to bottom, then gone. |
| `loop` | `false` | `false` | Effects never loop; `true` gets a warning and is ignored. |
| `preset` | `shimmer` `sweep` `flash` `crack` `motes` `ripple` | — | **Required** for `particles`: a built-in effect, drawn by ForgeCoach, with no files. |
| `color` | `#rgb` \| `#rrggbb` | the biome's colour | The light of a `particles` preset and of the reduced-motion glow. |
| `durationMs` | 100–2500 (whole) | the sheet's `frames ÷ fps`; a preset's own (≈ 0.5 s); 2000 for a clip | How long it shows. Never more than **2500 ms**: a longer sheet is cut, with a warning. |
| `blend` | as layers | `screen` | CSS `mix-blend-mode` over the scenery. |
| `scale` | 0.1–3 | 1 | The effect box's height, as a fraction of the strip's height. |
| `aspect` | 0.2–8 | 1 | The box's width ÷ height. The picture is `contain`ed in it, standing on its bottom edge. |
| `y` | −1–1 | 0 | The box's bottom edge, as a fraction of the strip's height. |
| `at` | `slot` \| `card` \| `strip` | per event, above | Where the box is centred across the strip: the biome's slot, the card's position on the board (falls back to the slot), or the strip's middle. |
| `mirror` | boolean | `true` for `attack`, else `false` | Flip vertically on the opponent's strip (drawn upright on the far edge), so art drawn pointing *up*, at the other side, points at the other player from both sides. |
| `reduced` | `glow` \| `poster` \| `skip` | `glow` | With reduced motion: a still glow, the `poster`, or nothing (§4). `poster` without a `poster` falls back to `glow`, with a warning. |
| `bytes` | whole number | — | The size of this effect's files (sheet, 2x, clip, fallback, poster). Only for the budget (§3): over 4 MB in a biome gets a warning. |

**Top-level only:** `effects.maxConcurrent` (1–6, default 3) caps how many
effects play at once across the board. Put anywhere else, it gets a warning.

**Validation.** As for layers: a bad `kind`, URL, preset or sprite grid drops
that effect (a warning, with the path); out-of-range numbers and unknown names
fall back to their defaults (a warning); unknown fields inside an effect are
ignored. An effect-only pack (top-level `effects`, or biomes with only
`effects`) is valid: the built-in scenery plays your effects.

### Worked example: effects for the island

The island biome from above, with effects. Its stages are cut to stage 1 here
for space; in a real pack they stay as above. The island has its own creature,
attack, damage and stage-up effects; every other biome, and creature damage
everywhere, uses the top-level ones.

<!-- example-effects -->
```json
{
  "schema": 1,
  "spec": "1.2",
  "name": "Justin's tidewater",
  "effects": {
    "maxConcurrent": 3,
    "damageCreature": { "kind": "particles", "preset": "crack" },
    "creatureEnter": { "kind": "particles", "preset": "shimmer" }
  },
  "biomes": {
    "island": {
      "label": "Tidewater isles",
      "stages": [
        {
          "layers": [
            { "id": "sky", "kind": "image", "src": "island/s1-sky.webp", "src2x": "island/s1-sky@2x.webp", "depth": 0, "z": 0, "idle": false },
            { "id": "sea", "kind": "video", "src": "island/sea-loop.webm", "fallback": "island/sea-loop.mp4", "poster": "island/sea-still.webp", "depth": 0.3, "z": 10, "y": 0, "h": 0.45 }
          ]
        }
      ],
      "effects": {
        "creatureEnter": { "kind": "sprite", "src": "island/fx-spout-sheet.webp", "src2x": "island/fx-spout-sheet@2x.webp", "frames": 18, "cols": 6, "rows": 3, "fps": 24, "scale": 0.9, "aspect": 0.6, "poster": "island/fx-spout.webp", "reduced": "poster", "bytes": 520000 },
        "attack": { "kind": "video", "src": "island/fx-wave.webm", "fallback": "island/fx-wave.mp4", "poster": "island/fx-wave.webp", "durationMs": 900, "scale": 1, "aspect": 1.8, "bytes": 1400000 },
        "damagePlayer": { "kind": "particles", "preset": "ripple", "color": "#bfe8ff", "scale": 0.6, "aspect": 4, "y": 0.05 },
        "stageUp": { "kind": "sprite", "src": "island/fx-tide-rise-sheet.webp", "frames": 24, "cols": 6, "rows": 4, "fps": 16, "scale": 1.4, "aspect": 1.8, "blend": "plus-lighter", "bytes": 1100000 }
      }
    }
  }
}
```

The spout plays for 750 ms (18 frames at 24 fps) where the creature landed;
the wave clip is cut at 900 ms and, drawn pointing up, is mirrored to point
down from the far strip; island damage is a pale ripple across the strip, not
the red flash; the tide-rise sheet runs 1.5 s, the longest and most dreamlike
moment. The island declares 3.0 MB of effects, under the 4 MB budget.

`src/ambience/manifest-effects.test.ts` validates this exact block. If you
change it, it must stay error- and warning-free.

### Board accents (1.3)

Accents are still pictures that reach out of the strip onto the player's area
itself, like a board frame: a vine in a corner, a band of leaves or spray
along an edge. Each biome gives them per stage, so they grow with that
player's mana.

**Where they go.** The *player area* is that player's battlefield (the region
the strip sits in). Each piece has an `anchor`:

| Anchor | Where | The picture |
| --- | --- | --- |
| `top-left`, `top-right`, `bottom-left`, `bottom-right` | A corner of the area. | Drawn `contain`ed in a square box tucked into the corner (at most 60% of the area's height), pushed into the corner. |
| `top-edge`, `bottom-edge` | Along the whole top or bottom edge. | A band, at most 18% of the area's height thick, repeated or stretched along it. |
| `left-edge`, `right-edge` | Along the whole left or right edge. | A band, at most 12% of the area's width thick. |

**Draw for your own side.** Author every piece for the viewer's side, where
the player's outer edge (and their strip) is at the **bottom**. On the
opponent's side, at the top of the board, a piece with `mirror` (the default)
swaps top and bottom (`bottom-left` → `top-left`, `bottom-edge` → `top-edge`)
and is flipped vertically, so it hugs their outer edge the same way. Left
and right never swap. With `mirror: false` the piece keeps its anchor and is
drawn as is. A full-area piece (`anchor: "area"`, 1.4) is the exception: it is
never flipped vertically (see *Full-area pieces*).

**Several biomes: split by slot.** The strip shows a player's biomes left to
right in slot order, and the accents follow it:
- the left corners and `left-edge` come from the **leftmost** slot's biome;
- the right corners and `right-edge` from the **rightmost** slot's biome;
- `top-edge` and `bottom-edge`, which span the area, from the **dominant**
  biome (the most land weight; ties go to the earlier slot).

Each biome's pieces are those of its own stage, and a lone biome owns every
anchor. A withered slot (its lands gone) gives no accents. So with islands on
the left and a bigger forest on the right, the left corners are frost, the
right corners vines, and the bottom band is leaves. Give every biome pieces
for both sides and the long edges, and let the slots decide which show.

**Which accents a biome uses.** The pack's `overlay` for that biome, if it has
any; else, if the biome draws the built-in scene (the pack has no art for it,
or no pack is set), ForgeCoach's built-in placeholder accents; else none. A
pack biome with its own stage art and no `overlay` (a 1.2 pack) has no
accents, so older packs look as they did.

**A stage's accents.**

| Field | Type | Default | Notes |
| --- | --- | --- | --- |
| `overlay` | list of pieces | — | This stage's pieces. Leave it out to keep the previous stage's pieces unchanged. |
| `overlayMode` | `replace` \| `add` | `replace` | `replace`: `overlay` is the stage's complete set (an empty list clears). `add`: `overlay` is added to the previous stage's pieces; a piece whose `id` was already there replaces it, in its place. |

**A piece.**

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `id` | `[A-Za-z0-9][\w.-]*`, ≤ 40 | — | **Required**, unique within the stage. A piece kept from the stage before (same `id`, same anchor) stays put; a new one fades in. |
| `anchor` | one of the eight above, or `area` (1.4, *Full-area accents*) | — | **Required.** An unknown anchor drops the piece, with a warning. |
| `src` | URL (`.webp` or `.avif`) | — | **Required.** A transparent **still**. Same URL rules as layers. |
| `src2x` | URL (`.webp` or `.avif`) | — | The 2x file. |
| `size` | 0.02–1 | corners 0.18, edges 0.05 | As a fraction of the area's **width**: a corner's box width, or an edge band's thickness. |
| `maxPx` | 16–1024 (whole) | corners 280, edges 72 | A pixel cap on that width or thickness. |
| `tile` | `repeat` \| `stretch` | `repeat` | Edges only (a warning on a corner). `repeat` tiles the picture along the edge at the band's thickness, so the art must be seamless end to end; `stretch` fits it to the whole edge. |
| `opacity` | 0–1 | 1 | |
| `blend` | as layers | `normal` | CSS `mix-blend-mode` over the area. |
| `motion` | `none` \| `sway` \| `drift` \| `breathe` | `none` | CSS only, on the still: `sway` turns ±1.2° about the piece's corner, `drift` shifts ±1.5%, `breathe` grows 3.5% and brightens a little. |
| `periodMs` | 2000–60000 (whole) | 9000 | One swing of `motion` (it alternates). |
| `mirror` | boolean | `true` | Flip onto the opponent's side (above). |
| `bytes` | whole number | — | The size of the piece's files (`src` + `src2x`), for the budget (§3). Each `src` counts once per biome however many stages repeat it. |

Unknown fields inside a piece are ignored. As elsewhere, out-of-range numbers
and unknown names fall back to their defaults with a warning; a piece with a
bad `id`, `anchor` or `src` is dropped with a warning.

**What is enforced, and how.**
- **≤ 6 pieces per stage** (after `add`): the first six are kept, the rest dropped, with a warning. On the board, **≤ 6 pieces per player area** across all its biomes: the dominant biome's pieces come first, so a minor biome's are the ones cut.
- **≤ 3 moving pieces per stage** (a `motion` other than `none`): the rest are drawn still, with a warning; again ≤ 3 per player area on the board.
- **CSS motion on a still does not count against the strip's 2 moving layers** (§3): those are decoded video and sprite sheets, the expensive kind. A swaying accent is a transform on a picture already decoded, so it is cheap; that is why up to 3 may move.
- **≤ 2 MB of declared accent files per biome**: a warning past it (pieces kept). From 1.4 this counts corner and edge files; full-area files have their own budget.

**Rendering rules** (what ForgeCoach guarantees, so art can rely on it):
- **Never over the game.** Accents are drawn beneath everything in the area: every card (names, costs, power and toughness, counters), every label, the action bar and the ask dialogs. They sit in the same layer as the strip, above the board's background and the strip, below all content. They never take clicks or taps, and screen readers skip them.
- **Clipped to the area**; an accent never spills onto the other player's side or the panels.
- **Small screens.** Under **600 px** of area width only corner pieces show, capped at **88 px**, still. Under **300 px**, none.
- **Reduced motion** (`prefers-reduced-motion`, or Settings → Motion → Stills only): every piece still, nothing fades in.
- **A hidden tab** pauses the motion.
- **Settings.** Accents show only when the scenery is on, and have their own switch, **Board accents** (on by default). `?accents=off` (or `on`) overrides it for one page load, like `?scenery=`.
- **Load.** Accent files load in the background; the board never waits for them, and a piece whose file fails is simply not drawn.

### Worked example: accents for the forest

The forest's strip art is left out here (`layers` lists omitted), so this
biome keeps the built-in scene and draws these accents; in a real pack each
stage has its `layers` too.

<!-- example-overlay -->
```json
{
  "schema": 1,
  "spec": "1.3",
  "name": "Justin's greenwood accents",
  "biomes": {
    "forest": {
      "stages": [
        {
          "overlay": [
            { "id": "vine-bl", "anchor": "bottom-left", "src": "forest/ov-vine-bl.webp", "src2x": "forest/ov-vine-bl@2x.webp", "size": 0.14, "maxPx": 200, "motion": "sway", "periodMs": 11000, "bytes": 380000 }
          ]
        },
        {
          "overlayMode": "add",
          "overlay": [
            { "id": "vine-br", "anchor": "bottom-right", "src": "forest/ov-vine-br.webp", "size": 0.12, "maxPx": 180, "motion": "sway", "periodMs": 13000, "bytes": 360000 }
          ]
        },
        {
          "overlayMode": "add",
          "overlay": [
            { "id": "vine-bl", "anchor": "bottom-left", "src": "forest/ov-vine-bl-s3.webp", "size": 0.2, "maxPx": 260, "motion": "sway", "periodMs": 11000, "bytes": 420000 },
            { "id": "leaves", "anchor": "bottom-edge", "src": "forest/ov-leaves-edge.webp", "size": 0.03, "maxPx": 48, "tile": "repeat", "opacity": 0.85, "bytes": 180000 },
            { "id": "canopy", "anchor": "top-left", "src": "forest/ov-canopy-tl.webp", "size": 0.12, "maxPx": 160, "opacity": 0.7, "motion": "breathe", "bytes": 300000 }
          ]
        },
        {
          "overlayMode": "add",
          "overlay": [
            { "id": "creeper", "anchor": "left-edge", "src": "forest/ov-creeper-edge.webp", "size": 0.025, "maxPx": 40, "tile": "repeat", "opacity": 0.8, "bytes": 200000 }
          ]
        }
      ]
    }
  }
}
```

Stage 1 is one vine in the bottom-left corner; stage 2 adds a second in the
bottom-right; stage 3 swaps the first vine for a bigger drawing (same `id`,
`add`), runs leaves along the bottom edge and lets a canopy breathe in the
top-left; stage 4 adds a creeper up the left edge, five pieces, three moving.
On the opponent's side every piece mirrors: the vines hang from their top
corners, the leaves run along their top edge, the canopy sits bottom-left.
The forest declares 1,840,000 bytes of accent files (six files; the stage-1 vine
still counts once), under the 2 MB (2,097,152-byte) budget.

`src/ambience/overlay.test.ts` validates this exact block. If you change it,
it must stay error- and warning-free.

### Full-area accents (1.4)

A full-area piece is one more piece in a stage's `overlay` list, with
`anchor: "area"`: a single transparent picture stretched over the **whole
player area**, for marks scattered beneath the cards rather than tucked into
a corner. Everything in *Board accents* above holds for it (`overlay`,
`overlayMode`, ids, `add` replacing by id, mirroring, Settings → Board
accents) except what this section changes.

**The picture.** A transparent WebP (or AVIF) still, about **2048 × 745**
(the player area's shape on a desktop board, about 2.75 : 1), with `src2x` at
4096 × 1490 if you want it sharp on high-density screens. Draw it for your own
side: the player's outer edge, where their strip is, at the **bottom**. Keep it
sparse; most of it should be clear.

**The area's shape changes.** The player area is wide on a desktop and much
squarer on a phone or with the coach panel open, so the picture is fitted:

- `fit: "cover"` (the default) fills the area and crops what does not fit:
  the top and bottom on a wide area, the sides on a narrow one.
  - With a `safe` rect, ForgeCoach crops only outside it, keeping it as near the
    middle as the crop allows. If the area's shape would cut into the rect, the
    picture is drawn `contain` instead, for that size. So the rect is a promise:
    it is always visible whole.
  - With no `safe` rect, `position` says which part is kept (as a layer's
    `anchor`: `bottom` keeps the outer edge).
- `fit: "contain"` always shows the whole picture, as large as fits, placed by
  `position`; the rest of the area stays clear. A `safe` rect is ignored
  with `contain` (a warning), since everything is visible.

**Where cards are.** ForgeCoach does not move the picture to follow cards:
cards are drawn over it wherever they sit. Steer the marks round the usual
card rows (the middle of the area, and the land row near the outer edge) and
keep them at the rim and in the gaps, as the mock-ups do.
*Since 2026-11-26, on a desktop:* a side's creatures and other permanents sit
in one row along the **top** of its half, over the sky of a place's picture,
and its lands are a thin bar of name tabs along the **bottom** edge (28 px);
the land cards come up over the picture only while the pointer is on the bar
(or the game asks for a choice among them).
So the middle and lower part of the half is clear (`ui/boardFit.ts`
`DESK_FIT`, `ui/cards.css`). *A phone held upright* is laid out the same way:
one row of permanents along the top of the half, ending a little under
halfway down, and the lands as a bar of name tabs along the bottom edge
(30 px of tab and 3 under it); no land card ever comes up there. What the
lands build (about 44% to 71% of the half's height in the phone picture)
shows between the two (`PHONE_FIT`, `ui/play/play.css`).

**The piece.**

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `id` | as other pieces | — | **Required**, unique within the stage. Give the area piece the same `id` in every stage (e.g. `"scatter"`) so `overlayMode: "add"` swaps the picture in place. |
| `anchor` | `"area"` | — | **Required.** |
| `src` | URL (`.webp` or `.avif`) | — | **Required.** A transparent still, about 2048 × 745. |
| `src2x` | URL (`.webp` or `.avif`) | — | The 2x file, about 4096 × 1490. |
| `fit` | `cover` \| `contain` | `cover` | How the picture fills the area (above). `fill` is not offered: it would stretch the marks. |
| `safe` | `{ "x", "y", "w", "h" }` | — | `cover` only. The part of the picture that must stay visible, as fractions of the picture from its **top-left** (`x`, `y` 0–1; `w`, `h` 0.05–1; `x + w` and `y + h` at most 1). A missing key takes 0 for `x`/`y` and 1 for `w`/`h`. |
| `position` | as a layer's `anchor` (`center`, `bottom`, `top-left`, …) | `center` | Where the picture sits with `contain`, or which part `cover` keeps when there is no `safe` rect. |
| `opacity` | 0–1 | 1 | |
| `blend` | as layers | `normal` | |
| `motion` | `none` \| `sway` \| `drift` \| `breathe` | `none` | CSS only, smaller than a corner's, as the picture is the size of the area: `sway` turns ±0.35° about the outer edge's middle, `drift` shifts ±0.6%, `breathe` grows 1.2% and brightens a little. |
| `periodMs` | 2000–60000 (whole) | 9000 | |
| `mirror` | boolean | `true` | Ignored on an area piece: a full-area piece is **never flipped vertically** for the opponent (below). Accepted for compatibility. |
| `minWidthPx` | 300–4096 (whole) | 600 | Not drawn when the player's area is narrower than this, in CSS px. |
| `bytes` | whole number | — | The size of `src` + `src2x`, for the full-area budget (§3). |

`size`, `maxPx` and `tile` are for corners and edges: on an area piece they
are ignored, with a warning. A piece with a bad `id` or `src` is dropped, as
other pieces are; out-of-range numbers and unknown names fall back to their
defaults with a warning.

**What is enforced, and how.**
- **At most one full-area piece per stage** (after `add`): the first is kept, the others dropped, with a warning naming them.
- **It counts as one piece** toward the ≤ 6 per stage and per player area.
- **It counts toward the ≤ 3 moving pieces** when it has a `motion`. CSS motion on a still is still not one of the strip's 2 moving layers.
- **Several biomes:** the area belongs to the **dominant** biome (the most land weight; ties go to the earlier slot), like the long edges. So a player shows at most one full-area picture, and it changes biome when another biome overtakes.
- **≤ 3 MB of declared full-area files per biome**: a budget of its own, on top of the corner-and-edge 2 MB (a warning past it; pieces kept). The corner-and-edge budget no longer counts full-area files.

**Which stages.** Any stage may carry one, 1 to 6, and a biome may have a
full-area piece and no corners or edges. The intended use is stages 2 to 4,
the picture getting thicker each stage (thicker vines, more sand, brighter
lava, more branches); leave stage 1 without one (`"overlay": []`) so a first
land is quiet. A stage without `overlay` keeps the previous stage's pieces,
the area piece included.

**Rendering rules** (in addition to those of *Board accents*):
- **Never flipped for the opponent.** The picture is drawn upright on both sides, whatever `mirror` says, and left and right do not swap. A full-area piece is composed as objects lying low on the mat (plus things hanging from the rim); flipped, those objects would land at the top of the opponent's half, in their landscape's sky. Upright, its ground objects sit along the **centre seam** of the opponent's half, so both players' accents gather at the middle of the table. Compose with that in mind: what lies low on your side lies by the seam on theirs.
- **Z-order**, bottom to top: the area's background, **the full-area piece**, the strip (with its fade) and effects, the corner and edge pieces, then every card, label and control. So the strip paints over the picture's bottom band (on your side, the outer quarter or so of the area, where the strip is solid) and the picture shows through as the strip fades; keep what matters above that band.
- **Clipped to the area**, never takes clicks or taps, and screen readers skip it, as other accents.
- **Small screens.** Hidden under `minWidthPx` (600 px by default). Between 300 and 600 px, where only corners show, an area piece whose `minWidthPx` allows it still shows, but still (no motion). Under 300 px, no accents at all.
- **Reduced motion** (`prefers-reduced-motion`, or Settings → Motion → Stills only): drawn still, and it appears without fading in. A hidden tab pauses its motion.
- **Settings.** Settings → Board accents (and `?accents=`) turns it on and off with the other accents.
- **Load.** It loads in the background like other accent files; a picture that fails is simply not drawn.
- **Built-in placeholder.** ForgeCoach's built-in accents have no full-area piece on the board. `#ambience` can show a built-in placeholder (View → Full-area accent → Built-in placeholder) to preview the layer with no pack.

### Worked example: a full-area scatter for the forest

The forest keeps the built-in strip here (no `layers`), with no accents at
stage 1, a full-area scatter from stage 2 that thickens at each stage, and a
corner vine joining it at stage 3.

<!-- example-area -->
```json
{
  "schema": 1,
  "spec": "1.4",
  "name": "Justin's greenwood scatter",
  "biomes": {
    "forest": {
      "stages": [
        { "overlay": [] },
        {
          "overlay": [
            { "id": "scatter", "anchor": "area", "src": "forest/area-s2.webp", "fit": "cover", "safe": { "x": 0.08, "y": 0.1, "w": 0.84, "h": 0.8 }, "opacity": 0.9, "bytes": 280000 }
          ]
        },
        {
          "overlayMode": "add",
          "overlay": [
            { "id": "scatter", "anchor": "area", "src": "forest/area-s3.webp", "src2x": "forest/area-s3@2x.webp", "fit": "cover", "safe": { "x": 0.08, "y": 0.1, "w": 0.84, "h": 0.8 }, "opacity": 0.9, "bytes": 950000 },
            { "id": "vine-bl", "anchor": "bottom-left", "src": "forest/ov-vine-bl.webp", "size": 0.14, "maxPx": 200, "motion": "sway", "periodMs": 11000, "bytes": 380000 }
          ]
        },
        {
          "overlayMode": "add",
          "overlay": [
            { "id": "scatter", "anchor": "area", "src": "forest/area-s4.webp", "src2x": "forest/area-s4@2x.webp", "fit": "cover", "safe": { "x": 0.08, "y": 0.1, "w": 0.84, "h": 0.8 }, "opacity": 0.95, "motion": "breathe", "periodMs": 14000, "minWidthPx": 720, "bytes": 1150000 }
          ]
        }
      ]
    }
  }
}
```

Stage 2 is one sparse scatter; stage 3 swaps it for a thicker one (same `id`,
`add`) and adds a corner vine; stage 4 swaps in the richest scatter, which
breathes slowly and shows only from 720 px. The `safe` rect keeps the middle
84% × 80% of the picture in view however the area is cropped. The forest
declares 2,380,000 bytes of full-area files (under the 3 MB, 3,145,728-byte,
budget) and 380,000 of corner files (under the 2 MB).

`src/ambience/overlay-area.test.ts` validates this exact block. If you change
it, it must stay error- and warning-free.


### The half board (1.5)

Art direction §5 (the PC session's mock-ups, settled with Justin) turns the
strip into the whole of each player's half of the board. What ForgeCoach
draws, and what a pack can give it:

**Layout** (what ForgeCoach guarantees, so art can rely on it):
- **The half.** Each player's battlefield (their half of the board) is filled
  edge to edge by their scenery, beneath everything: the full-area accent, the
  corner and edge accents, the scrim, the effects, 1.14's pieces (over all of
  those) and every card, label and control paint over it. It never takes clicks or taps; screen readers skip it.
- **Both halves upright.** Your half has its ground at the bottom (your edge);
  the opponent's half is drawn the same way up, not rotated (turned 180° it
  reads upside-down). Where the two halves meet, each fades over its inner
  `mist` share of its height into a soft **mist band**, so their ground never
  meets your sky hard.
- **Several colours.** The half is split side by side **in proportion to the
  lands** (5 Islands : 1 Mountain is 5 : 1), in slot order, each biome at **its
  own land count's stage** (a stage-3 island beside a stage-1 mountain). No live
  biome's panel is narrower than `minShare` of the width (a withered one, its
  lands gone, keeps half that); neighbours meet in a gradient seam `seamRatio`
  of the width wide (capped at 14% of the viewport on phones), with a breath
  of mist in it.
- **The crop.** Each panel shows its picture whole-height or whole-width,
  whichever covers it (`cover`): the subject band whole whenever the panel's
  shape allows (when it cannot, the view centres on it), its middle as near
  the panel's middle as the picture allows. A desktop half is about 2.7–5 : 1,
  so a 16 : 5 picture loses a little of its sides or of its top and bottom; a
  phone's half is near 1 : 1, so it shows the phone picture (4 : 5) with a
  little of its sky and ground cut, or, with no phone picture, about the
  middle third of the desktop picture. One picture per biome per half, chosen
  by `srcset` for the screen's density (1x or 2x, never more).
- **The card-row scrim.** Under each row of cards ForgeCoach draws a soft
  tint, no wider than the cards it holds: the board's own background colour at
  `--scn-scrim-strength` (0.35 by default), within 2 px of the cards, then
  feathered to nothing over 14 px, so your art shows through it. Text on the
  board never relies on it: every label (a card's P/T, counters, a pile's
  count, the "No permanents" note) sits on a frame of its own. Cards have their
  own frames too, so busy art under a row is fine. (Until 17 October 2026 the
  band was opaque within 6 px of the cards and feathered from 0.85 over 30 px;
  it hid too much of the art.)
- **Effects and accents** keep working: the effects play in the strip-sized
  box at the outer edge as before, the land flash and the stage-up bloom play
  in the panel, accents draw over the half as over the board.
- **Settings.** Settings → Board scenery → Fill each side (on by default;
  `?fill=off` or `on` for one page load, like `?scenery=`). Off, the board
  shows the 1.4 strip, with no scrim.

**Older packs and the built-in scene.** A biome with no `half` picture fills
its panel with its stage's strip layers in a 4 : 1 frame (the spec's 2048 ×
512 backdrops) cover-cropped about its horizon (~57% up): `focal` { x 0.5,
y 0.43 }, no safe rect. Every layer keeps its place in that frame, so loops
and objects stay registered to the backdrop. A 1.0–1.4 pack needs no change.

**A pack's half pictures.** Give a stage a `half` object, beside its strip
`layers` (so the pack still loads on a client without 1.5): an **opaque**
picture painted for a whole half, used instead of the stage's still layers
when the half is filled, and optionally a portrait **`phone`** picture of the
same scene. Each panel shows the picture whose shape is nearer its own (on a
log scale, so with 16 : 5 and 4 : 5 pictures a panel narrower than about
1.6 : 1 takes the phone one): a phone's half, and a narrow panel of a split on
a desktop, take the phone picture; a desktop half takes the desktop one. A
stage may have a `half` and no `layers`: the strip (Fill each side off) then
shows the desktop picture, cover-cropped about its middle.

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `src` | URL (`.webp` `.avif` `.png` `.jpg`) | — | **Required.** The desktop picture at 1x, opaque. Same URL rules as layers. |
| `src2x` | URL | — | Its 2x file (used through `srcset`). |
| `phone` | `{ "src", "src2x", … }` | — | The phone picture: `src` **required**, `src2x` optional; it may also carry its own `width`, `height`, `subjectBand`, `focal`, `safe` (below). A bad `phone.src` drops only the phone picture. |
| `subjectBand` | `[top, bottom]`, 0–1, at least 0.05 apart | `[0.35, 0.60]` | §5's subject band: where the scene's subject lies, as fractions of the picture's height from the top. The crop keeps it whole whenever the panel's shape allows (across the middle half of the width), and centres on it. On `phone`, the default is the desktop band mapped into the phone picture as if it were outpainted evenly up and down (16 : 5 → 4 : 5: `y ↦ 0.25 + y / 2`, so `[0.425, 0.55]`); give `phone.subjectBand` when the outpainting is not even. |
| `horizon` | 0.05–0.95 | from the band | *1.13.* The horizon's height, a fraction of the picture's height from the top. ForgeCoach's **one horizon** (Settings → One horizon, `?horizon=on`, off by default while it is judged) pins every panel's picture at its horizon, so a side reads as one landscape whatever each panel's width. Without it the horizon is estimated from `subjectBand` (the default band holds the spec's 0.43 a third of the way down; a phone picture's mapped band, 0.465), so a pack whose horizons sit elsewhere in the band should declare them. A bad value is warned and estimated. May also be given on `phone`. |
| `hour` | 0–24 | — | *1.13.* The hour of day the stage is painted at (a sunset ~19, the afterglow ~20.5). Desktop field only; it holds for the phone picture too. For matching the two halves' light. A bad value is warned and ignored. |
| `key` | `dawn` `morning` `noon` `afternoon` `dusk` `night` | — | *1.13.* The stage's light in one word (no `sunset`: a sunset is `dusk`). A bad value is warned and ignored. |
| `width`, `height` | 64–16384 (whole), a shape between 1 : 4 and 8 : 1 | 2048 × 640 (desktop), 1024 × 1280 (`phone`) | The 1x file's pixel size. Only its shape is used, to crop before the file loads; give them when the files are not pack-v3's sizes. |
| `focal` | `{ "x", "y" }`, 0–1 | the band's middle, centred | Optional, finer than the band: the point kept as near the panel's middle as the picture allows. |
| `safe` | `{ "x", "y", "w", "h" }` | the band across the middle half: `{ x 0.25, y top, w 0.5, h bottom − top }` | Optional, finer than the band: the part kept whole whenever the panel's shape allows (as for full-area accents). |
| `bytes` | whole number | — | Every file of this `half` (`src`, `src2x`, `phone.src`, `phone.src2x`), for the budget (§3). |

**Loops on phones.** A stage's moving layers (video, sprite) play over the
**desktop** picture, in its frame; over the **phone** picture none play: the
loops are cut for the desktop's shape, and a phone saves their bytes and
battery. So a pack needs no phone loops.

**Top-level `half`** (the layout; every field optional):

| Field | Range | Default | Notes |
| --- | --- | --- | --- |
| `seamRatio` | 0–0.3 | 0.1 | The seam between two biomes, as a fraction of the half's width (§5: ~10%). |
| `minShare` | 0.05–0.3 | 0.15 | The narrowest a live biome's panel gets (§5: ~15%). |
| `mist` | 0–0.4 | 0.16 | How much of each half's height, from the centre line, fades into the mist band. |

As elsewhere, a bad `src` drops the picture (the stage keeps its layers, or is
dropped when it has none), and out-of-range numbers fall back to their
defaults with a warning. A picture that fails to load on the board falls back
to the stage's strip art, cropped.

**How to paint them** (§5, pack-v3): the desktop picture **16 : 5, 2048 ×
640** with a **4096 × 1280** `src2x`; the phone picture **4 : 5, 1024 × 1280**
with a **2048 × 2560** `src2x`, made from the same stage (outpainted up into
sky and down into calm ground); the horizon about **57% up** the desktop
picture; the subject in the **subject band** (35–60% down), centred enough
that the **middle half of the width** tells the story; the **bottom ~30%
calm** (the land row and the scrim sit there); no text, no faces. Each stage
the same place grown, as for the strip. Opaque: no alpha; the mist and the
scrim are ForgeCoach's.

### Worked example: half pictures for the island

<!-- example-half -->
```json
{
  "schema": 1,
  "spec": "1.5",
  "name": "ForgeCoach scenery, pack v3",
  "author": "jalirkan",
  "license": "CC BY 4.0",
  "half": { "seamRatio": 0.1, "minShare": 0.15, "mist": 0.16 },
  "biomes": {
    "island": {
      "label": "Moonlit cove",
      "bloom": { "kind": "fade", "durationMs": 1400, "staggerMs": 120 },
      "stages": [
        {
          "layers": [{ "id": "sky", "kind": "image", "src": "island/s1-sky.webp", "src2x": "island/s1-sky@2x.webp", "depth": 0, "z": 0, "idle": false }],
          "half": { "src": "island/s1-half.webp", "src2x": "island/s1-half@2x.webp", "phone": { "src": "island/s1-phone.webp", "src2x": "island/s1-phone@2x.webp" }, "subjectBand": [0.35, 0.6], "bytes": 1700000 }
        },
        {
          "layers": [{ "id": "sky", "kind": "image", "src": "island/s2-sky.webp", "src2x": "island/s2-sky@2x.webp", "depth": 0, "z": 0, "idle": false }],
          "half": { "src": "island/s2-half.webp", "src2x": "island/s2-half@2x.webp", "phone": { "src": "island/s2-phone.webp", "src2x": "island/s2-phone@2x.webp" }, "subjectBand": [0.35, 0.6], "bytes": 1800000 }
        },
        {
          "layers": [{ "id": "sky", "kind": "image", "src": "island/s3-sky.webp", "src2x": "island/s3-sky@2x.webp", "depth": 0, "z": 0, "idle": false }],
          "half": { "src": "island/s3-half.webp", "src2x": "island/s3-half@2x.webp", "phone": { "src": "island/s3-phone.webp", "src2x": "island/s3-phone@2x.webp", "subjectBand": [0.4, 0.58] }, "subjectBand": [0.33, 0.6], "bytes": 1900000 }
        },
        {
          "layers": [
            { "id": "sky", "kind": "image", "src": "island/s4-sky.webp", "src2x": "island/s4-sky@2x.webp", "depth": 0, "z": 0, "idle": false },
            { "id": "motes", "kind": "video", "src": "island/s4-motes.webm", "fallback": "island/s4-motes.mp4", "poster": "island/s4-motes.webp", "blend": "screen", "z": 10, "depth": 0.4 }
          ],
          "half": { "src": "island/s4-half.webp", "src2x": "island/s4-half@2x.webp", "phone": { "src": "island/s4-phone.webp", "src2x": "island/s4-phone@2x.webp" }, "subjectBand": [0.35, 0.6], "bytes": 2000000 }
        }
      ]
    }
  }
}
```

Every stage keeps its strip `sky` (so a client older than 1.5 draws the
strip as before) and adds its `half`: the desktop and phone pictures and the
subject band. Stage 3's outpainting is not even, so its phone picture says
where its band lies. Stage 4's loop plays over the desktop picture (screen
blend), not over the phone one. The island declares 7.4 MB of half pictures
(desktop and phone, 1x and 2x), under the 8 MB (8,388,608-byte) budget.

`src/ambience/half.test.ts` validates this exact block. If you change it, it
must stay error- and warning-free.


### Growth between stages (1.6)

The stages are still the levels a biome arrives at (1 / 2–3 / 4–5 / 6+
lands); 1.6 fills in the space between them. A biome's **progress** toward
its next stage (§1) sets how strongly the next stage shows over the current
one, eased (sine in-out, so half the way is half the picture; a dual's
quarter-land is about a seventh):

| Lands (default thresholds) | Drawn |
| --- | --- |
| 1 | stage 1 |
| 2 | stage 2 |
| 3 | stage 2, with stage 3 at ½ over it |
| 4 | stage 3 |
| 5 | stage 3, with stage 4 at ½ over it |
| 6+ | stage 4 |

**What fades in, and what does not.**
- **Half pictures** (1.5): the next stage's `half` picture over the current one, each in its own crop (its own `subjectBand`, `focal`, `safe`). With the half filled, a slot draws at most **two pictures** once a fade has run. *Since 1.10 a half picture no longer fades in by the progress: between two thresholds the slot widens and keeps its stage's picture, and the next one arrives at its threshold (§2, *Calm seams*).*
- **Strip layers**: the next stage's **still** (`image`) layers whose file or box differs from the current stage's layer with the same `id`, or whose `id` is new. A layer kept unchanged (same `id`, file and box) is drawn once.
- **Moving layers** (`video`, `sprite`) are the current stage's only: the next stage's loops start when the stage is reached, so the moving-layer budget (§3) is unchanged. A stage-4 loop arrives at 6 lands, as before.
- **Accents** (1.3, 1.4): a corner or edge piece that is new in the next stage (a new `id` at that anchor) is drawn already, **still**, at the same fraction of its `opacity`; a piece replaced under the same `id` changes at the threshold. A **full-area** piece whose picture changes (`front-s2` → `front-s3`) cross-fades like a half picture. Fading pieces come after every full piece, so the ≤ 6 cap cuts them first, and they never count as moving. ForgeCoach's built-in accents and its built-in scene grow the same way (a built-in layer that is new in the next stage fades in).
- **The bloom and the flash stay.** A land still flashes its slot (or plays the pack's `landfall`); layers that first appear still bloom; `stageUp` still plays when a land crosses a threshold.

**Motion.** A land's change fades over `growth.seconds` (1.2 s by default),
from the old fraction to the new. At a threshold the next stage's picture,
already half in, keeps fading up to full while the old one stays beneath it,
so a stage-up is as smooth as the lands between. With reduced motion
(`prefers-reduced-motion`, or Settings → Motion → Stills only) every change
is at once. Losing a land runs the same fade backwards.

**Loading.** Stage 1 is preloaded before the scenery shows, as before. As a
slot reaches a stage, ForgeCoach warms that stage's and the **next** stage's
pictures in the background (the half picture, the phone one on a phone; else
the still layers), so the next stage is there before the first land toward
it. A next picture that fails to load is simply not drawn.

**The preview.** `#ambience` → *Lands* has a slider per biome for either side:
one step plays or takes back one basic land, so the growth can be stepped
through land by land with no game (§6).

**Top-level `growth`** (every field optional; a pack without it gets the
defaults, so every 1.0–1.5 pack grows between stages unchanged):

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `crossfade` | boolean | `true` | `false`: the pictures and accents change only at the thresholds, as in 1.5 (the slot width still grows with every land). For art whose stages do not blend well, such as stages composed differently. |
| `seconds` | 0–5 | 1.2 | How long one land's fade takes. 0: at once. |

As elsewhere, a bad value falls back to its default, with a warning.

**How to paint for it.** Nothing new is needed: the stages you already paint
are the levels, and ForgeCoach blends neighbouring stages. The blend reads
best when each stage is "the same place grown" (§4): the same horizon, the
same subject in the same place, new things added rather than moved. Two
stages composed differently show both compositions, half-transparent, at the
3rd and 5th land; a pack whose stages are like that sets `crossfade: false`.

<!-- example-growth -->
```json
{
  "schema": 1,
  "spec": "1.6",
  "name": "Justin's tidewater, slower growth",
  "growth": { "crossfade": true, "seconds": 2 },
  "biomes": {
    "island": {
      "stages": [
        { "layers": [{ "id": "sky", "kind": "image", "src": "island/s1-sky.webp" }] },
        { "layers": [{ "id": "sky", "kind": "image", "src": "island/s2-sky.webp" }] }
      ]
    }
  }
}
```

Each land's fade takes 2 s; at 1½ lands (an Island and a dual) the stage-2
sky shows at about half over stage 1's. `src/ambience/growth.test.ts`
validates this exact block. If you change it, it must stay error- and
warning-free.

### Transition frames (1.7)

A stage step is a jump from one painting to the next. 1.6 cross-fades it;
1.7 lets a pack **draw** it instead, the way limited animation does: two or
three in-between pictures (keyframes, not video), each held a moment and cut
to the next with no blending, then one short fade into the new stage's own
picture. The growth reads as a few drawn frames of the place growing, not a
dissolve.

**When it plays.** On the half board (1.5), when a slot's stage changes by
one or two and the pack has frames for every step crossed, at the shape the
slot is showing (the desktop picture, or the phone one), and the frames are
already loaded. Gaining a land plays a step forward; losing one plays it
backwards; a two-stage jump chains both steps. While the frames play the
picture beneath switches straight to the new stage, so when the last frame
fades out the stage is there. Everything else — the first paint, a bigger
jump, a step or shape with no frames, frames not loaded yet, the strip
without the half filled — cross-fades as in 1.6. The flash, the `landfall`
and `stageUp` effects and the accents' own fades are unchanged.

**Reduced motion** (`prefers-reduced-motion`, or Settings → Motion → Stills
only): no frames; the stage changes at once, as in 1.6.

**Loading.** While a slot sits at a stage, ForgeCoach warms (and decodes)
that slot's **next** step's frames at its shape, so the cuts are never loads.
A step whose frames have not arrived when the land does cross-fades instead.

**Per-biome `transitions`** (every field optional except `steps`):

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `holdMs` | 40–1000 | 200 | How long each frame is held. Long enough for the eye to register each frame as its own picture: at ~120 ms (pack v7) two or three frames read as a quick dissolve; at 200 ms (pack v7.1, about a drawing every fifth frame at 24 fps) the growth steps. |
| `fadeMs` | 0–1000 | 180 | The one fade from the last frame into the new stage's picture. 0: a hard cut there too. |
| `steps` | list | — | **Required.** One entry per stage step that has frames. |
| `steps[].from` | a stage with a next stage | — | **Required.** The step from stage `from` to `from + 1`. At most one entry per step. |
| `steps[].frames` | 1–4 frame objects | — | **Required.** In playing order (forward). Two or three read best; more starts to look like a morph. |
| `steps[].frames[].src` | `.webp` / `.avif` / `.png` / `.jpg` | — | **Required.** The in-between at the desktop `half` shape (16:5, 2048 × 640). |
| `steps[].frames[].phone` | same | — | The in-between at the phone shape (4:5, 1024 × 1280). Without it a phone panel cross-fades that step. |
| `steps[].frames[].holdMs` | 40–1000 | the biome's `holdMs` | This frame's own hold. |
| `steps[].bytes` | whole number | — | The step's files, for the budget (§3). |

A step with an unusable frame is dropped whole (it cross-fades), as is a
step that repeats or whose `from` has no next stage, with a warning each;
when a stage of the biome is dropped, the step numbers no longer line up and
the whole `transitions` is ignored.

**How to paint for it.** Each in-between should be the same place, the same
composition, a little further grown: things that the next stage adds
*arriving* (a little bigger, a little brighter, a little more of them), never
something that appears in one frame and is gone in the next. And each frame
should be **its own picture**, not a double exposure: a frame that is only a
blend of its two stages reads as a dissolve however it is timed. Pack v7.1's
two frames per step were made by img2img at strength 0.45 over the linear
blend of the two stage pictures at ⅓ and ⅔, with one seed per biome and the
two stages' prompts interpolated, then colour-matched to the blend so no
frame flashes (pack v7's, at 0.30 with up to three frames, stayed too close
to the blend). Where the next stage brings a new element that the first
frame would otherwise erase (a faint ghost reads as noise to the model), the
blend was biased toward the next stage in that element's region only, so
the first frame carries an early, partial version of it. A frame is on
screen for a fraction of a second, so it need not be as sharp as a stage:
1x only.

<!-- example-transitions -->
```json
{
  "schema": 1,
  "spec": "1.7",
  "name": "Justin's tidewater, drawn growth",
  "stageThresholds": [1, 2],
  "biomes": {
    "island": {
      "stages": [
        { "layers": [], "half": { "src": "island/s1-half.webp", "phone": { "src": "island/s1-phone.webp" } } },
        { "layers": [], "half": { "src": "island/s2-half.webp", "phone": { "src": "island/s2-phone.webp" } } }
      ],
      "transitions": {
        "holdMs": 200,
        "fadeMs": 180,
        "steps": [
          {
            "from": 1,
            "frames": [
              { "src": "island/s1to2-f1-half.webp", "phone": "island/s1to2-f1-phone.webp" },
              { "src": "island/s1to2-f2-half.webp", "phone": "island/s1to2-f2-phone.webp" }
            ]
          }
        ]
      }
    }
  }
}
```

The second Island plays two frames, 200 ms each, then fades into stage 2
over 180 ms: 580 ms in all. `src/ambience/transitions.test.ts` validates this
exact block. If you change it, it must stay error- and warning-free.

### Bridges across the seam (1.8)

When one side of the board has two colours, the half board (1.5) shows two
pictures side by side, meeting in a soft seam: two postcards laid edge to
edge. 1.8 lets a pack draw something **both biomes share** across that seam
— a ground object, true to both colours: a river leaving the lagoon into the
forest floor, a road from the plains up into the mountains, a causeway of
bone over the swamp into the meadow, lava running into the sea. And it gives
two-colour lands a visible job: each one **widens the seam** between its two
biomes, and the bridge grows with it.

**When it is drawn.** On the half board (Settings → Fill each side), for every
two neighbouring panels that both have lands (a withered panel's seam has
none) whose pair has an entry under `bridges`. Any order: the pair is looked up
alphabetically (`island` and `forest` find `"forest+island"`), and the piece is
**mirrored** when the board has the two the other way round from the key (the
key's order is the art's left and right). A side with three biomes draws a
bridge on each of its two seams that has one. *Since 1.10 a seam with a pair band (1.9)
draws the band and no bridge, and its duals widen the band, not the seam
(§2, *Calm seams*).*

- **Where.** The piece's **centre** sits on the middle of the seam across the
  half, at `anchor.y` of the half's height down (0 the half's top, 1 its
  bottom; your half and the opponent's are both upright, so the lower part is
  the ground on both), **`anchor.width`** of the half's width wide (its height
  follows the picture's shape). It follows the seam as the panels' shares
  change with every land, as the panels do (900 ms).
- **Z-order.** Over both panels and their seam mist, under the centre line's
  mist band (it fades with the panels there), the full-area accent, the
  card-row scrim and every card.
- **Desktop or phone.** The `phone` piece where the half itself is nearer the
  phone picture's shape (4 : 5) than the desktop one's (16 : 5) on a log scale
  (narrower than about 1.6 : 1: a phone's half, about square); else, or with
  no `phone`, the desktop piece.
- **Arrival and departure.** It fades in with the second biome's arrival, over
  that biome's `bloom.durationMs`, once its file has loaded; when either biome
  loses its lands it fades out the same way. On the first paint (a page
  opened mid-game) it is simply there. **Reduced motion**
  (`prefers-reduced-motion`, or Settings → Motion → Stills only): no fade,
  there or gone at once.
- **Loading.** A side's bridge warms in the background with its split's
  pictures, at the shape the board shows. A piece that fails is not drawn.
- **Dual lands.** A land that counts ½ to each of exactly two biomes (a
  "Land — Forest Island", or a land that taps for exactly those two colours,
  §1) is a **dual** of that pair. Each dual on the side widens that pair's
  seam by `dualsWiden` of the half's width, up to `maxSeamRatio`: the
  overlap grows, the bridge is scaled by the same factor (seam ÷ the
  `half.seamRatio` it was drawn for), and the gradient and its mist widen with
  it. The weights stay ½ / ½ (shares, stages and growth are unchanged). A
  pair with no bridge keeps the plain seam, whatever its duals: the widening
  is the bridge's. A triome (three colours) widens nothing.

**Top-level `bridges`**: an object keyed by pair, `"<biome>+<biome>"` (two
different biomes, either order; a pair given twice keeps the first, with a
warning). Each entry:

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `src` | URL (`.webp` `.avif` `.png` `.jpg`) | — | **Required.** The desktop seam crop: a transparent picture painted over the two biomes' desktop half pictures meeting at a seam, the key's first biome on the left. |
| `src2x` | URL | — | Its 2x file (through `srcset`). |
| `anchor` | `{ "y", "width" }` | `{ "y": 0.72, "width": 0.4 }` | `y` 0–1: the centre's height as a fraction of the half's, from its top. `width` 0.05–1: the piece's width as a fraction of the half's width, at the plain seam. A bad value falls back to its default. |
| `phone` | `{ "src", "src2x", "anchor" }` | — | The phone seam crop, painted over the two phone pictures; `src` **required**; its `anchor` defaults to the desktop one's. A bad `phone.src` drops only the phone piece. |
| `dualsWiden` | 0–0.1 | 0.02 | How much each dual of the pair widens their seam, as a fraction of the half's width. 0: duals change nothing. |
| `maxSeamRatio` | 0–0.3 | 0.18 | The widest the duals make that seam. Never narrower than the plain seam. |
| `bytes` | whole number | — | Every file of the entry (`src`, `src2x`, `phone.src`, `phone.src2x`), for the budget (§3). |

An entry with no usable `src` is dropped (that pair keeps the plain seam), and
out-of-range numbers fall back to their defaults, each with a warning. A
1.0–1.7 pack has no `bridges`: every seam is drawn as before, duals or not.

**How to paint them.** A ground object, never a sky-crossing one: an arch or
a vine bridge through the sky smudges into haze (and would cross two different
skies). Keep it below the horizon, in the lower half of the piece, wider and
nearer on one side, narrower and further on the other, so it reads as lying
on both grounds. Paint it over the seam as ForgeCoach composites it (§2, *The
half board*: equal shares, the 10% overlap with its gradient and mist), then
keep only the object with a **soft alpha falloff** (no hard edge anywhere, and
nothing where the piece's box ends), so it melts into whatever stage either
side is at. One piece per pair serves every stage.
pack-v8 was made that way: each pair's stage-3 pictures composited at a
2560 × 800 desktop half and a 1280 × 1280 phone half, the object's shape
painted in at 60%, img2img at strength 0.68 (DreamShaper XL), kept inside the
shape's feathered mask; desktop pieces 1024 × 440 at `anchor`
`{ "y": 0.725, "width": 0.4 }`, phone pieces 768 × 704 at
`{ "y": 0.725, "width": 0.6 }`.
pack-v9 repainted them as **one picture across the seam**, with no object
outline: the same composite, img2img with a strength map high over the
seam's ground and falling away to both sides and up to the horizon (0.62),
a prompt naming where the two grounds meet (a lava-rock shore with surf, a
sandy beach), and that same soft shape as the alpha; same sizes and anchors
(`~/scenery-packs/seams-v1/`). A piece painted in one stage's light still
sits in that light at every stage.

<!-- example-bridges -->
```json
{
  "schema": 1,
  "spec": "1.8",
  "name": "Justin's tidewood, a river across the seam",
  "stageThresholds": [1, 2],
  "half": { "seamRatio": 0.1 },
  "biomes": {
    "forest": {
      "stages": [
        { "layers": [], "half": { "src": "forest/s1-half.webp", "phone": { "src": "forest/s1-phone.webp" } } },
        { "layers": [], "half": { "src": "forest/s2-half.webp", "phone": { "src": "forest/s2-phone.webp" } } }
      ]
    },
    "island": {
      "stages": [
        { "layers": [], "half": { "src": "island/s1-half.webp", "phone": { "src": "island/s1-phone.webp" } } },
        { "layers": [], "half": { "src": "island/s2-half.webp", "phone": { "src": "island/s2-phone.webp" } } }
      ]
    }
  },
  "bridges": {
    "forest+island": {
      "src": "bridges/forest-island.webp",
      "phone": { "src": "bridges/forest-island-phone.webp", "anchor": { "y": 0.725, "width": 0.6 } },
      "anchor": { "y": 0.725, "width": 0.4 },
      "dualsWiden": 0.02,
      "maxSeamRatio": 0.18,
      "bytes": 230000
    }
  }
}
```

You play an Island, then a Forest: your half splits island | forest, the
reverse of the key, so the river is drawn **mirrored** (it leaves the lagoon
on the left). Its centre sits on the seam, 72.5% of the way down your half,
40% of the half wide. Then two more of each and two Breeding Pools ("Land —
Forest Island", ½ to each): island 3, forest 3, equal shares, and two duals,
so on a desktop half 1600 px wide the seam is 0.10 + 2 × 0.02 = **0.14** of
it (224 px), the panels are 912 px each with the second starting at 688 px,
the seam's middle — the river's centre — is at **800 px**, and the river is
0.4 × 1.4 = **0.56** of the half wide (896 px). Two more Breeding Pools take
the seam to the 0.18 cap; a fifth adds nothing. On a phone (a half about
square) the phone piece is drawn, 60% of the half wide at the plain seam.
`src/ambience/bridges.test.ts` validates this exact block and checks these
numbers. If you change it, it must stay error- and warning-free.

### Pair bands (1.9)

A bridge (1.8) is an accent on the seam; the seam itself is still two
postcards meeting. 1.9 lets the seam **become a place**: when one side of the
half board has two colours, a third painted panel opens between their two
pictures, the colour pair's own landscape (named for its dual land: Tundra's
ice shelf between the island and the plains, Volcanic Island's cone between
the sea and the mountains), and every land that is **both** colours widens it.

**A second manifest.** The pair pictures are a pack of their own,
`pairs.json` at the root of a **pairs URL**, fetched beside `scenery.json`
(the live pack fills most of jsDelivr's 50 MB per ref, so the pairs live in a
ref of their own). ForgeCoach's own pairs come with ForgeCoach's own pack
(they were painted to meet its pictures): `FORGECOACH_PAIRS_URL` in
`src/ambience/prefs.ts`. Any page takes **`?pairs=<url>`** (a folder holding
`pairs.json`, or the `.json` itself) or `?pairs=off` for one page load; a pack
of your own has no pairs unless you pass one. A pairs manifest that does not
load or validate only means no bands (the console says why); it never holds
the pack back.

**When a band is drawn.** On the half board (Settings → Fill each side), for
every two neighbouring panels that both have lands whose pair has an entry in
`pairs.json`. Any order: the entry is found by the pair's alphabetical key
(`island` and `forest` find `"forest+island"`), and its pictures are
**mirrored** when the board has the two the other way round from the key (the
key's first biome is the art's left). Three colours on a side make two seams
and two bands, each with its own entry. No pairs, no entry, the strip (Fill
each side off) or a withered neighbour: the seam is drawn exactly as in 1.8.

- **Width.** `band.min` of the half's width as soon as the side has both
  colours, plus `band.perDual` for each of the side's lands that is **both**
  colours (a dual, a shock, a Pathway, a "taps for either" land, a Thriving
  land whose chosen colour is the other one: §1), at most `band.max`. It is
  the 1.8 seam's rule (`seamRatio` + `dualsWiden` per dual, at most
  `maxSeamRatio`) with the band's own numbers, and the duals are counted the
  same way. The defaults reach a full middle third (0.34) at six duals.
- **Where.** The band is a panel of the half's row between its two biomes.
  Each of them **gives up half its width**, but never more than half its own
  share: next to a narrow panel the band is narrower (the floor), so no panel
  disappears. The band meets each neighbour in **half the seam they met in**
  (the gradient mask and its breath of mist), so a band of no width is exactly
  the seam it replaces, a bridged pair's widened seam included. The shares
  move with every land, as the panels do (900 ms).
- **The crop.** The band shows its picture cover-cropped about the picture's
  focal point (by default its centre, in the subject band), as a panel does
  (1.5): a narrow band shows the heart of the place (the ice cliff, the
  volcano, the mesa), a wide one the whole picture. The `phone` picture where
  the half itself is phone-shaped (narrower than about 1.6 : 1, as a bridge's
  phone piece), else the desktop one.
- **Stage.** `stageMap` maps the **lower** of the two neighbours' stages to the
  pair's stage: with the default `[[1, 2], [3, 4], [5, 6]]`, neighbours at
  stages 1–2 show the pair's stage 1, 3–4 its stage 2, 5–6 its stage 3. A
  stage past the pair's last picture shows the last.
- **Stage steps.** When the pair's stage changes, its **transition frames**
  play (the pair's own `transitions`, in 1.7's shape and with 1.7's rules:
  hard cuts at each hold, then one fade; backwards when it shrinks; only
  frames already loaded), else the band cross-fades over `growth.seconds`.
  Between stages there is no growth cross-fade: the band grows in width.
- **Z-order.** A band is a panel: over the panel on its left, under the one on
  its right where they overlap, under the centre line's mist band, the full-area
  accent, the card-row scrim and every card. *(Until 1.10 a bridge on the same
  seam was drawn over the band; since 1.10 a banded seam has no bridge.)*
- **Arrival and departure.** A band opens once its picture has loaded: until
  then it has no width and the seam is today's. It then widens from nothing
  and fades in over the later biome's `bloom.durationMs`; when either biome
  loses its lands it fades out and gives its width back the same way. On the
  first paint (a page opened mid-game) it is simply there. **Reduced motion**:
  no fade and no widening, there or gone at once.
- **Loading.** A side's band pictures (the pair stage its neighbours map to,
  and the next one) warm in the background with the split's pictures, at the
  shape the board shows; the next step's frames warm while the band sits at
  its stage. A picture that fails is not drawn (the seam stays).
- **Names.** `dual` and `shock` are the names the place is painted for. They
  are shown in captions (the `#ambience` preview names each side's bands) and
  never read by anything else.

**`pairs.json`** (top level):

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `schema` | `1` | — | **Required.** |
| `spec` | `"1.9"` | — | Informational, as in `scenery.json`. |
| `name`, `author`, `license` | string ≤ 80 | "Untitled pairs" | Shown on `#ambience`. |
| `note` | string ≤ 400 | — | Shown on `#ambience` (a draft says so here). |
| `pairs` | object | — | **Required.** Keyed by pair, `"<biome>+<biome>"`: two different biomes, either order (both orders are one pair; a pair given twice keeps the first, with a warning). At least one usable entry. |

**Each pair:**

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `dual`, `shock` | string ≤ 60 | — | The dual land and the shock land the place is named for. Captions only. |
| `stages` | 1–6 objects `{ "half": … }` | — | **Required.** The pair's stages, `stages[0]` its stage 1 (three is the plan). Each `half` is exactly a stage's 1.5 `half`: `src` (**required**), `src2x`, `phone` (`src`, `src2x`, `subjectBand`, …), `subjectBand`, `width` / `height`, `focal`, `safe`, `bytes`. A stage without a usable `half` is dropped (and then `transitions` is ignored, as in 1.7); a pair with no stage left is dropped. |
| `transitions` | 1.7's `transitions` | — | `holdMs`, `fadeMs`, `steps[]` of `from` and `frames[]` (`src`, `phone`, `holdMs`), `bytes`: the in-betweens of the pair's own stage steps. |
| `band` | `{ "min", "perDual", "max" }` | `{ 0.10, 0.04, 0.34 }` | Fractions of the half's width. `min` 0–0.5, `perDual` 0–0.2, `max` 0–0.6 and never under `min`. A bad value falls back to its default, with a warning. |
| `stageMap` | `[[from, to], …]` | `[[1, 2], [3, 4], [5, 6]]` | Neighbour stages per pair stage: entry k holds the lower neighbour stages that show pair stage k + 1, from stage 1 up with no gap (1–6). Anything else falls back to the default, with a warning. |
| `bytes` | whole number | — | Anything of the pair's not declared in its stages and steps, for the budget (§3). |

As elsewhere, every URL is http(s) or relative to `pairs.json`, every string
is cleaned and every number range-checked; unknown fields are ignored.

**How to paint them** (the concept sheet of 2026-10-16,
`~/scenery-packs/pair-scenery-concepts/`): a composite of the two biomes'
pictures at the same stage, A | M | B at the half's size each (2048 × 640),
the middle M started from the two mirrored and cross-faded with the horizon
warped from A's height to B's; img2img over A's inner 512 px | M | B's inner
512 px with a strength map (about 0.18 at the sides, 0.66 in the middle), then
the middle 2048 × 640 kept. Each place's outer 10–15% stays close to its
neighbour, which is what lets the band meet the panels at any width; its heart
(the thing a narrow band shows) in the middle third. Opaque, the subject in
the subject band, the bottom ~30% calm, as any half picture (1.5); the phone
picture the same place at 4 : 5. Each stage the same place grown, painted
against the neighbours' stages it is shown beside (`stageMap`). One entry per
pair serves both orders (mirrored), so nothing in it may read only one way
round (no text, no lettering, no one-handed subject).

<!-- example-pairs -->
```json
{
  "schema": 1,
  "spec": "1.9",
  "name": "ForgeCoach pair scenery, pairs-v1",
  "author": "jalirkan",
  "license": "CC BY 4.0",
  "note": "The shape pairs-v1 ships in (spec 1.9): three stages per pair, desktop and phone at 1x and 2x, two frames per step. The bytes are placeholders; the art lane writes the real ones.",
  "pairs": {
    "forest+island": {
      "dual": "Tropical Island",
      "shock": "Breeding Pool",
      "band": {"min": 0.1, "perDual": 0.04, "max": 0.34},
      "stageMap": [[1, 2], [3, 4], [5, 6]],
      "stages": [
        {"half": {"src": "pairs/forest-island/s1-half.webp", "src2x": "pairs/forest-island/s1-half@2x.webp", "phone": {"src": "pairs/forest-island/s1-phone.webp", "src2x": "pairs/forest-island/s1-phone@2x.webp"}, "subjectBand": [0.35, 0.6], "bytes": 380000}},
        {"half": {"src": "pairs/forest-island/s2-half.webp", "src2x": "pairs/forest-island/s2-half@2x.webp", "phone": {"src": "pairs/forest-island/s2-phone.webp", "src2x": "pairs/forest-island/s2-phone@2x.webp"}, "subjectBand": [0.35, 0.6], "bytes": 380000}},
        {"half": {"src": "pairs/forest-island/s3-half.webp", "src2x": "pairs/forest-island/s3-half@2x.webp", "phone": {"src": "pairs/forest-island/s3-phone.webp", "src2x": "pairs/forest-island/s3-phone@2x.webp"}, "subjectBand": [0.35, 0.6], "bytes": 380000}}
      ],
      "transitions": {
        "holdMs": 200,
        "fadeMs": 180,
        "steps": [
          {"from": 1, "frames": [{"src": "pairs/forest-island/s1to2-f1-half.webp", "phone": "pairs/forest-island/s1to2-f1-phone.webp"}, {"src": "pairs/forest-island/s1to2-f2-half.webp", "phone": "pairs/forest-island/s1to2-f2-phone.webp"}], "bytes": 190000},
          {"from": 2, "frames": [{"src": "pairs/forest-island/s2to3-f1-half.webp", "phone": "pairs/forest-island/s2to3-f1-phone.webp"}, {"src": "pairs/forest-island/s2to3-f2-half.webp", "phone": "pairs/forest-island/s2to3-f2-phone.webp"}], "bytes": 190000}
        ]
      }
    }
  }
}
```

The pairs live at `…@pairs-v1/`, so this file is `…@pairs-v1/pairs.json`
and its pictures resolve beside it. You play an Island, then a Forest: your
half splits island | forest and the band opens between them, mirrored (the
key has the forest on the left), at **0.10** of the half: half of it from
each panel (0.45 each), and on a desktop half 1600 px wide it overlaps each
neighbour by half the 0.10 seam (80 px). On a pack whose thresholds are
`[1, 2, 3, 4, 5, 6]` (ForgeCoach's own) both biomes are at stage 1, so the
band shows pair stage 1. Then another Island and Forest and two Breeding
Pools ("Land — Forest Island", ½ to each): island 3, forest 3, two duals, so
the band is 0.10 + 2 × 0.04 = **0.18** (the panels 0.41 each) and the
neighbours' lower stage is 3: pair stage **2**, its 1 → 2 frames playing
(two frames, 200 ms each, then 180 ms into stage 2). Across that half the
row is 1600 + 2 × 80 = 1760 px, the band is 0.18 × 1760 ≈ **317 px** wide and
its centre is at 0.5 × 1760 − 80 = **800 px**, where a bridge on that seam
is drawn over it. Four more Breeding Pools (six duals) take it to the 0.34
cap; a seventh adds nothing. Next to a panel at its 0.15 floor, a 0.34 band
takes only half that panel's share from it, and is drawn 0.15 wide.
`src/ambience/pairs.test.ts` validates this exact block, checks it is the
`forest+island` entry of `docs/pairs-manifest-draft.json` (all ten pairs in
this shape, the file the art lane matches) and checks these numbers. If you
change it, it must stay error- and warning-free.

### Calm seams (1.10)

On 17 October 2026 Justin played the half board with pack-v8 and pairs-v2 and
called the seams "janky", "pretty crazy", "messed up": a hard cut with a
smudge over it, a bridge pasted over a pair band, a lava river running into
the sea with no shore, a shell over a volcano, a doubled horizon, and a fog of
four biomes in one half. The diagnosis (`~/scenery-packs/seams-v1/diag/DIAGNOSIS.md`)
found most of it in the layout, not the pictures. 1.10 changes only what
ForgeCoach draws; no manifest field is new, and every pack and pairs manifest
is read as before.

- **At most three panels a half.** A half shows the **three heaviest** live
  biomes by land weight (a tie goes to a colour already showing, then the
  earlier arrival; a withered panel only when fewer than three are live). A
  biome left out shows **nothing** and **weighs nothing**: its picture, its
  seams and its bands are not drawn, and its lands are added to no panel, so
  the three kept panels share the half by their own lands. The kept panel
  keeps its own stage (an Island does not grow the forest). *(Corrected in
  1.16: until then a biome left out folded its land weight into the nearest
  kept panel, which on the whole-half picture (1.15) panned the pair by a
  colour that was not on screen; SYSTEM.md A6 says the dropped colours show
  nothing, and the panels, the pair picture and the pieces now share one rule,
  `src/ambience/makeup.ts`.)* *(Amended in 1.19 a: still three panels, but a
  colour left out is no longer hidden: it is drawn as its 1.14 cut-out on the
  pair's panels, and weighs nothing in a panel's width.)* Three panels
  make at most two seams, or two bands and four band edges; four biomes made
  three bands and six seams, none wide enough to read. The strip (Fill each
  side off) and the accents' corner and edge pieces are unchanged.
- **The band wins its seam.** A seam whose pair has an entry in `pairs.json`
  (1.9) draws the band and **no bridge** (1.8), whether or not the band's
  picture has loaded yet, and keeps the base `seamRatio` (the duals widen the
  band, by its `perDual`). A bridge was painted over a plain seam; over the
  pair's own place it is a second picture pasted on the first. A bridge is
  drawn only on a seam with no band: no pairs, `?pairs=off`, or a pair with no
  entry.
- **One horizon per panel.** A half picture (1.5) is a whole painting with its
  own horizon; at a partial progress (1.6) the next stage half over it showed
  both (a dual's half land does it on ForgeCoach's pack, whose every land is a
  stage). Between two thresholds a slot now keeps its stage's half picture and
  only widens; the next picture arrives at its threshold, through its frames
  (1.7) or the fade over the old picture held beneath. Strip layers (packs
  without `half`) cross-fade by the progress as before, and so do the accents.
- **A full-area accent over its own panel.** On a split half, the full-area
  piece (1.4), which is the dominant biome's, is masked to that biome's panel:
  whole across it, eased out over the seams (or band edges) it shares with its
  neighbours. The island's shells no longer lie over the volcano, nor the
  plains' feathers over the lagoon. A half with one panel draws it whole, as
  before; a biome folded away draws none.
- **Less mist.** The seam's breath of mist is drawn only on a plain seam (a
  pair band is the transition itself), over the middle half of the seam,
  below the sky, at half the mist colour: seams no longer add up to a tint
  over the half. The ramp itself stays straight: an eased (smoothstep) ramp
  was tried and measured worse, its steeper middle a bigger step across the
  seam on all ten pairs (`~/scenery-packs/seams-v1/SUMMARY.md`).

**How to paint for it.** Nothing new is needed. A pair band still meets its
neighbours in half their seam; a narrow band (the 0.10 `min`) shows only the
heart of its picture, so its outer edges, painted to continue the neighbours'
own edges, are rarely on screen: paint the heart's sides to sit on either
neighbour's colours and horizon too.

`src/ambience/seams.test.ts` checks these rules on pack-v8 and pairs-v2 as
jsDelivr serves them.

### Land rules (1.11)

On 17 October 2026 Evan's Arid Mesa drew the built-in grey Wastes scene over
his whole half, and a withered grey sliver of it stayed after he cracked it.
An audit of every land in Justin's cubes
(`~/scenery-packs/seams-v1/FOLLOW-UP.md`, `lands-audit.csv`: 124 cards) found
34 that fell to that default and 10 Pathways counted as both colours. 1.11
changes only how a land is classified (`src/ambience/model.ts`
`landBiomes`); no manifest field is new, and every pack and pairs manifest is
read as before.

| The land | Examples | It draws |
| --- | --- | --- |
| Basic land types on its type line | Island, Snow-Covered Island; Bayou, the shocks, Hedge Maze; the Triomes | each type's biome, split evenly (½ / ½, ⅓ each); two types are a dual of their pair (1.8, 1.9). Unchanged |
| Chooses a colour as it enters | the Thriving lands | its fixed colour; with the viewing seat's own choice, ½ / ½ and a dual. Unchanged |
| Two land faces, or a land face (Pathway, MDFC) | Blightstep Pathway // Searstep Pathway; Soporific Springs | the face in play only: Blightstep a swamp, Searstep a mountain, **not a dual** (1.9 counted both faces) |
| Taps for one or two colours, no basic type | painlands, checklands, bouncelands, gainlands, temples, filter lands, the Restless lands | those colours, ½ / ½ and a dual for two. Unchanged |
| Taps for three fixed colours | Seaside Citadel, the Lairs | ⅓ each, as a Triome (was `wastes`) |
| Makes no coloured mana | the fetch lands, Evolving Wilds, Prismatic Vista; Ancient Tomb, Ash Barrens, the MH3 Landscapes; Mishra's Factory, Mutavault; Urza's Saga; Strip Mine, Wasteland; the basic Wastes | **nothing** (was `wastes`): no slot, no flash, no widening. A fetch land's slot is claimed by the land it fetches |
| Taps for any colour | City of Brass, Exotic Orchard, Mana Confluence, Command Tower | **nothing** (was `wastes`): four or five colours say nothing the deck's other lands do not |
| No basic type, and no card data | any typeless land while Scryfall is offline, rate-limited, or not loaded yet | **nothing**, quietly (was `wastes`); the console says so once per card in development. The engine never sends a land's mana ability, so card data is the only source; when it arrives the scenery is counted again |

Everything that is not a land is still not scenery (a Mox, a Treasure, a
mana creature), a face-down land is still nothing, and a type-changing effect
still wins (under Blood Moon an Arid Mesa reads `Land — Mountain` and draws a
mountain). No land claims the `wastes` biome now; the name stays valid so a
pack that paints one still validates, and `#ambience` no longer offers a
Wastes or five-colour land.

`src/ambience/model.test.ts` checks every row with the audit's own examples.
### Motifs (1.12)

1.10 calmed the seam, but a pair band (1.9) still shows a slice of a
landscape painted 16 : 5: at 0.10–0.34 of the half it is a vertical strip
with two hard sides, and those sides meet two other paintings. Justin chose
the fix on 19 October 2026 ("go with the road"): paint the band **for the
strip**, as a motif with its own outline, and let the seam underneath stay
the plain seam. The motif is the thing both lands share, running from the
foreground up the seam to the horizon: a turquoise river between jungle
mounds (Breeding Pool), a mountain pass road (Plateau), a frozen road
(Tundra), a boardwalk causeway over the bog (Bayou), a road cut through black
rock with glowing cracks (Badlands). Its banks are the band's edges; there is
no rectangle, so nothing is cut.

**A motif is drawn over the band's picture, and a motif pair's picture is
the plain seam.** Each stage of a pair may carry a **`motif`**: a
transparent picture (`src`, `src2x`, `phone`, `width` / `height`, `bytes`,
the fields of a 1.5 `half`). There are two kinds of pair:

- **A motif pair**: no stage has a `half`. The panels give up no width: the
  seam between the two biomes is drawn exactly as a plain 1.10 seam (the
  base `seamRatio`, its gradient and its mist), the live blend of the two
  neighbours as the board crops them right now, and the motif is drawn over
  it. A baked blend would be a third picture again: the neighbours' crops move
  with every land, and only the live seam always matches them.
- **A band pair** (1.9): every stage has a `half`, the band is a panel as
  before, and a stage's `motif`, if it has one, is drawn over the band's
  picture, filling the band's box, cross-fading with its stage.

A pair's kind is decided by its stages: any `half` makes it a band pair, and
then a stage without a usable `half` is dropped (1.9's rule); with no `half`
anywhere, a stage needs a usable `motif` or is dropped. One manifest may mix
the two kinds.

**Where a motif pair's motif is drawn.**
- **Box.** Centred on the middle of the seam (where 1.8 centres a bridge),
  from the top of the half to its bottom, `band` wide: `band.min` of the
  half's width as soon as the side has both colours, `band.perDual` more per
  land that is both colours, at most `band.max` (1.9's width rule), and never
  wider than either neighbour's share (so it covers at most half of each panel
  beside it). It follows the seam as the shares move (900 ms).
- **Fit.** The picture is **stretched** to the box (`fill`), never cropped:
  its soft edges are the motif's edges and must stay whole. Paint it at the
  width it is drawn at most (pairs-v3: two duals' worth); a wider or narrower
  box stretches it sideways, which for a road in perspective is a wider or
  narrower road (its edges keep meeting at the vanishing point).
- **Desktop or phone.** The `phone` picture where the half is phone-shaped
  (narrower than about 1.6 : 1, as 1.8 and 1.9 choose), else the desktop one.
- **Mirror, stage, captions.** As a band: mirrored when the board has the
  pair the other way round from the key, `stageMap` on the lower neighbour's
  stage, `dual` and `shock` for captions only.
- **Z-order.** Over both panels, their seam and its mist; under the centre
  line's mist band (it fades with the panels there), the full-area accent, the
  card-row scrim and every card. The seam draws **no bridge** (1.10's rule:
  the pair wins its seam).
- **Arrival, departure, loading, reduced motion.** As a band: it fades in
  over the later biome's bloom once its picture has loaded, fades out when
  either biome loses its lands, and is there or gone at once with reduced
  motion. The motifs the board may need next warm with the split's pictures.
- **Stage steps.** A motif pair's frames are its **`motifTransitions`**, in
  1.7's shape (`holdMs`, `fadeMs`, `steps[]` of `from` and `frames[]` of
  `src` and `phone`), each frame a transparent in-between of the motif,
  played with 1.7's rules; with none, the motif cross-fades over
  `growth.seconds`. A motif pair's `transitions` and a band pair's
  `motifTransitions` are ignored, with a warning.

**Each stage, the new field** (beside 1.9's `half`):

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `motif` | a 1.5 `half` object | — | `src` (**required**; `.webp`, `.avif`, `.png` or `.jpg`, with alpha), `src2x`, `phone` (`src`, `src2x`), `width` / `height` (the 1x file's pixels: give them, the reader's default is a desktop half's 2048 × 640), `bytes`. `subjectBand`, `focal` and `safe` are read and not used (a motif is never cropped). A bad `motif` drops only the motif (and the stage too, in a motif pair). |

**Each pair, the new field:**

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `motifTransitions` | 1.7's `transitions` | — | A motif pair's in-between motifs per stage step. |

`bytes` on each `motif` counts toward 1.9's 4 MB of stage pictures per pair.

**How to paint a motif** (pairs-v3, `~/scenery-packs/seams-v1/road/`):
compose the pair's two neighbours as ForgeCoach draws a plain seam (equal
shares, the 10% gradient), in the light of the stage the motif is shown
beside (pair stage 1 over their stage 1, 2 over 3, 3 over 5); paint a guide
in code, the road's wedge in perspective (centred on the seam, wide at the
bottom, a point on the horizon) filled with its material; img2img with a
strength map high over the road and its banks and falling away to the box's
sides and above the horizon; then keep the box with **the strength map's own
soft shape as the alpha**: 1 over the road and its near banks, 0 at the box's
sides and above the horizon, never a line. Same seed and geometry at each
stage, so the three are one road growing: a faint track at stage 1, a worn
road at 2, the full road with its landmark at the vanishing point at 3. One
entry serves both orders, so keep it mirror-safe (no lettering, no
one-handed subject). There is no night variant: a stage-3 motif is painted
in its neighbours' stage-5 light and also shown beside their stage 6, as a
1.9 band's stage 3 is.

<!-- example-motifs -->
```json
{
  "schema": 1,
  "spec": "1.12",
  "name": "ForgeCoach pair scenery, a motif pair",
  "pairs": {
    "forest+island": {
      "dual": "Tropical Island",
      "shock": "Breeding Pool",
      "band": {"min": 0.2, "perDual": 0.03, "max": 0.32},
      "stageMap": [[1, 2], [3, 4], [5, 6]],
      "stages": [
        {"motif": {"src": "pairs/forest-island/s1-motif.webp", "src2x": "pairs/forest-island/s1-motif@2x.webp", "width": 532, "height": 640, "phone": {"src": "pairs/forest-island/s1-motif-phone.webp", "src2x": "pairs/forest-island/s1-motif-phone@2x.webp", "width": 266, "height": 1024}, "bytes": 200000}},
        {"motif": {"src": "pairs/forest-island/s2-motif.webp", "src2x": "pairs/forest-island/s2-motif@2x.webp", "width": 532, "height": 640, "phone": {"src": "pairs/forest-island/s2-motif-phone.webp", "src2x": "pairs/forest-island/s2-motif-phone@2x.webp", "width": 266, "height": 1024}, "bytes": 200000}},
        {"motif": {"src": "pairs/forest-island/s3-motif.webp", "src2x": "pairs/forest-island/s3-motif@2x.webp", "width": 532, "height": 640, "phone": {"src": "pairs/forest-island/s3-motif-phone.webp", "src2x": "pairs/forest-island/s3-motif-phone@2x.webp", "width": 266, "height": 1024}, "bytes": 200000}}
      ],
      "motifTransitions": {
        "holdMs": 200,
        "fadeMs": 180,
        "steps": [
          {"from": 1, "frames": [{"src": "pairs/forest-island/s1to2-f1-motif.webp", "phone": "pairs/forest-island/s1to2-f1-motif-phone.webp"}, {"src": "pairs/forest-island/s1to2-f2-motif.webp", "phone": "pairs/forest-island/s1to2-f2-motif-phone.webp"}], "bytes": 120000},
          {"from": 2, "frames": [{"src": "pairs/forest-island/s2to3-f1-motif.webp", "phone": "pairs/forest-island/s2to3-f1-motif-phone.webp"}, {"src": "pairs/forest-island/s2to3-f2-motif.webp", "phone": "pairs/forest-island/s2to3-f2-motif-phone.webp"}], "bytes": 120000}
        ]
      }
    }
  }
}
```

You play an Island, then a Forest: the seam between them is the plain seam
(0.10 of the half), and the river is drawn over it, **mirrored** (the key has
the forest on the left), **0.20** of the half wide: on a desktop half 1600 px
wide, the seam's middle is at **800 px** and the motif spans **640–960 px**,
top to bottom, its banks fading into the two panels. Both biomes at stage 1:
pair stage 1, the faint trickle. Two more of each and two Breeding Pools:
pair stage 2 (its two frames, then the fade), 0.20 + 2 × 0.03 = **0.26**
(416 px); four more Breeding Pools take it to the 0.32 cap (512 px). Next to
a panel at its 0.15 floor the motif is drawn 0.15 wide. The panels keep their
whole shares throughout. `src/ambience/pairs.test.ts` validates this exact
block and checks these numbers; `pairs-v3.1.test.ts` is the live manifest (pairs-v3 with Tundra, Underground Sea, Godless Shrine's shrine and every phone motif repainted; `pairs-v3.test.ts` keeps pairs-v3).

### Pieces (1.14)

The scenery system (pc-results `scenery/SYSTEM.md`, Justin's, 2026-10-22) puts
a few things **over** a half's land pictures: the third colour's element in
the heaviest pair's picture, a landmark for a named land, a colour's front
when the makeup changes, a veil at the game's end, and the empty table before
a side has any colour. They come in one optional top-level object:

```json
"pieces": {
  "elements":  { "R": { "src": "pieces/fire.webp", "width": 1200, "height": 400, "place": { "sit": "ground", "x": 0.5, "w": 0.6 } } },
  "landmarks": { "City of Brass": { "src": "pieces/brass.webp", "width": 800, "height": 400,
                                    "phone": { "src": "pieces/brass-phone.webp" },
                                    "place": { "sit": "horizon", "x": 0.72, "w": 0.22 }, "bytes": 90000 } },
  "fronts":    { "U": { "frames": [ { "src": "pieces/u-front-1.webp", "phone": "pieces/u-front-1-phone.webp" },
                                    { "src": "pieces/u-front-2.webp" }, { "src": "pieces/u-front-3.webp" } ],
                        "holdMs": 200, "fadeMs": 400 } },
  "veils":     { "won": { "src": "pieces/win.webp", "width": 2048, "height": 640 },
                 "lost": { "src": "pieces/loss.webp", "width": 2048, "height": 640 } },
  "empty":     { "src": "pieces/empty-half.webp", "phone": { "src": "pieces/empty-phone.webp" }, "horizon": 0.43 }
}
```

| Field | Type | Notes |
| --- | --- | --- |
| `elements` | object keyed by colour (`W` `U` `B` `R` `G`) | A transparent piece per colour. With three or more colours the picture is the pair's, and the third colour is its element, on the heavier pair colour's side, faded in by its share (an equal third is fully in). *(Amended in 1.19 a: four or five colours draw every colour past the third as its element too, stacked on the pair's grounds -- the heavier pair colour's holds two, the lighter's the rest -- each faded by its share of every coloured land, n × its weight over the half's coloured lands; until 1.19 they were dropped, 1.16. And 1.19 b: the pair is the one showing while both its colours are among the three heaviest, not always the heaviest.)* **Drawn under `?pairfull=1`** (1.15, *Whole-half pair panoramas*): the heaviest pair's picture then takes the whole half, its stage counting every coloured land, and the element stands in `pairFullElementRegion` (the heavier pair colour's ground, stopping 0.05 of the half short of the transition; never mirrored), placed by its `place` on that picture's horizon or ground; warmed with the half's colours and drawn once loaded (it fades in, never pops in after the fade). Not drawn over a stage that has the colour painted in (1.16), nor on a seam cell that has it painted in at the shape drawn (1.18) -- on a phone, where the cell's painted picture of the colour has no phone picture, the element's `phone` piece (1.18.1); and since 1.19 a on any cell, or a pair apart (1.19 c), with nothing painted in for it. A colour with no element (and none painted in) keeps 1.15's third panel. Without the flag a third colour keeps its own panel and no element is drawn. |
| `landmarks` | object keyed by a card's exact name (≤ 80 characters; ≤ 24 names) | A transparent piece per landmark land. It goes over whatever the half shows, the empty table included; one per name (a second copy adds nothing), at most **two** a half, the earliest on the battlefield. Default place: `horizon`, `x` 0.5, `w` 0.25. |
| `fronts` | object keyed by colour | `frames` (1–4, each a `src` at the desktop half's shape and an optional `phone`, each with an optional own `holdMs`), `holdMs` (40–1000, default 200), `fadeMs` (0–1000, default 180), `bytes`. Played over the whole half with hard cuts when the colour arrives (a new heaviest pair: the colour that joined it), then faded; backwards when it leaves. Its frames are warmed and picked at one shape, the half's own (the phone frames on a phone-width screen or a half nearer 4 : 5 than 16 : 5); a front whose frames are still loading at the change plays as soon as they have all decoded, unless a newer change comes first or 4 s pass (1.16). The empty table's first colour dissolves the table instead. A front and a stage step at once: only the front. None with reduced motion. |
| `veils` | `{ "won", "lost" }` | A transparent piece over the winner's and the loser's half once the game is over (default place `fill`); faded in, and faded out when a replay steps back before the end. A draw has none. |
| `empty` | a 1.5 `half` | The empty table: drawn over a half with no coloured land (the start, or only fetches and utility lands), cover-cropped as a half picture; it fades out when the first colour arrives. |

**A piece** (element, landmark, veil):

| Field | Type / range | Default | Notes |
| --- | --- | --- | --- |
| `src` | URL (`.webp` `.avif` `.png`) | — | **Required.** Transparent. |
| `src2x` | URL | — | Its 2x file. |
| `width`, `height` | 8–16384 (whole) | — | **Required**: the 1x file's pixels; the shape places the piece before it loads. |
| `phone` | `{ "src", "src2x", "width", "height" }` | — | The picture for a phone-shaped half (`width` / `height` default to the desktop's). A bad `phone.src` drops only the phone picture. |
| `place.sit` | `fill` `horizon` `ground` | by kind | `fill` covers its region (centred); `horizon` stands the piece's foot on the horizon drawn under it — the panel at `x`, its picture's declared (1.13) or estimated horizon through the crop, the one horizon when that is on; `ground` stands it on the half's bottom. |
| `place.x` | 0–1 | 0.5 | The piece's centre, a fraction of its region's width (an element's region: the heavier pair colour's side; else the whole half). |
| `place.w` | 0.02–1 | by kind | Its width, a fraction of the region's (`fill` ignores it). |
| `place.lift` | −0.5–0.5 | 0 | Raised by this fraction of the half's height (`horizon`, `ground`). |
| `bytes` | whole number | — | For the budget (§3). |

A bad entry is warned with its path and dropped alone; an unknown colour,
outcome or field is ignored. **Stacking** (corrected in 1.16): a veil grades
the whole scene and a front crosses the whole land, so pieces sit **over every
scenery layer** -- the half's land pictures, the full-area accent, the corner
and edge accents, the card-row scrim and the one-shot effects -- and
**beneath** every card, label and control (1.14 had them beneath the accents,
so a lost veil darkened the land while the foreground plants stayed bright).
The other layers keep their order.
They fade into the centre line's mist at the pack's own `half.mist`, as the
half does. `src/ambience/pieces.ts` decides what a half shows
(`planHalf`, `frontFor`, SYSTEM.md section A steps 1–8; its tests play
SYSTEM.md's worked example) and places it (`piecePlacement`, `horizonAt`);
`#ambience` → **Pieces → Placeholders** shows ForgeCoach's own dashed
placeholders (preview only).

### Whole-half pair panoramas (1.15)

**Behind a flag.** Nothing here changes the board unless the page is opened
with **`?pairfull=1`** (or `#ambience?pairfull=1`); off by default, and never
stored. Turning it on for players is a later call, once 1.14's pieces are
drawn on these pictures. A pairs manifest without `panorama` is read as
before, and a reader that does not know the field reads a 1.15 manifest as a
1.9–1.12 one.

*(Note, 2026-11-06: **the default flipped with pairs-v8.** pairs-v8's seam
grid is ForgeCoach's pack's seams, so the whole-half pair picture is now
**on by default** and the flag is the other way round: **`?pairfull=0`** (or
`off`) turns it off for the page and brings back the 1.9 bands
(`FORGECOACH_PAIRS_URL`, pairs-v3.1); `?pairfull=1` is still accepted and
changes nothing; neither is ever stored. prefs.ts `pairFullOn`, `pairsUrlOf`.
Where this document says "under `?pairfull=1`" or "behind the flag", read
"with 1.15 on", which is now the default.)*

On 22 October 2026 Justin set the direction: not a seam band and not a road
motif; "when two lands are on the board, the space of BOTH lands is the space
we have to communicate (1) the type of land and (2) the transition between
them; with three lands, that becomes the space to communicate how much of each
and let them transition". And: look at the dual, shock and fetch lands' own
art (one place where both colours belong, split in depth at a natural edge,
one light over both, the minor colour as an element in the major one). He
judged the first panoramas painted to that brief "really, really awesome",
and on 23 October had them published: ForgeCoach's **pairs-v4**.

**The `panorama` field.** A pair stage may carry a `panorama` beside its
`half`, in the shape of a 1.5 `half` (`src`, optional `src2x`, `width` and
`height` of the 1x file, `subjectBand`, `focal`, `safe`, 1.13's `horizon`,
`hour` and `key`, an optional `phone`, `bytes`):

```json
"stages": [ {...}, {...}, {
  "half": { "src": "https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@pairs-v2/pairs/island-plains/s3-half.webp", ... },
  "panorama": { "src": "pairs/island-plains/s3-panorama.webp", "width": 3277, "height": 640,
                "subjectBand": [0.38, 0.72], "focal": { "x": 0.5, "y": 0.52 },
                "safe": { "x": 0.1875, "y": 0.38, "w": 0.625, "h": 0.34 },
                "horizon": 0.47, "hour": 21, "key": "night", "bytes": 276780,
                "phone": { "src": "pairs/island-plains/s3-panorama-phone.webp", "width": 1638, "height": 1280,
                           "subjectBand": [0.33, 0.68], "focal": { "x": 0.5, "y": 0.5 }, "horizon": 0.47 } } } ]
```

- **What it is.** One picture of one place, **1.6 × the half's 16 : 5**
  (3277 × 640 at 1x): the key's **first** biome is the ground at the **left**
  end with the second behind it, the second is the ground at the right end
  with the first behind it, and the transition (a real edge: a shore, a
  waterline, the grass's end) crosses the middle third. `focal.x` is where the
  transition is (the split lands there); `safe` is the even-share window, for
  a reader that keeps one. The phone picture is **1.28 : 1** (1638 × 1280: 1.6
  × a 4 : 5 phone picture's width), so the same pan works on a phone. A URL
  may be absolute: pairs-v4 names pairs-v2's halves and frames at their own
  tag, so they cost its ref nothing.
- **When.** On the half board, a half whose live biomes (lands on the
  battlefield; a withered panel is left out) are **exactly two**, with a
  `pairs.json` entry that is a band pair (1.9: stages with `half`). A motif
  pair (1.12) has no picture to fill a half with, so its half is drawn as
  today; so is a half of one colour, or of a pair with no entry, or with no
  pairs at all. With the flag and ForgeCoach's own pack, the pairs default to
  **pairs-v5** (`FORGECOACH_PAIRS_FULL_URL`; pairs-v4 until the painted-in
  elements, 1.16.1, were published); `?pairs=` still wins. Without the flag
  the board keeps pairs-v3.1.
- **The picture is the half.** The stage's `panorama` (else its `half`; the
  phone picture on a phone, as 1.5 picks) fills the half edge to edge: no
  panels, no seam, no band, no bridge, no motif. Mirrored when the board has
  the pair the other way round from the key, as in 1.9. A panorama with no
  `phone` gives way to the stage's `half` wherever the half would draw its
  phone picture, so a desktop-only panorama never reaches a phone. A stage's
  panorama is never borrowed by another stage.
- **The share pans it.** `split` = the left biome's share of the two biomes'
  land weight (board order; a dual ½ to each), clamped to **0.2–0.8** so the
  lighter colour always keeps a fifth (1.14's `split` is the same number in
  the key's order). The picture is drawn `max(1, split / t, (1 − split) / (1 − t))`
  × the half's width (`t` = `focal.x`; at most **1.6**, or wider when its
  height must cover) and panned so its transition lands at `split` across the
  half. A panorama is already 1.6 wide, so it is drawn 1.6 × the half at every
  share and the share only moves it: **0.5** shows its middle 62.5 %, **0.2**
  and **0.8** run to an end, where the heavier colour fills four fifths of
  the half. The horizontal safe rect gives way (the transition is what is
  kept); the vertical crop is 1.5's (the subject band whole when it fits), or
  1.13's one horizon when that is on. A land moves the frame over 900 ms, as
  the panels move; at once with reduced motion.
- **Stage.** From the two biomes' **total** land weight on the pack's
  `stageThresholds` (the stage a one-colour half with as many lands would
  show), through the pair's `stageMap`: on ForgeCoach's pack one or two lands
  are pair stage 1, three or four stage 2, five or more stage 3 — 1.14's
  `pairStage` exactly. Not 1.9's lower neighbour: with the picture as the
  whole half, six Islands and a Plains are a seven-land half, and the lower
  neighbour would hold it at pair stage 1 all game. Not the duals: a pair
  without a dual on the battlefield still grows. A stage step cross-fades over
  `growth.seconds`; the pair's 1.7 frames are pairs-v2's, painted for the
  half, and are not played over a panorama.
- **Three biomes.** The pair is the heaviest pair by **one rule** shared
  with the panels and the pieces (`src/ambience/makeup.ts`, SYSTEM.md A5–A6:
  the two heaviest kept colours by their own weights; a tie, the pair already
  showing, then the earlier arrivals), panned by its own two weights. With an
  element for the third colour (1.14's cut-out, or 1.16's painted-in
  panorama at that stage) the pair picture takes the whole half, its stage
  counting every coloured land on the half; without one, the third biome keeps **today's
  panel**, at its own `halfLayout` share (at least `minShare`) and its own
  stage, at its end of the row (the left when it arrived before both, else
  the right), meeting the picture in a plain 1.10 seam. If that pair has no
  picture, the heaviest pair with one is drawn beside the third's panel, with
  no element. **Four or five colours** keep the three heaviest by their own
  weights (a tie, a colour already showing, then the earlier arrival); the
  others show nothing and weigh nothing in what is shown -- not in the pair
  choice, not in the pan, not in the element's share -- but their lands still
  count in the **stage** (SYSTEM.md A5: "a growing third colour still grows
  the place"; the half's total is its number of coloured lands). *(Amended in
  1.19: (b) the pair showing stays while both its colours are among the three
  heaviest, so the pair is not always the two heaviest; (a) the colours past
  the third are drawn too, as cut-outs, still weighing nothing in the pair or
  the pan, each faded by its own share of every coloured land.)*
- **Loading** (1.16). The pair picture is drawn once a picture of it has
  loaded and decoded. Until then the half **holds what it drew last** -- the
  one colour's picture when the second arrives, the previous stage's picture
  on a stage change, the panorama when a third colour's painted one is coming
  -- for at most 8 s, then cross-fades to the new one; it never flashes its
  panels and a band in between. A half with nothing drawn before (a page
  opened mid-game), one whose hold ran out, or one whose every picture failed
  is drawn as without the flag (its panels and band): never blank. Each
  side's current pair stage and the next are warmed with the split's
  pictures, panoramas included, and each live colour's stage-1 panoramas
  with every colour it does not have yet (at most four a colour), ahead of
  a second colour's land.
- **What the pieces stand on (1.14).** `pairFullView` gives, in the half's own
  fractions and board order: the pair panel's span, **`seamAt`** (where the
  transition lands), each colour's **`ground`** (the left biome from the
  panel's left edge to `seamAt`, the right from `seamAt` to its right edge),
  **`horizonY`** (the picture's declared or estimated horizon through the
  crop: a `horizon` piece's foot) and the picture's frame. An **element**
  stands in `pairFullElementRegion`: the heavier pair colour's ground
  (1.14's `element.side`), stopping **0.05** of the half short of the
  transition, sitting on the ground (`sit: "ground"`), and is **never
  mirrored** with the picture. A front or a veil covers the whole half, as on
  any half.
- **Accents.** Unchanged: the full-area accent is still masked to the 1.10
  panel spans, which do not match a whole-half picture.

`src/ambience/pairfull.ts` is the rule (`pairFullPlan`, `pairFullSplit`,
`pairFullStage`, `pairFullArt`, `pairFullZoom`, `pairFullFrame` and its CSS
twin `pairFullFrameCss`, `pairFullView`, `pairFullElementRegion`, and 1.16's
load gate `pairFullCandidates` / `pairFullChoice`);
`pairfull.test.ts` checks it and `pairs-v4.test.ts` is pairs-v4's manifest (the flag's
pairs now are pairs-v5, `pairs-v5.test.ts`);
SceneryStrip's `PairFullPanel` draws it.

**Budget.** A panorama counts in its pair's stage pictures (1.9's ≤ 4 MB per
pair, with the pair's halves), and the files in the pairs pack's own folder in
its ≤ 45 MB, both as declared (since 1.16 a file named by an absolute URL at
another tag costs this ref nothing and is not counted there). pairs-v4's own ref holds 14.6 MB: desktop
panoramas at q80 with no `src2x` (a 2x file adds nothing at the board's size:
a 958-px half at DPR 2 draws it 3066 device pixels wide), phone
panoramas at q80 with no `src2x`.

**A triple** is still to paint: the two heaviest colours as ground and
backdrop, the third as an element or light in that place (a river through
it, fire in it, crystals, the sky's colour), never a third tile.

### Painted-in elements (1.16)

**Behind the same flag.** Drawn only under **`?pairfull=1`** (1.15), off by
default. A pairs manifest without `elements` is read as before, and a 1.15
reader ignores the field (it draws the panorama).

On 24 October 2026 the scenery review found the cut-out elements (1.14) the
weak layer: things that sit on a painting rather than in it, lit neutrally,
with no contact shadow, at the wrong scale on some grounds. SYSTEM.md's own
words for a triple are the third colour "as an element or light in that
place". So a pair stage may carry the third colour **painted into** the
place: a whole panorama of that stage, the same place and the same light,
with the third colour's feature in it.

**The `elements` field.** Beside a stage's `panorama`, keyed by colour (`W`
`U` `B` `R` `G`):

```json
"stages": [ {...}, {
  "half": {...},
  "panorama": { "src": "pairs/island-plains/s2-panorama.webp", "width": 3277, "height": 640, ... },
  "elements": {
    "R": { "src": "pairs/island-plains/s2+R-panorama.webp",
           "phone": "pairs/island-plains/s2+R-panorama-phone.webp", "bytes": 520000 },
    "B": { "src": "pairs/island-plains/s2+B-panorama.webp",
           "phone": { "src": "pairs/island-plains/s2+B-panorama-phone.webp", "horizon": 0.5 },
           "bytes": 505000, "horizon": 0.49 }
  } }, {...} ]
```

- **What it is.** The stage's panorama repainted with the third colour's
  feature in the place -- red's fire in the ground, black's channel through
  it, blue's river, green's great trees, white's lit path -- in the place's
  own light and scale, its contact with the ground painted. The same canvas
  (1.6 × 16 : 5, 3277 × 640 at 1x; the phone picture 1.28 : 1, 1638 × 1280),
  the same transition at the same `focal.x`, the same horizon: only the
  feature is new, so the pan and the cross-fade line up. The painter's file
  names: `pairs/<a>-<b>/s<k>+<C>-panorama.webp` and
  `pairs/<a>-<b>/s<k>+<C>-panorama-phone.webp`.
- **What an entry carries.** `src` (required), `phone` (a URL, or an object
  `{ src, src2x, width, height, subjectBand, focal, safe, horizon }`),
  `bytes`, and optionally `src2x`, `horizon`, `hour`, `key`. **What it leaves
  out is the stage panorama's** (`width`, `height`, `subjectBand`, `focal`,
  `safe`, `horizon`, `hour`, `key`, and the phone picture's geometry), so a
  painter that keeps the canvas writes only `src`, `phone` and `bytes`. An
  entry on a stage with **no** panorama is warned and ignored (they are its
  variants); an unknown colour or a bad entry is warned and dropped alone.
- **When it is drawn.** On a half that 1.15 draws whole with a third colour
  (three colours, or four or five kept to three by the one makeup rule): if
  the pair's stage **shown** (counting every coloured land on the half) has that colour in
  `elements`, the half draws that panorama **instead of** the base panorama,
  panned, mirrored and cropped exactly as the base one, and **no cut-out
  element** is drawn over it. The third colour then takes the whole half even
  when the pack has no 1.14 cut-out for it. A stage's painted elements are
  never borrowed by another stage.
- **When it is not.** No entry for the colour at the stage shown: the 1.14
  cut-out element over the base panorama, as before (or, without a cut-out,
  the third colour's panel). On a phone-shaped half an entry with no `phone`
  gives way to the stage's `half`, as a panorama without one does.
- **Changing.** The third colour arriving, leaving, or the half growing into a
  stage with (or without) the colour painted in cross-fades between the two
  panoramas as a stage change does (`growth.seconds`); the colour's 1.14
  front still plays over it. The base panorama stays on screen until the
  painted one has loaded; if it fails, the base panorama and the cut-out stay.
  (Amended in 1.16.1: no cut-out while the painted one loads, and a painted
  picture is held while the next painted one loads; see *Sided entries*.)
- **Warming.** Under the flag each side warms its other colours' painted
  panoramas at the stage the pair picture shows with them and at the next,
  with the panoramas themselves.

**Sided entries (1.16.1).** The painted set ForgeCoach published (pairs-v5,
24 October 2026) is **sided**: SYSTEM.md's A5 puts the element on the
**heavier** pair colour's ground, and a feature grown on the island's water
is a different painting from the same feature grown on the plains' ice. So
for a pair `a+b` at stage `k` and third colour `C` there are two pictures,
`pairs/<a>-<b>/s<k>+<C>L-panorama.webp` (the feature on the key's **left**
colour's ground, `a`'s) and `s<k>+<C>R-panorama.webp` (on the **right**'s,
`b`'s), each with its `-phone.webp`, and the entry names them:

```json
"elements": {
  "R": {
    "left":  { "src": "pairs/island-plains/s2+RL-panorama.webp", "bytes": 179638,
               "phone": { "src": "https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@pairs-v5-phone/pairs/island-plains/s2+RL-panorama-phone.webp", "bytes": 286098 } },
    "right": { "src": "pairs/island-plains/s2+RR-panorama.webp", "bytes": 183486,
               "phone": { "src": "https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@pairs-v5-phone/pairs/island-plains/s2+RR-panorama-phone.webp", "bytes": 283008 } }
  } }
```

- **The shape.** `left` and `right` are each what a 1.16 entry is (`src`,
  `phone` a URL or an object, `bytes`, optional `src2x`, `horizon`, `hour`,
  `key`), and take what they leave out from the entry (an entry-level
  `horizon` serves both sides), then from the stage's panorama. An entry may
  give one side only, and may keep 1.16's own `src` beside its sides: the
  unsided picture then serves the side it does not give. **Why this shape**
  rather than replacing `src`: it only adds fields, so every 1.16 manifest
  (and pairs-v4, which has no `elements`) reads exactly as before, and an
  unsided painting -- a feature that belongs on neither ground, light or sky
  -- still has a place to go. A 1.16 reader finds no `src` in a sided entry
  and drops it with a warning, so it draws the base panorama and the cut-out.
- **The pick.** The heavier of the pair's two colours by their own land
  weights (a tie: the one that arrived first, the cut-out's rule): its side,
  in the **key's** order -- `left` when the key's first colour is the heavier,
  else `right`. When the board has the pair the other way round, the rule is
  applied to the key's colours **before** mirroring, and the picture is then
  mirrored with the panorama as in 1.9, so the feature always lands on the
  heavier colour's ground. A land that turns the balance changes the side:
  it cross-fades, as a stage change does. (`src/ambience/pairfull.ts`
  `pairFullElementSide`; the plan's `elementSide`.)
- **Stage 1 has none.** The painted set covers pair stages 2 and 3: three
  colours on one or two lands (a dual or a Thriving land) is rare, and stage
  1's places are bare. A third colour at stage 1, or a stage or side the
  entry does not give, falls back as 1.16 says: the base panorama with the
  1.14 cut-out element over it, or without a cut-out the third colour's
  panel.
- **Loading and the cut-out** (1.16.1, the review of #199). The 1.14 cut-out
  is drawn only when the half has **no** painted picture for its third
  colour at the stage shown: none on screen and none loading. While a painted
  picture loads over the base panorama, the base panorama shows alone, with
  no cut-out (no sticker for the length of a fetch); if the painted picture
  fails, the cut-out stands in for it. While a painted picture is on screen
  and another painted one is wanted (the side flipped, or the stage changed),
  the one on screen is **held** until the new one has loaded (at most 8 s, as
  1.16's load gate), then cross-fades: painted to painted, never the base
  panorama in between. Each side warms **both** sides of its painted
  pictures, at the stage the pair picture shows with them and at the next,
  so a flip of the balance is usually warm.
- **The caption** on `#ambience` says "R painted in, on plains's ground"
  where the painted picture applies, "mountain as an element" where the
  cut-out does.
- **Bytes by shape.** A picture's `phone` object may declare its own
  `bytes`; the picture's `bytes` is then its desktop file(s) alone, and each
  counts toward the 45 MB in the ref its own file lies in. pairs-v5 needs it:
  its desktop files are in one tag and its phone pictures in another (the two
  shapes together are 50.1 MB, past one jsDelivr ref).

**Budget.** Each painted panorama (both shapes, its `bytes`) counts in its
pair's stage pictures, 1.9's **≤ 4 MB per pair**, and, when it lies in the
pairs manifest's own folder, in the pack's **≤ 45 MB**. The consequence: a
pair's three stages already declare 1.1–1.7 MB of panoramas on top of
pairs-v2's halves, so pairs-v4's pairs sit at 2.9–4.1 MB; a **full set** --
the three other colours at each of the three stages, nine panoramas at about
0.45 MB a pair of shapes -- adds about 4 MB a pair, so every such pair is
**warned** (the pictures are kept: the warning is advice, as in 1.9). The
warning says so: painted-in elements are **expected** to take a pair past
4 MB, and a half loads only the picture it shows and the next stage's. A
sided set (1.16.1) is twelve pictures a pair at stages 2 and 3, 3.7–5.8 MB a
pair with both shapes; pairs-v5's pairs declare 7.0–9.8 MB of stage pictures. Over
ten pairs that is about 40 MB more, so with pairs-v4's 14.6 MB of panoramas a
full set does **not** fit one jsDelivr ref (≤ 50 MB): publish painted
elements in a ref of their own, the manifest naming them by absolute URL (as
pairs-v4 names pairs-v2's halves), or the stages that matter most first. The
board loads only the panorama a half shows and the next stage's, never the
set.

**pairs-v5** (the 1.16.1 set). pairs-v4's manifest with, on every pair's
stages 2 and 3, the three other colours, sided: 120 desktop pictures (21.5
MB) named relatively, beside pairs-v4's 30 desktop panoramas (6.5 MB), in the
`@pairs-v5` tag (about 28 MB); their 120 phone pictures (28.6 MB) at a tag of
their own, `@pairs-v5-phone`, by absolute URL; the base panoramas' phone
pictures at `@pairs-v4` and the halves and frames at `@pairs-v2`, by absolute
URL. Each picture's `bytes` is its desktop file and its `phone.bytes` its
phone file. `pairs-v5.test.ts` is its manifest; it is what `?pairfull=1`
draws with ForgeCoach's own pack (`FORGECOACH_PAIRS_FULL_URL`).

`src/ambience/pairs.ts` reads it (`parseStageElements`, `pairElementAt`,
`pairElementEntryAt`, `pairPictures` with `full`, which warms the side the
half would draw); `src/ambience/pairfull.ts` chooses it
(`pairFullPlan`, `pairFullElementSide`, `pairFullCandidates`,
`pairFullChoice`); SceneryStrip's `PairFullPanel` draws it and ScenePieces
leaves the cut-out out (`pairs-elements.test.ts`, `pairs-v5.test.ts`,
`sceneryDom.test.tsx`).

### The seam grid (1.17, draft)

**A draft, behind the same flag.** Drawn only under **`?pairfull=1`** (1.15)
with a pairs manifest that has a grid: the flag's default pairs,
**pairs-v8** (the grid painted in oil, with 1.18's phone cells and no
painted-in cells; the default since 2026-11-06), or a `?pairs=` naming one
(**pairs-v7.1**, pairs-v6's grid with 1.18's phone and painted-in cells, the
default from 2026-11-02; **pairs-v6**, a grid
on all ten pairs, desktop only, the default from 2026-10-27;
pairs-v6-draft, three pairs). The board without the flag is unchanged
(pairs-v3.1). A pairs manifest without `grid` is read as before, and a
1.16.1 reader ignores the field (it draws the stage panorama). It is
written for Justin to judge on the live board, with free land play; the
shape may change after that.

On 24 October 2026 Justin set the one-world rule (pc-results
`scenery/SYSTEM.md` §C): "adding a single mana should not completely redraw
the entire landscape. It should evolve it." Each colour's landscape is its
**mono picture** (pack-v8's ladder) at that colour's own stage, never
redrawn; a pair picture is the left colour's mono half, a painted **seam**,
and the right colour's mono half, in one geography. On 25 October he chose
**Option A**: each half at its **own** stage, so a pair picture is keyed by
the two halves' stages, not by the pair's total.

**The `grid` field.** On a pair, beside its `stages` (which stay: they are
the fallback, and a pair without a grid draws them as 1.15 and 1.16.1 say):

```json
"island+swamp": {
  "stages": [ {...}, {...}, {...} ],
  "grid": {
    "1x1": { "src": "seams/island-swamp/s1x1-panorama.webp", "width": 3277, "height": 640, "bytes": 64532,
             "horizon": 0.425, "hour": 6.5, "key": "dawn" },
    "4x3": { "src": "seams/island-swamp/s4x3-panorama.webp", "width": 3277, "height": 640, "bytes": 69804,
             "horizon": 0.448, "hour": 19, "key": "dusk" },
    ...
  } }
```

- **The key, `"<i>x<j>"`.** `i` is the stage of the pair's colour that
  comes **earlier in the geography** -- **Island → Swamp → Plains → Forest
  → Mountain**, the land rising from the sea to the mountains (SYSTEM.md
  C4) -- and `j` the later one's, 1–6 each. The geography, not the manifest
  key: keys are alphabetical (`forest+swamp`), but in a seam picture the
  swamp is the **left** half and the forest the right (the painter's folder
  is `swamp-forest`). So for six of the ten pairs (`forest+island`,
  `forest+plains`, `forest+swamp`, `mountain+plains`, `mountain+swamp`,
  `plains+swamp`) the grid's left is the key's second biome. A pair with a
  biome off the geography (`wastes`) has no grid.
- **A cell** is one picture in 1.15's panorama shape (1.6 × 16 : 5,
  **3277 × 640** at 1x): the left colour's mono picture at stage `i`, its
  left edge on the canvas's left edge; the right colour's at stage `j`, its
  right edge on the right; a painted seam between (the painter's core is
  the middle 0.43–0.57 of the width, with a ring to 0.38 / 0.62), so
  `focal.x` is 0.5. A cell is read as a 1.5 `half` (`src`, `src2x`, `width`,
  `height`, `subjectBand`, `focal`, `safe`, 1.13's `horizon`, `hour`, `key`,
  `phone`, `bytes`); **what it leaves out is the pair's first stage
  panorama's**, as 1.16's painted-in elements take theirs, so a painter that
  keeps 1.15's canvas writes `src` and `bytes`. The draft writes `width`,
  `height`, `bytes` and, from the painter's notes, `horizon` (the mean of
  the two halves' placed horizons), `hour` (the later half's, the seam's)
  and `key`. **No `phone`** in the draft (below).
- **Which cells.** The draft paints the 16 cells with **|i − j| ≤ 1**
  (1x1, 1x2, 2x1, 2x2, 2x3, …, 6x5, 6x6) for three pairs: island+swamp,
  plains+mountain and swamp+forest. A cell further apart may be given; it is
  kept (with a note) and shown for exactly those stages.
- **Validation.** A key that is not `<i>x<j>` with 1 ≤ i, j ≤ 6, a cell that
  is not an object or has no usable picture, is warned and dropped alone; a
  grid with no usable cell, on a motif pair (1.12: no whole-half picture), or
  on a pair off the geography is warned and ignored.

**The pick.** On a half that 1.15 draws whole, for the pair it draws
(makeup.ts's one rule: the two heaviest kept colours):

1. **Each colour's own stage.** `i` and `j` are the stages the two colours'
   **own** land weights reach on the pack's mono `stageThresholds` -- the
   stage each colour's panel shows without the flag, and the stage a
   one-colour half with as many lands would show (on ForgeCoach's pack one
   land is stage 1 … six or more stage 6; a dual is ½ to each, so a lone dual
   is 1x1). Not the total, not the `stageMap`: those are the `stages`'.
   The preview's stage slider sets both (`s`x`s`).
2. **The exact cell**, `"<i>x<j>"`, when the grid has it.
3. **Else, the clamp** *(withdrawn in 1.19 c: no cell for the two stages
   draws the two colours' own mono pictures apart, never a raised half -- see
   *Every colour, the base pair, no clamp (1.19)*; the 1.17 text follows)*.
   When the two are more than one stage apart (the
   draft paints no such cell), **the heavier half is shown exactly and the
   lighter half is raised to one stage below it**: `i > j + 1` shows
   `i`x`(i − 1)`, `j > i + 1` shows `(j − 1)`x`j`. Why the heavier half is the
   exact one: it is the colour with more lands, so the pan (below) gives it
   most of the half (up to four fifths), and it is the colour whose next land
   must visibly grow its own ground. Holding the heavier half down instead
   would make a land of the main colour change nothing at all. The cost is on
   the narrow side: six Islands and two Swamps show the swamp at stage 5
   (`6x5`), and that swamp half steps with the Islands while the gap is
   above one. The caption says so (below). The heavier is the higher stage:
   stages rise with weight, so two colours of equal weight are at one stage
   and never clamped.
4. **Else, the `stages`.** No grid, no cell even after the clamp, or a colour
   not on the half: the pair's `stages`, exactly as 1.15 and 1.16.1 say (the
   stage from the total, the painted-in elements with a third colour).
   *(Amended in 1.19 c: a pair WITH a grid and no cell for its stages is drawn
   apart; the `stages` stay the fallback of a pair with no grid, and of a cell
   that fails to load.)*

**Drawing.**

- **The pan** is 1.15's: `split` is the board-left colour's share of the two
  colours' land weight, clamped to 0.2–0.8, and the cell is drawn 1.6 × the
  half and panned so its seam (`focal.x`) lands at `split`. At 0.8 the left
  colour's mono half fills four fifths of the half, its left edge where the
  mono board had it.
- **The mirror** is the **geography's**: a cell is drawn mirrored when the
  board has the pair the other way round from the geography (the board's
  left colour is the later one), whatever the key's order. A stage picture
  it falls back to keeps the key's mirror. Each picture carries its own
  orientation, so a cross-fade between a cell and a stage picture flips only
  the one that needs it.
- **One half steps.** A land changes one colour's stage, so it changes one
  index of the cell (`3x3` → `4x3`): the half **cross-fades** to the
  neighbouring cell over `growth.seconds`, as a 1.15 stage step does, held
  until the new cell has loaded (1.16's load gate). The other half is the
  same picture in both cells, so only the stepping half and the seam change
  on screen. Later, not now: the stepping half's own 1.7 frames (the mono
  ladder's, pack-v7.3) could play in that half's region before the cut.
- **A third colour** on a grid picture draws **nothing** in the draft: the
  cell takes the whole half (no third panel), and neither 1.14's cut-out nor
  1.16's painted-in picture is drawn -- both are painted for the old
  whole-place panoramas, and a cut-out on a seam picture is the sticker the
  1.16 review rejected. The third colour's lands do not move `i` or `j`
  (each half is its own colour's). Painting the third colour into the new
  bases is SYSTEM.md C7's next step, after the seams are judged. A third
  colour on a pair with no grid, or at a missing cell, is 1.16.1 as before.
  (Amended in 1.18: a cell may carry the third colour painted in, drawn on
  the heavier half; without one, nothing, as here. See *Phone cells and
  painted-in cells*; amended in 1.18.1: on a phone, where the painted
  picture has no phone picture, the 1.14 cut-out stands in for it.)
- **Phone.** A cell with no `phone` gives way to the pair's stage pictures
  wherever the half would draw its phone picture (a phone, or a phone-shaped
  panel), as a desktop-only panorama does (1.15), so the draft never reaches
  a phone: a 5 : 1 cell cover-cropped into a phone's half would show little
  but the seam. On a **phone-width screen** (≤ 600 px) the reader does not
  plan the cell at all, so that half is exactly the stages' -- the stage
  panorama's phone picture and, with a third colour, 1.16.1's painted-in
  picture or the cut-out -- the caption names no seam ("whole half: … pair
  stage 3"), and no cell is warmed there. (A phone-shaped panel on a wide
  screen still gives way at the load gate.) (Amended in 1.18: a cell WITH a
  `phone` picture is planned, drawn and warmed on a phone like any cell; the
  rule above is for a cell without one. See *Phone cells and painted-in
  cells*.)
- **Loading.** A cell is the first candidate of 1.16's load gate, before the
  stage's painted-in element, panorama and half: drawn once loaded, the
  previous picture held meanwhile (at most 8 s). **A cell on screen is held
  while the next cell loads** (the review of #201): never the pair's old
  whole-place panorama in between, though that is always warm and would
  otherwise be the first picture ready -- whatever the step (a half up or
  down, both halves in one frame, a step of two). After 8 s, what has loaded
  is drawn; a cell that fails gives way to the stage pictures at once. Each
  side warms the cell it shows and the cells one land either way would show
  (`i ± 1` and `j ± 1`; since 1.19 c the exact cells only), with the split's pictures.
  **A pair forming** (one colour, then a second) has no cell on screen to
  hold, so each live colour warms the first cell of every grid pair it could
  form -- the arriving colour at stage 1, the live one at its own stage
  (`ix1` / `1xj`; since 1.19 c the exact cell only), and at the stage a dual of the two
  would give it -- beside the stage-1 panoramas it warmed already; and while
  that first cell is still loading, the half keeps the panels it drew (at
  most 8 s), never the warm whole-place panorama for a moment first.
- **The caption** on `#ambience` says the two halves and the cell, in the
  picture's (the geography's) order: "island s4 | swamp s3, seam 4x3"; a
  clamped half its own stage and the one shown: "island s6 | swamp s2→s5,
  seam 6x5 (clamped)". The panel carries `data-pairfull-cell` (and
  `data-pairfull-clamped`). *(Amended in 1.19 c: no half is clamped, so no
  caption says "(clamped)" and no panel carries `data-pairfull-clamped`; a
  pair apart says "island s6 | swamp s2, no seam cell" and its two panels
  carry `data-apart` and `data-apart-cell`.)*

**Budget.** Every cell counts in its pair's stage pictures (1.9's
**≤ 4 MB per pair**) and, when it lies in the pairs manifest's own folder,
in the pack's **≤ 45 MB**. The painter's desktop cells (q80) are about
70 KB each, so sixteen are about 1.1 MB a pair; on pairs-v5's pairs, whose
stages already declare 7–10 MB with the painted-in elements, a pair with a
grid is **warned** as before, and the warning says a grid is expected to
exceed it: a half loads only the cell it shows and its two neighbours,
never the set. pairs-v6-draft's own folder is pairs-v5's desktop files
(28.0 MB) plus the three grids (about 3.3 MB, 3,321,344 bytes, for 48 cells). A full set -- ten
pairs, 160 cells, desktop and phone -- is about 15–20 MB more: it fits
beside the desktop files in one ref only just, so publish it in a ref of its
own and name it by absolute URL, as pairs-v5 names its phone pictures.

**pairs-v6-draft.** pairs-v5's manifest, spec `"1.17"`, with a `grid` on
the pairs the painter has made (island+swamp, mountain+plains, forest+swamp:
16 cells each), desktop only; the other seven pairs keep their `stages`
only. Written by `~/scenery-packs/panoramas-v1/tools/make_pairs_v6_draft.py`
from the painter's `work/seamA/<left>-<right>/s<i>x<j>-panorama.webp` and
`work/seamA/meta.json` into `serve/pairs-v6-draft/` (pairs-v5's desktop
files and the cells as symlinks, all named relatively); re-run it whenever
cells are added or re-finished. Look at it with `?pairfull=1&pairs=<that
folder, served>#ambience` (or on the board).

**pairs-v6.** The flag's default pairs from 2026-10-27 until pairs-v7.1
(prefs.ts `FORGECOACH_PAIRS_FULL_URL` named `@pairs-v6`; the tag stays up,
reachable with `?pairs=`): pairs-v6-draft's shape with a grid on **all ten** pairs.
`pairs-v6.test.ts` writes down what the reader needs of it: schema 1, spec
`"1.17"`; every pair pairs-v5's entry untouched apart from its `grid` (the
stages, band, stageMap, transitions, the painted-in elements and their
phone pictures by absolute URL: a phone and a missing cell draw them); and
on each pair the sixteen cells |i − j| ≤ 1 keyed in the geography's order,
`src` `seams/<left>-<right>/s<i>x<j>-panorama.webp` relative to the
manifest, `width` 3277, `height` 640 and `bytes`. pairs-v5's desktop files
(28.0 MB) and 160 cells at about 70 KB are about 39 MB in one ref, under
the 45 MB warning.

**pairs-v7.1.** The flag's default pairs from 2026-11-02 until pairs-v8
(prefs.ts `FORGECOACH_PAIRS_FULL_URL` named `@pairs-v7.1`; the tag stays up,
reachable with `?pairs=`), the first pack written to 1.18
(*Phone cells and painted-in cells*, below): pairs-v6 with, on every one of
its 160 cells, a `phone` picture and the three other colours painted in on
the sides the reader draws (660 pictures), merged from the two painters'
fragments by `make_pairs_v6_draft.py --phone-fragment --pin-fragment
--phone-base --pin-base` and tagged 2026-11-02 in three refs: `@pairs-v7.1`,
the manifest and pairs-v6's desktop files, named relatively (37.4 MB of
pictures, as pairs-v6's, under the 45 MB warning); `@pairs-v7-phone`, the
160 phone cells (13.6 million bytes); and `@pairs-v7-pin`, the 660
painted-in cells (48.3 million bytes, desktop only: no painted picture has
a phone picture, so a phone draws the plain cell's), both named by absolute
URL. The manifest is 493,264 bytes (sha256
`b59cf90776d7c0a419f4442661f02d7c4761128680f29535d1f72b91c06cd125`;
jsDelivr serves it gzipped at about 27 KB), past the 256 KB a pairs manifest
could be until 1.18 and under the 1 MB it may be now; its `name` and `note`
name it after its tag. **pairs-v7**, tagged earlier the same day, is the
same tree with the manifest mislabelled "pairs-v6 draft" in its `name` and
`note` (493,232 bytes, sha256 `90060ba7…e559`); pairs-v7.1 superseded it the
same day, and nothing points at it. `pairs-v7.1.test.ts` writes down what
the reader needs of pairs-v7.1 (`testdata/pairs-v7.1.tag.pairs.json`, the
tagged file byte for byte): schema 1, spec `"1.18"`; every pair pairs-v6's
entry apart from its cells' `phone` and `elements`; each cell's `phone`
1638 × 1280 at `@pairs-v7-phone` with `bytes` and a `subjectBand`; each
cell's `elements` the three colours that are not the pair's, `left` where
i ≥ j and `right` where i ≤ j, at `@pairs-v7-pin`.

**pairs-v8.** The flag's default pairs since 2026-11-06 (prefs.ts
`FORGECOACH_PAIRS_FULL_URL`, `@pairs-v8`): the seam grid painted in oil
(oil-v2, the hand of pack-v10's halves), 160 cells with one sky each, every
cell's desktop picture (3277 × 640) and `phone` picture (1638 × 1280) in
the ref itself, named relatively -- 27.7 million bytes of cells, under the
45 MB warning. Each pair keeps its `band`, `stageMap`, `dual`, `shock`,
`place` and its stages' `half` pictures at `@pairs-v2` (a pair needs a half
to be planned); the 1.15 panoramas, the 1.16 painted-in pictures, the
cells' 1.18 `elements` and the 1.7 band frames are dropped, so a third
colour on a cell is always its 1.19 a cut-out, on a phone and on a desktop.
The manifest is 195,774 bytes (sha256
`bcbca31336311765c3dc9cc1e6c965a2ebaefbe2ec7f5d3a817e9d45ec53ac72`).
`pairs-v8.test.ts` writes down what the reader needs of it
(`testdata/pairs-v8.tag.pairs.json`, the tagged file byte for byte):
schema 1, spec `"1.18"`, no errors and a grid-budget warning on nine pairs
(mountain+plains' cells are under 4 MB); 160 cells, each with a relative
`src` and `phone.src` and no `elements`; stages that hold only `half`, at
`@pairs-v2`.

`src/ambience/pairs.ts` reads it (`GEOGRAPHY`, `geographyOrder`, `parseGrid`,
`pairGridPick`, `pairGridGivesWay`, `pairPictures`' warming); `src/ambience/pairfull.ts` chooses
it (`pairFullGrid`, `pairFullPlan`, `pairFullCandidates` with each
candidate's `mirror` and `cell`, `gridCaption`); SceneryStrip's
`PairFullPanel` draws it (`pairs-grid.test.ts`, `pairs-v6.test.ts`,
`sceneryDom.test.tsx`).

### Phone cells and painted-in cells (1.18, draft)

**A draft amendment to 1.17, behind the same flag.** On 31 October 2026 two
painter lanes began painting the seam grid's missing pieces: a **phone**
picture for each cell, and the **third colour painted into** a cell (SYSTEM.md
C7's next step). 1.18 says where those pictures go in `pairs.json` and when
the reader draws them, so they draw the day a tagged pack carries them. Both
are optional fields on a 1.17 cell; a pairs manifest without them -- pairs-v6,
whose cells have neither -- is read and drawn exactly as 1.17 says. A 1.17
reader already reads a cell's `phone` (it reads a cell as a 1.5 `half`) and
ignores `elements`, so it draws phone cells and, for a third colour, nothing.

**`phone` on a cell.** A cell may carry `phone`, an object in a stage
panorama's `phone` shape: `src` (required), `width` and `height` (the 1.15
phone canvas, **1638 × 1280**, 1.28 : 1), `bytes` (the phone file's own,
1.16.1, so it counts in the ref its file lies in), `subjectBand`, and
optionally `src2x`, `focal`, `safe`, `horizon`. What it leaves out is the
pair's first stage panorama's phone picture's, as the cell's desktop fields
are that panorama's. A string `phone` is its `src`. The painter's file:
`seams/<left>-<right>/s<i>x<j>-panorama-phone.webp`, the cell's place composed
for the phone canvas, its seam at `focal.x` 0.5.

```json
"4x3": { "src": "seams/island-swamp/s4x3-panorama.webp", "width": 3277, "height": 640, "bytes": 69804,
         "horizon": 0.448, "hour": 19, "key": "dusk",
         "phone": { "src": "seams/island-swamp/s4x3-panorama-phone.webp", "width": 1638, "height": 1280,
                    "bytes": 118000, "subjectBand": [0.33, 0.68], "horizon": 0.5 },
         "elements": {
           "R": { "left": { "src": "seams/island-swamp/s4x3+RL-panorama.webp", "bytes": 74000 } },
           "W": { "left": { "src": "seams/island-swamp/s4x3+WL-panorama.webp", "bytes": 73000,
                            "phone": { "src": "seams/island-swamp/s4x3+WL-panorama-phone.webp", "bytes": 120000 } } } } }
```

**`elements` on a cell.** A cell may carry `elements`, keyed by the third
colour (`W` `U` `B` `R` `G`, never one of the pair's own), each entry in a
stage's 1.16.1 **sided** shape: `left` and/or `right`, each `{ src, bytes,
phone? }` and optionally `src2x`, `horizon`, `hour`, `key`; 1.16's unsided
`src` also reads and serves a side the entry does not give. What a picture
leaves out is the **cell's** (`width`, `height`, `subjectBand`, `focal`,
`safe`, `horizon`, `hour`, `key`; a phone picture's geometry the cell phone's).

- **The sides are the cell's order, not the key's.** A cell is painted in the
  geography's order, so `left` is the feature on the picture's **left** half
  -- the colour earlier in Island → Swamp → Plains → Forest → Mountain --, the
  painter's `s<i>x<j>+<C>L`, and `right` on its right half, `+<C>R`. (A
  stage's `left` / `right` are the manifest key's, 1.16.1; on six pairs the
  two differ.) Files `seams/<left>-<right>/s<i>x<j>+<C><L|R>-panorama.webp`,
  and `-panorama-phone.webp` where a phone picture is painted.
- **Which sides.** The reader only ever draws the heavier half's side, so the
  painter paints `left` where `i > j`, `right` where `i < j`, and both where
  `i = j`. A side that can never be the heavier half's (`left` on `i < j`,
  `right` on `i > j`) is warned and dropped alone, and so is a colour that is
  one of the pair's own. (1.17's clamp kept the heavier half exact, so a
  clamped cell's heavier side was the same one; 1.19 c draws no clamped cell.)

**On a phone-shaped board.** On a phone-width screen (≤ 600 px), and on a
phone-shaped panel on a wide one, the cell is chosen **exactly as on a
desktop** (1.17's pick: the exact cell, else the heavier half exact and the
lighter raised to one below it).

- **The chosen cell has `phone`:** the half draws its phone picture, panned
  by the share and mirrored by the geography as the desktop cell is; the
  plan names the cell, the caption names the seam ("island s4 | swamp s3,
  seam 4x3"), and the cell is held and warmed by 1.17's rules at the phone
  shape.
- **It has none:** the half gives way to the pair's `stages` exactly as 1.17
  says (the stage panorama's phone picture, with a third colour 1.16.1's
  painted picture or the cut-out, no seam in the caption, no cell warmed) --
  never a neighbouring cell that has a phone picture: a land would then
  redraw a half the board did not change, and a phone and a desktop would
  disagree about the board.

**A third colour on a cell.** On a half that 1.17 draws as a cell with a
third colour (makeup.ts's one rule: the two heaviest kept colours are the
pair, the third the element):

1. **The side.** The heavier of the pair's two colours by their own land
   weights (a tie, the one that arrived first: 1.16.1's rule), found in board
   order and turned into the cell's order (flipped when the board has the
   pair against the geography).
2. **The cell has that colour painted on that side:** the half draws it
   **instead of** the plain cell, panned, mirrored and cropped exactly as the
   cell, and the caption adds "; R painted in, on island's ground".
3. **It has not** (no entry for the colour, or only the other side): the
   third colour draws **nothing** on the cell, 1.17's rule -- never the other
   side (the feature on the lighter colour's ground is the wrong painting,
   SYSTEM.md A5), another cell's picture, the stage's 1.16.1 painted picture,
   or the 1.14 cut-out. The third colour's lands still move neither `i` nor
   `j`. (1.18.1 keeps this: the cut-out of rule 4 stands in only for a
   painted picture the cell HAS, on that side, and lacks at the phone's
   shape.) **Amended in 1.19 a:** the third colour then draws its 1.14
   cut-out (a phone: its `phone` piece), and with no cut-out its own 1.15
   panel beside the cell -- never nothing; still never the other side, another
   cell's picture or the stage's.
4. **On a phone,** the painted picture is drawn only if it carries its own
   `phone`; else the cell's phone picture is drawn and the third colour draws
   nothing, and the caption says nothing of it. (A phone-shaped panel on a
   wide screen likewise skips a painted picture with no phone for the plain
   cell's phone picture.) **Amended in 1.18.1:** on a phone-width screen the
   third colour then draws its 1.14 cut-out instead of nothing -- see
   *A phone's third colour (1.18.1)* below.
5. **Loading.** The painted cell is the load gate's first candidate, before
   the plain cell. While it loads, the picture on screen (the plain cell) is
   held, 1.17's cell hold, at most 8 s; if it fails, the plain cell. A
   cut-out is never drawn on a cell, loading, failed or otherwise: the plan
   carries no 1.14 `element` on a cell (except 1.18.1's, on a phone, below).

**A phone's third colour (1.18.1, draft).** Seen on Justin's phone on
2 November 2026, on pairs-v7.1: a side with Island 2, Swamp 2, Mountain 2
and Forest 3 keeps forest, island and swamp (the one makeup rule; the
mountain, tied and arrived later, is dropped) and draws island+forest's cell
`2x3`. A desktop draws the swamp painted into the forest's ground (`s2x3+BR`);
pairs-v7.1's painted pictures have no phone picture, so by rule 4 a phone drew
the plain cell and nothing for the swamp -- a third colour the player had
played and could not see. So, on a **phone-width screen** (≤ 600 px):

- **When.** The half draws a cell with a third colour, and the cell has that
  colour painted in on the heavier pair colour's half (rule 1's side, rule
  2's picture), but that picture has no `phone`.
- **What.** The cell's phone picture, as rule 4 says, and over it the third
  colour's **1.14 cut-out element** -- its `phone` piece -- exactly as a pair
  without a grid draws it: in `pairFullElementRegion` on the heavier pair
  colour's ground (board order: the cell's mirror does not move it), placed
  by the piece's `place` on the cell's horizon or ground, faded in by the
  third colour's share (an equal third is fully in), drawn once loaded.
- **Only the phone piece.** An element with no `phone` draws **nothing**
  there (the desktop piece is drawn for the desktop's half shape); a pack
  with no `pieces`, or none for the colour, draws nothing either, as 1.18.
- **Never instead of a phone picture.** A painted picture that carries its
  own `phone` is drawn (rule 4), never the cut-out; a cell with no painted
  picture of the colour on that side draws nothing (rule 3); a stage's
  1.16.1 painted picture is never drawn on a cell.
- **The caption** says so: "island s2 | forest s3, seam 2x3; swamp as an
  element" (1.16.1's words for a cut-out), and nothing when no cut-out will
  be drawn.
- **Loading.** The cut-out stands only over the cell itself: while the cell
  loads, the picture on screen is held (1.17's hold, unchanged) and no
  cut-out is drawn over anything else; if the cell fails, the stage picture
  the half falls back to takes the cut-out, as a pair without a grid.
- **A desktop** keeps the painted picture (rules 2 and 5) and never draws the
  cut-out on a cell. A phone-shaped panel on a wide screen keeps rule 4's
  plain cell (the amendment is for the phone-width screen, where the plan
  is made).
- **A fourth or fifth colour** is unchanged: dropped by the one makeup rule,
  it draws nothing. *(Amended in 1.19 a: every colour past the third is
  drawn as its cut-out, on a phone its `phone` piece.)*

pairs-v7.1's 660 painted pictures carry no phone picture, so on a phone every
painted cell takes the cut-out until a painter adds them. ForgeCoach's own
cut-outs with phone pieces are at `@pieces-v1`, named by pack-v9.2 (the
default pack from 1.19 d) and by pack-v10 (the default since 2026-11-06); a
pack without `pieces` (pack-v9.1) draws none. pairs-v8 paints no cell, so on
it the third colour is a cut-out at both shapes. `src/ambience/pairfull.ts` decides it
(`pairFullPlan`'s `phoneElements`, pieces.ts `phoneElementBiomes`; the plan's
`element` on a grid cell; `pairFullCutOutAllowed`), ScenePieces draws it
(`pairs-v7.1.test.ts`, `pairs-grid-phone.test.ts`, `sceneryDom.test.tsx`).

**Captions and notes stay honest.** A caption or a note says what this
board, at this shape, draws: the seam on a phone only where the cell has a
phone picture, a colour painted in only where that picture is drawn. The
pairs pack's `note` says "a phone draws the stages" only when its cells have
no phone picture; with some, it says how many have one (the manifest writer
below writes it so).

**Warming.** 1.17's warm rules extend to the phone cells and to **the shown
cell's** painted-in pictures, and to nothing else:

- **Phone cells.** Wherever 1.17 warms a cell (the cell shown, the cells one
  land either way would show, and on a mono side each other colour's first
  cell), a phone-width screen warms that cell's **phone** picture when it has
  one, and nothing for a cell without one (as 1.17).
- **Painted-in cells.** For the cell a pair shows now (its two halves' own
  stages; since 1.19 c the exact cell only), its painted pictures for each other colour on
  the side that is not heavier than either pair colour (so this pair is the
  one drawn): both of the cell's sides at `i = j` (a land that turns the
  balance flips the side, as 1.16.1 warms both), its one side otherwise; on a
  phone-width screen only those with a phone picture, at that shape. Never a
  neighbour's, a first cell's or an absent colour's: a full painted set is
  about **660 pictures** (ten pairs × three colours × 22 sides: six cells
  with `i = j` at two sides, ten at one), and a half needs at most two.

**Budget.** A cell's phone picture and its painted-in pictures count in its
pair's stage pictures (1.9's ≤ 4 MB per pair, warned; a grid is expected to
exceed it) and, each by its own `bytes` and where its own file lies, in the
ref's ≤ 45 MB. At the desktop cells' ~70 KB, 160 phone cells are about 11 MB
and 660 painted cells about 46 MB; pairs-v6's ref already holds 37.4 MB, so
the painted set (and, at a finer quality, the phone set) goes in a ref of its
own, named by absolute URL, as pairs-v5 names its phone pictures. pairs-v7.1
did so: 13.6 MB of phone cells at `@pairs-v7-phone` and 48.3 MB of painted
cells at `@pairs-v7-pin`. **The manifest:** a manifest that names every
cell's phone picture and 660 painted pictures by absolute URL is about
0.5 MB (pairs-v7.1's is 493,264 bytes, about 27 KB gzipped), past the 256 KB
1.9–1.17 refused a pairs manifest over (the pack manifest's cap, which
`scenery.json` keeps), so from 1.18 a pairs manifest may be up to **1 MB**;
over that it is refused unread, and the seams are drawn as before.

**The manifest writer.** `~/scenery-packs/panoramas-v1/tools/make_pairs_v6_draft.py`
merges the painters' fragments into the grid: `--phone-fragment
work/phoneseam/phone-cells.json` (`{ "<pair>": { "<i>x<j>": { src, width,
height, bytes, subjectBand, … } } }`, each a cell's `phone`) and
`--pin-fragment work/pinG/cells.json` (`{ "<pair>": { "<i>x<j>": {
"<C><L|R>": { src, bytes, phone?, … } } } }`, each a painted side), `<pair>`
the manifest key or the painter's `<left>-<right>` folder. It checks every
entry (an unknown pair or key, a cell absent from the grid, a bad value, a
misnamed or missing file, a side never drawn, a pair colour: an error, and
nothing is written), measures `width`, `height` and `bytes` from the files,
writes spec `"1.18"`, and links the pictures into `--out`, or with
`--phone-base` / `--pin-base` names them by absolute URL at a tag of their
own and links them into `<out>-phone-ref/` / `<out>-pin-ref/` to publish
there.

`src/ambience/pairs.ts` reads it (`PairGridCell`, `parseGrid`'s
`parseCellElements`, `pairGridPaintedAt`, `pairGridGivesWay`, `pairPictures`'
warming); `src/ambience/pairfull.ts` chooses it (`pairFullPlan`'s
`grid.painted`, `pairFullCandidates`, `gridCaption`); SceneryStrip's
`PairFullPanel` draws it (`pairs-grid-phone.test.ts` on the hand-made
`testdata/pairs-v7.pairs.json`, `pairs-v7.1.test.ts` on the tagged
pairs-v7.1 manifest, `testdata/pairs-v7.1.tag.pairs.json`,
`sceneryDom.test.tsx`).

### Every colour, the base pair, no clamp (1.19, draft)

**A draft amendment, reader only, no new field.** On 2 November 2026 the
storyboard (pc-results `scenery/STORYBOARD.md`: the live `#ambience` board
land by land against SYSTEM.md, desktop and phone) showed four things the
owner ruled on the same day: a soup deck's fourth and fifth colours drawn as
nothing for most of a game, a single land re-keying the whole half to another
pair, a one-land splash drawn at stage 4 by the clamp, and a phone that never
showed a third colour. Four rules, numbered so the board, the tests and
SYSTEM.md can name them. Every 1.0–1.18.1 pack and pairs manifest is read
unchanged; what changes is what the reader draws from them.

**1.19 a -- Every colour visible.** The fold to three (1.10, 1.16, SYSTEM.md
A6) is gone. A side keeps its pair's picture and its third colour as 1.15–1.18
say -- the third painted into the picture where the picture shown has it --
and draws **every further colour** as its 1.14 cut-out element. *(Amended in
1.21, 2026-11-08: this holds on a board with no scenes manifest. With one
loaded, a half of two or more colours draws a scene, its own or the nearest
(*The nearest scene (1.21)*); a colour the nearest scene leaves out is not on
the half -- no cut-out stands in for it -- and the caption says it is "not
yet painted in".)*

- **Which colours.** The pair (b below) and the third colour (the heaviest
  other; a tie, the one showing, then the earlier arrival) are the *kept*
  colours; the rest, heaviest first (a tie, the earlier arrival), are the
  *extras*. The extras weigh nothing in the pair, the pan or a panel's width;
  their lands count in the stage, as before.
- **The third colour, never nothing.** Painted in where the picture shown
  has it (1.16.1, 1.18); else its cut-out -- on a seam cell too, desktop or
  phone (1.18.1 on a phone, now everywhere), and over a pair apart (c); else,
  with no cut-out for it at this shape, its own 1.15 panel beside the pair
  picture. (1.17 and 1.18 rule 3 drew nothing on a cell with no painted
  picture of it.)
- **The stack.** The elements stand on the pair's grounds in weight order:
  the **heavier** pair colour's ground first, then the **lighter**'s. The
  heavier ground holds **two** -- the third colour (painted in or cut out;
  a painted one keeps its place, so a fourth colour's cut-out does not jump
  when the painting loads) and the fourth -- side by side, the heaviest at
  the half's outer edge; the lighter ground holds the fifth. A colour with no
  cut-out at this shape takes no place. Each element is placed by its own
  `place` in its share of the ground.
- **Never on the seam core.** A ground's region stops short of the
  transition by the seam core: 0.07 of the pair picture's drawn width either
  side of its transition (the painter's core is 0.43–0.57 of a cell), at
  least 1.15's 0.05 of the half; over a pair apart or the board's panels, the
  plain seam's width (`half.seamRatio`).
- **Faded by its share.** Each element's opacity is n × its colour's weight
  over every coloured land on the half, at most 1, with n the colours on the
  half -- an equal share is fully in. With three colours this is 1.14's rule
  (an equal third fully in).
- **A phone.** On a phone-width screen (≤ 600 px) each cut-out is its
  `phone` piece (1.18.1's rule, for every element but the 1.14 third on a
  stage picture, which keeps 1.14's phone-else-desktop); an element with no
  phone piece draws nothing there.
- **Without the flag** (the board's 1.10 panels): the three kept colours keep
  their panels, and the extras stand on the pair colours' panels by the same
  stack (the heavier's panel two, the lighter's the rest), less the seams.
- **The caption** names every cut-out after the picture: "…, seam 2x2; G
  painted in, on island's ground; mountain as an element", "…; swamp,
  mountain and forest as elements"; without the flag, after the band list.
- **Fronts.** An extra is on screen, so its arrival plays its front (1.14).

`src/ambience/makeup.ts` (`pickMakeup`'s `extras`, `elementOpacity`),
`src/ambience/pieces.ts` (`stackElements`, `stackRegion`, `panelGround`,
`halfCutOuts`: the one rule ScenePieces draws and the storyboard walk
counts), `src/ambience/pairfull.ts` (the plan's `element` on a cell, its
`extras`, `PAIR_FULL_SEAM_CORE`, `pairFullElementRegion`, the caption).

**1.19 b -- The pair is the base.** The pair showing **stays** while both its
colours are among the three heaviest by weight -- fewer than three colours
strictly outweigh each, so a tie at the edge of the top three is not leaving
it. It changes only when one of its colours leaves the top three, and then to
the heaviest pair among the top three (SYSTEM.md A5's tie rule: a colour of
the pair showing, then the earlier arrivals). With nothing showing (the
half's first pair) the pair is the two heaviest, as before. The third colour may now outweigh the pair: it is the element,
fully in. Worked through the storyboard's sequences (desktop and phone):
Island, Swamp, Mountain, Mountain, Island, Swamp, Forest ×3 keeps
island+swamp from the second land to the last (1.16 went to island+mountain
at the second Mountain, back at the second Swamp, and to island+forest at
the third Forest); W U B R G twice, then Forest, Island keeps island+plains
throughout; and SYSTEM.md's worked example keeps mountain+plains at T8, the
Island its element. Along play, every state with no dual played land by land
with the memory carried: 28,362 pair changes against the old rule's 69,210,
each one a pair colour leaving the top three. `src/ambience/makeup.ts`
`pickMakeup`; MakeupMemory carries the pick, as before.

**1.19 c -- No clamp.** When a pair has a seam grid and the cell for its two
colours' own stages is missing (on pairs-v7.1, the stages more than one
apart), the half is **not** a raised cell. It draws **each colour's own mono
picture** -- the pack's 1.5 `half` picture at that colour's own stage, its
phone picture on a phone -- side by side at the pair's split, where the
cell's two halves would be (the geography's order, swapped when the board
has the pair the other way round, as the cell would be mirrored; each mono
picture drawn as itself, never mirrored), joined by the plain 1.10 mist seam,
with **no band picture**. The third colour is its cut-out there (no painted
picture exists for that pair of stages). The caption says "island s1 | forest
s5, no seam cell" (the geography's order, as a cell's), and the two panels
carry `data-apart` (the pair key) and `data-apart-cell` (the missing cell).
**A cell, when it exists, is always preferred**: painting the missing cells
later needs no code change. Nothing loads but the mono pictures (warmed as
every slot's); a cell wanted next is held for as 1.17 holds a forming pair.
Warming takes exact cells only. A pair with no grid draws its `stages` as
before. `src/ambience/pairs.ts` (`pairGridPick`: the exact cell or none),
`src/ambience/pairfull.ts` (`pairFullApart`, the plan's `apart`,
`pairFullApartView`, `apartCaption`, `pairFullHold`), SceneryStrip.

**1.19 d -- pack-v9.2 is the default.** `FORGECOACH_PACK_URL` is
`https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@pack-v9.2/pack/`:
pack-v9.1 plus its 1.14 `pieces` at their own tag (`@pieces-v1`, by absolute
URL) -- five elements, each with a `phone` piece; fronts for W, U, B and G
(red's is held); the won and lost veils; the empty table. So every board,
with `?pairfull=1` and without, now draws the batch-3 pieces: the empty
table before a side's first colour, a colour's front when it arrives or
leaves, the end's veil, and the elements 1.19 a needs (the walk's last gap,
the third colour on a phone's seam cell, was a pack with no phone pieces).
`src/ambience/pack-v9-2.test.ts` is its manifest byte for byte.

**pack-v10 is the default (2026-11-06).** `FORGECOACH_PACK_URL` is
`https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@pack-v10/pack/`,
spec `"1.14"`: every stage's `half` -- desktop and phone, 1x and 2x -- painted
in oil (oil-v2), its `subjectBand`, `horizon`, `hour` and `key` measured on
the new pictures; and the pack v9.2 pictures that drew over or beside them
dropped from `scenery.json`: every strip `sky` image layer (a stage with
only a `half` gets a strip layer of it, 1.5), every full-area accent
(`overlay`), every biome's 1.7 `transitions` (a stage step is 1.6's 1.2 s
cross-fade), the island's and the mountain's stage-6 loops, and the
top-level `bridges`. The forest's, the plains' and the swamp's stage-6 loops,
every biome's `effects` and the same `pieces` at `@pieces-v1` stay, so 1.19
d's pieces are drawn as before. It validates with no error and no warning.
`src/ambience/pack-v10.test.ts` is its manifest byte for byte (30,431 bytes,
sha256 `59a688c1a725f8685fe8e5d0f36fe8bf8a62b37518d19196cc43a1ab36e3d666`);
pack-v9.2's tag stays up.

**The walk.** `src/ambience/storyboard.test.ts` walks every vector of 0–6
lands a colour (three arrival orders, and the duals) through the board's
rules at a desktop and a phone, with the flag and without: since 1.19 no
colour with lands is hidden anywhere (its allow-list is empty, and the test
that every colour is on screen is a plain one) -- on a board **without
scenes**, which is what that walk loads (1.21's walk on scenes-v1.4 is in
*The nearest scene (1.21)*) --, and from a state picked with
nothing showing no single land flips the pair picture (15,745 of 206,555
steps did under the flag before). `src/ambience/scenery-1.19.test.ts` plays
the storyboard's sequences on the real packs; `e2e/ambience.e2e.mjs` plays
them land by land in a browser on a desktop and a phone.

### Scenes (1.20, draft)

**One painting for an exact set of lands.** On 6 November 2026 the owner
judged the three-colour half ugly: a pair picture with the third colour as a
tiny tree pasted under the land chips. 1.20 lets a painter make the half
whole instead -- one picture of that very state, every colour on it at its
own stage, composed as one place -- and the reader draws it as painted.
Scenes are made state by state, so the rule is exact: a half whose state has
a scene draws it; any other half is drawn by 1.5–1.19, unchanged. Nothing
in a scene is cut out, stacked or panned. *(Amended in 1.21, 2026-11-08: a
half of two or more colours with no scene of its own draws the nearest
painted scene instead -- see *The nearest scene (1.21)*; only a half of one
colour, and a board with no scenes, are drawn by 1.5–1.19.)* *(Amended in
1.22, 2026-11-22: a pack with **places** draws them first -- see *Places
(1.22)*; with ForgeCoach's own places loaded, `scenes.json` is not fetched at
all, and scenes are what a pack with scenes and no places draws.)*

**The key.** A half's state is the set of its live colours (a land weight
above 0), each with its stage on the pack's own `stageThresholds` -- the
stage a 1.5 panel of that colour would show (ForgeCoach's pack steps a stage
with every land, so the stage is the colour's land count, at most 6; a dual
gives ½ to each colour, 1.11, and a lone half-land is stage 1). The key is
those colours in the one geography's order -- **island, swamp, plains,
forest, mountain** (1.17) -- each written `<biome><stage>`, joined by `+`:

    island2+forest3+mountain2      two Islands, three Forests, two Mountains
    island1+swamp1+plains1         one of each
    forest4                        four Forests (a scene for one colour is allowed; none is expected)
    island1+forest1                one Island, one Forest and a Breeding Pool (1½ each: stage 1)

Board order, the order the colours arrived and which side a colour is on do
**not** matter: two halves with the same lands find the same scene, and the
scene is drawn as painted, never mirrored. A half with a land the five do not
name (a `wastes` slot, 1.11) has no key. `#ambience`'s stage slider does not
change the key: a scene is made for lands, not for a preview's stage.

**The file.** `scenes.json`, at the root of its own URL (a jsDelivr ref of
its own, as `pairs.json`): ForgeCoach's is
`https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@scenes-v1/scenes.json`,
loaded whenever the pack is ForgeCoach's own, with the whole-half flag and
without. A pack of your own brings none. A file that does not load or does
not validate means **no scenes**, never an error on the board (`#ambience`
says why).

```json
{
  "schema": 1,
  "spec": "1.20",
  "name": "scenes-v1",
  "author": "jalirkan",
  "license": "CC BY 4.0",
  "scenes": {
    "island2+forest3+mountain2": {
      "lands": [{ "biome": "island", "stage": 2 }, { "biome": "forest", "stage": 3 }, { "biome": "mountain", "stage": 2 }],
      "half": {
        "src": "scenes/island2+forest3+mountain2/half.webp",
        "src2x": "scenes/island2+forest3+mountain2/half@2x.webp",
        "width": 2048, "height": 640, "bytes": 0,
        "subjectBand": [0.05, 0.95], "horizon": 0.6, "hour": 15, "key": "afternoon",
        "focal": { "x": 0.5, "y": 0.55 }, "safe": { "x": 0, "y": 0.3, "w": 1, "h": 0.4 },
        "phone": {
          "src": "scenes/island2+forest3+mountain2/phone.webp",
          "src2x": "scenes/island2+forest3+mountain2/phone@2x.webp",
          "width": 1024, "height": 1280, "bytes": 0,
          "subjectBand": [0.25, 0.75], "horizon": 0.6,
          "focal": { "x": 0.5, "y": 0.5 }, "safe": { "x": 0, "y": 0.3, "w": 1, "h": 0.4 }
        }
      }
    }
  }
}
```

| Field | Meaning |
| --- | --- |
| `scenes.<key>` | The state the painting was made for: the key above. It must be exactly the key its `lands` make. |
| `lands` | That state as a list, one entry per colour: `biome` (one of the five) and `stage` (a whole number 1–6). The order of the list does not matter; the key's does. |
| `half` | The painting: a 1.5 `half` (`src`, `src2x`, `width`, `height`, `bytes`, `subjectBand`, `focal`, `safe`) with 1.13's `horizon`, `hour` and `key`, read by the same rules as a stage's or a seam cell's. Relative files resolve against `scenes.json`'s own URL. |
| `half.phone` | **Required.** The phone painting (4 : 5, 1024 × 1280; `src2x` 2048 × 2560), with its own `subjectBand`, `horizon`, `focal`, `safe` and `bytes`. A scene is drawn at a desktop and on a phone alike, so a scene without one is refused. |

**What the validator refuses.** A file that is not a schema-1 scenes
manifest (no `scenes` object) is an error, and there are no scenes. A scene
of the wrong shape is refused -- an error naming the scene and why -- and the
others still load: a key that is not the key its `lands` make (out of the
geography's order, another stage, a colour more or fewer), a biome outside
the five, a stage outside 1–6 or not a whole number, a colour named twice, no
`half`, an unusable `half`, and **no phone picture**. Budgets are warnings
(§3).

**The rule: a scene wins, whole, at both shapes.** When the scenes have the
half's key, the half is that one painting, across the whole half:

- **before any pair logic**: no pair picture, no seam cell, no band, no
  bridge, no panel, no 1.14 element, no 1.19 a cut-out, and no piece over it
  -- no landmark, front or veil either. The land chips, the effects and the
  centre line's mist draw as they do over a cell;
- **with `?pairfull=0` too**: the scenes do not depend on the whole-half
  flag;
- **at both shapes**: the desktop painting on a desktop, the phone painting
  on a phone-width screen (≤ 600 px) or a phone-shaped panel -- 1.5's
  `pickHalfPicture`, the rule a seam cell's picture follows -- framed as
  every 1.5 half picture is (the focal point, the safe rect kept whole, the
  horizon pinned at 1.13's height when one horizon is on), never mirrored and
  never panned;
- **the load gate and the hold as 1.15–1.19's**: while the painting loads
  the half keeps what it drew (the pair, a cell, the panels, the previous
  scene) for at most 8 s, then its panels -- never blank; a scene on screen
  is held while the next picture loads when the lands move on. **A
  painting that fails** -- the picture this shape draws, desktop or phone --
  gives the half back to today's plan exactly, as if there were no scenes
  *(amended in 1.21: for two or more colours, to the heaviest colour's own
  picture first)*:
  with the whole-half flag the pair picture, its cell and its cut-outs, and
  the caption theirs; without it the 1.10 row -- never the bare panels under
  a "Scene" caption. A half warms its own scene and every scene one basic
  land away, at the shape it draws;
- **no memory update**: the pair the half "shows" (1.19 b, makeup.ts's
  memory) is **not** moved to a scene. A scene is not a pick: the memory
  keeps folding the pair rule over every state as if no scene were drawn, so
  when the scene ends -- a land whose state has no scene, a fourth colour say
  -- the pair rule continues from its own last pick, the pair it would have
  shown all along, not from whatever the painting happened to contain. This
  is deliberate.

**The caption** (`#ambience`): "Scene · island 2, forest 3, mountain 2 — one
painting", the lands in the geography's order. The storyboard walk counts
every colour of the key as on screen (the scene names it). `#ambience`'s Art
pack card says which scenes the file holds -- "Scenes (spec 1.20): scenes-v1
by jalirkan, …/scenes.json, 2 scenes: island2+forest3+mountain2, …" -- or "no
scenes" and why, so the owner can see on the live site which states have a
painting.

`src/ambience/scenes.ts` (`sceneKey`, `validateScenes`, `fetchScenes`,
`scenePictures`), `src/ambience/pairfull.ts` (`pairFullPlan`'s `scene` item,
`sceneCandidates`, `pairFullSceneDrawn`, the gates, `pairFullHold`,
`sceneCaption`), `src/ambience/prefs.ts` (`FORGECOACH_SCENES_URL`,
`scenesUrlOf`), `src/ambience/pack.ts` (`loadScenes`), SceneryStrip
(`ScenePanel`), ScenePieces. `src/ambience/scenes.test.ts` holds a sample
file of two scenes (`testdata/scenes-v1.scenes.json`), not pinned until the
pictures are tagged.

**Follow-ups** (from the review of the 1.20 lane, not fixed yet):

1. ScenePieces does not share the strip's hold of a scene on screen while
   the next picture loads (`pairFullHold`'s `sceneNext`), so on a slow
   network the pieces can draw over a held scene for up to 8 s. Fix: run its
   own `pairFullHold` over the same plan and choice, in a ref.
2. The scenes manifest is awaited with the pack and has no timeout
   (pack.ts `resolveScenery`): a slow `scenes.json` holds the whole scenery
   back. Fix: race it against about 3 s, and treat a loser as no scenes.
3. The picture paths contain `+` (`scenes/island2+forest3+mountain2/…`): to
   be checked through jsDelivr when the scenes-v1 tag is cut (a `+` read as
   a space would 404 every scene, and each would then fall back as above).
4. `scenePictures` warms the phone painting by the window's width only
   (`innerWidth` ≤ 600: SceneryLayer and `#ambience`), so a phone-shaped
   panel on a wide screen warms the desktop painting and loads its phone one
   cold.

### The nearest scene (1.21, draft)

**No seam and no cut-out where a scene can stand.** On 8 November 2026 the
owner looked at a half of Island 1, Swamp 1 and Mountain 1 on the live board:
no scene is painted for that state, so 1.20 handed it back to 1.15–1.19 --
"Pair band · island + swamp, whole half … seam 1x1", two cut-out cells
stitched, with the mountain pasted on as a cartoon volcano. He judged it
garbage, and every state without a scene of its own falls back the same way:
at scenes-v1.4 (1563 scenes, every one of three colours) about 600
three-colour states, every two-colour state and every four- and five-colour
state. The painting queue is filling the pairs and the three-colour gaps, but
four and five colours will stay unpainted for a long time, and the board must
not draw a seam with elements again. So a half with no scene of its own draws
the **nearest painted scene**, alone, and says so. *(Amended in 1.22,
2026-11-22: places come first -- every state of a colour set with a place is
exact, so nothing is "nearest" there; this rule is what a pack with scenes
and no places draws.)*

**When.** A half of **two or more** live colours (1.20's key) whose key is not
in the scenes manifest, with a scenes manifest loaded. A half of one colour
keeps today's single-colour picture -- it is not a scene state -- unless a
scene of that very state is painted (1.20). A half with a land off the five
(1.20: no key) is drawn as before.

**The rule**, deterministic, in this order, on the key's colours and stages
(`scenes.ts` `nearestScene`):

1. **The same colours, the nearest stages.** Among the scenes of exactly the
   same colour set, the one whose **largest move** of any one colour --
   max over the colours of |painted stage − the half's stage| -- is the
   smallest (the owner's smoother rule of 2026-11-08: no colour is drawn far
   from its lands to keep the others exact); a tie goes to the least **total
   stage distance**, the sum of those moves. A tie still goes to the
   scene where the **heavier colours keep their stage**: the distances are
   compared colour by colour, the heaviest first (the higher stage; at one
   stage, the colour earlier in the geography, Island → Swamp → Plains →
   Forest → Mountain). A tie still goes to the scene painted **below** rather
   than above (the signed differences, heaviest first), then to the key in
   lexical order.
2. **Else, fewer colours.** If that colour set has **no scene at all** (a
   pair before the pair scenes are painted, every four- and five-colour set),
   the **lightest** colour is dropped -- the lowest stage; at one stage, the
   later in the geography -- and step 1 runs on the colours left, again down
   to a pair.
3. **One colour left:** its own scene at its own stage if one is painted, else
   the pack's own 1.5 `half` picture of that colour at its stage (its `phone`
   picture on a phone), drawn as a scene is.

What is drawn is the nearest scene **exactly as a scene state draws it**
(1.20): one painting across the whole half, at a desktop and on a phone, never
mirrored or panned; no pair picture, seam cell, band, bridge, panel, 1.14
element, 1.19 a cut-out or piece; the load gate and the hold as 1.20's (the
scene on screen is held while the next one loads); no move of the pair rule's
memory. Its colours are the ones the painting names: a colour dropped by step
2 is not on the half, and the caption says it is not painted yet.

Worked through scenes-v1.4 (`scenes.test.ts`, *the nearest scene on
scenes-v1.4*: a table of 24 states):

| The half | Drawn | Why |
| --- | --- | --- |
| island 1, swamp 1, mountain 1 (the owner's) | `island1+swamp1+mountain2` | No scene; three one stage away, tied; island and swamp, the heavier at stage 1, keep theirs. |
| island 6, swamp 6 | `island6` (the pack's island stage 6) | No pair has a scene at v1.4; the swamp, tied and later in the geography, is dropped. With a pair scene painted (v1.5) it is `island6+swamp6` itself. |
| island 2, swamp 2, mountain 2 | `island2+swamp2+mountain1` | One stage away, down before up. |
| island 6, swamp 6, mountain 6 | `island6+swamp3+mountain3` | No colour moves more than 3. The total alone chose `island6+swamp5+mountain1` (a total of 6 too), the mountain 5 stages short. |
| island 1, swamp 1, plains 1, mountain 1 | `island1+swamp1+plains1` | No four-colour scene; the mountain is dropped. |
| all five at stage 1 | `island1+swamp1+plains1` | The mountain, then the forest, dropped. |
| island 2, swamp 2, plains 2, forest 3, mountain 3 | `island2+forest3+mountain3` | The plains, then the swamp, dropped. |

**Smoother, measured.** Of scenes-v1.4's 2,160 three-colour states, 597 have
no scene of their own; the largest move rule changes the scene drawn for 320
of them. The largest single-colour move over all 597 is at most **3** stages
(9 states at 3), where the total alone reached 5 (70 states at 4 or 5). And
land by land -- every state of two to five colours at stages 1–6 (16,776),
every land that can be played on it (a colour one stage up, or a new colour
at stage 1: 71,880 steps), the scene drawn before and after, counting a step
where a colour other than the one played is drawn at a lower stage after it
than before: the total-distance rule shrank another colour on 16,538 steps
(from 8,660 states), 29,609 stages in all, by up to 4 stages and by 3 or more
on 4,112 steps; the smoother rule on 21,154 steps (from 10,828 states),
24,726 stages, by at most 3 and by 3 on 18 steps. So a played land still
draws another colour lower on many steps -- more often, by less -- and no
tie-break among v1.4's paintings removes it: the paintings available step
unevenly. A colour leaving the painting (a fourth colour arriving, or a pair
changing which colour it keeps) is counted apart, 10,868 steps under both
rules.

**A painting that fails** (1.20's rule, amended): when the picture this
shape would draw of the nearest scene -- or of the state's own -- has failed
to load, a half of two or more colours draws the **heaviest colour's own
picture** alone, as a scene (the colour step 2 would keep last); only if that
fails too is the half given back to today's plan, the 1.15–1.19 drawing. A
half of one colour whose own scene failed goes back to today's picture, as in
1.20. The caption then says the picture failed, not that colours are
unpainted: "Scene · island 2, forest 3, mountain 2 — nearest painting:
forest 3 alone (picture failed to load: island 2, forest 3, mountain 2)", and
the slot carries `data-scene-failed` (the key whose picture failed).

**The seam is not drawn with scenes present.** With a scenes manifest loaded,
a half of two or more colours always draws a scene, so the pair picture, the
seam grid, the 1.19 c pair apart, the bands and every cut-out element of
1.9–1.19 are no longer drawn for it. That code stays, and draws exactly as
1.5–1.19 say, for a board with **no scenes manifest**: a pack of your own,
`?scenery=procedural`, a scenes file that does not load, and the page
parameter **`?scenes=off`** (or `0`; on the page or in `#ambience`'s query,
never stored and not a setting), which loads no scenes so those rules can be
checked on `#ambience` and in the e2e.

**Warming.** A half warms the scene each state one basic land away would draw
-- its own or its nearest, the pack's own picture included -- at the shape it
draws (`scenePictures`). With scenes loaded it warms **no** pair picture,
seam cell, panorama or bridge (`pairPictures`, `bridgePictures`: none is
drawn); the pairs manifest itself still loads, for the fallback.

**The walk on scenes-v1.4.** `storyboard.test.ts` walks every state of
0–6 lands a colour (three arrival orders, and a dual on states of at most 4
a colour, each counted as the walk counts it) at both shapes, with the flag
and without, with the scenes-v1.4 file. No colour is off screen for any
reason but `not-painted`, every half of two or more colours is one scene,
and the same at every combo:

| Colours on the half | States walked | Drawn by its own scene | With a colour not painted | Colours not painted |
| --- | --- | --- | --- | --- |
| 1 | 30 | -- (today's picture) | 0 | 0 |
| 2 | 970 | 0 | 970 | 970 (the lighter, every one: no pair scene yet) |
| 3 | 8,720 | 6,974 | 0 | 0 (1,746 drawn at the nearest stages) |
| 4 | 30,735 | 0 | 30,735 | 30,735 |
| 5 | 39,070 | 0 | 39,070 | 78,140 |

So at v1.4 every pair shows one colour alone and every four- or five-colour
half one or two colours short, until the queue paints those sets; three
colours are never short a colour. The 1.19 walk's "nothing hidden" above is
the board without scenes.

**The caption** (`#ambience`) names the state, the painting drawn and why,
the dropped colours before the clamped: "Scene · island 1, swamp 1,
mountain 1 — nearest painting: island 1, swamp 1, mountain 2 (mountain not
yet painted at this stage)"; "Scene · island 6, swamp 6 — nearest painting:
island 6 alone (swamp not yet painted in)"; "Scene · swamp 1, plains 1,
forest 1, mountain 1 — nearest painting: swamp 1, plains 1, forest 2
(mountain not yet painted in; forest not yet painted at this stage)". A scene
of the state's own keeps 1.20's "— one painting". The storyboard walk counts
the colours of the key drawn as on screen, and a dropped colour as
`not-painted`, named in the caption.

**The DOM.** The scene slot stays `.scn-slot.scn-scene[data-scene="<key
drawn>"]`, with **`data-scene-for="<the state's key>"`** when the two differ
and `data-scene-mono="1"` when it is a colour's own picture -- taken from
the scene drawn, so a scene held while the next loads keeps its own.

`src/ambience/scenes.ts` (`sceneLands`, `nearestScene`, `heaviestMono`,
`monoScene`, `nearestWords`, `scenePictures`), `src/ambience/pairfull.ts`
(`pairFullPlan`'s `biomes` and the scene item's `nearest`, `sceneCaption`),
`src/ambience/prefs.ts` (`?scenes=off`), SceneryStrip (`ScenePanel`),
`src/ambience/storyboard.ts` (`not-painted`); `scenes.test.ts`,
`sceneryDom.test.tsx`, `storyboard.test.ts` and `e2e/ambience.e2e.mjs`
(step 7) hold it.

### Places (1.22, draft)

**One real place for every set of colours, built land by land.** On 22
November 2026 the owner's scenery became 31 places, one for every set of
mana colours: five one-colour homelands, ten pairs, ten threes, five fours,
and Istanbul for all five. Over a game a people rise there: each land of the
place has a six-stage ladder. 1.20's scenes were one painting per exact
state -- 1563 of them for an older map, and still four and five colours
missing. A place is not painted per combination of stages: it is **one base
picture** (the bare site) and, for each of its lands, **six small transparent
pieces** (stages 1–6), each painted inside that land's own region of the
picture. Any state of the place is the base with each live land's piece at
its stage laid over it, and the reader stacks them at run time. The BOXES of
neighbouring lands' pieces may overlap by their soft edges, but a piece's
alpha never covers another land's built pixels, so the order they are
stacked in (the geography's) changes nothing visible.

**The key.** A place is keyed by its colours alone: its lands in the one
geography's order (**island, swamp, plains, forest, mountain**, 1.17) joined
by `+`, with **no stages**. A half's place is the one keyed by its live
colours -- 1.20's state without the stages:

    island+swamp+plains+mountain   Cartagena de Indias (four colours)
    island+swamp+plains            Alexandria
    forest                         a homeland (one colour)

Board order and arrival order do not matter, and a place is drawn as painted,
never mirrored. A half with a land the five do not name (a `wastes` slot,
1.11) has no place and is drawn as before.

**The file.** `places.json`, at the root of its own URL: ForgeCoach's is
`https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@places-v9/places.json`,
loaded on 1.20's condition (the pack is ForgeCoach's own, with the
whole-half flag and without; never with `?scenes=off`, nor `?places=off`).
On that same condition the page's `?places=places-v<n>` (exactly `places-v`
and digits; any other value is ignored) loads that tag's `places.json` instead,
`https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@places-v<n>/`, so a
new pack can be looked at on the live site before it is pinned
(`#ambience?places=places-v10`, for a tag published after the pin); like `?places=off` it is for the page only,
never stored, and has no Settings row; `?places=off` and `?scenes=off` still
load none. The
pictures may live at other refs (places-v9 names its files at two,
`@places-v9-p1`, 20 places, 38.9 MB, and `@places-v9-p2`, 11 places, 21.9 MB,
each under jsDelivr's 50 MB, which is per ref, as places-v8 named the same
files at `@places-v8-p1` and `@places-v8-p2`; places-v7 named one,
`@places-v7-p1`, all 31 places, 36.7 MB, as places-v6 did at `@places-v6-p1`,
38.0 MB, and places-v5 at `@places-v5-p1`, 38.4 MB; places-v4 named two,
`@places-v4-p1`, 30 places, 39.3 MB, and `@places-v4-p2`, Istanbul, 1.8 MB.
places-v9 (2026-12-01) is places-v8's pictures, byte for byte, with every
base's `horizon` and `subjectBand` (desktop and phone) carried over from
places-v7: places-v8 had re-measured each picture's horizon from the new
paint, and it moved by more than 0.05 of the height in 10 places with neither
reading reliably the true line, while the quality pass keeps every place's
layout and the board frames a picture by that number. places-v8 (2026-12-01)
was the quality pass's first index, published and never pinned
(`~/scenery-packs/scenes-v1/tools/quality.py`): places-v7's pictures were the
low-resolution concept drafts, and every board of every place is painted again
at 1920x600 from its v7 board (FLUX.2 klein edit, 16 steps), the concept
untouched -- the same sites, the same six stages per land, the same layout. A
stage board still differs from the bare picture only inside its own land's
site; between stages the backdrop is one painting (it stands still); what is
built is as crisp as its concept board; and each phone canvas has its sky and
ground bands painted again and fitted to the picture. From places-v8 the pack
step has three gates: fine detail against the v7 board (amplitude, at least
85%), content drift from the concept board, and no hard edge where a land's
ground ends. The pieces were cut again from the new paintings, so their boxes
differ a little from v7's.
places-v7 (2026-11-27) was every place's boards from before the one-hand
repaint (places-v5), every pixel of them, moved to the repaint's colour and
light at large scale only -- one smooth gain field per place
(`~/scenery-packs/scenes-v1/tools/sharp.py`). The repaint had unified the look
and lost the fine detail (a market crowd became dabs, windows smudges); it had
been judged on consistency and never held against the earlier boards at full
size. The three rolled places, Cape Town, Zanzibar and Kathmandu, are rolled
again from those boards with their joins repainted, and every phone canvas is
recomposed round its new base; so the pieces stand where places-v4's did. From
places-v7 the pack step refuses a place whose boards kept less than 85% of the
earlier boards' fine detail (`sharp.py check`).
places-v6 (2026-11-26) was places-v5 with Cape Town, Zanzibar and Kathmandu
re-cut into the geography's order -- each accepted painting cut into upright
blocks, the blocks re-ordered (Zanzibar's left block mirrored) and only the
joins painted -- and every phone base's sky and ground bands tone-matched to
the desktop picture at the joins; the other 28 places' desktop bases and
pieces are v5's. places-v5 (2026-11-25) is places-v4's 31
places, layout and shapes with every picture repainted by one hand in one
light; places-v4 (2026-11-24) is places-v3 re-laid -- 9 places re-laid and 5
mirrored so every place keeps its lands left to right in the geography's
order (Cape Town, Zanzibar and Kathmandu kept one land out of order until
places-v6, and places-v7 to v9 keep them in order), for 1.23's camera move; its shapes are v3's). A file
that does not load or does not validate, or whose every place is refused,
means **no places** -- never an error on the board -- and the halves are drawn
as before (1.20 / 1.21). `scenes.json` is fetched beside `places.json`, never
after it, so a failing places file holds nothing back; its result is kept
only when the places gave none or refused one (a half whose colours have no
usable place then draws its scene), and its fetch is cancelled the moment
every place has loaded clean.

```json
{
  "schema": 1,
  "spec": "1.22",
  "name": "places-v9",
  "author": "jalirkan",
  "license": "CC BY 4.0",
  "places": {
    "island+swamp+plains+mountain": {
      "slug": "cartagena",
      "name": "Cartagena de Indias",
      "ref": "places-v9-p2",
      "lands": ["island", "swamp", "plains", "mountain"],
      "half": {
        "src": "https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@places-v9-p2/places/cartagena/d/base.webp",
        "width": 2560, "height": 800, "bytes": 319622,
        "subjectBand": [0.05, 0.581], "horizon": 0.4805,
        "focal": { "x": 0.5, "y": 0.475 }, "safe": { "x": 0, "y": 0.0675, "w": 1, "h": 0.815 },
        "phone": {
          "src": "https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@places-v9-p2/places/cartagena/w/base.webp",
          "width": 2560, "height": 1408, "bytes": 522226,
          "subjectBand": [0.2557, 0.5574], "horizon": 0.5003,
          "focal": { "x": 0.5, "y": 0.4972 }, "safe": { "x": 0, "y": 0.2656, "w": 1, "h": 0.4631 }
        }
      },
      "layers": {
        "island": [
          { "half":  { "src": "…/places/cartagena/d/island-1.webp", "x": 0, "y": 0.6112, "w": 0.116, "h": 0.305, "width": 297, "height": 244, "bytes": 18404 },
            "phone": { "src": "…/places/cartagena/d/island-1.webp", "x": 0, "y": 0.5746, "w": 0.116, "h": 0.1733, "width": 297, "height": 244, "bytes": 18404 } },
          "… five more: stages 2 to 6"
        ],
        "swamp": ["… six"], "plains": ["… six"], "mountain": ["… six"]
      }
    }
  }
}
```

- **`half`** is the base, a 1.5 half picture read by the same reader
  (`src`, `subjectBand`, `horizon`, `focal`, `safe`, `hour`, `key`), and it
  **must carry its `phone` picture** (a place is drawn on a desktop and a phone
  alike). Both MUST declare `width` and `height` (every piece is placed in
  fractions of its base, so a base without its pixel size is refused, never
  given 1.5's default size). Nothing assumes the phone base's shape. places-v3's (and v4's to v9's)
  phone base is the desktop panorama with sky above and near ground below,
  1.82 : 1 (2560 × 1408, the desktop base 320 px down it and 288 px of ground
  under it), because a phone's half of the board measures 2.14 : 1 with one
  row of cards and 1.61 : 1 with two (376 × 176 and 376 × 234 at 390 × 844),
  and 1.82 : 1 crops well to both. (places-v2's 2.22 : 1, 2560 × 1152, was too
  wide for two rows; places-v1's 4:5, 1152 × 1440, left a phone a thin middle
  slice.) A phone base without a `subjectBand` takes the desktop
  band mapped into it as a full-width outpainting. The pictures come in one
  size, so there is no `src2x`.
- **`layers`** holds exactly the place's lands, each with **exactly six**
  stages (index 0 = stage 1), each `{ "half": piece | null, "phone": piece |
  null }`.
- **A piece** is a WebP (or AVIF, PNG) with alpha. `x`, `y`, `w`, `h` are
  fractions (0–1) of the base picture **of the same shape**, from its
  top-left: the piece is drawn stretched to exactly that box. `width` /
  `height` are its pixel size (information); `bytes` its declared size. A
  phone piece may be the same file as the land's desktop piece at another
  box (places-v3 to v9: the desktop pieces, placed in the taller phone base; a few
  that touch the old top or bottom edge get a file of their own). The reader
  keys a piece on screen by its file, box AND stage, and counts each file's
  bytes once.
- **`null`** means "this stage adds nothing to the base at this shape". It
  happens for stage 1 of the five homelands, whose base IS stage 1. The land
  still counts as drawn.
- Every URL is http(s) or relative to the manifest, as every other file.

**Validation** (`places.ts` `validatePlaces`, in the style of 1.20's): a file
that is not a schema-1 places manifest is no places. A place is **refused**,
with an error naming why, and the rest load, when its key is not its `lands`
in the geography's order; a land is off the five (never `wastes`) or named
twice; it has no `slug` or `name`; `half` does not read, has no `phone`, or
either base lacks a valid `width` and `height`;
`layers` is not exactly its lands with six stages each, each stage with both
`half` and `phone` keys; or a piece has no usable `src`, an `x` or `y` below
0, a `w` or `h` of 0 or less, or a box past the picture (`x + w` or `y + h`
above 1.001: the painters' fractions are rounded).

**What a half draws.**

1. The half's state is 1.20's: its live colours, each at its stage 1–6. A
   half with a `wastes` slot has none.
2. If the pack has places and the state's colours have one, the half draws
   **that place, composed for the state** -- for **one colour too** (the
   homelands) and for every number of colours. It comes before scenes (1.20),
   the nearest scene (1.21), pairs and panels, with the whole-half flag or
   without.
3. **Composed** = the base framed exactly as a scene is (1.5's crop about its
   focal point and safe rect, the phone base on a phone-shaped half by the
   1.5 rule: the shape nearer the half's on a log scale, so with places-v9 a
   desktop half narrower than about 2.41 : 1 draws the phone base too, which
   fits it better), never mirrored, never panned; and **inside the same frame**,
   above the base, one picture per live land in the geography's order -- that
   land's piece at its stage (overlapping boxes: the later in the geography
   on top), placed at `left: x`, `top: y`, `width: w`,
   `height: h` of the frame -- so the base and its pieces scale and crop as
   one picture. A null piece draws nothing.
4. Nothing else is drawn on a place half: no pair, element, cut-out, band or
   panel (as a scene). Everything that reads "the half's picture" -- the
   scrim, the horizon, one horizon, the light key, the caption, the 1.14
   pieces, the storyboard -- reads the base's.

**Motion and loading.**

- **A land's stage changes** (a land drop, a land destroyed), the place the
  same: only that land's piece changes. The new piece fades in on top of the
  old one over the pack's `growth.seconds`, the old kept beneath; once the new
  one is fully in, the old fades out over half that time and is removed (a
  higher stage does not always cover every pixel of the lower one). Reduced
  motion: at once. The base and the other lands' pieces do not move, flash or
  reload.
- **A piece is shown only once it has loaded**: until then the land keeps the
  piece it showed (or none). A piece that fails is skipped (marked
  `data-piece-failed`); the half is never blank and never falls back because
  of a piece.
- **The place changes** (a colour arrives or leaves): the whole half
  cross-fades to the new place as a scene step does, behind 1.15's load gate
  and hold (at most 8 s): the new place is swapped in once its base **and**
  the pieces of its state have settled (loaded or failed), so a place never
  appears bare and then pops its buildings in. Past the hold with a piece
  still out, the new place is drawn with its pieces arriving as they load.
  With nothing drawn before, the panels meanwhile (never blank).
  *(Amended in 1.23: where the two places share lands, the
  cross-fade is also a camera move -- see *The place change (1.23)*.)*
- **The base fails**: the half is planned as if the pack had no places (1.20's
  way: never bare panels flashing, never blank).
- **Warm ahead**: once a place is drawn, the next stage's piece of every live
  land (stage + 1, at the shape in use). Other places' bases are not warmed.

**Budgets.** The manifest at most **2 MB** (refused unread past it; places-v9's
is 214,605 bytes). As warnings: a place's declared files (both bases and every
piece at both shapes) past **8 MB**, and any one ref's past **45 MB**
(jsDelivr's 50 MB).

**Worked example: Cartagena de Indias.** A half with one Mountain, three
Plains, two Islands and one Swamp, in that order on the board, is the state
`island2+swamp1+plains3+mountain1` of the place `island+swamp+plains+mountain`.
On a desktop the half draws `cartagena/d/base.webp` cropped about its focal
point and, in that frame, `island-2`, `swamp-1`, `plains-3` and `mountain-1`
from `cartagena/d/`, each at its own box. A third Island: the island's piece
`island-3` fades in over `island-2` (1.2 s on ForgeCoach's pack), then
`island-2` fades out over 0.6 s; the base and the other three pieces stay.
A first Forest: the half holds Cartagena until Istanbul's base and its five
pieces have loaded, then cross-fades to Istanbul. On a phone the half draws
`cartagena/w/base.webp` (2560 × 1408, the same panorama with sky above and
near ground below) and the same four piece files from `cartagena/d/` at their phone boxes
(island-1's, for one, at y 0.5746 and h 0.1733 of the phone base against y
0.6112 and h 0.305 of the desktop one: 320 + 0.6112 × 800 = 809 px of 1408); none of Cartagena's phone pieces needs
a file of its own (66 do across places-v9, under `w/`, as on places-v8; 41 on places-v7, 52 on places-v6, 54 on places-v5). The caption:
"Cartagena de Indias: Island 2, Swamp 1, Plains 3, Mountain 1".

**The walk with places.** `storyboard.test.ts` walks every state of 0–6
lands a colour (three arrival orders, the duals) at both shapes, with the
flag and without, on places-v9: every state with lands is its place alone,
every colour on screen, and the caption names the place and every land. The
caption is read from its land list only ("…: Island 2, Forest 1"), since a
name may hold a land word: "Hawaii, the Big Island", "Cambodia's rice plains
around Angkor".

**The DOM.** The place slot is `.scn-slot.scn-scene.scn-place[data-place="<slug>"]`
with `data-scene="<the state's key>"` and `data-art` (`half` / `phone`); each
piece an `img.scn-place-piece[data-piece="<biome><stage>"]` with
`data-piece-role` (`cur`, `in` fading in, `under` beneath it, `out` fading
out); a failed piece a hidden `[data-piece-failed]` mark.

`src/ambience/places.ts` (`validatePlaces`, `fetchPlaces`, `placeFor`,
`placePieces`, `nextPlacePieces`, `placeWords`, `pieceWant` /
`pieceSettleIn` / `pieceSettleOut`), `src/ambience/pairfull.ts`
(`pairFullPlan`'s `places`, the scene item's `place`, `pairFullChoice`'s
`base`, `pairFullHold`), `src/ambience/pack.ts` (`loadPlaces`; scenes only
without places), `src/ambience/prefs.ts` (`FORGECOACH_PLACES_URL`,
`placesUrlOf`, `?places=off`, `?places=places-v<n>` / `placesTagUrl`), SceneryStrip (`PlacePanel`,
`PlaceLandPiece`); `places.test.ts`, `places-v9.test.ts`,
`placesDom.test.tsx`, `storyboard.test.ts` and `e2e/ambience.e2e.mjs`
(step 8, the manifest and pictures served from disk) hold it.

### The place change (1.23, draft)

**A new mana evolves the landscape; it does not redraw it.** In 1.22 a land
of a new colour (or the last of one leaving) changes the half's place --
Araucanía and an Island make Hawaii -- and the whole half cross-fades between
two paintings in which nothing lines up. 1.23 is the owner's ruling of
23 November 2026: the change is a **camera move**. While the two pictures
cross-fade, the picture zooms and slides so that every land both places have
travels from where it stands in the old place to where it stands in the new
one. One more land: the view pulls back (or opens) and the new land is
revealed in its own zone. Reader only: no new field, and every 1.22 file is
read unchanged. (The places are being re-laid so every place keeps its lands
in the geography's order left to right, and each landform beside its land's
site; the more of them are, the more changes move.)

**Where a land stands.** In a place, at one shape (the desktop base or the
phone base): the union of the boxes of its six pieces at that shape (`x`,
`y`, `w`, `h`, fractions of that base). A null piece adds nothing; a land
whose six pieces are all null at that shape has no box. Its centre is `cx`,
its width `w`.

**The map.** A change from place A to place B, both drawn at the same shape:
S is the lands both have with a box in both. The map is fitted on the
**tracked** lands T. The candidates are every subset of S whose left-to-right
order (by box centre) is the same in A and B (two lands at one centre are
never both in one), taken largest first; within a size, the one whose boxes
cover the most width in A first, then the first in the geography's order. T
is the **first candidate whose map's `s` is inside [0.5, 2]**: when no subset
of a size passes, the next size down is tried, down to one land. (So the
longest common ordered subsequence when its scale allows, else the best of
the rest; *amended on 24 November 2026 after review*: a largest subset whose
scale fell out of range had refused the move although another of the same
size passed -- Kolkata → Zanzibar, {swamp, forest} at s ≈ 2.2 against
{island, forest} at 0.792.) A
shared land left out of T (a flip: places-v3 was not re-laid; in places-v4
and places-v5 three four-land places, Cape Town, Zanzibar and Kathmandu, kept
one land out of order because moving it broke the painting, and places-v6
re-cut those three into order, as places-v7 keeps them; Istanbul's island and swamp still stand one
over the other, both from the left edge) simply cross-fades without being
tracked, so a link still moves on the lands that do line up. The map, in
fractions of the frame (the base picture's box), with one uniform scale:

    x' = s·x + tx        y' = s·y + ty

- two or more tracked lands: `s` and `tx` are the least-squares line through
  the points (cxA, cxB);
- one tracked land: `s = wB / wA`, `tx = cxB − s·cxA`;
- vertically, A's horizon goes to B's: `ty = hB − s·hA`, each the base's
  declared `horizon` at that shape (none: 0.5).

**Refused** -- the change is 1.22's plain cross-fade, unchanged -- when:

- S is empty;
- the two are drawn at different shapes (one on the phone base, one on the
  desktop base), or their bases at that shape differ in shape (a map uniform
  in fractions of one would not be uniform in the other);
- reduced motion is on;
- no candidate's `s` is inside [0.5, 2] (to the boxes' rounding).

A flip is never refused and never animated: a land out of order is not in T,
so it is never carried across the picture; it fades out where it stood in A
and in where it stands in B, as every land does in 1.22. *(Amended on 24
November 2026, the lead's ruling: the first 1.23 refused a change whose
shared lands were in another order, 31 of v3's 75 steps.)*

**The move**, over the same time and easing as the place's cross-fade (the
pack's `growth.seconds`, `cubic-bezier(0.4, 0, 0.2, 1)`), at progress e from
0 to 1:

- the old place's whole frame (its base and its pieces, one element) is
  transformed by M(e), the map interpolated from the identity -- scale
  `1 + (s − 1)·e`, translation `tx·e`, `ty·e` -- and fades out as in 1.22;
- the new place's whole frame is transformed by M(e) composed with the
  inverse of the full map, so at every moment each tracked land of B lies on
  the same land of A, and is drawn as in 1.22. At e = 1 that is the identity:
  the settled picture is exactly 1.22's, with no transform left on it.

Both are CSS transforms on the frame, from its top-left, each under one CSS
transition: the old frame from the identity to `translate(tx·W, ty·H)
scale(s)`, the new one from `translate(−tx·W/s, −ty·H/s) scale(1/s)` to the
identity (W and H the frame's size). Both are linear in e, so the browser's
own interpolation is the composition at every moment; no script runs per
frame. Each base is cropped about its own focal point and safe rect (1.5), so
two frames of one shape have the same size but may sit at different offsets:
the translation also carries the difference of the two offsets (times e for
the old frame, times e − 1 for the new), which is what puts a land of A on
its place in B's frame as drawn, not in a frame at B's offset.

**Edges: three layers while a move runs.** With a pan in the map neither
moving frame can cover the half for the whole move -- at e = 0.42 of
Araucanía → Hawaii (places-v9, as v8: s 0.821, tx 0.306; places-v7, as v4: 0.837, 0.298; v5 and v6: 0.833, 0.302) the incoming frame is drawn at
0.42 + 0.58/0.821 = 1.126 times its size, shifted 0.129 − 1.126 × 0.306 =
−0.216, so it spans −0.216 to 0.910 of the half, and right of it only the
fading old frame stood over the half's dark background, a dark band with a
hard edge. So while a move runs the half draws three layers, bottom to top:

1. **the new place at its settled position** (no transform, no mask), fully
   opaque from the first moment of the move: it always covers the half;
2. **the new place moving**, as above (aligned with the old frame at every
   moment), fully opaque, with a soft edge on all four sides for the whole
   move -- a mask fading its outer 8% (each side, both axes) to transparent --
   so wherever it ends it dissolves into layer 1 instead of showing an edge;
3. **the old place moving and fading out**, with the same soft edge.

At the settle layers 2 and 3 are removed and layer 1 is the one settled
frame, 1.22's exactly: the pixels do not change, because layer 2 has reached
the identity over it. Reduced motion and a refused change are unchanged:
1.22's plain cross-fade, two layers.

**Unchanged.** The load gate and hold (the new place appears only once its
base and its state's pieces have settled), a stage step inside a place (only
that land's piece changes; never a camera move), the `data-place`,
`data-scene`, `data-art` and `data-piece` marks, the phone shape rule,
`?places=off` and every other kind of half. A second place change while a
move runs is a plain cross-fade, and lets the move finish under it. A change
**straight back** to the place the move left (A → B → A while it runs) is
**held**: B stays drawn and the move runs to its end undisturbed, then A comes
back by 1.22's plain cross-fade from B at rest. (Dropping the move at once
would snap A's half-moved, half-faded frame to its settled place: a visible
pop. Holding is the simpler of the two soft ends and never leaves a frame
with a transform or a mask; the cost is that the board shows B for at most
the rest of one cross-fade after A is back.)

**On places-v9** (the live pack, the quality pass: places-v7's boards painted
again, the pieces cut again from the new paintings, places-v7's horizons, every
place in the geography's order; places-v8, the same boxes with re-measured
horizons, gave the same counts): of the 75 steps that add one colour, **all 75 move and
none is refused**, at both shapes. Valley of Mexico → Santorini moves on its
one shared land, the mountain, just above the scale limit: the mountain is
0.7523 of the frame wide in Valley of Mexico and 0.3793 in Santorini, s 0.504
(`0.504,0.541,0.263`; on a phone ty 0.262), under the same rule, [0.5, 2].
**3** of the 75 leave a shared land untracked, Zanzibar, Cartagena and Sabah →
Istanbul, as on places-v6 and v7 -- the three four-land places that hold both
an island and a swamp, because Istanbul's swamp stands over its island, both
from the left edge, with the swamp's centre (0.154) left of the island's
(0.237): Zanzibar → Istanbul moves on its island, plains and forest and its
swamp cross-fades (s 0.759), Cartagena → Istanbul on its swamp, plains and
mountain with its island untracked (s 1.431), Sabah → Istanbul on its island,
forest and mountain with its swamp untracked (s 0.879). The steps into the
three rolled places track every shared land: Sicily → Cape Town on its
island, plains and mountain (s 1.138), Kolkata → Zanzibar on its island,
swamp and forest (s 1.103), Alexandria → Zanzibar on its island, swamp and
plains (s 0.796), Tenochtitlan → Kathmandu on its swamp, plains and mountain
(s 1.125). Cusco → Sicily, Lisbon → Sicily, Angkor → Cambodia, Kyoto →
Cambodia, Venice → Lisbon, Araucanía → Hawaii (s 0.821: the view pulls back
and the sea opens on the left) and Tahiti → Hawaii move on every shared land.
(On places-v7, 2026-11-27, whose pieces were the boards before the repaint,
74 moved and 1 was refused, Valley of Mexico → Santorini at s 0.498 -- the
mountain 0.7375 and 0.3676 of the frame wide, as on places-v4 -- with the
same 3 untracked.)

**On places-v6** (2026-11-26, every place in the geography's order): of
the 75 steps that add one colour, **all 75 move and none is refused**, at
both shapes; **3** of the 75 leave a shared land untracked, Zanzibar,
Cartagena and Sabah → Istanbul -- the three four-land places that hold both
an island and a swamp, because Istanbul's swamp stands over its island, both
from the left edge, with the swamp's centre (0.158) left of the island's
(0.237): Zanzibar → Istanbul moves on its island, plains and forest and its
swamp cross-fades (s 0.753), Cartagena → Istanbul on its swamp, plains and
mountain with its island untracked (s 1.433), Sabah → Istanbul on its
island, forest and mountain with its swamp untracked (s 0.878). The steps
into the three re-cut places now track every shared land: Sicily → Cape Town
on its island, plains and mountain (s 1.161), Kolkata → Zanzibar on its
island, swamp and forest (s 1.096), Alexandria → Zanzibar on its island,
swamp and plains (s 0.804), Tenochtitlan → Kathmandu on its swamp, plains and
mountain (s 1.126). (On places-v5 the same 75 moved, **12** with a land
untracked, every one a step into Cape Town, Zanzibar, Kathmandu or Istanbul:
Sicily → Cape Town on its island and plains with its mountain cross-fading,
s 1.321; Kolkata → Zanzibar on its island and forest, s 0.788, and
Alexandria → Zanzibar on its swamp and plains, s 1.397, each a subset of the
largest size whose scale passes. Zanzibar → Istanbul was tracked whole then,
because v5's Zanzibar kept its swamp left of its island as Istanbul does.)
Cusco → Sicily,
Lisbon → Sicily, Angkor → Cambodia, Kyoto → Cambodia, Venice → Lisbon,
Araucanía → Hawaii (s 0.833: the view pulls back and the sea opens on the
left) and Tahiti → Hawaii move on every shared land. Valley of Mexico →
Santorini, refused on places-v4, moves on places-v5 and places-v6 (which did
not touch either place) on its one shared land,
the mountain, at s 0.516, just inside the range: the repainted pieces' boxes
make the mountain 0.7336 of the frame wide in Valley of Mexico and 0.3785 in
Santorini, against 0.7375 and 0.3676 (s 0.498) on places-v4. (On places-v4 it
is 74 moving, 12 of them with a land untracked, and 1 refused, Valley of
Mexico → Santorini; on places-v3, not re-laid, 74 moving, 30 of them with a
land untracked, and 1 refused.)

**Worked example: Cusco → Sicily.** A half with one Plains and one Mountain
draws Cusco (`plains+mountain`); an Island arrives, and the place is Sicily
(`island+plains+mountain`). On a desktop, the lands' boxes (union of six
pieces, places-v9; places-v8's horizons gave ty 0.212, places-v7's boxes
0.669, 0.346, 0.144, and on places-v5 and v6 the repaint's 0.648, 0.358, 0.110): Cusco's plains
0.0051–0.4922 (cx 0.2487), its mountain 0.4637–1.0000 (cx 0.7319); Sicily's
plains 0.3277–0.7136 (cx 0.5207), its mountain 0.6738–0.9988 (cx 0.8363). Two
shared lands: the line through (0.2487, 0.5207) and (0.7319, 0.8363) gives
s = 0.3156 / 0.4832 = **0.653** and tx = 0.5207 − 0.653 × 0.2487 = **0.358**;
the horizons 0.6213 (Cusco) and 0.5595 (Sicily) give ty = 0.5595 − 0.653 ×
0.6213 = **0.154**. The old frame goes from the identity to `scale(0.653)`
moved 35.8% of its width right and 15.4% of its height down -- the view pulls
back; the moving new frame comes in from `scale(1.531)` moved 54.8% of its
width left and 23.5% of its height up, and settles at the identity. Through
the 1.2 s cross-fade the two plains and the two mountains lie on each other
(the e2e measures 0.0 px apart part way), Sicily settled beneath covers the
half throughout, and Sicily's island opens on the left. `data-camera="0.653,0.358,0.154"` while it runs (on a phone, Sicily's
and Cusco's phone horizons make it `0.653,0.358,0.166`).

**One land out of order, by hand.** A: island 0.1–0.3 (cx 0.2), plains
0.4–0.6 (cx 0.5), mountain 0.7–0.9 (cx 0.8). B: plains cx 0.3, mountain cx
0.7, island cx 0.9 -- right of both. The island against either other land is
in another order, plains and mountain agree: T = {plains, mountain}, s = 0.4 /
0.3 = 1.333, tx = 0.3 − 1.333 × 0.5 = −0.367 and, with no horizons, ty = 0.5 −
1.333 × 0.5 = −0.167; the island cross-fades untracked.

**The DOM.** While a move runs the place slot carries
`data-camera="<s>,<tx>,<ty>"` (three decimals), and the three frames
`data-camera-frame="under"` (the new place settled), `"to"` (the new place
moving) and `"from"` (the old place moving); settled, the under frame is the
one frame, with no mark and 1.22's style, and `data-camera` is gone.

`src/ambience/placeCamera.ts` (`placeLandBox`, `placeCamera`, `cameraCss`,
`cameraStep`), SceneryStrip (`PlacePanel`, `PlacePanelView`,
`cameraFrameStyle`); `placeCamera.test.ts` (the box, the map for one, two and
three lands, one land out of order and a swapped pair, every refusal (a homeland step just under the scale
limit and one just over it, by hand), the CSS, the steps across renders, the counts on places-v9), `placesDom.test.tsx` (both frames under the move, a refused change
and a stage step untransformed, the settled frame bare) and
`e2e/ambience.e2e.mjs` (step 8's `places-camera`: Plains, Mountain, Island --
Cusco → Sicily -- and `places-camera-hawaii`: Forest ×4, Mountain ×5, Island
-- Araucanía → Hawaii -- on the pack served from disk) hold it.

## 3. Files and budgets

| What | Format | Size |
| --- | --- | --- |
| Backdrops (sky, sea, ground bands) | WebP (quality 80–85) or AVIF | 2048 × 512 at 1x, 4096 × 1024 as `src2x`. Wide and short; `cover` crops the sides of narrow slots, so keep the interest in the middle 60%. |
| Objects (palms, trees, rocks) | WebP or AVIF with alpha | Sized to their box at 2x: a palm 0.95 strip-high is about 480 px tall at 1x. |
| Sprite sheets | WebP with alpha, frames in a grid | Each frame at the layer's 1x box size (any aspect: with `contain` / `cover` the frame keeps its own shape, placed by `anchor`); the whole sheet ≤ 4096 px on either side; ≤ 48 frames is plenty (12 fps × 4 s). |
| Loops | WebM (VP9 with alpha, `yuva420p`), plus an MP4 (H.264) `fallback` | 2–6 s, seamless, ≤ 1280 px wide, 24–30 fps, no audio track. |
| Posters | WebP | The first frame of the loop or sprite. |

Budgets per biome:
- **≤ 6 MB** in total;
- **≤ 1.5 MB for stage 1**, which is preloaded before the scenery shows;
- **≤ 8 layers** per stage;
- **≤ 2 moving layers** (sprite or video) per stage, counting layers kept from earlier stages. The validator warns on a stage with more. Videos are the heaviest thing on a phone, so prefer one loop per biome; idle motion (§4) on a still image is free.

Budgets for effects (1.2), counted apart from the scenery's 6 MB:
- **≤ 4 MB per biome** for its effects' files, and ≤ 4 MB for the top-level effects. Declare each effect's size in `bytes` and the validator warns past it; **Check effect files** on `#ambience` measures the real files.
- **≤ 2.5 s** per effect (longer sheets and clips are cut).
- **Effect sprite sheets:** ≤ 2048 px on either side, 8–30 frames at 12–24 fps; one row per stage of the motion reads well (`cols` frames per row).
- **Effect clips:** ≤ 720 px wide, WebM VP9 with alpha plus an MP4 `fallback`, no audio, under 2.5 s; the clip is not looped.
- **At most `effects.maxConcurrent`** play at once (default 3, at most 6); a burst waits briefly, and what waits too long (0.9 s) is dropped.

Budgets for board accents (1.3), counted apart from the scenery's 6 MB and the effects' 4 MB:
- **≤ 2 MB per biome** of accent files (declare `bytes`; the validator warns past it).
- **≤ 6 pieces per stage**, and on the board ≤ 6 per player area (enforced).
- **≤ 3 moving pieces per stage** (CSS `motion`; enforced: the rest are still). CSS motion on a still is **not** one of the 2 moving layers above, which are video and sprites.
- **Corners:** about **1024 × 1024**, transparent WebP (or AVIF), the subject pushed into the bottom-left (or whichever corner it is for) and fading out toward the opposite corner; no hard edge where the picture ends. Shown at most 280 px wide by default (`maxPx`), so 1024 covers 2x and beyond.
- **Top and bottom edges:** about **2048 × 256**, the ground at the bottom; seamless left to right when `tile` is `repeat`.
- **Left and right edges:** about **256 × 2048**, the root at the outer side; seamless top to bottom when tiled.
- Stills only: no animated WebP, no video, no sprite sheets.

Budgets for full-area accents (1.4), an extension of the accents' budget: their own **≤ 3 MB per biome**, on top of the 2 MB for corners and edges, and apart from the scenery's 6 MB and the effects' 4 MB:
- **≤ 3 MB per biome** of full-area files (declare `bytes`, `src` + `src2x`; the validator warns past it). Three stages at about 250–400 KB for 1x and 0.6–1 MB for 2x fit.
- **One picture per stage**, about **2048 × 745** transparent WebP (quality 75–85) or AVIF; the 2x about 4096 × 1490. Sparse art compresses well: most of the picture should be fully transparent.
- It counts as one of the ≤ 6 pieces, and as one of the ≤ 3 moving pieces when it moves.
- Stills only, as other accents.

Budgets for half pictures (1.5), counted apart from the strip's 6 MB, the effects' 4 MB and the accents:
- **≤ 8 MB per biome** of half pictures, **phone pictures and both 2x files included** (declare `bytes` on each `half`; a `half` repeated across stages counts once; the validator warns past it). Four stages at about 1.6–2 MB each (desktop 1x ~0.35 MB, 2x ~0.8 MB; phone 1x ~0.25 MB, 2x ~0.55 MB) fit.
- **Per stage**: a desktop picture, opaque WebP (quality 80–85) or AVIF, **2048 × 640** at 1x and **4096 × 1280** as `src2x` (16 : 5); and optionally a phone picture, **1024 × 1280** and **2048 × 2560** (4 : 5).
- A device loads only the pictures its panels show, one per biome per half (stage 1's warm in the background, the phone ones on a phone-sized screen), and from 1.6 the next stage's too, which fades in between the thresholds; the browser picks 1x or 2x by the screen's density, never more.
- No phone loops: moving layers play only over the desktop picture, and count against the 2 moving layers per stage as before.

Budgets for transition frames (1.7), counted apart from everything above:
- **≤ 2 MB per biome** of frames (declare `bytes` per step; the validator warns past it). Five steps of two or three frames, desktop and phone, at about 50–80 KB a picture fit.
- **1x only** (no `src2x`): a frame is held about a tenth of a second. Opaque WebP (quality 70–80) or AVIF, at the `half` shapes: **2048 × 640** and **1024 × 1280**.
- **1–4 frames per step**; two or three is the look.
- A device warms only the next step's frames at the shape it shows, never the whole set.

Budgets for bridges (1.8), counted apart from everything above:
- **≤ 3 MB for the pack's bridges** (declare `bytes` per entry; the validator warns past it). Ten pairs at a desktop and a phone piece each, about 100–200 KB a piece, fit.
- **Transparent** WebP (quality 80–86) or AVIF, mostly clear. pack-v8's sizes: the desktop piece **1024 × 440** (1.25x of a 2048-wide half's 0.4), the phone piece **768 × 704**; a `src2x` only if the piece must be sharp on a 2x desktop.
- One piece per pair (it serves every stage); one picture per shape.

Budgets for pair bands (1.9), in their own manifest and their own ref:
- **≤ 4 MB per pair** of stage pictures, desktop and phone, 1x and 2x (declare `bytes` on each `half`; a picture repeated across stages counts once), and 1.7's **≤ 2 MB** of frames per pair. Three stages at about 380 KB each and two steps of two frames fit with room to spare.
- **≤ 45 MB for the pairs pack** (the validator warns past it): a jsDelivr ref holds at most 50 MB, so the pairs never share the main pack's ref. Only the files in the pairs manifest's own folder count (1.16): a file named by an absolute URL at another tag costs this ref nothing.
- 1.15's panoramas, 1.16's painted-in elements and 1.17's grid cells (draft; 1.18 their phone and painted-in pictures) count in the pair's ≤ 4 MB with its halves (a full set of painted elements is about 4 MB a pair more, a sided set about 5 MB, and the warning says painted elements are expected to exceed it: see *Painted-in elements*). A picture's `phone` may declare its own `bytes` (1.16.1), so a pack that splits its shapes across two refs counts each in its own.
- The pictures at the `half` shapes: **2048 × 640** (`src2x` 4096 × 1280) and **1024 × 1280** (`src2x` 2048 × 2560); frames 1x only.
- A device loads only the bands its sides show (the pair stage they map to and the next), never the set.

Budgets for pieces (1.14), counted apart from everything above:
- **≤ 6 MB for the pack's pieces** (every element, landmark, front, veil and the empty table, both shapes and 2x; declare `bytes`; the validator warns past it).
- Elements, landmarks and veils: **transparent** WebP or AVIF (or PNG), mostly clear. Fronts: 1x only, at the `half` shapes (2048 × 640 and 1024 × 1280), as 1.7's frames. The empty table: a 1.5 `half`.
- A device warms the landmarks, veils, fronts and the empty table at the shape its half shows (they can appear at once); with three or more colours under `?pairfull=1`, the half's elements too (each drawn once loaded).

Budgets for scenes (1.20), in their own manifest and their own ref:
- **≤ 4 MB per scene**, desktop and phone, 1x and 2x (declare `bytes` on the `half` and, for its own ref, on its `phone`; the validator warns past it): 1.5's shapes, **2048 × 640** (`src2x` 4096 × 1280) and **1024 × 1280** (`src2x` 2048 × 2560).
- **≤ 45 MB for the scenes pack** in its own folder (the validator warns past it): a jsDelivr ref holds at most 50 MB. About a dozen and a half scenes at 2.5 MB fit one ref; more go at tags of their own, named by absolute URL. Measured 2026-11-07: a 293 MB tag (scenes-v1.2) answered 403 "Package size exceeded the configured limit of 50 MB" and was withdrawn; from scenes-v1.3 each region's pictures live at orphan tags of at most 40 MB (`scenes-r-<region>-<n>`), the index names them by absolute URL, and a scene may carry `ref`, the tag its pictures are at (the reader ignores it). Measured 2026-11-08: scenes-v1.4 holds 1563 scenes, 1560 of them at 40 region tags, and its index is 2.6 MB (2,594,290 bytes; jsDelivr serves it brotli-compressed at about 61 KB).
- **≤ 4 MB** for `scenes.json` itself (a longer one is refused unread). It was 1 MB, the pairs manifest's cap, until 2026-11-08, when scenes-v1.4's index (1563 scenes by absolute URL, 2,594,290 bytes, about 61 KB brotli) passed it.
- A device loads only its halves' scenes and those one land away, at the shape it draws.

The whole pack should stay ≤ 30 MB, effects and accents included (half pictures count apart: up to 40 MB more for five biomes).

A narrow slot is about 130 px wide on a phone; a lone slot on a desktop can be
1280 px or more. Art must read at both sizes.

## 4. Layers, transparency, seams, stages

- **Naming.** Use `<biome>/<stage>-<what>.<ext>`, e.g. `island/s3-palms-sheet.webp`, and keep layer `id`s short and stable (`sky`, `sea`, `shore`, `palms`).
- **Transparency.** Only the sky/backdrop layer (lowest `z`) is opaque. Every other layer has real alpha: no baked-in background colour and no matte fringes. Pre-multiplied edges look best over the dark board.
- **Edges.** Your strip fades into the board along its top (`fadeRatio`). The opponent's strip, on the board's far edge, fades at both its top (the first 28%) and its bottom (the last 38%), so the middle of the picture carries it there: keep the horizon and the main shapes between about 30% and 60% of the height. Keep the ground at the bottom of your art and the sky at the top, and avoid hard horizontal lines in the fade zones.
- **Seams.** Neighbouring biomes overlap by `seamPx`, and the right-hand slot fades in over that width. Leave the outer `seamPx` of each side free of focal objects: atmosphere, water or ground that can melt into a neighbour. Match horizon heights roughly across biomes (about 55–65% up the strip) so seams read as one landscape.
- **Readability.** Cards, land chips and labels sit on top of the strip. Keep contrast and detail low in the lowest third, where lands are drawn; save bright accents for the upper middle. Never put text or symbols in the art.
- **Stages.**

  | Stage | What it shows |
  | --- | --- |
  | 1 | The place itself: sky, a ground or water band, one quiet idle motion. |
  | 2 | A defining feature (a shoreline, reeds, a near ridge, the first trees). |
  | 3 | Life and light (palms, a sun or moon, an ember glow, light shafts). |
  | 4 | The paradise version: the richest composition, still at most two moving layers. |

  Later stages should look like the same place grown, not a different picture. Reuse ids for layers that stay. From 1.6 neighbouring stages are also cross-faded between the thresholds (*Growth between stages*), so this matters more: what stays in place blends cleanly.
- **Motion.** Idle motion is slow and small (periods of 6–12 s). Nothing should flash or strobe. The bloom is the only fast moment.
- **Reduced motion.** With `prefers-reduced-motion` (or Settings → Motion → Stills only), the strip shows stills only:
  - posters for videos and sprites;
  - no idle loops, no bloom, no flashes.

  Every moving layer therefore needs a poster that looks complete on its own.
- **Effects and motion.** Effects are the board's punctuation: short, soft at the edges, and gone. No strobing (no more than one bright peak per effect), no full-strip white flashes, nothing that hides a card. They play only for live play and for stepping a replay at normal speed: jumping, going back or scrubbing quickly cancels them, and a hidden tab pauses them.
- **Effects with reduced motion.** Each effect's `reduced` says what shows instead: `glow` (the default, a still soft glow in the effect's colour at its anchor, for the effect's length), `poster` (its `poster` still), or `skip` (nothing).
- **Full-area accents (1.4).** Sparse and stylised: heavily inked marks (vines, dead branches, grass) or soft ones (sand and shells, lava glow), mostly clear between them, with the middle of the area (where cards sit) the thinnest. Cards and their text must read over it on every skin; no large bright areas. Each stage is the same scatter grown (thicker vines, more sand, brighter lava, more branches), not a new picture.
- **Half pictures (1.5).** Paint for the whole half, not a strip: the horizon about 57% up, the subject 35–60% down and readable from the middle half of the width, the bottom ~30% calm, opaque, no hard horizontal lines near the top (where your half meets the mist). The scrim under the card rows and the mist band are drawn by ForgeCoach; don't paint your own.
- **Accents (1.3).** Quiet, low-contrast, mostly at the very edge: they frame the area, they are not a picture in it. The inner part of a corner picture (toward the area's middle) should fade to nothing. Cards are drawn over them, so keep fine detail at the rim, where cards rarely sit. Keep motion as small as the strip's idle.
- **Levelling up with mana.** The art direction for every biome: each stage is more intricate, vivid and fantastical than the last, and the final stage is dreamlike. A `stageUp` effect is the moment to show that: it plays when a land lifts a claimed slot to its next stage.

## 5. Serving a pack locally

The page fetches `scenery.json` with CORS, so serve the folder with CORS on:

```bash
npx http-server ./pack --cors -p 8650 -c-1
```

`-c-1` turns caching off while you iterate. Then use the pack URL
`http://127.0.0.1:8650/` (the folder) or `http://127.0.0.1:8650/scenery.json`.

**Mixed content.** ForgeCoach on `https://jalirkan.github.io/ForgeCoach/`
may fetch from `http://127.0.0.1`: browsers treat loopback as potentially
trustworthy, so it is not blocked as mixed content. A LAN address such as
`http://192.168.x.x` is blocked from the https page; use a local dev build
(`npm run dev`) or serve the pack over https for that.

**Local Network Access.** Current Chromium (Chrome, Edge) also asks before a
public site reaches your own machine or local network. The first time the
github.io page fetches `http://127.0.0.1` (or a LAN address), the browser shows
a prompt to allow the site to access devices on your local network. Until you
accept it, the fetch fails as if the server were down. The coach helper
(`127.0.0.1:8643`) goes through the same prompt.

- Accept the prompt, and the pack loads.
- If you dismissed or blocked it, open the browser's site settings for
  `jalirkan.github.io` (the icon left of the address bar) and set **Local
  network access** to *Allow*, then reload. Or reset the permission, reload
  and accept the prompt.
- A local dev build (`http://localhost:5173`) is itself on your machine, so it
  doesn't ask.

When the manifest fetch fails for a loopback or LAN pack, `#ambience` and the
board's fallback note say so, with these steps.

## 6. Testing on `#ambience`

1. Open `#ambience` (e.g. `https://jalirkan.github.io/ForgeCoach/#ambience`, or `http://localhost:5173/#ambience` from `npm run dev`).
2. Enter the pack URL and press **Load**. You can also open `#ambience?scenery=http://127.0.0.1:8650/` to load it at once. The page lists:
   - every error (why the pack was refused);
   - every warning (what was dropped or reset to a default), with the path of each field.
3. Play lands for either side with the buttons, or press **Demo sequence**. **Undo** and **Reset** step back.
4. Drag **Stage** to see every stage of every claimed biome without playing more lands (whole stages, no growth between them).
   **Lands** (1.6) sets a land count per biome for either side, 0–7: one step plays or takes back one land, so the growth between stages can be stepped through land by land, with each land's fade, flash and effects.
   **Pair bands** (1.9): with ForgeCoach's own pack (or `?pairs=<url>`), the pack status names the pairs loaded and each side's header names its bands (the dual, the shock, the width, the duals and the pair stage). Give a side two biomes and the band opens on their seam; *Play → Watery Grave* is a dual of island and swamp: each one widens the Underground Sea band by its `perDual`.
   **Bridges** (1.8): give a side two biomes with a bridge (with Fill each side on) and it fades in on their seam; take one biome's lands back to 0 and it fades out. *Play → Watery Grave* is a dual of island and swamp: each one widens that seam by the pack's `dualsWiden`.
5. Switch **Motion** to *Stills only* to check posters and reduced motion.
6. **Creature enters** and **Attack** under *Play* change the made-up game, and fire the effects the engine derives from it. The event list shows what the engine emitted.
7. **View → Board accents** turns the accents on and off on the preview (Settings → Board accents does it on the board). Narrow the window under 600 px to see the corners-only fit. The pasted-manifest check and the pack status list each biome's accent pieces per stage and their declared size, and the stages with a full-area piece (1.4).
   **View → Full-area accent → Built-in placeholder** shows ForgeCoach's own full-area scatter (from stage 2) where the pack has none, to see the layer beneath the strip with no pack.
   **View → Fill each side** switches the preview between the half board (1.5: each side filled, split by land count, the mist band and the card-row scrim under the mock cards) and the strip; the pack status lists each biome's stages with a half picture and their declared size.
8. The **Effects** card fires each effect for either side directly: creature enters, attack, damage (player), damage (creature), landfall, stage up. It plays on that side's largest biome, so play a land first. Its **Pack effects** status lists what the pack supplies for each event and biome (else the built-in), and **Check effect files** fetches each effect file and measures it against the 4 MB budget.
9. **Check a manifest by pasting it** validates JSON as you type, before any file is served. **Preview this manifest** then draws the table with the pasted manifest (files from the pack URL, or absolute URLs), so a new piece such as a full-area accent can be tried before the pack's `scenery.json` is changed; **Stop previewing** goes back.
10. **Use on the board** saves the choice. Settings → Board scenery does the same, and so does `?scenery=<url>` on any ForgeCoach URL. The play board and the replay board (`#sample=human-auto-42`) then show the pack.
11. Press **Reload** after changing files. The preview loads the pack fresh each time; the board caches it per page load.

If a pack fails on the board, ForgeCoach falls back to the built-in scenery.
It logs why in the console (`ForgeCoach scenery: …`); dev builds also show it
in the board's corner. A stage-1 file that fails or takes over 15 s is tried
once more after 2 s before its biome falls back, and a biome that fell back
switches to the pack when its files arrive (waited for up to two minutes), so
a slow first fetch from a CDN costs that biome a while, not the game.

## 7. Content rules

- **Anything that might ever be shared must be original art.** This covers this repository, the public site, screenshots and published packs. That means your own work, or generated or rendered work made from your own prompts and scenes, with no copied artwork.
- **Nothing derived from or resembling someone else's IP goes into ForgeCoach.** No card art, set symbols, logos, named planes or characters, and no imitation of a recognisable artist's work. A pack like that may live on your own machine, for your own play, served from `127.0.0.1`. It is never committed here, never uploaded, and never put in a published URL.
- **Packs are never committed to this repository.** That includes original ones. This repo ships only the engine, the procedural fallback and this spec. Keep packs in their own folder or repository.
- **No text, faces of real people, or symbols in the art.**
