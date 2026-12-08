/*
 * ForgeCoach — ambience/prefs.ts
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Whether the board shows scenery, and from where: ForgeCoach's own art pack
 * (the default), off, the
 * built-in procedural scenery, or an asset pack at a URL. Kept tiny and
 * import-free so the board can ask "is it on?" without loading the scenery
 * bundle. Storage is injected for tests.
 *
 * `?scenery=<url>` (in the page query, or in the hash's query, e.g.
 * `#ambience?scenery=…`) overrides the stored choice for this page load:
 * `procedural`, `forgecoach` and `off` are words, anything else is a pack URL.
 * `?accents=off` (or `on`) does the same for the board accents (spec 1.3), a
 * sub-toggle of the scenery: on by default whenever the scenery is on.
 * `?fill=off` (or `on`) does the same for "Fill each side" (spec 1.5): the
 * scenery fills each player's whole half of the board (on by default), or,
 * off, keeps to the strip along their land row.
 * `?pairs=off` (or a URL) does the same for spec 1.9's pair bands: by default
 * they come from ForgeCoach's own pairs (`FORGECOACH_PAIRS_FULL_URL`, the seam
 * grid, or with `?pairfull=0` the old bands at `FORGECOACH_PAIRS_URL`), and only
 * with ForgeCoach's own scenery pack, whose pictures they were painted to meet.
 * `?light=on` (or `off`) does the same for the light pass (spec 1.13,
 * light.ts): each half graded by the game's arc, low life and game over. Off
 * by default until Justin has judged it. `?horizon=on` (or `off`) does the
 * same for spec 1.13's one horizon: every panel pins its picture's horizon at
 * the same height (layout.ts `HORIZON_AT`); off by default too.
 */

export type SceneryMode = 'off' | 'procedural' | 'pack';
export type MotionPref = 'system' | 'reduce' | 'full';

export interface SceneryPrefs {
  mode: SceneryMode;
  /**
   * The art pack's base URL. A stored ForgeCoach pack URL at any tag
   * (`@pack-v<n>/pack/`, {@link FORGECOACH_PACK_URL_AT_ANY_TAG}) loads as the
   * current FORGECOACH_PACK_URL, so a browser that saved Settings under an
   * older default follows the new one; any other URL (a pack of your own)
   * loads as stored.
   */
  packUrl: string;
  motion: MotionPref;
  /** Board accents (corner and edge pieces in the player's area); only drawn when the scenery is on. */
  accents: boolean;
  /** Spec 1.5: the scenery fills each player's whole half (true), or only the strip along their land row. */
  fill: boolean;
  /** Spec 1.13: the light pass (light.ts) grades each half by the game; off by default. */
  light: boolean;
  /** Spec 1.13: one horizon across every panel (layout.ts `HORIZON_AT`); off by default. */
  horizon: boolean;
  /**
   * Spec 1.9: where the pair bands come from for this page load (`?pairs=`): a
   * URL, or '' for none. Absent: {@link pairsUrlOf}'s default. Never stored.
   */
  pairsUrl?: string;
  /**
   * Spec 1.15 (pairfull.ts): a half of exactly two colours shows their pair
   * picture across the whole half, panned by the land share. On by default
   * since pairs-v8 (2026-11-06), whose seam grid is the pack's seams: absent
   * means on ({@link pairFullOn}), and only `?pairfull=0` (or `off`) sets it
   * false for the page, which brings back the 1.9 bands. `?pairfull=1` is
   * still accepted and changes nothing. Never stored.
   */
  pairFull?: boolean;
  /**
   * Spec 1.21: `?scenes=off` (or `0`) loads no scenes manifest for the page, so the halves are drawn by the
   * 1.5–1.19 rules (the pair picture, its seam cell and cut-outs) as with a pack of your own -- for checking those
   * rules on `#ambience` and in the e2e, now that a half of two or more colours with scenes loaded always draws a
   * scene. Absent means on ({@link scenesUrlOf}). Not a setting: never stored, no Settings row.
   */
  scenes?: boolean;
  /**
   * Spec 1.22: `?places=off` (or `0`) loads no places manifest for the page, so the halves are drawn by 1.20 / 1.21's
   * scenes (and, with `?scenes=off` too, by the 1.5–1.19 rules) -- for checking those on `#ambience` and in the e2e.
   * `?scenes=off` alone turns the places off as well (it asks for the 1.5–1.19 halves). Absent means on
   * ({@link placesUrlOf}). Never stored, no Settings row.
   */
  places?: boolean;
  /**
   * Spec 1.22: `?places=places-v<n>` (exactly that: `places-v` and digits, e.g. `places-v10`) loads the places manifest
   * of that published tag ({@link placesTagUrl}) for the page instead of FORGECOACH_PLACES_URL, so a new pack can be
   * looked at on the live site before it is pinned. Only where the pinned places would load ({@link placesUrlOf});
   * `?places=off` and `?scenes=off` still load none. Any other value is ignored. Never stored, no Settings row.
   */
  placesUrl?: string;
}

