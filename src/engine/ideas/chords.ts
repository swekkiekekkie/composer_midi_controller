/**
 * Ideas for a chords lane. Rhythm ideas keep the pitches (P2): each stab takes the notes of the
 * nearest earlier stab on the same chord, so voicings you shaped survive. Empty bars get chords to
 * start from.
 */

import { strength, type Hit } from '../generators/rhythm';
import { velocityOf } from '../lenses/drums';
import { enterChord, fromChordRef } from '../model/chords';
import { clipRanges, rangeAt } from '../model/ranges';
import { TICKS_PER_BEAT, TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, patternTicks, type ChordSpan, type Lane, type Note } from '../model/types';
import { chordPitchClasses, formatChord, getQuality, type Chord } from '../theory/chord';
import { formatNote, mod12, parseNoteName, pitchClassOf, transposeSpelled, type Midi } from '../theory/pitch';
import type { Key } from '../theory/key';
import { voiceChord } from '../voicing/voicing';
import type { Vamp } from '../lenses/types';
import { againstIdeas, idea, lensFamilies, origin, otherLanes, type Context } from './build';
import { chordRuns, placeholderChord } from './pitches';
import { comingSpan, hitsInScope, notesInScope, replaceInScope, touchesScope, type NewNote } from './scope';
import type { Idea, IdeaFamily } from './types';

const STAB_VELOCITY = 96;

interface Stab {
  start: Tick;
  notes: Note[];
}

function stabsIn(notes: Note[]): Stab[] {
  const stabs = new Map<Tick, Note[]>();
  for (const n of [...notes].sort((a, b) => a.start - b.start || a.pitch - b.pitch)) stabs.set(n.start, [...(stabs.get(n.start) ?? []), n]);
  return [...stabs].map(([start, stab]) => ({ start, notes: stab }));
}

/**
 * The chord span a stab belongs to: the one it starts in, or the next one when it's a push: just
 * ahead of a change, and made of the next chord's notes rather than this one's (R1).
 */
function spanOfStab(stab: Stab, spans: ChordSpan[], length: Tick): ChordSpan | undefined {
  const own = spans.find((s) => s.start <= stab.start && stab.start < s.end);
  const next = comingSpan(spans, stab.start, length);
  if (!next) return own;
  const inside = (s: ChordSpan | undefined) => {
    if (!s) return 0;
    const tones = chordPitchClasses(fromChordRef(s.chord));
    return stab.notes.filter((n) => tones.has(mod12(n.pitch))).length;
  };
  return inside(next) > inside(own) ? next : own;
}

function applyRhythm(ctx: Context, all: Hit[]): Lane {
  const pattern = currentPattern(ctx.lane);
  const spans = pattern.chordSpans;
  const length = patternTicks(pattern);
  const source = stabsIn(ctx.scope.noteIds ? notesInScope(ctx.lane, ctx.scope) : pattern.notes).map((stab) => ({ ...stab, span: spanOfStab(stab, spans, length) }));
  let previous: Midi[] = [];
  const added: NewNote[] = [];
  for (const hit of hitsInScope(all, ctx.scope)) {
    const start = hit.step * TICKS_PER_STEP;
    const span = (hit.early && comingSpan(spans, start, length)) || spans.find((s) => s.start <= start && start < s.end);
    const same = source.filter((s) => s.span === span);
    const stab = same.filter((s) => s.start <= start).at(-1) ?? same[0];
    const chord = span ? fromChordRef(span.chord) : placeholderChord(ctx.song);
    const pitches = stab ? stab.notes.map((n) => n.pitch) : voiceChord(chord, { texture: ctx.lens.texture, previous });
    previous = pitches;
    for (const pitch of pitches) added.push({ pitch, start, duration: hit.length * TICKS_PER_STEP, velocity: velocityOf(hit, STAB_VELOCITY) });
  }
  return replaceInScope(ctx.lane, ctx.scope, added, true);
}

