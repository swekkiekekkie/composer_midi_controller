/**
 * The moves on chords as families of ideas (M5): what you could do with the chord you selected.
 *
 * Moves that replace a chord or lead into the next one are about one chord. With several selected,
 * each is worked out for the last one where it fits, and says where. The others work on everything
 * you selected at once.
 */

import { guessKey, isSus } from '../analysis/roles';
import { fromChordRef, labelSpan, spanOfStab } from '../model/chords';
import { newId } from '../model/ids';
import { withPattern } from '../model/notes';
import { clipRanges, coversRange, rangeAt } from '../model/ranges';
import { TICKS_PER_BAR, TICKS_PER_BEAT, formatPosition, type Tick } from '../model/time';
import { currentPattern, patternTicks, type Lane, type Note } from '../model/types';
import { formatChord, type Chord } from '../theory/chord';
import { type Key } from '../theory/key';
import { mod12, pitchClassOf } from '../theory/pitch';
import { degreeOf } from '../theory/degrees';
import { CHORD_MOVES, levelOf, waysTo, type ChordMove, type Placed, type Why } from '../moves/chords';
import { older, open, plainer, richer } from '../moves/colour';
import { gapsIn, laneChords, placesIn, replaceChords, type Place } from '../moves/place';
import { movedRoot, SPREADS, thicker, type Spread } from '../moves/spread';
import { idea, type Context } from './build';
import { inScope } from './scope';
import { sameNotes, type Idea, type IdeaFamily } from './types';

/** "Bar 4" or "Beat 2.3". */
const where = (tick: Tick) => (tick % TICKS_PER_BAR === 0 ? `Bar ${tick / TICKS_PER_BAR + 1}` : `Beat ${formatPosition(tick)}`);
const symbols = (chords: Chord[]) => chords.slice(0, 4).map(formatChord).join(' ') + (chords.length > 4 ? ' …' : '');

export function chordMoveIdeas(ctx: Context): IdeaFamily[] {
  if (ctx.scope.noteIds) return [spread(ctx)];
  const chords = laneChords(ctx.song, ctx.lane);
  if (chords.length === 0) return [];
  const places = placesIn(chords, ctx.scope.ranges);
  const key = ctx.song.key ?? guessKey(chords.map((c) => ({ chord: c.chord, ticks: c.end - c.start })));
  const families = [
    ...ways(ctx, chords),
    ...(places.length === 0 ? [] : [about(ctx, places, key, chords, 'swap', 'Play another chord here'), about(ctx, places, key, chords, 'lead', 'Lead into the next chord'), colour(ctx, places, key), spread(ctx), shape(ctx, places, chords), loop(ctx, chords, key)]),
  ];
  // What a genre does most comes first.
  const first = !ctx.song.lensId ? [] : ctx.lens.id.startsWith('jazz') ? ['way', 'lead', 'swap', 'colour', 'spread'] : new Set(chords.map((c) => pitchClassOf(c.chord.root))).size < 3 ? ['way', 'shape', 'colour', 'swap', 'spread', 'lead'] : ['way', 'swap', 'colour', 'shape', 'spread', 'lead'];
  const rank = (f: IdeaFamily) => (first.includes(f.id) ? first.indexOf(f.id) : first.length);
  return families.sort((a, b) => rank(a) - rank(b));
}

/** One chord replaced, or led out of. */
function about(ctx: Context, places: Place[], key: Key | null, chords: Placed[], family: ChordMove['family'], name: string): IdeaFamily {
  const level = levelOf(chords.map((c) => c.chord));
  const moves = CHORD_MOVES.filter((m) => m.family === family).sort((a, b) => a.adventure - b.adventure);
  const ideas = moves.flatMap((move): Idea[] => {
    for (const place of [...places].reverse()) {
      const options = move.options({ ...place, key, level });
      if (options.length === 0) continue;
      const prefix = places.length > 1 ? `In ${where(place.at.start).toLowerCase()}, on ${formatChord(place.at.chord)}` : '';
      return options.map((o) =>
        idea(ctx, { id: `${family}:${o.id}`, name: o.name, hint: prefix ? `${prefix}. ${o.hint}` : o.hint, lane: move.id === 'inner-line' ? innerLine(ctx, o.chords) : replaceChords(ctx.lane, o.chords, ctx.lens.texture), why: o.why ?? move.why }),
      );
    }
    return [idea(ctx, { id: `${family}:${move.id}`, name: move.name, hint: move.why.why, lane: ctx.lane, unavailable: move.needs, why: move.why })];
  });
  return { id: family, name, ideas };
}

