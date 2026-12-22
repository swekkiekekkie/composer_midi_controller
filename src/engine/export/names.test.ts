import { describe, expect, it } from 'vitest';
import { addLaneTo, renameScene } from '../model/scenes';
import { createLane, createSong } from '../model/song';
import { clean, exportFileName } from './names';
import { midiFileName } from './midiFile';

describe('file names', () => {
  it('clean keeps letters (also accented), digits, spaces, dashes and underscores', () => {
    expect(clean('  Dé/ep: house_2 - mix?!  ')).toBe('Déep house_2 - mix');
    expect(clean('???')).toBe('');
  });

  const lane = (name: string, song = createSong()) => ({ ...createLane(song, 'bass'), name });
  const make = (songName: string, sceneName: string, laneName: string) => {
    let song = createSong(songName);
    song = renameScene(song, song.currentSceneId, sceneName);
    return addLaneTo(song, lane(laneName, song));
  };

  it('song, scene and lane, extending each other', () => {
    const song = make('Groove', 'Drop', 'Bass');
    const scene = song.currentSceneId;
    expect(exportFileName(song, { kind: 'song' }, 'mp3')).toBe('Groove.mp3');
    expect(exportFileName(song, { kind: 'scene', sceneId: scene, loops: 2 }, 'wav')).toBe('Groove - Drop.wav');
    expect(exportFileName(song, { kind: 'lane', sceneId: scene, laneId: song.lanes[0]!.id, loops: 1 }, '.wav')).toBe('Groove - Drop - Bass.wav');
  });

  it('cleans each part, calls an empty song Untitled and leaves empty parts out', () => {
    const song = make('  ', 'Drop/Down!', '???');
    expect(exportFileName(song, { kind: 'song' }, 'mp3')).toBe('Untitled.mp3');
    expect(exportFileName(song, { kind: 'lane', sceneId: song.currentSceneId, laneId: song.lanes[0]!.id, loops: 1 }, 'mp3')).toBe('Untitled - DropDown.mp3');
    expect(exportFileName(song, { kind: 'scene', sceneId: 'gone', loops: 1 }, 'mp3')).toBe('Untitled.mp3');
  });

  it('the MIDI file name still uses the same rule', () => {
    const song = make('Gro:ove', 'Drop', 'Ba/ss');
    expect(midiFileName(song, song.lanes[0]!)).toMatch(/^Groove - Bass - .*\.mid$/);
  });
});