/** Fewer, held and pushed versions of the rhythm that's there. */
function ownRhythm(ctx: Context): IdeaFamily[] {
  const stabs = stabsIn(notesInScope(ctx.lane, ctx.scope));
  if (stabs.length === 0) return [];
  const spans = currentPattern(ctx.lane).chordSpans;
  const keep = (chosen: Stab[], duration?: (stab: Stab) => Tick) =>
    replaceInScope(
      ctx.lane,
      ctx.scope,
      chosen.flatMap((s) => s.notes.map(({ pitch, start, duration: d, velocity }) => ({ pitch, start, velocity, duration: duration ? duration(s) : d }))),
    );

  const simpler: Idea[] = [];
  // One held block per chord: a new one wherever the notes or the typed chord change.
  const shape = (s: Stab) => `${spanOfStab(s, spans, patternTicks(currentPattern(ctx.lane)))?.id ?? ''}:${s.notes.map((n) => mod12(n.pitch)).sort((a, b) => a - b).join()}`;
  const held = replaceInScope(
    ctx.lane,
    ctx.scope,
    ctx.scope.ranges.flatMap((range) => {
      const inside = stabs.filter((s) => rangeAt([range], s.start));
      const changes = inside.filter((s, i) => i === 0 || shape(s) !== shape(inside[i - 1]!));
      return changes.flatMap((s, i) => {
        const from = i === 0 ? range.start : s.start;
        const rings = (n: Note) => Math.max(range.end, n.start + n.duration);
        return s.notes.map((n) => ({ pitch: n.pitch, velocity: n.velocity, start: from, duration: (changes[i + 1]?.start ?? rings(n)) - from }));
      });
    }),
  );
  simpler.push(idea(ctx, { id: 'own:held', name: 'Held', hint: 'One long chord until the next one, as when you type it.', lane: held }));
  if (stabs.length > 2) {
    const ranked = [...stabs].sort((a, b) => strength(b.start / TICKS_PER_STEP) - strength(a.start / TICKS_PER_STEP) || a.start - b.start);
    const strong = new Set(ranked.slice(0, Math.ceil(stabs.length / 2)));
    simpler.push(idea(ctx, { id: 'own:fewer', name: 'Half as many', hint: 'Keeps the stabs on the strongest beats and drops the rest.', lane: keep(stabs.filter((s) => strong.has(s))) }));
  }
  const lengths = new Set(stabs.flatMap((s) => s.notes.map((n) => n.duration)));
  if (Math.max(...lengths) > TICKS_PER_STEP)
    simpler.push(idea(ctx, { id: 'own:short', name: 'Shorter stabs', hint: 'The same rhythm, each chord cut to a 16th.', lane: keep(stabs, () => TICKS_PER_STEP) }));

  const push = (id: string, name: string, steps: number, hint: string): Idea => {
    const shift = steps * TICKS_PER_STEP;
    // Not the first one of a stretch: it would land before what you selected.
    const arrivals = stabs.filter((s, i) => i > 0 && rangeAt(ctx.scope.ranges, s.start - shift) && s.start % TICKS_PER_BEAT === 0 && shape(s) !== shape(stabs[i - 1]!));
    const moved = stabs.flatMap((s): NewNote[] => {
      const arrives = arrivals.includes(s);
      const coming = arrivals.find((a) => a.start > s.start && a.start - shift < s.start + Math.max(...s.notes.map((n) => n.duration)));
      const start = arrives ? s.start - shift : s.start;
      const limit = coming ? coming.start - shift - start : Infinity;
      if (limit <= 0) return []; // the push lands on it
      return s.notes.map((n) => ({ pitch: n.pitch, velocity: n.velocity, start, duration: Math.min(limit, n.duration + (arrives ? shift : 0)) }));
    });
    const lane = replaceInScope(ctx.lane, ctx.scope, moved);
    return idea(ctx, { id, name, hint, lane, ...(arrivals.length === 0 ? { unavailable: 'No chord changes on a beat in what you selected.' } : {}) });
  };
  const pushes = [
    push('push:16', 'A 16th early', 1, 'Each new chord lands just before its beat, so the change pulls forward.'),
    push('push:8', 'An 8th early', 2, 'Each new chord lands half a beat ahead: a stronger push.'),
  ];
  return [
    { id: 'push', name: 'Push into the next chord', ideas: pushes },
    { id: 'simpler', name: 'Simplify', ideas: simpler },
  ];
}

function withOthers(ctx: Context): IdeaFamily {
  const ideas: Idea[] = [];
  const apply = (hits: Hit[]) => applyRhythm(ctx, hits);
  const maxLength = ctx.lens.stabSteps;
  for (const other of otherLanes(ctx)) {
    if (other.function === 'drums') {
      ideas.push(
        ...againstIdeas(ctx, other, { id: 'answer', name: `Answer the clap of ${other.name}`, hint: 'A stab half a beat after every clap or snare.', mode: 'answer', rows: ['clap', 'snare'], maxLength }, apply),
        ...againstIdeas(ctx, other, { id: 'fill', name: `Between the kicks of ${other.name}`, hint: 'One stab in each gap the kick leaves.', mode: 'fill', rows: ['kick'], maxLength }, apply),
      );
    } else {
      ideas.push(
        ...againstIdeas(ctx, other, { id: 'fill', name: `Fill the gaps of ${other.name}`, hint: `One stab wherever ${other.name} leaves room.`, mode: 'fill', maxLength }, apply),
        ...againstIdeas(ctx, other, { id: 'double', name: `Together with ${other.name}`, hint: `Stabs on exactly the notes of ${other.name}.`, mode: 'double', maxLength }, apply),
      );
    }
  }
  return { id: 'others', name: 'With the other lanes', ideas };
}

/** Letters and semitones above the tonic for a scale degree like "b3". */
const DEGREE: Record<string, [letters: number, semitones: number]> = {
  '1': [0, 0], b2: [1, 1], '2': [1, 2], b3: [2, 3], '3': [2, 4], '4': [3, 5], '#4': [3, 6], '5': [4, 7], b6: [5, 8], '6': [5, 9], b7: [6, 10], '7': [6, 11],
};