/** The chord stays as it is, and only one of its roots walks down, a semitone per chord. */
function innerLine(ctx: Context, chords: Placed[]): Lane {
  const at = { start: chords[0]!.start, end: chords.at(-1)!.end };
  let lane = replaceChords(ctx.lane, [{ ...at, chord: chords[0]!.chord }], ctx.lens.texture);
  chords.forEach((c, down) => {
    lane = startAgain(lane, c.start, c.end);
    lane = onStabs({ ...ctx, scope: { ranges: [c] } }, lane, (p, chord) => {
      const root = [...p].reverse().find((x) => mod12(x) === pitchClassOf(chord.root));
      return root === undefined ? p : p.map((x) => (x === root ? x - down : x)).sort((a, b) => a - b);
    });
  });
  return chords.reduce((l, c) => labelSpan(l, c.start, c.end, c.chord), lane);
}

/** Ways through empty bars to the chord after them, or another way than the chords you selected (H24). */
function ways(ctx: Context, chords: Placed[]): IdeaFamily[] {
  const length = patternTicks(currentPattern(ctx.lane));
  const after = (tick: Tick) => chords.find((c) => c.start >= tick) ?? chords[0]!;
  const gaps = gapsIn(ctx.lane, ctx.scope.ranges);
  const selected = ctx.scope.ranges;
  const whole = coversRange(selected, { start: 0, end: length });
  const empty = gaps.length > 0;
  // Rewriting what's there only makes sense for a stretch with something after it.
  const rewrite = !whole && selected.length === 1 && placesIn(chords, selected).length > 1;
  const stretches = empty ? gaps : rewrite ? [selected[0]!] : [];
  if (stretches.length === 0) return [];
  const level = levelOf(chords.map((c) => c.chord));
  const options = stretches.map((r) => waysTo(after(r.end).chord, r.start, r.end, level));
  const ideas = options[0]!.map((o) => {
    const lane = stretches.reduce((l, _, i) => {
      const same = options[i]!.find((x) => x.id === o.id);
      return same ? replaceChords(l, same.chords, ctx.lens.texture) : l;
    }, ctx.lane);
    return idea(ctx, { id: `way:${o.id}`, name: o.name, hint: o.hint, lane, why: o.why });
  });
  return [{ id: 'way', name: empty ? `Fill the empty ${stretches.some((r) => r.end - r.start < TICKS_PER_BAR) ? 'beats' : 'bars'}` : `Another way to ${formatChord(after(stretches[0]!.end).chord)}`, ideas }];
}

// ——— Colour ———

const COLOUR_WHY: Record<string, Why> = {
  richer: { why: 'It adds a note to the chord you have, from further up the same stack. What the chord does stays the same, only its colour gets deeper.', when: 'When chords sound like a children’s song. House, soul and jazz nearly always use at least four notes.', careful: 'A melody can rub against the new note.' },
  plainer: { why: 'It takes the top note off the stack. What’s left says more clearly which chord it is.', when: 'When it gets too sweet or too jazzy, or before a moment that should stand out.' },
  older: { why: 'A 6th where later music has a 7th. On a major chord it’s friendly and finished. On a minor one it’s darker.', when: 'For swing and older songs.' },
  open: { why: 'The 3rd decides whether a chord is happy or sad. Here it makes way for a neighbour, so nothing is decided.', when: 'For techno, for pads, and when a melody should do the telling.' },
};

