/*
 * ForgeCoach — ambience/placeCamera.test.ts
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Spec 1.23, the place change is a camera move (placeCamera.ts): where a land
 * stands, the map for one and for several shared lands (hand-computed), every
 * refusal, the two frames' CSS (the new frame's shared land on the old one's at
 * every moment), the move across renders, and over the live pack's real file
 * (places-v9) how many of the 75 one-land steps move and how many are refused.
 * Nothing here touches the network.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Biome } from './model.ts';
import { GEOGRAPHY } from './pairs.ts';
import { FORGECOACH_PLACES_URL } from './prefs.ts';
import { validatePlaces, type PlacePiece, type PlaceStage } from './places.ts';
import { halfFrameCss, type HalfArt } from './layout.ts';
import { CAMERA_IDLE, CAMERA_MAX_SCALE, CAMERA_MIN_SCALE, cameraCss, cameraEnd, cameraMark, cameraStep, isCamera, placeCamera, placeLandBox, type CameraDrawn, type CameraMap, type CameraSide } from './placeCamera.ts';

type Box = [number, number, number, number] | null;
const pc = (b: Box): PlacePiece | null => (b ? { src: `p${b.join('_')}.webp`, x: b[0], y: b[1], w: b[2], h: b[3], width: null, height: null, bytes: null } : null);
/** A land's six stages, the same boxes at both shapes unless `phone` is given. */
const stages = (half: Box[], phone: Box[] = half): PlaceStage[] => half.map((b, i) => ({ half: pc(b), phone: pc(phone[i] ?? null) }));
/** A land standing at one box at every stage but the first (null, as a homeland's). */
const at = (x: number, w: number, y = 0.4, h = 0.3): PlaceStage[] => stages([null, [x, y, w, h], [x, y, w, h], [x, y, w, h], [x, y, w, h], [x, y, w, h]]);
function place(layers: Partial<Record<Biome, PlaceStage[]>>, horizon: number | null = null, size: [number, number] = [2560, 800]): CameraSide['place'] {
  const pic = (w: number, h: number) => ({ src: `base-${w}x${h}.webp`, src2x: null, width: w, height: h, subjectBand: [0.05, 0.7] as [number, number], focal: { x: 0.5, y: 0.5 }, safe: { x: 0, y: 0, w: 1, h: 1 }, ...(horizon === null ? {} : { horizon }) });
  return { lands: GEOGRAPHY.filter((b) => layers[b]), layers, half: { ...pic(size[0], size[1]), phone: pic(2560, 1408) } as CameraSide['place']['half'] };
}
const half = (p: CameraSide['place']): CameraSide => ({ place: p, phone: false });
const map = (c: ReturnType<typeof placeCamera>): CameraMap => {
  if (!isCamera(c)) throw new Error(`refused: ${c.refused}`);
  return c;
};

describe('spec 1.23: where a land stands', () => {
  it('the union of its six pieces’ boxes at the shape; a null piece adds nothing; all null: no box', () => {
    const p = place({
      forest: stages(
        [null, [0.3, 0.5, 0.1, 0.1], [0.25, 0.45, 0.2, 0.2], [0.25, 0.45, 0.2, 0.2], [0.2, 0.4, 0.3, 0.35], [0.1, 0.42, 0.25, 0.2]],
        [null, null, null, null, null, null],
      ),
    });
    const b = placeLandBox(p, 'forest', false)!;
    // x from 0.1 to 0.5, y from 0.4 to 0.75.
    expect(b.x).toBeCloseTo(0.1, 12);
    expect(b.y).toBeCloseTo(0.4, 12);
    expect(b.w).toBeCloseTo(0.4, 12);
    expect(b.h).toBeCloseTo(0.35, 12);
    expect(b.cx).toBeCloseTo(0.3, 12);
    expect(placeLandBox(p, 'forest', true)).toBeNull();
    expect(placeLandBox(p, 'island', false)).toBeNull();
  });
});

