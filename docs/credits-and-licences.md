# Credits and licences

## MP3 encoding: LAME through `@breezystack/lamejs` (LGPL-3.0)

The app writes MP3 files with **`@breezystack/lamejs` 1.2.7**, a JavaScript port of the **LAME** MP3 encoder. It is free software under the **GNU Lesser General Public License, version 3** (the text is in [licenses/LGPL-3.0.txt](licenses/LGPL-3.0.txt), and the app serves the same file at `/licenses/LGPL-3.0.txt`).

- Library source: <https://github.com/shijinyu/lamejs> (the package's own repository). LAME: <https://lame.sourceforge.io/>.
- This app's source, so the whole thing can be rebuilt: <https://github.com/swekkiekekkie/composer_midi_controller> (public).
- The owner accepted the LGPL for this use (Turn 49).

How the app keeps to the licence's asks (design `12-feature-designs/mp3-export.md`, section 4):

1. The library is **not mixed into the app's own code**. It is loaded with a dynamic `import('@breezystack/lamejs')` inside a Web Worker (`src/audio/mp3/mp3.worker.ts`), and the build writes it as a file of its own (`assets/lamejs-<hash>.js`), only fetched when someone exports an MP3. Someone who rebuilds the app with another build of the library gets that: it is a one-line dependency in `package.json`.
2. The licence text and the attribution with the source link are shown in the app (**View options (⋯ at the top), Credits and licences**) and kept here.
3. The app's source is public, so the library, its version (`pnpm-lock.yaml`) and the way it is used can all be read.

This is not legal advice. MP3 patents have expired (the licensing programme ended in 2017). If the LGPL is ever unwanted, remove the MP3 format (WAV needs no library) or swap the encoder behind `encodeMp3` in `src/audio/mp3/`.
