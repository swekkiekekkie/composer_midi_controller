import { describe, expect, it } from 'vitest';
import { setPatternLength } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { OPXY_MAX_PATTERN_STEPS, opxyRecordProblem } from './opxy';

const laneOf = (bars: number) => {
  const l = createLane(createSong(), 'bass', 4);
  return setPatternLength(l, bars);
};

describe('opxyRecordProblem', () => {
  it('allows 1 to 4 bars, 3 included', () => {
    for (const n of [1, 2, 3, 4]) expect(opxyRecordProblem(laneOf(n))).toBeNull();
    expect(OPXY_MAX_PATTERN_STEPS).toBe(64);
  });
  it('names the step count above 4 bars', () => {
    expect(opxyRecordProblem(laneOf(5))).toBe('5 bars is 80 steps. An OP-XY pattern holds at most 64 (4 bars). Make it 4 bars or shorter to record it.');
    expect(opxyRecordProblem(laneOf(16))).toContain('16 bars is 256 steps');
  });
  it('looks at the current pattern', () => {
    const l = laneOf(8);
    const second = { ...l.patterns[0]!, id: 'p2', lengthBars: 2 as const };
    const other = { ...l, patterns: [...l.patterns, second], currentPatternId: 'p2' };
    expect(opxyRecordProblem(l)).not.toBeNull();
    expect(opxyRecordProblem(other)).toBeNull();
  });
});
