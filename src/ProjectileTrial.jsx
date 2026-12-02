import { useEffect, useId, useState } from 'react';
import { projectileFlight, projectilePosition } from './projectileMath';

const SPEED = 20;
const GRAVITY = 9.81;
const DEFAULT_ANGLE = 35;
const AXIS_X = 48;
const AXIS_Y = 246;
const SCALE = 10;
const horizontal = [0, 10, 20, 30, 40];
const vertical = [0, 5, 10, 15, 20];
const distance = value => value.toFixed(2);
const flight = angle => projectileFlight(angle, SPEED, GRAVITY);

function trajectory({ range, maxHeight }) {
  return `M ${AXIS_X} ${AXIS_Y} Q ${AXIS_X + range * SCALE / 2} ${AXIS_Y - maxHeight * SCALE * 2} ${AXIS_X + range * SCALE} ${AXIS_Y}`;
}

function FlightGraph({ shown, previous, moving, position, preview }) {
  const id = useId();
  const x = AXIS_X + position.x * SCALE;
  const y = AXIS_Y - position.y * SCALE;
  const landing = AXIS_X + shown.range * SCALE;
  return (
    <svg className="flight-graph" viewBox="0 0 514 297" role="img" aria-labelledby={id}>
      <title id={id}>{preview ? 'Preview' : 'Launch'} at {shown.angle} degrees. {previous && `Dashed comparison at ${previous.angle} degrees.`}</title>
      <g className="flight-grid">
        {Array.from({ length: 23 }, (_, index) => (
          <path key={index} d={`M ${AXIS_X + index * 20} 28 V ${AXIS_Y}`} />
        ))}
        {Array.from({ length: 12 }, (_, index) => (
          <path key={index} d={`M ${AXIS_X} ${AXIS_Y - index * 20} H 488`} />
        ))}
      </g>
      <path className="flight-axis" d={`M ${AXIS_X} 28 V ${AXIS_Y} H 488`} />
      <g className="flight-ticks">
        {horizontal.map(value => (
          <text key={value} x={AXIS_X + value * SCALE} y="265" textAnchor="middle">{value}</text>
        ))}
        {vertical.slice(1).map(value => (
          <text key={value} x="37" y={AXIS_Y - value * SCALE + 4} textAnchor="end">{value}</text>
        ))}
        <text className="flight-axis-label" x="48" y="20">Height (m)</text>
        <text className="flight-axis-label" x="488" y="286" textAnchor="end">Distance (m)</text>
      </g>
      <path className="flight-current" d={trajectory(shown)} />
      {previous && <path className="flight-previous" d={trajectory(previous)} />}
      <circle className="flight-origin" cx={AXIS_X} cy={AXIS_Y} r="4" />
      <circle className="flight-landing" cx={landing} cy={AXIS_Y} r="5" />
      <circle className="flight-ball" cx={x} cy={y} r="7" />
      {!moving && (
        <text className="flight-angle-label" x={AXIS_X + 13} y={AXIS_Y - 11}>{shown.angle}°</text>
      )}
    </svg>
  );
}

export default function ProjectileTrial({ full = false, initialTrial, onComplete }) {
  const angleId = useId();
  const [angle, setAngle] = useState(initialTrial?.angle ?? DEFAULT_ANGLE);
  const [trial, setTrial] = useState(initialTrial ?? null);
  const [previousAngle, setPreviousAngle] = useState(initialTrial?.previousAngle);
  const [time, setTime] = useState(initialTrial ? flight(initialTrial.angle).flightTime : 0);
  const [running, setRunning] = useState(false);
  const shown = flight(trial?.angle ?? angle);
  const previous = previousAngle === undefined ? null : flight(previousAngle);
  const position = projectilePosition(shown, time);
  const duration = shown.flightTime;

  useEffect(() => {
    if (!running) return;
    let frame;
    let start;
    // Scale playback so even the highest launch finishes in a short, comparable interval.
    function advance(timestamp) {
      start ??= timestamp;
      const fraction = Math.min((timestamp - start) / 1250, 1);
      setTime(fraction * duration);
      if (fraction < 1) {
        frame = requestAnimationFrame(advance);
      } else {
        setRunning(false);
        onComplete?.(trial);
      }
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [duration, onComplete, running, trial]);

  function launch() {
    const nextTrial = { angle, previousAngle: trial?.angle };
    setPreviousAngle(nextTrial.previousAngle);
    setTrial(nextTrial);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTime(flight(angle).flightTime);
      onComplete?.(nextTrial);
    } else {
      setTime(0);
      setRunning(true);
    }
  }

  return (
    <section className="flight-card" aria-label="Projectile experiment">
      <div className="flight-head">
        <h2>{full ? 'Projectile experiment' : 'Projectile simulator'}</h2>
        <span className="flight-speed">{SPEED} m/s fixed speed</span>
      </div>
      <div className="flight-paper">
        <FlightGraph shown={shown} previous={previous} moving={running} position={position} preview={!trial} />
      </div>
      <div className="flight-legend">
        <span><i aria-hidden="true" /> {trial ? `Current · ${trial.angle}°` : 'Trajectory preview'}</span>
        {previous && <span><i className="legend-dash" aria-hidden="true" /> Previous · {previous.angle}° · {distance(previous.range)} m</span>}
      </div>
      <div className="flight-controls">
        <div className="flight-slider">
          <label htmlFor={angleId}>Launch angle</label>
          <output htmlFor={angleId} aria-live="off">{angle}°</output>
          <input id={angleId} type="range" min="5" max="85" step="1" value={angle}
            aria-valuetext={`${angle} degrees`} onChange={event => setAngle(Number(event.target.value))} />
        </div>
        <button className="notebook-button flight-launch" type="button" onClick={launch} disabled={running}>
          <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M4 2.5 13 8l-9 5.5z" /></svg>
          {running ? 'Launching' : 'Launch'}
        </button>
        <div className="flight-distance">
          <span>{running ? 'Distance so far' : 'Distance'}</span>
          <strong data-distance={trial ? distance(position.x) : undefined}>{trial ? `${distance(position.x)} m` : '— m'}</strong>
        </div>
      </div>
      <div role="status" className="notebook-sr">
        {trial && !running ? `At ${trial.angle} degrees the ball landed ${distance(shown.range)} metres away.` : ''}
      </div>
      {full && (
        <dl className="flight-measurements">
          <div><dt>Current height</dt><dd>{distance(position.y)} m</dd></div>
          <div><dt>Peak height</dt><dd>{trial ? `${distance(shown.maxHeight)} m` : '— m'}</dd></div>
          <div><dt>Elapsed time</dt><dd>{time.toFixed(2)} s</dd></div>
        </dl>
      )}
    </section>
  );
}