describe('spec 1.23: the map', () => {
  it('one shared land: s = wB / wA, its centre carried; the horizon of A to B’s', () => {
    // Forest: A at 0.2–0.4 (cx 0.3, w 0.2); B at 0.5–0.8 (cx 0.65, w 0.3). s = 1.5, tx = 0.65 - 1.5 * 0.3 = 0.2;
    // horizons 0.6 and 0.5: ty = 0.5 - 1.5 * 0.6 = -0.4.
    const a = place({ forest: at(0.2, 0.2) }, 0.6);
    const b = place({ island: at(0.05, 0.3), forest: at(0.5, 0.3) }, 0.5);
    const m = map(placeCamera(half(a), half(b)));
    expect(m.shared).toEqual(['forest']);
    expect(m.s).toBeCloseTo(1.5, 12);
    expect(m.tx).toBeCloseTo(0.2, 12);
    expect(m.ty).toBeCloseTo(-0.4, 12);
    expect(cameraMark(m)).toBe('1.500,0.200,-0.400');
  });

  it('two shared lands: the line through them (a null horizon is 0.5)', () => {
    // A: forest cx 0.25, mountain cx 0.75; B: forest cx 0.5, mountain cx 0.8. s = 0.3 / 0.5 = 0.6, tx = 0.5 - 0.6 * 0.25
    // = 0.35, ty = 0.5 - 0.6 * 0.5 = 0.2: one more land (the island, on the left) and the view pulls back.
    const a = place({ forest: at(0.15, 0.2), mountain: at(0.65, 0.2) });
    const b = place({ island: at(0.05, 0.25), forest: at(0.4, 0.2), mountain: at(0.7, 0.2) });
    const m = map(placeCamera(half(a), half(b)));
    expect(m.shared).toEqual(['forest', 'mountain']);
    expect(m.s).toBeCloseTo(0.6, 12);
    expect(m.tx).toBeCloseTo(0.35, 12);
    expect(m.ty).toBeCloseTo(0.2, 12);
    expect(cameraMark(m)).toBe('0.600,0.350,0.200');
  });

  it('three shared lands: the least-squares line', () => {
    // cxA 0.2, 0.5, 0.8; cxB 0.3, 0.5, 0.8. Means 0.5 and 1.6 / 3; Σ dA·dB = 0.07 + 0 + 0.08 = 0.15, Σ dA² = 0.18:
    // s = 5 / 6, tx = 1.6 / 3 - 5 / 12 = 0.116667; horizons 0.6 and 0.55: ty = 0.55 - 0.5 = 0.05.
    const a = place({ island: at(0.1, 0.2), swamp: at(0.4, 0.2), plains: at(0.7, 0.2) }, 0.6);
    const b = place({ island: at(0.2, 0.2), swamp: at(0.4, 0.2), plains: at(0.7, 0.2), mountain: at(0.92, 0.06) }, 0.55);
    const m = map(placeCamera(half(a), half(b)));
    expect(m.s).toBeCloseTo(5 / 6, 12);
    expect(m.tx).toBeCloseTo(1.6 / 3 - 5 / 12, 12);
    expect(m.ty).toBeCloseTo(0.05, 12);
    expect(cameraMark(m)).toBe('0.833,0.117,0.050');
  });

  it('one land out of order: the map is fitted on the largest subset in one order, the other left untracked', () => {
    // A: island cx 0.2, plains cx 0.5, mountain cx 0.8; B: plains cx 0.3, mountain cx 0.7, island cx 0.9 (right of both,
    // out of order). Largest subset in one order: plains, mountain. s = 0.4 / 0.3 = 4 / 3, tx = 0.3 - 4 / 3 * 0.5 = -0.36667;
    // null horizons: ty = 0.5 - 4 / 3 * 0.5 = -0.16667.
    const a = place({ island: at(0.1, 0.2), plains: at(0.4, 0.2), mountain: at(0.7, 0.2) });
    const b = place({ island: at(0.85, 0.1), plains: at(0.2, 0.2), mountain: at(0.6, 0.2) });
    const m = map(placeCamera(half(a), half(b)));
    expect(m.shared).toEqual(['plains', 'mountain']);
    expect(m.untracked).toEqual(['island']);
    expect(m.s).toBeCloseTo(4 / 3, 12);
    expect(m.tx).toBeCloseTo(0.3 - (4 / 3) * 0.5, 12);
    expect(m.ty).toBeCloseTo(0.5 - (4 / 3) * 0.5, 12);
    expect(cameraMark(m)).toBe('1.333,-0.367,-0.167');
  });

  it('two lands swapped: a tie of one land each, won by the box covering the most width in A (then the geography’s order)', () => {
    // A: forest 0.1-0.4 (cx 0.25, w 0.3), mountain 0.6-0.7 (cx 0.65); B: forest 0.7-0.9 (cx 0.8, w 0.2), mountain cx 0.2.
    // The forest covers more of A: one land, s = 0.2 / 0.3, tx = 0.8 - s * 0.25 = 0.63333, ty = 0.5 - s * 0.5 = 0.16667.
    const a = place({ forest: at(0.1, 0.3), mountain: at(0.6, 0.1) });
    const b = place({ forest: at(0.7, 0.2), mountain: at(0.15, 0.1) });
    const m = map(placeCamera(half(a), half(b)));
    expect([m.shared, m.untracked]).toEqual([['forest'], ['mountain']]);
    expect(cameraMark(m)).toBe('0.667,0.633,0.167');
    // Two lands at one centre in A are never both tracked; an equal cover goes to the first in the geography.
    const tie = place({ forest: at(0.4, 0.2), mountain: at(0.4, 0.2) });
    const m2 = map(placeCamera(half(tie), half(place({ forest: at(0.4, 0.2), mountain: at(0.7, 0.2) }))));
    expect([m2.shared, m2.untracked]).toEqual([['forest'], ['mountain']]);
  });

  it('a subset of the largest size out of scale gives way to another of that size', () => {
    // A: island cx 0.2 (w 0.2), swamp cx 0.5 (w 0.3), forest cx 0.8; B: swamp cx 0.1 (left of the island, out of order),
    // island cx 0.4, forest cx 0.85. In one order, two lands each: {swamp, forest} covers more of A but its line gives
    // s = 0.75 / 0.3 = 2.5; {island, forest} gives s = 0.45 / 0.6 = 0.75, tx = 0.4 - 0.75 * 0.2 = 0.25, ty = 0.125.
    // (On places-v5, Kolkata → Zanzibar and Alexandria → Zanzibar did this; places-v6's and places-v7's Zanzibar are in order.)
    const a = place({ island: at(0.1, 0.2), swamp: at(0.35, 0.3), forest: at(0.7, 0.2) });
    const b = place({ island: at(0.3, 0.2), swamp: at(0.05, 0.1), forest: at(0.75, 0.2) });
    const m = map(placeCamera(half(a), half(b)));
    expect([m.shared, m.untracked]).toEqual([['island', 'forest'], ['swamp']]);
    expect(cameraMark(m)).toBe('0.750,0.250,0.125');
  });

  it('a land with no box in one of them is not shared', () => {
    const a = place({ forest: at(0.2, 0.2), mountain: stages([null, null, null, null, null, null]) });
    const b = place({ forest: at(0.5, 0.3), mountain: at(0.8, 0.1) });
    const m = map(placeCamera(half(a), half(b)));
    expect([m.shared, m.untracked]).toEqual([['forest'], []]);
  });
});

