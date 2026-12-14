import { beforeEach, describe, expect, it } from 'vitest';
import { serializeSong } from '../engine/model/serialize';
import { createLane, createSong } from '../engine/model/song';
import { Library, type KeyValue } from './library';
import { getLibrary, openStartupSong, setLibrary } from './persist';
import { deleteSong, duplicateSong, fileNameFor, loadFromFile, newSong, openSong } from './songs';
import { getAppStore, initAppStore } from './store';

class MemoryStorage implements KeyValue {
  data = new Map<string, string>();
  full = false;
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.full) throw new Error('QuotaExceededError');
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

describe('song library', () => {
  it('saves, lists most recent first, loads and removes songs', () => {
    let t = 1000;
    const library = new Library(new MemoryStorage(), () => t++);
    library.save('a', createSong('First'));
    library.save('b', { ...createSong('Second'), lensId: 'deep-house' });
    library.save('a', createSong('First, edited'));
    expect(library.list().map((e) => e.name)).toEqual(['First, edited', 'Second']);
    expect(library.list()[1]).toMatchObject({ lensId: 'deep-house', laneCount: 0 });
    expect(library.list()[0]!.createdAt).toBe(1000);
    expect(library.load('b')!.name).toBe('Second');
    library.remove('b');
    expect(library.list().map((e) => e.id)).toEqual(['a']);
    expect(library.load('b')).toBeNull();
  });

  it('reports a failed save when storage is full or missing, and keeps working', () => {
    const storage = new MemoryStorage();
    const library = new Library(storage);
    storage.full = true;
    expect(library.save('a', createSong())).toBe(false);
    expect(library.list()).toEqual([]);
    const none = new Library(null);
    expect(none.save('a', createSong())).toBe(false);
    expect(none.list()).toEqual([]);
    expect(none.load('a')).toBeNull();
  });

  it('lists the later save first when two land in the same millisecond', () => {
    const library = new Library(new MemoryStorage(), () => 5);
    library.save('a', createSong('A'));
    library.save('b', createSong('B'));
    expect(library.list().map((e) => e.name)).toEqual(['B', 'A']);
    library.save('a', createSong('A'));
    expect(library.list().map((e) => e.name)).toEqual(['A', 'B']);
  });

  it('picks free names', () => {
    const library = new Library(new MemoryStorage());
    expect(library.freeName()).toBe('Untitled');
    library.save('a', createSong('Untitled'));
    library.save('b', createSong('Untitled 2'));
    expect(library.freeName()).toBe('Untitled 3');
  });
});

describe('song actions', () => {
  let storage: MemoryStorage;
  beforeEach(() => {
    storage = new MemoryStorage();
    setLibrary(new Library(storage));
  });

  function start() {
    const { id, song } = openStartupSong();
    initAppStore(song, id);
    return id;
  }

  it('brings in the song saved before the library existed', () => {
    const old = { ...createSong(), lanes: [createLane(createSong(), 'bass')] };
    storage.setItem('composer.song.v1', serializeSong(old));
    start();
    expect(getAppStore().getState().song.lanes).toHaveLength(1);
    expect(getLibrary().list()).toHaveLength(1);
  });

  it('reopens the song that was open last', () => {
    start();
    newSong();
    const second = getAppStore().getState().songId;
    expect(start()).toBe(second);
  });

  it('starts a new song without losing the old one, and opens the old one again', () => {
    const first = start();
    getAppStore().getState().addLane('chords');
    getLibrary().save(first, getAppStore().getState().song);
    newSong();
    expect(getAppStore().getState().song).toMatchObject({ name: 'Untitled 2', lanes: [] });
    expect(getLibrary().list()).toHaveLength(2);
    expect(openSong(first)).toBe(true);
    expect(getAppStore().getState().song.lanes).toHaveLength(1);
    expect(getAppStore().getState().history).toEqual({ past: [], future: [] });
  });

  it('never overwrites a song that cannot be read', () => {
    const first = start();
    storage.setItem(`composer.songs.${first}`, '{"broken"');
    expect(openSong('missing')).toBe(false);
    const id = start();
    expect(id).not.toBe(first);
    expect(storage.getItem(`composer.songs.${first}`)).toBe('{"broken"');
  });

  it('duplicates and deletes songs; deleting the open song opens another', () => {
    const first = start();
    getAppStore().getState().renameSong('Groove');
    getLibrary().save(first, getAppStore().getState().song); // what autosave does in the app
    duplicateSong();
    expect(getAppStore().getState().song.name).toBe('Groove copy');
    const copy = getAppStore().getState().songId;
    deleteSong(copy);
    expect(getAppStore().getState().songId).toBe(first);
    expect(getAppStore().getState().song.name).toBe('Groove');
    deleteSong(first);
    expect(getLibrary().list()).toHaveLength(1);
    expect(getAppStore().getState().song.lanes).toEqual([]);
  });

  it('loads a song file as a new song, and refuses what is not a song', async () => {
    start();
    getAppStore().getState().renameSong('Untitled');
    const song = { ...createSong('Untitled'), tempo: 124 };
    expect(await loadFromFile(new File([serializeSong(song)], 'x.composer.json'))).toBeNull();
    expect(getAppStore().getState().song).toMatchObject({ tempo: 124, name: 'Untitled 2' });
    expect(getLibrary().list()).toHaveLength(2);
    expect(await loadFromFile(new File(['hello'], 'notes.txt'))).toMatch(/isn't a song file/);
    expect(getLibrary().list()).toHaveLength(2);
  });

  it('makes safe file names', () => {
    expect(fileNameFor(createSong('Deep / house: take 2?'))).toBe('Deep  house take 2.composer.json');
    expect(fileNameFor(createSong('***'))).toBe('Untitled.composer.json');
  });
});
