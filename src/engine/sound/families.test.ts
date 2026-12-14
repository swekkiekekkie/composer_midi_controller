import { describe, expect, it } from 'vitest';
import { parseSong, serializeSong } from '../model/serialize';
import { createLane, createSong } from '../model/song';
import { controlsOf, familiesFor, renderKey, settingsOf } from './families';

describe('instrument families (P10)', () => {
  it('offers the families that suit a lane, those most at home first', () => {
    expect(familiesFor('chords')[0]!.id).toBe('epiano');
    expect(familiesFor('bass')[0]!.id).toBe('synthBass');
    expect(familiesFor('drums').map((f) => f.id)).toEqual(['kit']);
    expect(familiesFor('lead')[0]!.id).toBe('pluck');
  });

  it('every family has the seven shared controls', () => {
    expect(controlsOf('pads').map((c) => c.id)).toEqual(['brightness', 'length', 'attack', 'warmth', 'width', 'space', 'echo']);
  });

  it('fills in defaults and keeps settings within 0–100', () => {
    const s = settingsOf('pads', { brightness: 140, space: -3 });
    expect(s.brightness).toBe(100);
    expect(s.space).toBe(0);
    expect(s.attack).toBe(45); // the pad's own default: it swells in
    expect(settingsOf('stab', undefined).length).toBe(35);
  });

  it('renders again only for what changes how a sound is made', () => {
    expect(renderKey('stab', { brightness: 10 })).toBe(renderKey('stab', { brightness: 90 }));
    expect(renderKey('stab', { width: 10 })).not.toBe(renderKey('stab', { width: 90 }));
  });

  it('carries songs from before M7 over to families (FR-SN8)', () => {
    const song = { ...createSong(), lanes: [createLane(createSong(), 'chords'), createLane(createSong(), 'bass')] };
    const old = JSON.parse(serializeSong(song));
    old.lanes[0].sound = 'keys';
    old.lanes[1].sound = 'bass';
    old.lanes[1].soundSettings = { brightness: 30, warmth: 'loud', space: 400 };
    const back = parseSong(JSON.stringify(old))!;
    expect(back.lanes.map((l) => l.sound)).toEqual(['epiano', 'synthBass']);
    expect(back.lanes[1]!.soundSettings).toEqual({ brightness: 30 });
  });
});