/** A vamp's chords in a key, as chord and length in ticks. */
export function vampChords(vamp: Vamp, key: Key): { chord: Chord; ticks: Tick }[] {
  return vamp.chords.map(([degree, qualityId, beats]) => {
    const [letters, semitones] = DEGREE[degree]!;
    return { chord: { root: transposeSpelled(key.tonic, letters, semitones), quality: getQuality(qualityId) }, ticks: beats * TICKS_PER_BEAT };
  });
}

const voicingAt = (lane: Lane, tick: Tick) => currentPattern(lane).notes.filter((n) => n.start === tick).map((n) => n.pitch).sort((a, b) => a - b);

/** The first chord's exact shape moved by `semitones`, up or down, whichever is nearer. */
function slideTo(lane: Lane, start: Tick, end: Tick, shape: Midi[], semitones: number): Lane {
  const shift = semitones > 6 ? semitones - 12 : semitones;
  return replaceInScope(lane, { ranges: [{ start, end }] }, shape.map((pitch) => ({ pitch: pitch + shift, start, duration: end - start, velocity: STAB_VELOCITY })));
}

/** The key to start in: the song's, or a common one for the mode. */
function startKey(ctx: Context, vamp: Vamp): Key {
  if (ctx.song.key) return { tonic: ctx.song.key.tonic, mode: vamp.mode };
  return { tonic: parseNoteName(vamp.mode === 'minor' ? 'A' : 'C')!.note, mode: vamp.mode };
}

/** Chords for bars with nothing in them. */
function starts(ctx: Context): IdeaFamily[] {
  const pattern = currentPattern(ctx.lane);
  if (notesInScope(ctx.lane, ctx.scope).length > 0 || pattern.chordSpans.some((s) => touchesScope(ctx.scope, s.start, s.end))) return [];
  const { ranges } = ctx.scope;
  const start = ranges[0]!.start;
  const end = ranges.at(-1)!.end;
  const texture = ctx.lens.texture;
  const families: IdeaFamily[] = [];

  const heard = chordRuns(ctx.song, ctx.lane.id).filter((r) => touchesScope(ctx.scope, r.start, r.end));
  if (heard.length > 0) {
    let lane = ctx.lane;
    for (const run of heard) for (const r of clipRanges(ranges, run.start, run.end)) lane = enterChord(lane, r.start, r.end, run.chord, texture);
    const names = heard.map((r) => formatChord(r.chord));
    families.push({ id: 'heard', name: 'From what is playing', ideas: [idea(ctx, { id: 'heard:chords', name: names.slice(0, 4).join(' ') + (names.length > 4 ? ' …' : ''), hint: 'The chords your other lanes already imply, played out loud.', lane })] });
  }

  const ideas = ctx.lens.vamps
    .filter((v) => !ctx.song.key || v.mode === ctx.song.key.mode)
    .map((vamp) => {
      const key = startKey(ctx, vamp);
      const chords = vampChords(vamp, key);
      let lane = ctx.lane;
      let first: { shape: Midi[]; root: number } | undefined;
      for (let at = start, i = 0; at < end; i++) {
        const { chord, ticks } = chords[i % chords.length]!;
        const to = Math.min(end, at + ticks);
        for (const r of clipRanges(ranges, at, to)) {
          lane = enterChord(lane, r.start, r.end, chord, texture);
          if (!vamp.parallel) continue;
          first ??= { shape: voicingAt(lane, r.start), root: pitchClassOf(chord.root) };
          lane = slideTo(lane, r.start, r.end, first.shape, mod12(pitchClassOf(chord.root) - first.root));
        }
        at = to;
      }
      const symbols = chords.map((c) => formatChord(c.chord)).join(' ');
      const note = ctx.song.key ? '' : ` In ${formatNote(key.tonic)} ${key.mode}; set a key in the top bar for another.`;
      return idea(ctx, { id: `vamp:${vamp.id}`, name: vamp.name, hint: `${symbols}. ${vamp.hint}${note}`, lane, ...origin(vamp) });
    });
  families.push({ id: 'vamps', name: 'Chords to start from', ideas });
  return families;
}

export function chordIdeas(ctx: Context): IdeaFamily[] {
  const pattern = currentPattern(ctx.lane);
  const placeholder = notesInScope(ctx.lane, ctx.scope).length === 0 && !pattern.chordSpans.some((s) => touchesScope(ctx.scope, s.start, s.end)) && pattern.notes.length === 0;
  const apply = (hits: Hit[]) => applyRhythm(ctx, hits);
  const rhythms = [...lensFamilies(ctx, ctx.lens.chords, 'stabs', apply), withOthers(ctx)];
  if (placeholder) {
    const name = formatChord(placeholderChord(ctx.song));
    for (const f of rhythms) f.ideas = f.ideas.map((i) => ({ ...i, hint: `${i.hint} On a placeholder ${name} until you type a chord.` }));
  }
  return [...starts(ctx), ...rhythms, ...ownRhythm(ctx)];
}

