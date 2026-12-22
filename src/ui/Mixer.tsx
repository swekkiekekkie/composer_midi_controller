/**
 * The mixer (07, Flow 7, D81): the lower half of the Song tab. One vertical channel strip per lane, side by side,
 * with a fader and an M and an S. Only the level so far.
 *
 * The fader is the lane's own volume (`Lane.volume`, the same action and the same double-click reset as the
 * slider in the lane's header on the Scene tab), so the two always agree. M and S here are for *listening*:
 * they work over the whole song, are not saved and not undone, and are not the scenes' own mute cells, which
 * are composition and are changed on the Scene tab. Like solo has always been, they are a transport switch
 * applied to what the scheduler hands out (transport.ts `listened`).
 */

import { clearListening, setListenMuted, setSolo, useTransport } from '../audio/transport';
import { isOpxyName, useOutputName } from '../audio/midi';
import { functionName } from '../engine/model/song';
import { useApp } from '../state/store';
import { LaneVolume } from './LaneHeader';

export function Mixer() {
  const lanes = useApp((s) => s.song.lanes);
  const solo = useTransport((s) => s.solo);
  const muted = useTransport((s) => s.listenMuted);
  const outputName = useOutputName();
  const opxy = isOpxyName(outputName ?? undefined);
  const midiOut = outputName !== null;
  const listening = muted.some((id) => lanes.some((l) => l.id === id)) || (solo !== null && lanes.some((l) => l.id === solo));

  return (
    <section className="mixer" aria-label="Mixer">
      <div className="mixer-head">
        <span>Mixer</span>
        <span className="mixer-hint">M and S here are for listening to the whole song: they are not saved. The scenes’ own mutes are on the Scene tab.</span>
        {listening && (
          <>
            <span className="mixer-listening" role="status">
              Listening: {solo !== null ? 'soloed' : `${muted.length} muted`}
            </span>
            <button className="mixer-clear" aria-label="Clear mute and solo" title="Hear every lane as the scenes say" onClick={clearListening}>
              Clear
            </button>
          </>
        )}
      </div>
      <div className="mixer-strips">
        {lanes.length === 0 && <p className="mixer-empty">No lanes yet. Add one on the Scene tab.</p>}
        {lanes.map((lane) => {
          const isMuted = muted.includes(lane.id);
          const isSolo = solo === lane.id;
          return (
            <div key={lane.id} className={`strip${isMuted || (solo !== null && !isSolo) ? ' quiet' : ''}`} data-lane={lane.name} role="group" aria-label={`${lane.name} channel`}>
              <LaneVolume lane={lane} browserOnly={midiOut && !opxy} opxy={opxy} vertical />
              <div className="strip-buttons">
                <button
                  className={`lane-mute${isMuted ? ' on' : ''}`}
                  aria-label={`Mute ${lane.name} in the mix`}
                  aria-pressed={isMuted}
                  title={isMuted ? 'Hear it again' : 'Mute it while you listen to the song. Not saved, and not part of the scenes.'}
                  onClick={() => setListenMuted(lane.id, !isMuted)}
                >
                  M
                </button>
                <button
                  className={`lane-solo${isSolo ? ' on' : ''}`}
                  aria-label={`Solo ${lane.name} in the mix`}
                  aria-pressed={isSolo}
                  title={isSolo ? 'Hear all the lanes again' : 'Hear only this lane while you listen. Not saved, and not part of the scenes.'}
                  onClick={() => setSolo(isSolo ? null : lane.id)}
                >
                  S
                </button>
              </div>
              <span className="strip-name" title={lane.name}>
                {lane.name}
              </span>
              <span className="strip-fn">{functionName(lane.function)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