function colour(ctx: Context, places: Place[], key: Key | null): IdeaFamily {
  const up = (chord: Chord, place: Place): Chord => richer(chord, place.next, key);
  const change = (id: string, name: string, hint: string, needs: string, to: (chord: Chord, place: Place) => Chord, fuller = false): Idea => {
    const changed = places.map((p) => ({ place: p, chord: to(p.at.chord, p) }));
    const usable = changed.filter((c) => formatChord(c.chord) !== formatChord(c.place.at.chord));
    let lane = usable.reduce((l, c) => replaceChords(l, [{ ...c.place.at, chord: c.chord }], ctx.lens.texture), ctx.lane);
    // With as many notes as before, the new colour may not fit in. Then it's one note more.
    if (fuller)
      lane = onStabs({ ...ctx, scope: { ranges: usable.map((c) => c.place.at) } }, lane, (p, chord) => {
        const colour = mod12(pitchClassOf(chord.root) + chord.quality.degrees.at(-1)!.semitones);
        return p.some((x) => mod12(x) === colour) ? p : thicker(p, chord, ctx.lens.texture, colour);
      });
    return idea(ctx, { id: `colour:${id}`, name: `${name}${usable.length === 1 ? `: ${formatChord(usable[0]!.chord)}` : ''}`, hint: usable.length > 1 ? `${symbols(changed.map((c) => c.chord))}. ${hint}` : hint, lane, why: COLOUR_WHY[id.replace('2', '')]!, ...(usable.length ? {} : { unavailable: needs }) });
  };
  return {
    id: 'colour',
    name: 'More or less colour',
    ideas: [
      change('richer', 'A bit richer', 'One more colour.', 'One more would be a note from outside the key, or there is none.', up, true),
      change('richer2', 'Much richer', 'Up to two more colours.', 'One more would be a note from outside the key, or there is none.', (c, p) => up(up(c, p), p), true),
      change('plainer', 'A bit plainer', 'One colour less.', 'These are as plain as they get.', (c) => plainer(c)),
      change('plainer2', 'Much plainer', 'Two colours less.', 'These are as plain as they get.', (c) => plainer(plainer(c))),
      change('older', 'Old-fashioned', 'With a 6th, as in swing.', 'Needs a major chord that doesn’t lead anywhere, or a minor one at home.', (c, p) => older(c, p.next, key)),
      change('open', 'Undecided', 'Not major and not minor.', 'Needs chords with a 3rd.', (c) => (isSus(c) ? c : open(c))),
    ],
  };
}

// ——— Spreading the notes ———

/**
 * Whether the stab at `start` belongs to what you selected. One that comes in early belongs to the
 * chord that's coming, so it goes with that one.
 */
function belongs(lane: Lane, scope: Context['scope'], start: Tick): boolean {
  const pattern = currentPattern(lane);
  const pitches = pattern.notes.filter((n) => n.start === start).map((n) => n.pitch);
  const own = pattern.chordSpans.find((s) => s.start <= start && start < s.end);
  const span = own && spanOfStab(start, pitches, pattern.chordSpans, patternTicks(pattern));
  return !!rangeAt(scope.ranges, span && span !== own ? span.start : start);
}