describe('spec 1.23: refused -- a plain cross-fade', () => {
  const a = place({ forest: at(0.15, 0.2), mountain: at(0.65, 0.2) });
  const b = place({ island: at(0.05, 0.25), forest: at(0.4, 0.2), mountain: at(0.7, 0.2) });
  it('no shared land', () => {
    expect(placeCamera(half(place({ island: at(0.2, 0.2) })), half(place({ swamp: at(0.2, 0.2) })))).toEqual({ refused: 'none' });
  });
  it('s out of [0.5, 2]', () => {
    // One land: wB / wA = 0.08 / 0.2 = 0.4, and 0.45 / 0.2 = 2.25.
    expect(placeCamera(half(place({ forest: at(0.2, 0.2) })), half(place({ forest: at(0.5, 0.08) })))).toEqual({ refused: 'scale' });
    expect(placeCamera(half(place({ forest: at(0.2, 0.2) })), half(place({ forest: at(0.5, 0.45) })))).toEqual({ refused: 'scale' });
    // At the bounds themselves: moved.
    expect(map(placeCamera(half(place({ forest: at(0.2, 0.2) })), half(place({ forest: at(0.5, 0.1) })))).s).toBeCloseTo(0.5, 12);
    expect(map(placeCamera(half(place({ forest: at(0.2, 0.2) })), half(place({ forest: at(0.5, 0.4) })))).s).toBeCloseTo(2, 12);
  });
  it('a homeland step just under the scale limit is refused, just over it moves (Valley of Mexico → Santorini’s boxes on places-v7 and places-v9, by hand)', () => {
    // The limit, from placeCamera.ts: s in [CAMERA_MIN_SCALE, CAMERA_MAX_SCALE] = [0.5, 2].
    expect([CAMERA_MIN_SCALE, CAMERA_MAX_SCALE]).toEqual([0.5, 2]);
    // One shared mountain, a homeland's one land: no other subset to try. places-v7's boxes, 0.7375 wide in A and 0.3676
    // in B, give s = 0.3676 / 0.7375 = 0.498 < 0.5: refused, at both shapes. places-v9's (v8's), 0.7523 and 0.3793, give 0.504: moved.
    const v7 = [place({ mountain: at(0.1668, 0.7375) }), place({ mountain: at(0.6324, 0.3676) })] as const;
    expect(0.3676 / 0.7375).toBeLessThan(CAMERA_MIN_SCALE);
    expect(placeCamera(half(v7[0]), half(v7[1]))).toEqual({ refused: 'scale' });
    expect(placeCamera({ place: v7[0], phone: true }, { place: v7[1], phone: true })).toEqual({ refused: 'scale' });
    const v9 = map(placeCamera(half(place({ mountain: at(0.1574, 0.7523) })), half(place({ mountain: at(0.6207, 0.3793) }))));
    expect(v9.s).toBeCloseTo(0.3793 / 0.7523, 12);
    expect(v9.s).toBeGreaterThan(CAMERA_MIN_SCALE);
  });
  it('the shapes differ: one drawn on the phone base and the other on the desktop base, or two bases of other shapes', () => {
    expect(placeCamera({ place: a, phone: false }, { place: b, phone: true })).toEqual({ refused: 'shape' });
    expect(placeCamera(half(a), half(place({ forest: at(0.4, 0.2), mountain: at(0.7, 0.2) }, null, [2048, 800])))).toEqual({ refused: 'shape' });
    expect(isCamera(placeCamera({ place: a, phone: true }, { place: b, phone: true }))).toBe(true);
  });
  it('reduced motion', () => {
    expect(placeCamera(half(a), half(b), { reduced: true })).toEqual({ refused: 'reduced' });
  });
});

