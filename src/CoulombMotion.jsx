import { useEffect, useState } from 'react';
import { coulombForce, forceDirection } from './coulombPhysics';
import './CoulombMotion.css';

const STEPS = [
  {
    title: 'Like charges repel',
    label: 'Repel',
    detail: 'Two positive charges push away from each other. The arrows are equally long because each charge feels the same force magnitude.',
  },
  {
    title: 'Flip one charge',
    label: 'Attract',
    detail: 'Switch the right charge from +2 μC to −2 μC. Both arrows reverse, and both regain the same length. Only the direction changes.',
  },
  {
    title: 'Double the separation',
    label: 'Double distance',
    detail: 'The signs and charge sizes stay fixed. Watch the arrows shrink to one quarter of their original length as the distance reaches 2 m.',
  },
  {
    title: 'Triple the separation',
    label: 'Triple distance',
    detail: 'At three times the original distance, each force is one ninth as large. The charges still pull toward each other.',
  },
];

const STEP_SECONDS = 4.5;
const MOVE_SECONDS = 1.6;
const DURATION = STEP_SECONDS * STEPS.length;
const BASE_FORCE = coulombForce({ left: 2, right: 2, distance: 1 });

function smoothStep(value) {
  const t = Math.max(0, Math.min(value, 1));
  return t * t * (3 - 2 * t);
}

function chargeLabel(charge) {
  return charge > 0 ? '+' + charge : String(charge).replace('-', '−');
}

export function ChargeStage({ setup, signed, strength, spacing, animated = false }) {
  const { left, right, distance } = setup;
  const offset = distance * spacing / 2;
  const positions = [50 - offset, 50 + offset];
  const splitVectors = signed < 0 && strength * 48 > 2 * offset - 2;

  return (
    <div className="coulomb-stage" data-animated={animated || undefined}
      data-close={distance < .65 || undefined} data-split={splitVectors || undefined} role="img"
      aria-label={forceDirection(signed) + ' at ' + distance.toFixed(2) + ' metres. Left charge ' +
        chargeLabel(left) + ', right charge ' + chargeLabel(right) + ' microcoulombs.'}>
      <div className="coulomb-stage-grid" aria-hidden="true" />
      <div className="coulomb-stage-track" aria-hidden="true" />
      <div className="coulomb-stage-key" aria-hidden="true"><i /> Force on each charge</div>
      <div className="coulomb-stage-objects" aria-hidden="true">
        {[left, right].map((charge, index) => {
          const direction = (index === 0 ? -1 : 1) * Math.sign(signed);
          return (
            <div key={index} className="coulomb-stage-node" data-side={index === 0 ? 'left' : 'right'}
              data-charge={charge > 0 ? 'positive' : charge < 0 ? 'negative' : 'neutral'}
              style={{ '--node-x': positions[index] + '%' }}>
              <div className="coulomb-node-guide" />
              <div className="coulomb-node-disc"><span key={Math.sign(charge)}>{charge > 0 ? '+' : charge < 0 ? '−' : '0'}</span></div>
              <span className="coulomb-node-label">
                <span>{index === 0 ? 'q₁' : 'q₂'}</span><strong>{chargeLabel(charge)} μC</strong>
              </span>
              {direction !== 0 && strength > 0 && <i className="coulomb-vector" data-direction={direction < 0 ? 'left' : 'right'}
                style={{ width: (strength * 24) + '%' }} />}
            </div>
          );
        })}
        <div className="coulomb-stage-ruler" style={{ width: offset * 2 + '%' }} />
        <span className="coulomb-stage-distance">{distance.toFixed(2)} m</span>
      </div>
    </div>
  );
}

function guideFrame(elapsed) {
  const step = Math.min(Math.floor(elapsed / STEP_SECONDS), STEPS.length - 1);
  const localTime = elapsed - step * STEP_SECONDS;
  const travel = smoothStep(localTime / MOVE_SECONDS);
  const right = step === 0 || (step === 1 && localTime < MOVE_SECONDS / 2) ? 2 : -2;
  const distance = step < 2 ? 1 : step - 1 + travel;
  const setup = { left: 2, right, distance };
  const signed = coulombForce(setup);
  const fraction = Math.abs(signed) / BASE_FORCE;
  // During the sign flip, retract the old vectors before displaying the reversed pair.
  const reveal = step === 0 ? smoothStep(localTime / .9) : step === 1 ? Math.abs(2 * travel - 1) : 1;
  return { step, setup, signed, fraction, strength: fraction * reveal };
}

export default function CoulombMotion() {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const running = playing && elapsed < DURATION;
  const { step, setup, signed, fraction, strength } = guideFrame(elapsed);
  const timeLabel = Math.floor(elapsed) + ' / ' + DURATION + ' s';

  useEffect(() => {
    if (!running) return;
    let frame;
    let previousTime;

    function advance(time) {
      if (previousTime !== undefined) {
        const delta = Math.min((time - previousTime) / 1000, .1);
        setElapsed(value => Math.min(value + delta, DURATION));
      }
      previousTime = time;
      frame = requestAnimationFrame(advance);
    }

    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  function togglePlayback() {
    if (elapsed >= DURATION) setElapsed(0);
    setPlaying(!running);
  }

  function chooseStep(index) {
    // Start at the settled state when stepping through the lesson while paused.
    setElapsed(index * STEP_SECONDS + (running ? 0 : MOVE_SECONDS));
  }

  return (
    <section className="coulomb-guide" aria-label="Visualize">
      <div className="coulomb-guide-main">
        <ChargeStage setup={setup} signed={signed} strength={playing || elapsed > 0 ? strength : fraction} spacing={24} animated />
        <dl className="coulomb-guide-readouts">
          <div><dt>Interaction</dt><dd>{forceDirection(signed)}</dd></div>
          <div><dt>Force on each charge</dt><dd>{Math.abs(signed).toFixed(2)} <small>mN</small></dd></div>
          <div><dt>Force vs. at 1 m</dt><dd>{(fraction * 100).toFixed(fraction === 1 || fraction === .25 ? 0 : 1)}<small>%</small></dd></div>
        </dl>
        <div className="coulomb-playback">
          <button type="button" className="coulomb-play" onClick={togglePlayback}>
            <span aria-hidden="true">{running ? 'Ⅱ' : elapsed >= DURATION ? '↻' : '▶'}</span>
            {running ? 'Pause' : elapsed >= DURATION ? 'Replay' : 'Play'}
          </button>
          <label className="coulomb-timeline">
            <span className="coulomb-sr-only">Lesson timeline</span>
            <input type="range" min="0" max={DURATION} step=".01" value={elapsed}
              aria-valuetext={timeLabel + ', ' + STEPS[step].title}
              onChange={event => { setPlaying(false); setElapsed(Number(event.target.value)); }} />
          </label>
          <span className="coulomb-time">{timeLabel}</span>
        </div>
      </div>
      <div className="coulomb-story">
        <div className="coulomb-story-copy">
          <p className="coulomb-story-progress">Step {step + 1} of {STEPS.length}</p>
          <h2>{STEPS[step].title}</h2>
          <p>{STEPS[step].detail}</p>
        </div>
        <ol className="coulomb-story-steps" aria-label="Guided lesson steps">
          {STEPS.map(({ label }, index) => (
            <li key={label}>
              <button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => chooseStep(index)}>
                <span aria-hidden="true">{index + 1}</span>{label}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