/** Change each stab in the scope on its own. The notes keep their rhythm, and their length and loudness from low to high. */
function onStabs(ctx: Context, lane: Lane, change: (pitches: number[], chord: Chord, around: { before: number[] | null; next: Chord | null }) => number[] | null): Lane {
  const pattern = currentPattern(lane);
  const length = patternTicks(pattern);
  const read = laneChords(ctx.song, lane);
  const chosen = (n: Note) => (ctx.scope.noteIds ? inScope(n, ctx.scope) : belongs(lane, ctx.scope, n.start));
  const starts = [...new Set(pattern.notes.filter((n) => n.start < length && chosen(n)).map((n) => n.start))].sort((a, b) => a - b);
  let before: number[] | null = null;
  const added: Note[] = [];
  const gone = new Set<string>();
  for (const start of starts) {
    const stab = pattern.notes.filter((n) => n.start === start && chosen(n)).sort((a, b) => a.pitch - b.pitch);
    const pitches = stab.map((n) => n.pitch);
    const span = spanOfStab(start, pitches, pattern.chordSpans, length);
    const chord = span ? fromChordRef(span.chord) : read.find((c) => c.start <= start && start < c.end)?.chord;
    const result: number[] | null = chord && pitches.length > 1 ? change(pitches, chord, { before, next: read[(read.findIndex((c) => c.start <= (span?.start ?? start) && (span?.start ?? start) < c.end) + 1) % read.length]?.chord ?? null }) : null;
    before = result ?? pitches;
    if (!result || result.join() === pitches.join()) continue;
    stab.forEach((n) => gone.add(n.id));
    result.forEach((pitch, i) => {
      const like = stab[Math.min(stab.length - 1, Math.round((i * (stab.length - 1)) / Math.max(1, result.length - 1)))]!;
      added.push({ ...like, id: newId('n'), pitch });
    });
  }
  return gone.size === 0 ? lane : withPattern(lane, (p) => ({ ...p, notes: [...p.notes.filter((n) => !gone.has(n.id)), ...added] }));
}

function spread(ctx: Context): IdeaFamily {
  const one = (s: Spread) => {
    const lane = onStabs(ctx, ctx.lane, (p, chord, around) => s.change(p, chord, ctx.lens.texture, around));
    const idle = sameNotes(currentPattern(lane).notes, currentPattern(ctx.lane).notes);
    return idea(ctx, { id: `spread:${s.id}`, name: s.name, hint: s.hint, lane, why: s.why, ...(idle ? { unavailable: s.needs } : {}) });
  };
  return { id: 'spread', name: 'Spread the notes differently', ideas: SPREADS.map(one) };
}

// ——— Moving the shape ———

const SHAPE_WHY: Why = {
  why: 'Every note moves by the same amount, so it’s the same sound at another height. In the early days of house this came from a sampler or a chord button: one recorded chord, played on different keys.',
  when: 'For house, techno and dub. Two heights are often enough for a whole track.',
  careful: 'Some notes will be outside the key. That’s the sound of it. Check the bass, which doesn’t move along.',
};
const BY = [-2, 3, 5, -5, 2, -3, -1, 1, 4, -4];

function shape(ctx: Context, places: Place[], chords: Placed[]): IdeaFamily {
  const place = places.at(-1)!;
  const { chord, start, end } = place.at;
  // One chord all the time, and all of it selected: the second half moves.
  const alone = chords.length === 1 && places.length === 1 && end - start === patternTicks(currentPattern(ctx.lane));
  const at = alone ? { start: start + (end - start) / 2, end } : { start, end };
  const prefix = alone || places.length > 1 ? `${where(at.start)}: ` : '';
  const move = (by: number): Idea => {
    const to = movedRoot(chord, by);
    const scope = { ranges: [at] };
    // A held chord first gets its own beginning here, and one after it.
    const own = startAgain(ctx.lane, at.start, at.end);
    const moves = new Set(currentPattern(own).notes.filter((n) => belongs(own, scope, n.start)).map((n) => n.id));
    const lane = labelSpan(withPattern(own, (p) => ({ ...p, notes: p.notes.map((n) => (moves.has(n.id) ? { ...n, pitch: n.pitch + by } : n)) })), at.start, at.end, to);
    return idea(ctx, { id: `shape:${by}`, name: `${by > 0 ? 'Up' : 'Down'} ${Math.abs(by)}: ${formatChord(to)}`, hint: `${prefix}the same shape, ${Math.abs(by)} ${Math.abs(by) === 1 ? 'semitone' : 'semitones'} ${by > 0 ? 'higher' : 'lower'}.`.replace(/^t/, 'T'), lane, why: SHAPE_WHY });
  };
  const ideas = BY.map(move);

  const roots = new Set(places.map((p) => pitchClassOf(p.at.chord.root)));
  const first = places[0]!;
  const notes = currentPattern(ctx.lane).notes;
  const firstStart = Math.min(...notes.filter((n) => n.start >= first.at.start && n.start < first.at.end && belongs(ctx.lane, { ranges: [first.at] }, n.start)).map((n) => n.start));
  const model = notes.filter((n) => n.start === firstStart).map((n) => n.pitch).sort((a, b) => a - b);
  let same = ctx.lane;
  if (roots.size > 1 && model.length > 1)
    for (const p of places.slice(1)) {
      const up = mod12(pitchClassOf(p.at.chord.root) - pitchClassOf(first.at.chord.root));
      const by = up > 6 ? up - 12 : up;
      const to = movedRoot(first.at.chord, up);
      same = replaceChords(same, [{ ...p.at, chord: to }], ctx.lens.texture);
      same = onStabs({ ...ctx, scope: { ranges: [p.at] } }, same, () => model.map((x) => x + by));
    }
  ideas.unshift(
    idea(ctx, {
      id: 'shape:all',
      name: 'One shape for all of them',
      hint: `The shape of ${formatChord(first.at.chord)}, moved to the root of each chord.`,
      lane: same,
      why: SHAPE_WHY,
      ...(roots.size > 1 && model.length > 1 ? {} : { unavailable: 'Select at least two different chords.' }),
    }),
  );
  return { id: 'shape', name: 'Move the shape', ideas };
}