// ---------------------------------------------------------------------------

const ART: HalfArt = { aspect: 3.2, focal: { x: 0.5, y: 0.5 }, safe: null, source: 'half' };
/** The translate (in % of the frame) and scale of a transform with no frame-offset term. */
function parse(t: string): { x: number; y: number; s: number } {
  const m = /^translate\(([-\d.]+)(?:%|px), ([-\d.]+)(?:%|px)\) scale\(([-\d.]+)\)$/.exec(t);
  if (!m) throw new Error(`not a plain transform: ${t}`);
  return { x: +m[1]! / 100, y: +m[2]! / 100, s: +m[3]! };
}

describe('spec 1.23: the two frames’ CSS', () => {
  it('the old frame from the identity to the map; the new from its inverse to the identity; a shared land of the new on the old one’s at every moment', () => {
    const c = { s: 0.6, tx: 0.35, ty: 0.2 };
    const css = cameraCss(c, ART, ART);
    expect(css.old.from.transform).toBe('translate(0px, 0px) scale(1)');
    expect(css.old.to.transform).toBe('translate(35%, 20%) scale(0.6)');
    expect(css.new.to.transform).toBe('translate(0px, 0px) scale(1)');
    // The inverse: x = (x' - tx) / s, so translate(-tx / s, -ty / s) scale(1 / s).
    expect(css.new.from.transform).toBe('translate(-58.3333%, -33.3333%) scale(1.666667)');
    // A CSS transition interpolates each function linearly: at progress e both frames are at their linear mix, and a
    // point x of A (its land) and its image x' = s*x + tx in B land on the same spot of the half.
    const lerp = (f: { x: number; y: number; s: number }, t: { x: number; y: number; s: number }, e: number) => ({ x: f.x + (t.x - f.x) * e, y: f.y + (t.y - f.y) * e, s: f.s + (t.s - f.s) * e });
    for (const e of [0, 0.25, 0.5, 0.9, 1]) {
      const o = lerp(parse(css.old.from.transform), parse(css.old.to.transform), e);
      const n = lerp(parse(css.new.from.transform), parse(css.new.to.transform), e);
      for (const x of [0.1, 0.45, 0.8]) expect(n.x + n.s * (c.s * x + c.tx)).toBeCloseTo(o.x + o.s * x, 5);
      for (const y of [0.3, 0.6]) expect(n.y + n.s * (c.s * y + c.ty)).toBeCloseTo(o.y + o.s * y, 5);
    }
  });

  it('the soft edge: on both moving frames, at their edges, for the whole move (they lie over the new place settled)', () => {
    for (const c of [{ s: 0.6, tx: 0.35, ty: 0.2 }, { s: 1.5, tx: 0.2, ty: -0.4 }]) {
      const css = cameraCss(c, ART, ART);
      expect([css.old.masked, css.new.masked]).toEqual([true, true]);
      for (const f of [css.old.from, css.old.to, css.new.from, css.new.to]) expect(f.maskSize).toBe('100% 100%, 100% 100%');
    }
  });

  it('two bases cropped differently: the translation carries the difference of the two frames’ offsets too', () => {
    const b = { ...ART, focal: { x: 0.6, y: 0.4 } };
    const css = cameraCss({ s: 0.6, tx: 0.35, ty: 0.2 }, ART, b);
    const [fa, fb] = [halfFrameCss(ART), halfFrameCss(b)];
    expect(css.old.to.transform).toBe(`translate(calc(1 * ((${fb.left}) - (${fa.left})) + 35%), calc(1 * ((${fb.top}) - (${fa.top})) + 20%)) scale(0.6)`);
    expect(css.new.from.transform).toBe(`translate(calc(-1 * ((${fb.left}) - (${fa.left})) + -58.3333%), calc(-1 * ((${fb.top}) - (${fa.top})) + -33.3333%)) scale(1.666667)`);
  });
});

