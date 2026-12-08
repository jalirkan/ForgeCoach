/*
 * ForgeCoach — ambience/places-v9.test.ts
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Spec 1.22: `testdata/places-v9.places.json` is the places-v9 tag's
 * `places.json` byte for byte (2026-12-01, the quality pass: the 31 places,
 * sites, stages and layout of v7, every board of every place painted again at
 * 1920x600 from its v7 board, the concept untouched, and every phone canvas's
 * sky and ground bands painted again and fitted to the picture; each base's
 * `horizon` and `subjectBand`, desktop and phone, carried over from places-v7,
 * since the board frames a picture by them and the layout is v7's -- places-v8,
 * the same pictures with those two re-measured from the new paint, was
 * published and never pinned -- pictures at
 * two refs, places-v9-p1 (20 places) and places-v9-p2 (11), absolute URLs;
 * every phone base 1.82:1, 2560 × 1408, the desktop base 320 px down it, most
 * phone pieces the desktop piece files at their phone boxes), hash-pinned as the scenes and
 * pairs files are. A full parse: every colour set has its place, every land six
 * stages with a piece at both shapes, and the only null pieces are the five
 * homelands' stage 1 (their base is stage 1). Nothing here touches the network.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Biome } from './model.ts';
import { GEOGRAPHY } from './pairs.ts';
import { FORGECOACH_PLACES_URL } from './prefs.ts';
import { fetchPlaces, MAX_PLACES_MANIFEST_BYTES, placeFor, placesBytesByRef, validatePlaces } from './places.ts';

const bytes = readFileSync(new URL('./testdata/places-v9.places.json', import.meta.url));
const MANIFEST = `${FORGECOACH_PLACES_URL}places.json`;
const r = validatePlaces(JSON.parse(bytes.toString('utf8')), MANIFEST);
const PLACES = r.places!;

describe('places-v9, the tagged file', () => {
  it('is the tag’s file byte for byte (hash-pinned)', () => {
    expect(bytes.length).toBe(214605);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe('10f0007effbe68f64f1f35ef9b39d2b2114a301812e342d6fa973c60b37d5dee');
    expect(bytes.length).toBeLessThan(MAX_PLACES_MANIFEST_BYTES);
  });

  it('validates clean: 31 places, one for every set of colours, spec 1.22', () => {
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
    expect(PLACES).toMatchObject({ spec: '1.22', name: 'places-v9' });
    const keys = Object.keys(PLACES.places);
    expect(keys).toHaveLength(31);
    for (let m = 1; m < 32; m++) expect(keys).toContain(GEOGRAPHY.filter((_, i) => m & (1 << i)).join('+'));
    expect(PLACES.places['island+swamp+plains+mountain']).toMatchObject({ slug: 'cartagena', name: 'Cartagena de Indias' });
    expect(PLACES.places['island+swamp+plains+forest+mountain']).toMatchObject({ slug: 'istanbul', name: 'Istanbul' });
    expect(new Set(Object.values(PLACES.places).map((p) => p!.slug)).size).toBe(31);
  });

  it('carries places-v7’s horizon and subject band (the layout is v7’s): Hawaii, Cartagena and Cusco as on v7', () => {
    // places-v8 re-measured them from the new paint (Hawaii's horizon 0.5961); v9 keeps v7's numbers, desktop and phone.
    const at = (slug: string) => Object.values(PLACES.places).find((p) => p!.slug === slug)!.half;
    expect(at('hawaii').horizon).toBe(0.3501);
    expect(at('cusco').horizon).toBe(0.6213);
    expect(at('cusco').phone.horizon).toBe(0.5803);
    expect(at('sicily').horizon).toBe(0.5595);
    expect(at('cartagena').subjectBand).toEqual([0.05, 0.581]);
    expect(at('cartagena').horizon).toBe(0.4805);
    expect(at('cartagena').phone.subjectBand).toEqual([0.2557, 0.5574]);
    expect(at('cartagena').phone.horizon).toBe(0.5003);
  });

  it('every land has six stages with a piece at both shapes; the only nulls are the homelands’ stage 1, at both shapes', () => {
    const nulls: string[] = [];
    for (const p of Object.values(PLACES.places)) {
      expect(Object.keys(p!.layers).sort()).toEqual([...p!.lands].sort());
      // Shape-agnostic (places-v2 and v3 changed the phone base's shape and reuse the desktop piece files for its phone
      // pieces): each base declares its own pixel size, and every file lies in the place's own folder.
      for (const b of [p!.half, p!.half.phone]) {
        expect(b.width).toBeGreaterThanOrEqual(64);
        expect(b.height).toBeGreaterThanOrEqual(64);
        expect(b.src).toContain(`/places/${p!.slug}/`);
      }
      expect(p!.half.phone.src).not.toBe(p!.half.src);
      for (const land of p!.lands) {
        const stages = p!.layers[land as Biome]!;
        expect(stages).toHaveLength(6);
        stages.forEach((st, i) => {
          for (const shape of ['half', 'phone'] as const) {
            const pc = st[shape];
            if (!pc) {
              nulls.push(`${p!.key}/${land}${i + 1}/${shape}`);
              continue;
            }
            expect(pc.src).toContain(`/places/${p!.slug}/`);
            if (shape === 'half') expect(pc.src).toMatch(new RegExp(`/${land}-${i + 1}\\.webp$`));
            expect(pc.x + pc.w).toBeLessThanOrEqual(1.001);
            expect(pc.y + pc.h).toBeLessThanOrEqual(1.001);
          }
        });
      }
    }
    expect(nulls.sort()).toEqual(GEOGRAPHY.flatMap((b) => [`${b}/${b}1/half`, `${b}/${b}1/phone`]).sort());
  });

  it('the phone shape: every phone base 2560 × 1408 (1.82:1); the phone pieces are the desktop files at their phone boxes but 66 with a file of their own (v7: 41, v6: 52, v5: 54)', () => {
    let own = 0;
    for (const p of Object.values(PLACES.places)) {
      expect([p!.half.width, p!.half.height]).toEqual([2560, 800]);
      expect([p!.half.phone.width, p!.half.phone.height]).toEqual([2560, 1408]);
      for (const stages of Object.values(p!.layers)) for (const st of stages!) if (st.half && st.phone && st.phone.src !== st.half.src) own++;
    }
    expect(own).toBe(66);
    // A shared phone piece is its desktop box moved 320 px down the 1408 px phone base (to the file's rounding).
    const c = PLACES.places['island+swamp+plains+mountain']!.layers.island![0]!;
    expect(c.phone!.src).toBe(c.half!.src);
    expect(Math.abs(c.phone!.y - (320 + c.half!.y * 800) / 1408)).toBeLessThan(0.0006);
    expect(Math.abs(c.phone!.h - (c.half!.h * 800) / 1408)).toBeLessThan(0.0006);
  });

  it('every state of every colour set has its place composed (16,806 states)', () => {
    let n = 0;
    for (let m = 1; m < 32; m++) {
      const set = GEOGRAPHY.filter((_, i) => m & (1 << i));
      for (let code = 0; code < 6 ** set.length; code++) {
        const st = set.map((biome, i) => ({ biome, stage: (Math.floor(code / 6 ** i) % 6) + 1 }));
        const c = placeFor(PLACES, st)!;
        expect(c.place.key).toBe(set.join('+'));
        expect(c.lands.every((l) => l.piece === c.place.layers[l.biome]![l.stage - 1])).toBe(true);
        n++;
      }
    }
    expect(n).toBe(16806);
  });

  it('declares its files in two refs, places-v9-p1 (20 places) and places-v9-p2 (11), each under jsDelivr’s 50 MB (40,768,390 bytes, 38.9 MB, and 22,930,234 bytes, 21.9 MB)', () => {
    const refs = placesBytesByRef(PLACES);
    expect([...refs.keys()]).toEqual(['places-v9-p1', 'places-v9-p2']);
    const byRef = (ref: string) => Object.values(PLACES.places).filter((p) => p!.ref === ref).map((p) => p!.slug);
    expect(byRef('places-v9-p1')).toHaveLength(20);
    expect(byRef('places-v9-p2')).toEqual(['hawaii', 'cambodia', 'tenochtitlan', 'java', 'machu-picchu', 'zanzibar', 'cartagena', 'sabah', 'cape-town', 'kathmandu', 'istanbul']);
    // Every file a place names lies at its own ref.
    for (const p of Object.values(PLACES.places)) {
      expect(p!.half.src).toContain(`@${p!.ref}/`);
      for (const stages of Object.values(p!.layers)) for (const st of stages!) for (const pc of [st.half, st.phone]) if (pc) expect(pc.src).toContain(`@${p!.ref}/`);
    }
    expect(refs.get('places-v9-p1')).toBe(40768390);
    expect(refs.get('places-v9-p2')).toBe(22930234);
    for (const b of refs.values()) expect(b).toBeLessThan(45 * 1024 * 1024);
  });

  it('fetchPlaces reads it', async () => {
    const got = await fetchPlaces(FORGECOACH_PLACES_URL, { fetch: async () => ({ ok: true, status: 200, text: async () => bytes.toString('utf8') }) });
    expect(got.errors).toEqual([]);
    expect(Object.keys(got.places!.places)).toHaveLength(31);
  });
});