/**
 * Held notes start again at both edges of [start, end), so you can change what's in between. Not a
 * stab that comes in early for the chord at that edge: it rings on.
 */
function startAgain(lane: Lane, start: Tick, end: Tick): Lane {
  const cut = (from: Lane, tick: Tick) =>
    withPattern(from, (p) => ({
      ...p,
      notes: p.notes.flatMap((n) => {
        const after = n.start + n.duration - tick;
        if (n.start >= tick || after < TICKS_PER_BEAT || belongs(from, { ranges: [{ start: tick, end: tick + 1 }] }, n.start)) return [n];
        return [{ ...n, duration: tick - n.start }, { ...n, id: newId('n'), start: tick, duration: after }];
      }),
    }));
  return cut(cut(lane, start), end);
}

// ——— The whole loop ———

const LOOP_WHY: Record<string, Why> = {
  rotate: { why: 'In a loop, the chord you start on counts as home. Start somewhere else and the same chords tell another story.', when: 'When you like the chords but not how the loop begins.' },
  stay: { why: 'Nothing happens in the harmony, so your ear goes to the rhythm and the sound.', when: 'For techno, deep house and funk. Keep it on a clone and use the full version later, as an arrival.' },
  faster: { why: 'The same chords, changing twice as often, so there’s more movement in the same time.', when: 'When the loop feels slow, and for the last time round.' },
  slower: { why: 'Each chord gets twice the time, so you can sink into it.', when: 'When it feels restless. Only the first half of your chords is left.' },
  backwards: { why: 'The same chords in the opposite order. What pulled forwards now lets go.', when: 'For a surprise that still belongs to the piece.' },
  bass: { why: 'One low note stays while the chords change above it. They get tense and loose again against something that doesn’t move.', when: 'For build-ups, techno and film music.', careful: 'A bass lane that plays the roots works against it. Give it the same note.' },
};