describe('spec 1.23: the move across renders', () => {
  const a = place({ forest: at(0.15, 0.2), mountain: at(0.65, 0.2) });
  const b = place({ island: at(0.05, 0.25), forest: at(0.4, 0.2), mountain: at(0.7, 0.2) });
  const c = place({ island: at(0.05, 0.25), forest: at(0.4, 0.2), mountain: at(0.7, 0.2), swamp: at(0.2, 0.1) });
  const d = (key: string, p: CameraSide['place'], source: HalfArt['source'] = 'half'): CameraDrawn => ({ key, art: { ...ART, source }, place: p });

  it('the first paint never moves; a stage step (the same base) never moves; another base with a map starts a move', () => {
    let st = cameraStep(CAMERA_IDLE, d('A', a), 1200);
    expect(st.run).toBeNull();
    st = cameraStep(st, d('A', a), 1200);
    expect(st.run).toBeNull();
    st = cameraStep(st, d('B', b), 1200);
    expect(st.run).toMatchObject({ id: 1, from: 'A', to: 'B', phase: 'start' });
    expect(cameraMark(st.run!.map)).toBe('0.600,0.350,0.200');
    // A stage step inside the new place while it runs: the same move.
    const same = cameraStep(st, d('B', b), 1200);
    expect(same.run).toBe(st.run);
  });

  it('refused, reduced motion (ms 0 or the flag), or another shape: no move', () => {
    const st = cameraStep(CAMERA_IDLE, d('A', a), 1200);
    expect(cameraStep(st, d('B', b), 0).run).toBeNull();
    expect(cameraStep(st, d('B', b), 1200, true).run).toBeNull();
    expect(cameraStep(st, d('B', b, 'phone'), 1200).run).toBeNull();
    expect(cameraStep(st, d('X', place({ island: at(0.3, 0.2) })), 1200).run).toBeNull();
  });

  it('a change while a move runs is plain and lets the move finish', () => {
    let st = cameraStep(cameraStep(CAMERA_IDLE, d('A', a), 1200), d('B', b), 1200);
    const run = st.run;
    st = cameraStep(st, d('C', c), 1200);
    expect(st.run).toBe(run);
    expect(st.drawn!.key).toBe('C');
  });

  it('a change straight back mid-move (A -> B -> A) is held until the move ends, then a plain cross-fade from B at rest', () => {
    let st = cameraStep(cameraStep(CAMERA_IDLE, d('A', a), 1200), d('B', b), 1200);
    const run = st.run!;
    expect(run).toMatchObject({ from: 'A', to: 'B' });
    // Back to A while it runs: B stays drawn, the move runs on untouched.
    st = cameraStep(st, d('A', a), 1200);
    expect(st.drawn!.key).toBe('B');
    expect(st.run).toBe(run);
    expect(st.plain).toBe(true);
    // Rendered again before the end (the same wish): still held.
    st = cameraStep(st, d('A', a), 1200);
    expect([st.drawn!.key, st.run]).toEqual(['B', run]);
    // The move ends: then A is drawn, with no move (a plain cross-fade), and the next change may move again.
    st = cameraStep(cameraEnd(st), d('A', a), 1200);
    expect([st.drawn!.key, st.run, st.plain]).toEqual(['A', null, false]);
    expect(cameraStep(st, d('B', b), 1200).run).toMatchObject({ from: 'A', to: 'B' });
    // Back to B again before the end (A -> B -> A -> B): B is drawn as it was, the move unchanged, nothing held.
    let st2 = cameraStep(cameraStep(CAMERA_IDLE, d('A', a), 1200), d('B', b), 1200);
    const run2 = st2.run;
    st2 = cameraStep(cameraStep(st2, d('A', a), 1200), d('B', b), 1200);
    expect([st2.drawn!.key, st2.run, st2.plain]).toEqual(['B', run2, false]);
  });
});

