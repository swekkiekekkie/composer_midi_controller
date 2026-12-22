# Device and DAW research

What we found out about getting music out of the app and into other things: the OP-XY over MIDI sync,
and FL Studio, for your friends. Kept in full so it can be looked up again (D43). Every point says how
sure it is: **confirmed** (a source says so), **likely** (a forum post or a strong hint) or **unknown**.
Researched on 14 December 2026.

---

## OP-XY: MIDI clock and transport (D50)

**What went wrong in your try-out.** You armed recording (rec + play, so the OP-XY waits for a note or
for play), then pressed play in the app. The app sent no clock and no Start at that point, only notes.
So the app's first note started the OP-XY, which then ran at its own tempo, and the recording slid
apart from what the app played.

**What MIDI can do.** One side leads with **MIDI clock**: 24 pulses per quarter note, which set the
other side's tempo. **Start** and **Stop** messages start and stop the other side. Two sides can't both
lead the clock. Start and Stop can still come from either side, so the device's play button can start
the app.

| Question | Answer | How sure |
|---|---|---|
| Can the OP-XY follow incoming MIDI clock? | Yes. Firmware notes fix bugs "when synced to midi clock" and "when externally clocked" (1.2.5, 1.2.6), and clock is set to in, out or both in the MIDI settings | Confirmed that it exists. The setting's exact name isn't documented |
| Where is the setting? | COM, then M1 (system settings), the MIDI page: "how midi clock, notes and other midi messages are sent and received". Per device in COM, M3: clock, notes, other, timestamp and velocity can each be switched | Confirmed |
| Does it follow incoming Start and Stop? | Probably. 1.0.29 "relay incoming transport to other connected midi devices" means it reads incoming transport | Likely |
| Does it send clock, Start and Stop when it leads? | Yes, from the multi-out port set to MIDI ("clock, start, stop and reset will all be transmitted"), and over BLE since 1.0.29 | Confirmed for the multi-out port. Over USB it's unknown |
| Song position pointer | Not mentioned anywhere | Unknown. The app always starts from the top, so it isn't needed |
| Can MIDI select a track or pattern? | Not found. There are MIDI commands for scenes, start and stop | Unknown, probably not |
| Timing | Recent firmware fixes "tempo drift and jumps when synced to midi clock that arrives unevenly" (1.2.6). Use the latest firmware | Confirmed |

**What the app does now:** it leads. See [the decision](00-brief.md) D50 and Flow 9 in [07](07-ux-flows.md).

**To try on the device:**

1. Clock in on the OP-XY (COM, M1, MIDI: clock "in" or "both"), and the device enabled for clock in COM, M3.
2. Whether Start and Stop from the OP-XY reach the app over USB while it follows the app's clock.
3. Whether a recording made in sync lands on the steps, at quantise 0.