function loop(ctx: Context, chords: Placed[], key: Key | null): IdeaFamily {
  const pattern = currentPattern(ctx.lane);
  const length = patternTicks(pattern);
  const whole = coversRange(ctx.scope.ranges, { start: 0, end: length });
  const full = chords.reduce((sum, c) => sum + c.end - c.start, 0) === length;
  const needs = !whole ? 'Select the whole pattern for this.' : chords.length < 2 ? 'Needs at least two chords.' : !full ? 'Fill the empty bars first.' : null;
  const enter = (placed: Placed[]) => replaceChords(ctx.lane, placed, ctx.lens.texture);
  const make = (id: string, why: string, name: string, hint: string, placed: () => Placed[] | Lane, extra?: string | null): Idea => {
    const unavailable = needs ?? extra;
    const result = unavailable ? null : placed();
    return idea(ctx, { id: `loop:${id}`, name, hint, lane: !result ? ctx.lane : Array.isArray(result) ? enter(result) : result, why: LOOP_WHY[why]!, ...(unavailable ? { unavailable } : {}) });
  };
  const ideas: Idea[] = [];
  if (!needs)
    for (const c of chords.slice(1))
      ideas.push(
        make(`rotate:${c.start / TICKS_PER_BEAT}`, 'rotate', `Start on ${formatChord(c.chord)}`, 'The same chords in the same order, from another place in the loop.', () =>
          withPattern(ctx.lane, (p) => ({
            ...p,
            notes: p.notes.filter((n) => n.start < length).map((n) => ({ ...n, id: newId('n'), start: (n.start - c.start + length) % length })),
            chordSpans: p.chordSpans
              .flatMap((s) => clipRanges([{ start: 0, end: c.start }, { start: c.start, end: length }], s.start, s.end).map((r) => ({ ...s, id: newId('s'), start: (r.start - c.start + length) % length, end: ((r.start - c.start + length) % length) + r.end - r.start })))
              .sort((a, b) => a.start - b.start),
            readingOverrides: [],
          })),
        ),
      );
  const first = chords[0]!.chord;
  const second = chords[1]?.chord;
  const parts = Math.max(2, length / TICKS_PER_BAR);
  const halves = chords.every((c) => (c.end - c.start) % (2 * TICKS_PER_BEAT) === 0);
  ideas.push(
    make('one', 'stay', `Only ${formatChord(first)}`, 'One chord all the way through, in your rhythm.', () => [{ start: 0, end: length, chord: first }]),
    ...(second && (chords.length > 2 || needs) ? [make('two', 'stay', `Only ${symbols([first, second])}`, 'Back and forth between the first two.', () => Array.from({ length: parts }, (_, i) => ({ start: (i * length) / parts, end: ((i + 1) * length) / parts, chord: i % 2 ? second : first })))] : []),
    make('faster', 'faster', 'Change twice as fast', 'All chords in half the time, and then again.', () => [0, length / 2].flatMap((o) => chords.map((c) => ({ chord: c.chord, start: o + c.start / 2, end: o + c.end / 2 }))), halves ? null : 'Needs chords of at least 2 beats.'),
    make('slower', 'slower', 'Change half as often', 'The first half of your chords, each twice as long.', () => chords.flatMap((c) => (c.start * 2 >= length ? [] : [{ chord: c.chord, start: c.start * 2, end: Math.min(length, c.end * 2) }])), chords.filter((c) => c.start * 2 < length).length < 2 ? 'Then there would be only one chord left.' : null),
    make('backwards', 'backwards', 'Backwards', 'From the last chord to the first.', () => [...chords].reverse().map((c) => ({ chord: c.chord, start: length - c.end, end: length - c.start })), chords.length < 3 ? 'Needs at least three chords.' : null),
    make('bass', 'bass', 'One low note under all', 'Adds the home note below every chord, always the same one.', () => {
      const bass = key?.tonic ?? first.root;
      const lowest = Math.min(...pattern.notes.map((n) => n.pitch));
      const low = lowest - (mod12(lowest - pitchClassOf(bass)) || 12);
      const lane = onStabs(ctx, ctx.lane, (p) => [low, ...p]);
      return chords.reduce((l, c) => labelSpan(l, c.start, c.end, pitchClassOf(c.chord.root) === pitchClassOf(bass) ? { root: c.chord.root, quality: c.chord.quality } : { ...c.chord, bass: degreeOf(bass, '1') }), lane);
    }, Math.min(...pattern.notes.map((n) => n.pitch)) < 40 ? 'There’s no room below these chords.' : null),
  );
  return { id: 'loop', name: 'The whole loop', ideas };
}