describe('spec 1.23 over the live pack (places-v9, the quality pass with v7’s horizons: v7’s boards painted again, every place in the geography’s order)', () => {
  const P = validatePlaces(JSON.parse(readFileSync(new URL('./testdata/places-v9.places.json', import.meta.url), 'utf8')), `${FORGECOACH_PLACES_URL}places.json`).places!;
  const of = (lands: Biome[]) => P.places[GEOGRAPHY.filter((b) => lands.includes(b)).join('+')]!;
  const bySlug = (slug: string) => Object.values(P.places).find((p) => p!.slug === slug)!;
  const step = (from: string, to: string, phone = false) => placeCamera({ place: bySlug(from), phone }, { place: bySlug(to), phone });

  it('of the 75 one-land steps (one colour more), all 75 move (3 with a shared land left untracked, all into Istanbul) and none is refused, at both shapes', () => {
    for (const phone of [false, true]) {
      const tally: Record<string, number> = {};
      const partial: string[] = [];
      const refused: string[] = [];
      let n = 0;
      for (let m = 1; m < 32; m++)
        for (const extra of GEOGRAPHY) {
          const set = GEOGRAPHY.filter((_, i) => m & (1 << i));
          if (set.includes(extra)) continue;
          const [a, b] = [of(set), of([...set, extra])];
          const c = placeCamera({ place: a, phone }, { place: b, phone });
          const k = isCamera(c) ? 'move' : c.refused;
          tally[k] = (tally[k] ?? 0) + 1;
          if (isCamera(c) && c.untracked.length) partial.push(`${a.slug}->${b.slug}`);
          if (!isCamera(c)) refused.push(`${a.slug}->${b.slug}`);
          n++;
        }
      expect(n).toBe(75);
      // places-v4 and places-v7 refused one, Valley of Mexico → Santorini, at s 0.498; places-v5's and v6's boxes gave 0.516.
      // places-v9's pieces (v8's, cut again from the new paintings) give 0.504: it moves, just above the limit.
      expect(tally).toEqual({ move: 75 });
      expect(refused).toEqual([]);
      // places-v5 left 12 untracked, each a step into Cape Town, Zanzibar, Kathmandu (then one land out of order) or
      // Istanbul. On places-v6 those three are in order, and only Istanbul's stacked island and swamp (both from the left
      // edge, the swamp's centre left of the island's) still flip: the three four-land places that hold both. So on v7 and v9.
      expect(partial).toEqual(['zanzibar->istanbul', 'cartagena->istanbul', 'sabah->istanbul']);
    }
  });

  it('links in one order move on every shared land: Cusco → Sicily, Lisbon → Sicily, Angkor → Cambodia, Kyoto → Cambodia, Venice → Lisbon, Araucanía → Hawaii, Tahiti → Hawaii', () => {
    const marks: [string, string, string][] = [
      ['cusco', 'sicily', '0.653,0.358,0.154'],
      ['lisbon', 'sicily', '0.729,-0.014,0.138'],
      ['angkor', 'cambodia', '1.569,-0.320,-0.458'],
      ['kyoto', 'cambodia', '0.614,0.364,0.109'],
      ['venice', 'lisbon', '0.578,-0.056,0.233'],
      ['araucania', 'hawaii', '0.821,0.306,-0.185'],
      ['tahiti', 'hawaii', '0.775,-0.061,-0.150'],
    ];
    for (const [a, b, mark] of marks) {
      const m = map(step(a, b));
      expect(cameraMark(m), `${a} -> ${b}`).toBe(mark);
      expect(m.untracked, `${a} -> ${b}`).toEqual([]);
    }
    // The phone base's own horizons: Cusco → Sicily 0.166, Araucanía → Hawaii -0.065.
    expect(cameraMark(map(step('cusco', 'sicily', true)))).toBe('0.653,0.358,0.166');
    expect(cameraMark(map(step('araucania', 'hawaii', true)))).toBe('0.821,0.306,-0.065');
  });

  it('the three places rolled into order track every shared land: Sicily → Cape Town, Kolkata → Zanzibar, Alexandria → Zanzibar, Tenochtitlan → Kathmandu', () => {
    // On places-v5 each left one land to cross-fade: Cape Town's mountain, Zanzibar's swamp and island, Kathmandu's mountain.
    // places-v6 re-cut them into order; places-v7 rolled them again from the boards before the repaint; places-v9 paints
    // those boards again, still in order.
    const marks: [string, string, Biome[], string, string][] = [
      ['sicily', 'cape-town', ['island', 'plains', 'mountain'], '1.138,-0.132,-0.097', '1.138,-0.132,-0.086'],
      ['kolkata', 'zanzibar', ['island', 'swamp', 'forest'], '1.103,-0.093,-0.054', '1.103,-0.093,-0.054'],
      ['alexandria', 'zanzibar', ['island', 'swamp', 'plains'], '0.796,0.006,0.079', '0.796,0.006,0.092'],
      ['tenochtitlan', 'kathmandu', ['swamp', 'plains', 'mountain'], '1.125,-0.101,-0.019', '1.125,-0.101,-0.039'],
    ];
    for (const [a, b, shared, desk, phone] of marks) {
      const m = map(step(a, b));
      expect([m.shared, m.untracked], `${a} -> ${b}`).toEqual([shared, []]);
      expect(cameraMark(m), `${a} -> ${b}`).toBe(desk);
      expect(cameraMark(map(step(a, b, true))), `${a} -> ${b} (phone)`).toBe(phone);
    }
  });

  it('Istanbul’s stacked island and swamp: Zanzibar → Istanbul moves on its island, plains and forest, its swamp cross-fades', () => {
    const m = map(step('zanzibar', 'istanbul'));
    expect([m.shared, m.untracked]).toEqual([['island', 'plains', 'forest'], ['swamp']]);
    expect(cameraMark(m)).toBe('0.759,0.105,0.162');
    expect(cameraMark(map(step('zanzibar', 'istanbul', true)))).toBe('0.759,0.105,0.147');
  });

  it('Valley of Mexico → Santorini, refused on places-v4 and places-v7 (s 0.498), moved on places-v5 and places-v6 (s 0.516), moves on places-v9 (as on v8) just above the limit: s 0.504', () => {
    // The mountain's box (the union of its six pieces) is 0.7523 of the frame wide in Valley of Mexico and 0.3793 in
    // Santorini (v7, as v4: 0.7375 and 0.3676; v5 and v6: 0.7336 and 0.3785); a homeland's one land, no other subset to try.
    // The rule is unchanged ([CAMERA_MIN_SCALE, CAMERA_MAX_SCALE]); its refusal is held on hand-made boxes above.
    const P9 = (slug: string, land: Biome) => placeLandBox(bySlug(slug), land, false)!;
    expect(P9('valley-of-mexico', 'mountain').w).toBeCloseTo(0.7523, 4);
    expect(P9('santorini', 'mountain').w).toBeCloseTo(0.3793, 4);
    const m = map(step('valley-of-mexico', 'santorini'));
    expect([m.shared, m.untracked]).toEqual([['mountain'], []]);
    expect(m.s).toBeGreaterThan(CAMERA_MIN_SCALE);
    expect(cameraMark(m)).toBe('0.504,0.541,0.263');
    expect(cameraMark(map(step('valley-of-mexico', 'santorini', true)))).toBe('0.504,0.541,0.262');
  });
});