export const SCENERY_KEY = 'forgecoach.scenery';

/**
 * ForgeCoach's own art pack (CC BY 4.0, github.com/jalirkan/forgecoach-scenery),
 * served by jsDelivr from a fixed tag: CORS, the right MIME types and long
 * caching. A new pack version is a new tag, so this URL never changes under a
 * cached copy. `pack-v10` (spec 1.14, tagged 2026-11-06): every half and phone
 * picture painted in oil (oil-v2), and the old-style pictures that drew around
 * them dropped -- no strip sky layers, full-area accents, transitions or
 * bridges, stage-6 loops on forest, plains and swamp only; `pieces` stays at
 * `@pieces-v1` (`pack-v10.test.ts`). `pack-v9.2` (`pack-v9-2.test.ts`) and
 * every older tag stay up, but nothing points at them.
 */
export const FORGECOACH_PACK_URL = 'https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@pack-v10/pack/';
/**
 * Spec 1.9: ForgeCoach's own pair bands, a second manifest (`pairs.json` at
 * this base) in a ref of its own on the same repository, since the main pack
 * fills most of jsDelivr's 50 MB per ref. `pairs-v3.1` (spec 1.12): the meeting
 * road, Justin's pick of 2026-10-19 -- every pair a motif pair, the road, river
 * or causeway both lands share drawn over the plain seam -- with the repaints
 * he asked for after judging it (Tundra and Underground Sea, Godless Shrine's
 * shrine, every phone motif); three stages, desktop and phone at 1x and 2x,
 * two frames per stage step (`pairs-v3.1.test.ts` is its manifest). `pairs-v3`
 * (`pairs-v3.test.ts`), `pairs-v2`, `pairs-v1` and the draft `pairs-v0` stay
 * up, but nothing points at them.
 */
export const FORGECOACH_PAIRS_URL = 'https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@pairs-v3.1/';
/**
 * Spec 1.15: the pairs ForgeCoach's own pack defaults to (since pairs-v8,
 * 2026-11-06, with no flag; before it only under `?pairfull=1`):
 * `pairs-v8` (spec 1.18, tagged 2026-11-06), the seam grid painted in oil
 * (oil-v2): all 160 cells with their desktop and `phone` pictures in the ref
 * itself, each pair's stage halves still at `@pairs-v2`, and no painted-in
 * cells -- a third colour is its 1.19 a cut-out (`pairs-v8.test.ts`).
 * `pairs-v7.1` (spec 1.18, tagged 2026-11-02, `pairs-v7.1.test.ts`: pairs-v6's
 * manifest and desktop pictures with every cell given a `phone` picture at
 * `@pairs-v7-phone` and the third colour painted in, 660 pictures at
 * `@pairs-v7-pin`) was the default until then and stays up; `@pairs-v7`, the
 * same tree with its manifest mislabelled "pairs-v6 draft", was superseded
 * the same day. pairs-v6
 * (spec 1.17, the seam grid on all ten pairs, desktop only: each half its
 * colour's own mono picture at that colour's own stage, so a land grows one
 * half and never redraws the other -- Justin's one-world rule, 2026-10-25;
 * `pairs-v6.test.ts`) was the default from 2026-10-27; it, pairs-v5 (spec
 * 1.16.1, the painted-in elements, `pairs-v5.test.ts`) and pairs-v4 stay up,
 * but nothing points at them. `?pairs=` still wins. With `?pairfull=0` the
 * board keeps FORGECOACH_PAIRS_URL's 1.9 bands.
 */
export const FORGECOACH_PAIRS_FULL_URL = 'https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@pairs-v8/';
/**
 * Spec 1.20 (ambience/scenes.ts): ForgeCoach's scenes -- whole-half paintings,
 * each made for an exact set of lands -- `scenes.json` at this folder's root,
 * loaded whenever the pack is ForgeCoach's own ({@link scenesUrlOf}), with
 * `?pairfull=0` too. Until the tag is cut the file is not there, which reads
 * as "no scenes".
 */
