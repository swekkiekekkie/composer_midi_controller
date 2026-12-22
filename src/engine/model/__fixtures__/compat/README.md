# Compatibility corpus: songs saved by the build live on GitHub Pages

Made with the OLD code (commit fd68643, the deployed build; save format `version: 4`), never edited by hand.

- `rand-NNN.json` (28 kept of 110 generated): a seeded random sequence of the real store/model operations
  (setLens over every genre, addLane of every function, the Ideas engine, note edits, chord spans and reading
  overrides, pattern length/double/clone/new/delete, scenes copy/select/remove, setCell incl. rests (null),
  lane mute, tempo/swing extremes, sound families and legacy sound names, soundSettings, kit maps, unicode and
  very long names, songs with no lanes, hidden notes past the pattern end).
- `hand-*.json` (11): hand-written version 1, 2, 3 and 4 saves (loopBars, lock flags, "Pattern 1" names,
  dangling scene cells, extremes, junk settings, missing fields).
- Each file: `{ text, events }`. `text` is the exact save string the old `serializeSong` wrote (or the hand-made
  JSON). `events` is what the OLD engine played per scene (old `selectScene` + `eventsInWindow` over 16 bars):
  `l` lane, `p` pitch, `v` velocity, `t` tick, `d` duration.
- `compat.test.ts` (one folder up) checks all of it against the current code.

## Regenerate
In a checkout of fd68643 (`git worktree add --detach /tmp/old fd68643 && cd /tmp/old && pnpm install`), copy
`gen/gen.test.ts.txt` and `gen/hand.test.ts.txt` to `src/cg/*.test.ts` and run
`CG_OUT=<dir> npx vitest run src/cg`. Then copy a subset into this folder.
