import { useEffect, useRef, useState } from 'react';
import './ProjectileVisualization.css';

const ANGLE = 45;
const SPEED = 25;
const GRAVITY = 9.81;
const RADIANS = (ANGLE * Math.PI) / 180;
const VX = SPEED * Math.cos(RADIANS);
const VY0 = SPEED * Math.sin(RADIANS);
const FLIGHT_TIME = (2 * VY0) / GRAVITY;
const RANGE = VX * FLIGHT_TIME;
const MAX_HEIGHT = (VY0 * VY0) / (2 * GRAVITY);
const PLOT = { left: 72, bottom: 266, width: 670, height: 192 };
const SCALE_X = PLOT.width / RANGE;
const SCALE_Y = PLOT.height / MAX_HEIGHT;

function getPosition(t) {
  const x = VX * t;
  const y = VY0 * t - 0.5 * GRAVITY * t * t;
  return { x: PLOT.left + x * SCALE_X, y: PLOT.bottom - y * SCALE_Y };
}

function makePath(points) {
  return points.map((point, index) =>
    `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`
  ).join(' ');
}

export default function ProjectileVisualization() {
  const [time, setTime] = useState(0);
  const timeRef = useRef(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;

    let frame;
    let previous = 0;
    const advance = (timestamp) => {
      if (!previous) previous = timestamp;
      const delta = (timestamp - previous) / 1000;
      previous = timestamp;

      const next = Math.min(timeRef.current + delta * 1.15, FLIGHT_TIME);
      timeRef.current = next;
      setTime(next);
      if (next >= FLIGHT_TIME) {
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(advance);
    };

    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  const elapsed = Math.min(time, FLIGHT_TIME);
  const projectile = getPosition(elapsed);
  const verticalVelocity = VY0 - GRAVITY * elapsed;
  const apexTime = VY0 / GRAVITY;
  const stepCount = Math.max(2, Math.ceil((elapsed / FLIGHT_TIME) * 80));
  const progressPath = makePath(Array.from({ length: stepCount + 1 }, (_, index) =>
    getPosition((elapsed * index) / stepCount)
  ));
  const fullPath = makePath(Array.from({ length: 81 }, (_, index) =>
    getPosition((FLIGHT_TIME * index) / 80)
  ));
  const atApex = Math.abs(elapsed - apexTime) < 0.16;
  const hasLanded = elapsed >= FLIGHT_TIME;
  const phase = hasLanded ? 'Landed' : atApex ? 'At the highest point' : elapsed < apexTime ? 'Rising' : 'Falling';
  const explanation = atApex
    ? 'At the top, vertical velocity reaches zero for an instant. Horizontal velocity keeps carrying the projectile forward.'
    : elapsed > apexTime
      ? 'Gravity has turned the vertical motion downward. The horizontal component remains unchanged.'
      : 'The projectile moves forward while gravity steadily reduces its upward velocity.';
  const vectorLength = 3;
  const horizontalEnd = { x: projectile.x + VX * vectorLength, y: projectile.y };
  const verticalEnd = { x: projectile.x, y: projectile.y - verticalVelocity * vectorLength };
  const gravityEnd = { x: projectile.x, y: projectile.y + 42 };

  function togglePlayback() {
    if (hasLanded) {
      timeRef.current = 0;
      setTime(0);
      setPlaying(true);
      return;
    }
    setPlaying((value) => !value);
  }

  function replay() {
    setPlaying(false);
    timeRef.current = 0;
    setTime(0);
  }
  return (
    <section className="visualize-lesson" aria-labelledby="visualize-title">
      <header className="visualize-heading">
        <div>
          <span className="visualize-eyebrow">VISUALIZE / GUIDED MOTION</span>
          <h2 id="visualize-title">See how a projectile moves</h2>
          <p>Follow one launch and watch horizontal motion and gravity work together.</p>
        </div>
        <span className="visualize-preset">45° launch · 25 m/s · no air resistance</span>
      </header>

      <div className="visualize-stage">
        <div className="visualize-stage-top">
          <span className="visualize-phase"><i />{phase}</span>
          <span>Gravity: {GRAVITY.toFixed(2)} m/s² downward</span>
        </div>
        <div className="visualize-graphic">
          <svg viewBox="0 0 800 330" role="img" aria-label={`Projectile is ${phase.toLowerCase()}; horizontal velocity stays constant while gravity changes vertical velocity`}>
            <defs>
              <linearGradient id="lessonTrail" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#38d9c1" />
              </linearGradient>
              <marker id="lessonArrowX" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#47d8c3" />
              </marker>
              <marker id="lessonArrowY" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#ffb454" />
              </marker>
              <filter id="lessonGlow" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            {[0, 1, 2, 3].map((index) => {
              const y = PLOT.bottom - (PLOT.height * index) / 3;
              return <line key={`h${index}`} x1={PLOT.left} y1={y} x2={PLOT.left + PLOT.width} y2={y} className="visualize-gridline" />;
            })}
            {[0, 1, 2, 3, 4].map((index) => {
              const x = PLOT.left + (PLOT.width * index) / 4;
              return <line key={`v${index}`} x1={x} y1="52" x2={x} y2={PLOT.bottom} className="visualize-gridline" />;
            })}
            <line x1={PLOT.left} y1={PLOT.bottom} x2={PLOT.left + PLOT.width} y2={PLOT.bottom} className="visualize-axis" />
            <path d={fullPath} className="visualize-path-guide" />
            <path d={progressPath} className="visualize-path-progress" />
            <circle cx={PLOT.left} cy={PLOT.bottom} r="5" className="visualize-landmark" />
            <circle cx={PLOT.left + PLOT.width} cy={PLOT.bottom} r="5" className="visualize-landmark landing" />
            <circle cx={getPosition(apexTime).x} cy={getPosition(apexTime).y} r="5" className="visualize-apex" />
            <text x={PLOT.left} y="293" className="visualize-axis-label">Launch</text>
            <text x={PLOT.left + PLOT.width} y="293" textAnchor="end" className="visualize-axis-label">Landing</text>
            <text x="407" y="322" textAnchor="middle" className="visualize-axis-title">Horizontal distance</text>
            <text x="18" y="78" className="visualize-axis-title" transform="rotate(-90 18 78)">Height</text>
            <text x={getPosition(apexTime).x} y={getPosition(apexTime).y - 14} textAnchor="middle" className="visualize-apex-label">APEX · Vy = 0</text>
            <line x1={projectile.x} y1={projectile.y} x2={horizontalEnd.x} y2={horizontalEnd.y} className="visualize-vector horizontal" markerEnd="url(#lessonArrowX)" />
            {Math.abs(verticalVelocity) > 0.4 && <line x1={projectile.x} y1={projectile.y} x2={verticalEnd.x} y2={verticalEnd.y} className="visualize-vector vertical" markerEnd="url(#lessonArrowY)" />}
            <line x1={projectile.x + 12} y1={projectile.y + 7} x2={gravityEnd.x + 12} y2={gravityEnd.y} className="visualize-vector gravity" markerEnd="url(#lessonArrowY)" />
            <text x={horizontalEnd.x + 7} y={horizontalEnd.y - 7} className="vector-label horizontal-label">Vx constant</text>
            {Math.abs(verticalVelocity) > 0.4 && <text x={verticalEnd.x + 8} y={verticalEnd.y + (verticalVelocity > 0 ? -4 : 14)} className="vector-label vertical-label">Vy {verticalVelocity > 0 ? 'up' : 'down'}</text>}
            <circle cx={projectile.x} cy={projectile.y} r="9" className="visualize-projectile" filter="url(#lessonGlow)" />
          </svg>
        </div>
        <div className="visualize-stage-bottom">
          <div className="visualize-legend"><span><i className="legend-x" />Horizontal velocity</span><span><i className="legend-y" />Vertical velocity / gravity</span></div>
          <div className="visualize-playback">
            <button type="button" onClick={togglePlayback} className="visualize-play-button">{playing ? 'Pause' : hasLanded ? 'Play again' : 'Play'}</button>
            <button type="button" onClick={replay} className="visualize-replay-button">Reset</button>
            <span>{elapsed.toFixed(1)} s / {FLIGHT_TIME.toFixed(1)} s</span>
          </div>
        </div>
      </div>

      <p className="visualize-explanation">{explanation}</p>

      <div className="visualize-concepts">
        <article className="visualize-concept horizontal-card">
          <span>01 / SIDEWAYS</span>
          <h3>Horizontal motion</h3>
          <p>No horizontal force acts in this ideal model, so horizontal velocity stays constant.</p>
          <strong>{VX.toFixed(1)} m/s <small>constant</small></strong>
        </article>
        <article className="visualize-concept vertical-card">
          <span>02 / UP AND DOWN</span>
          <h3>Vertical motion</h3>
          <p>Gravity slows the rise, makes vertical velocity zero at the top, then speeds the fall.</p>
          <strong>{verticalVelocity.toFixed(1)} m/s <small>vertical now</small></strong>
        </article>
        <article className="visualize-concept path-card">
          <span>03 / TOGETHER</span>
          <h3>A curved path</h3>
          <p>Combining steady sideways motion with changing vertical motion creates a parabola.</p>
          <strong>{elapsed.toFixed(1)} s <small>elapsed</small></strong>
        </article>
      </div>

      <div className="visualize-mode-note">
        <span>LEARNING MODE</span>
        <p>Use <b>Experiment</b> to change the launch conditions and compare measured results.</p>
      </div>
    </section>
  );
}