Sources: [OP-XY guide: com](https://teenage.engineering/guides/op-xy/com),
[OP-XY guide: how to](https://teenage.engineering/guides/op-xy/how-to),
[OP-XY firmware notes](https://teenage.engineering/downloads/op-xy),
[OP Forums: no MIDI out over multi output](https://op-forums.com/t/op-xy-no-midi-out-over-multi-output/28657),
[Elektronauts OP-XY user thread](https://www.elektronauts.com/t/op-xy-z-user-thread/224028/7358).

---

## FL Studio: copying a pattern (D51)

**Short answer: a web page can't put notes on the clipboard in a form FL Studio's Ctrl+V takes.** The
smoothest way needs a one-time setup in FL, after which it's one menu click per paste.

### FL's clipboard

- **Confirmed.** FL has two clipboards. Ctrl+C and Ctrl+V use FL's own, internal one. Separately, the piano
  roll has *Copy to MIDI clipboard* and *Paste from MIDI clipboard…* (Shift+Ctrl+V), which opens the Import
  MIDI Data dialog and works "from any sequencer that can copy to MIDI clipboard format".
  ([piano roll menu](https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/pianoroll_menu.htm))
- **Unknown.** No public source names the Windows clipboard format of either, or how it's laid out. One KVR
  user says Reaper is the only DAW that can paste FL's MIDI clipboard.
  ([KVR](https://www.kvraudio.com/forum/viewtopic.php?p=9151470))
- **Confirmed, but not for FL.** Microsoft defines formats called "Standard MIDI File" and "MIDI 2.0 Clip
  File" for its own tools, and says there has never been a common format.
  ([Microsoft MIDI clipboard formats](https://microsoft.github.io/MIDI/kb/midi-clipboard-formats/))

### What a browser can put on the clipboard

- **Confirmed.** Plain text, HTML and PNG images, in every browser.
  ([MDN: Clipboard.write](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write))
- **Confirmed.** Chrome can write "web custom formats", but never under the name you pick: on Windows they
  become "Web Custom Format0…" with a JSON map, on macOS `org.w3.web-custom-format.type-N`. A native app
  has to choose to read them, and FL doesn't.
  ([Chrome blog](https://developer.chrome.com/blog/web-custom-formats-for-the-async-clipboard-api),
  [explainer](https://github.com/w3c/editing/blob/gh-pages/docs/clipboard-pickling/explainer.md))
- **Likely.** Firefox doesn't have web custom formats at all.
- **So, confirmed:** no browser can write a clipboard format FL would recognise. Only a program installed
  on the computer could.

### Ways around it

| Way | What your friends need | How sure |
|---|---|---|
| **A piano roll script that pastes.** The app's Copy puts the notes on the clipboard as text. A small script for FL (a `.pyscript`, which FL runs from the piano roll's Scripts menu) reads it and adds the notes | Drop one file in FL's piano roll scripts folder, once. Then: Scripts, *Paste from the app* | Likely: such scripts add notes with `flp.score.addNote`. **Unknown** whether FL's Python can read the clipboard |
| **The same script, reading a file.** Copy downloads a fixed file, and the script reads the newest one from Downloads | The script, plus the browser saving without asking where | Likely: reading files from these scripts has been shown to work |
| **Drag out of the app** (Chrome only, `DownloadURL`). A handle you drag straight onto FL's piano roll or channel rack, which take dropped `.mid` files | Nothing | Confirmed that Chrome can drag a file out and that FL takes dropped `.mid` files. **Unknown** whether FL takes this kind of drop. Firefox can't do it ([bug 570164](https://bugzilla.mozilla.org/show_bug.cgi?id=570164)) |
| **Download a `.mid` file** and drag it from the browser's downloads list into FL | Nothing | Likely works everywhere. This is the fallback you don't like |
| **Play it into FL** over a virtual MIDI port (loopMIDI on Windows, IAC on macOS), then *Dump score log to selected pattern* | loopMIDI and FL's MIDI settings | Confirmed that it works. Slow (it plays in real time) |
| **A helper program** that writes FL's own clipboard format | An install, and a format nobody has documented | Not worth it, unless FL turns out to take "Standard MIDI File" |

Sources for the scripts: [FL piano roll scripting API](https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/pianoroll_scripting_api.htm),
[fl-studio-mcp](https://pypi.org/project/fl-studio-mcp), [calvinw/fl-studio-mcp](https://glama.ai/mcp/servers/calvinw/fl-studio-mcp).
For dragging: [web.dev: drag to download](https://web.dev/case-studies/box-dnd-download),
[DownloadURL explainer](https://microsoftedge.github.io/MSEdgeExplainers/DownloadURL/explainer.html),
[FL: importing MIDI](https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/automation_midiimport.htm).
No web tool was found that claims "copy to FL Studio".

### Tried (D59, D60)

Download and drag works in Firefox and Chrome. Chrome's drag-out lands on the desktop as a `.mid`, but FL refuses it, with an
in-memory address and with a `data:` one: FL doesn't take Chrome's virtual file. So the tile is gone.

### What you decided (D57)

Dragging is as good as pasting, so the first way to build is the drag out of Chrome and Edge, with a MIDI file download for every
browser (Flow 13 in [07](07-ux-flows.md)). Whether FL takes the drag is the one thing to try; the piano roll script is the
fallback.

### Three tests settle it

Someone with FL Studio, five minutes each:

1. In a piano roll script: does `import ctypes` work, so the script can read the clipboard? If yes, the first way
   works in every browser.
2. In Chrome: drag a `.mid` from a test page onto FL's piano roll and channel rack. If it lands, the drag needs no setup at all.
3. With a clipboard viewer (NirSoft InsideClipboard), *Copy to MIDI clipboard* in FL: which formats show? If one is
   "Standard MIDI File", a helper becomes thinkable.

## Recording length gate (long patterns, step 4)

The gate is 4 bars, 64 steps, at x1; the owner confirmed that a 3-bar (48-step) pattern records. Longer patterns can't be recorded into the OP-XY; playing the whole song live to it works at any length. Stretching a pattern (x2) and recording across scene switches are parked, not built. Not tested on a real OP-XY yet.
