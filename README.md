# Composer MIDI controller

A web app for composing chords, melodies and grooves in a guided way, and printing them to the
Teenage Engineering OP-XY. The design lives in [docs/](docs/), starting with
[the brief](docs/00-brief.md). [The build plan](docs/08-build-plan.md) says where the code stands.
What we found out about each genre, with sources, is in [genre research](docs/09-genre-research/README.md), and about the OP-XY's sync and FL Studio in [device and DAW research](docs/10-device-and-daw-research.md).

**Try it:** https://swekkiekekkie.github.io/composer_midi_controller/ (Firefox, Chrome or Edge).

## Running it

```bash
pnpm install
```

```bash
pnpm dev
```

Then open http://localhost:5310 in Firefox.

## Checks

```bash
pnpm test
```

```bash
pnpm e2e
```

`pnpm test` runs the engine's unit tests. `pnpm e2e` runs the scenario tests in Firefox, silently, and saves a
screenshot per step in `e2e/screenshots/`.

The app and the scenario tests use port 5310. To run the scenario tests next to a server you're using:

```bash
PORT=5320 pnpm e2e
```