export const FORGECOACH_SCENES_URL = 'https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@scenes-v1.4/';
/**
 * Spec 1.22 (ambience/places.ts): ForgeCoach's places -- one real place for every set of mana colours, a base picture
 * and six pieces per land laid over it -- `places.json` at this folder's root (its pictures at the per-place refs it
 * names), loaded whenever the pack is ForgeCoach's own ({@link placesUrlOf}). `places-v9` (2026-12-01) is the quality
 * pass's pictures with places-v7's `horizon` and `subjectBand` carried over, desktop and phone: places-v8
 * (2026-12-01), the quality pass's first index, published and never pinned, had re-measured each picture's horizon
 * from the new paint, and it moved by more than 0.05 of the height in 10 places with neither reading reliably the true
 * line; the pass keeps every place's layout and the board frames a picture by that number. The quality
 * pass (~/scenery-packs/scenes-v1/tools/quality.py): v7's pictures were the low-resolution concept drafts; every board
 * of every place is painted again at 1920x600 from its v7 board, the concept untouched -- the same sites, the same six
 * stages per land, the same layout. A stage board still differs from the bare picture only inside its own land's site,
 * the backdrop is one painting between stages (it stands still), what is built is as crisp as its concept board, and
 * each phone canvas has its sky and ground bands painted again and fitted to the picture. The pack step has three
 * gates: fine detail against the v7 board (amplitude, at least 85%), content drift from the concept board, and no
 * hard edge where a land's ground ends. Two part refs, places-v9-p1 (20 places) and places-v9-p2 (11), since jsDelivr
 * serves at most 50 MB a tag. places-v7 (2026-11-27): every place is
 * its boards from before the one-hand repaint (places-v5), every pixel of them, moved to the repaint's colour and light
 * at large scale only (one smooth gain field per place). The repaint had unified the look and lost the fine detail (a
 * market crowd became dabs, windows smudges); it had been judged on consistency and never held against the earlier
 * boards at full size. Cape Town, Zanzibar and Kathmandu are rolled into order again from those boards with their joins
 * repainted, and every phone canvas is recomposed round its new base, all at one ref; the pieces stand where v4's
 * did. From v7 the pack step refuses a place whose boards kept less than 85% of the earlier boards' fine detail.
 * places-v6 (2026-11-26): places-v5's
 * 31 places with Cape Town, Zanzibar and Kathmandu re-cut into the geography's order (their accepted paintings cut into
 * upright blocks and re-ordered, only the joins painted), so every place now keeps its lands left to right in order, and
 * every phone base's sky and ground bands tone-matched to the desktop picture at the joins; the other 28 places'
 * desktop bases and pieces are v5's, all at one ref. places-v5 (2026-11-25): the same 31 places, layout and shapes as
 * places-v4, every picture repainted by one hand in one light, all at one ref. places-v4
 * (2026-11-24) was places-v3's pictures re-laid so every place keeps its lands left to right in the geography's order
 * (island, swamp, plains, forest, mountain; Cape Town, Zanzibar and Kathmandu keep one land out of order), for spec
 * 1.23's camera move; the shape is v3's (2026-11-23): each phone base is
 * 1.82:1 (2560 × 1408, the desktop panorama 320 px down it, sky above and 288 px of near ground below), because a
 * phone's half measures 2.14:1 with one row of cards and 1.61:1 with two; most phone pieces are the desktop piece files
 * at their phone boxes. places-v8, places-v7, places-v6, places-v5, places-v4, places-v3, places-v2 (2.22:1, too wide for two rows) and places-v1 (4:5) stay up; nothing points at them. When it loads, `scenes.json` is not
 * fetched at all.
 */
export const FORGECOACH_PLACES_URL = 'https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@places-v9/';
/** A places tag the page may preview with `?places=` ({@link SceneryPrefs.placesUrl}): `places-v` and digits, nothing else. */
export const PLACES_PREVIEW_TAG = /^places-v[0-9]+$/;
/** The places URL of a tag {@link PLACES_PREVIEW_TAG} accepts (FORGECOACH_PLACES_URL's form at that tag), else null. */
export function placesTagUrl(tag: string): string | null {
  return PLACES_PREVIEW_TAG.test(tag) ? `https://cdn.jsdelivr.net/gh/jalirkan/forgecoach-scenery@${tag}/` : null;
}
/**
 * ForgeCoach's own pack at any tag: a stored URL that matches is the default
 * of the day it was saved, and {@link loadSceneryPrefs} replaces it with the
 * current FORGECOACH_PACK_URL.
 */
export const FORGECOACH_PACK_URL_AT_ANY_TAG = /^https:\/\/cdn\.jsdelivr\.net\/gh\/jalirkan\/forgecoach-scenery@pack-v[0-9.]+\/pack\/$/;
/** On by default with ForgeCoach's own art (Justin, 2026-10-07); Off and Built-in stay one tap away. */
export const DEFAULT_PREFS: SceneryPrefs = { mode: 'pack', packUrl: FORGECOACH_PACK_URL, motion: 'system', accents: true, fill: true, light: false, horizon: false };

type Store = Pick<Storage, 'getItem' | 'setItem'>;

function store(s?: Store | null): Store | null {
  if (s !== undefined) return s;
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadSceneryPrefs(s?: Store | null): SceneryPrefs {
  const out = { ...DEFAULT_PREFS };
  try {
    const raw = store(s)?.getItem(SCENERY_KEY);
    if (!raw) return out;
    const v = JSON.parse(raw) as Partial<SceneryPrefs>;
    if (v.mode === 'off' || v.mode === 'procedural' || v.mode === 'pack') out.mode = v.mode;
    // ForgeCoach's own pack at an older tag follows the current default; a pack of your own stays yours.
    if (typeof v.packUrl === 'string') out.packUrl = FORGECOACH_PACK_URL_AT_ANY_TAG.test(v.packUrl) ? FORGECOACH_PACK_URL : v.packUrl.slice(0, 512);
    if (v.motion === 'system' || v.motion === 'reduce' || v.motion === 'full') out.motion = v.motion;
    if (typeof v.accents === 'boolean') out.accents = v.accents;
    if (typeof v.fill === 'boolean') out.fill = v.fill;
    if (typeof v.light === 'boolean') out.light = v.light;
    if (typeof v.horizon === 'boolean') out.horizon = v.horizon;
  } catch {
    /* corrupt or blocked storage → defaults */
  }
  return out;
}

const listeners = new Set<() => void>();

export function saveSceneryPrefs(p: SceneryPrefs, s?: Store | null): void {
  try {
    store(s)?.setItem(SCENERY_KEY, JSON.stringify(p));
  } catch {
    /* storage blocked: the choice lasts this page only */
  }
  for (const l of listeners) l();
}

export function onSceneryPrefs(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** The `scenery` (or another) parameter from the page query or the hash's query, or null. */
export function sceneryParam(search: string, hash: string, name = 'scenery'): string | null {
  const fromSearch = new URLSearchParams(search.replace(/^\?/, '')).get(name);
  if (fromSearch) return fromSearch.trim();
  const q = hash.indexOf('?');
  if (q >= 0) {
    const fromHash = new URLSearchParams(hash.slice(q + 1)).get(name);
    if (fromHash) return fromHash.trim();
  }
  return null;
}

/** An on / off page parameter: true, false, or null when absent or not a switch word. */
function switchParam(search: string, hash: string, name: string): boolean | null {
  const v = sceneryParam(search, hash, name);
  return v === 'off' || v === '0' ? false : v === 'on' || v === '1' ? true : null;
}

/** The stored prefs with the page's `?scenery=`, `?accents=`, `?fill=`, `?light=`, `?horizon=`, `?pairs=`, `?pairfull=0`, `?scenes=off` and `?places=off` (or `?places=places-v<n>`) applied. */
export function effectivePrefs(stored: SceneryPrefs, search: string, hash: string): SceneryPrefs {
  const a = switchParam(search, hash, 'accents');
  const f = switchParam(search, hash, 'fill');
  const l = switchParam(search, hash, 'light');
  const hz = switchParam(search, hash, 'horizon');
  const pr = sceneryParam(search, hash, 'pairs');
  const pairs = pr === null ? {} : { pairsUrl: pr === 'off' || pr === '0' ? '' : pr === 'forgecoach' || pr === 'on' ? FORGECOACH_PAIRS_URL : pr };
  // Spec 1.15 is on by default: only `?pairfull=0` turns it off for the page; `?pairfull=1` changes nothing.
  const pf = switchParam(search, hash, 'pairfull');
  // Spec 1.21: only `?scenes=off` changes anything (no scenes for the page); `?scenes=on` is the default.
  const sc = switchParam(search, hash, 'scenes');
  // Spec 1.22: likewise `?places=off` (no places for the page: the scenes instead).
  const pl = switchParam(search, hash, 'places');
  // ... and `?places=places-v<n>` (that tag's places for the page, to look at a pack before it is pinned).
  const plTag = placesTagUrl(sceneryParam(search, hash, 'places') ?? '');
  const withAccents =
    a === null && f === null && l === null && hz === null && pr === null && pf !== false && sc !== false && pl !== false && plTag === null
      ? stored
      : { ...stored, ...(a === null ? {} : { accents: a }), ...(f === null ? {} : { fill: f }), ...(l === null ? {} : { light: l }), ...(hz === null ? {} : { horizon: hz }), ...pairs, ...(pf === false ? { pairFull: false } : {}), ...(sc === false ? { scenes: false } : {}), ...(pl === false ? { places: false } : {}), ...(plTag === null ? {} : { placesUrl: plTag }) };
  const p = sceneryParam(search, hash);
  if (!p) return withAccents;
  if (p === 'off') return { ...withAccents, mode: 'off' };
  if (p === 'procedural' || p === 'builtin') return { ...withAccents, mode: 'procedural' };
  if (p === 'forgecoach') return { ...withAccents, mode: 'pack', packUrl: FORGECOACH_PACK_URL };
  return { ...withAccents, mode: 'pack', packUrl: p };
}

/** Spec 1.15: does a half of two colours draw their pair picture whole? On unless the page said `?pairfull=0`. */
export function pairFullOn(p: SceneryPrefs): boolean {
  return p.pairFull !== false;
}

/** Are the board accents drawn? Only with the scenery on and the sub-toggle on. */
export function accentsOn(p: SceneryPrefs): boolean {
  return p.mode !== 'off' && p.accents;
}

/** The prefs for this page, from localStorage and location. */
export function currentPrefs(): SceneryPrefs {
  const stored = loadSceneryPrefs();
  try {
    return effectivePrefs(stored, location.search, location.hash);
  } catch {
    return stored;
  }
}

/** Does the scenery fill each player's half (spec 1.5)? Only with the scenery on and "Fill each side" on. */
export function fillOn(p: SceneryPrefs): boolean {
  return p.mode !== 'off' && p.fill;
}

/** Does the light pass grade the halves (spec 1.13)? Only with the scenery on and "Light follows the game" on. */
export function lightOn(p: SceneryPrefs): boolean {
  return p.mode !== 'off' && p.light;
}

/** One horizon across the panels (spec 1.13)? Only with the scenery on and "One horizon" on. */
export function horizonOn(p: SceneryPrefs): boolean {
  return p.mode !== 'off' && p.horizon;
}

/** Stills only? `system` follows the OS's prefers-reduced-motion. */
export function reducedMotion(pref: MotionPref, systemReduces: boolean): boolean {
  return pref === 'reduce' || (pref === 'system' && systemReduces);
}

/**
 * Spec 1.9: the pairs manifest's base URL for these prefs, or null for none:
 * the page's `?pairs=` when given; else, with ForgeCoach's own pack (the
 * pairs were painted between its pictures), ForgeCoach's own pairs -- the
 * spec 1.15 seam grid FORGECOACH_PAIRS_FULL_URL by default (since pairs-v8,
 * 2026-11-06), the 1.9 bands FORGECOACH_PAIRS_URL under `?pairfull=0`; else
 * none (a pack of your own brings its pairs with `?pairs=<url>`).
 */
export function pairsUrlOf(p: SceneryPrefs): string | null {
  if (p.mode !== 'pack') return null;
  if (p.pairsUrl !== undefined) return p.pairsUrl.trim() || null;
  return p.packUrl.trim() === FORGECOACH_PACK_URL ? (pairFullOn(p) ? FORGECOACH_PAIRS_FULL_URL : FORGECOACH_PAIRS_URL) : null;
}

/**
 * Spec 1.20: the scenes manifest's base URL for these prefs, or null for none:
 * FORGECOACH_SCENES_URL with ForgeCoach's own pack (the scenes were painted in
 * its world), whatever the whole-half flag says, unless the page said
 * `?scenes=off` (spec 1.21); else none.
 */
export function scenesUrlOf(p: SceneryPrefs): string | null {
  if (p.mode !== 'pack' || p.scenes === false) return null;
  return p.packUrl.trim() === FORGECOACH_PACK_URL ? FORGECOACH_SCENES_URL : null;
}

/**
 * Spec 1.22: the places manifest's base URL for these prefs, or null for none: FORGECOACH_PLACES_URL on the same
 * condition as {@link scenesUrlOf} (ForgeCoach's own pack, the page not saying `?scenes=off`), unless the page said
 * `?places=off`; the page's `?places=places-v<n>` ({@link SceneryPrefs.placesUrl}) names another tag on that condition.
 */
export function placesUrlOf(p: SceneryPrefs): string | null {
  if (p.places === false || !scenesUrlOf(p)) return null;
  return p.placesUrl ?? FORGECOACH_PLACES_URL;
}
