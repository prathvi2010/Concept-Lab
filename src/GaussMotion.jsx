import { useEffect, useRef, useState } from 'react';
import { gaussFlux, gaussNormalField } from './gaussPhysics';
import './GaussMotion.css';

const STEPS = [
  ['Charge at the centre', 'Centred', 'A +1 nC charge sits at the centre. Every arrow points outward and has the same length.', 0, 1],
  ['Move within the sphere', 'Still inside', 'The near side feels a stronger field. The charge is still enclosed, so the total flux stays at +112.9 N·m²/C.', .6, 1],
  ['Cross the surface', 'Outside', 'Watch the near-side arrows turn inward. The field still crosses the sphere, and inward and outward contributions sum to zero.', 1.55, 1],
  ['Expand the sphere', 'Expand surface', 'The charge stays put while the sphere grows around it. The total flux returns to +112.9 N·m²/C as soon as the charge is inside.', 1.55, 1.85],
];
const STEP_TIME = 6;
const TRANSITION = 2.4;
const TOTAL = STEPS.length * STEP_TIME;
const PROBE_ANGLE = 2 * Math.PI * 2 / 28;
const PROBE = [Math.cos(PROBE_ANGLE), Math.sin(PROBE_ANGLE), 0];
const OUT = '#80f9db';
const IN = '#ffc080';
const ANGLES = Array.from({ length: 28 }, (_, index) => index * Math.PI * 2 / 28);

function interpolate(start, end, fraction) {
  return start + (end - start) * fraction;
}

function number(value) {
  if (value === null) return 'Undefined';
  if (Math.abs(value) < .05) return '0.0';
  return (value > 0 ? '+' : '−') + Math.abs(value).toFixed(1);
}

function drawSection(canvas, setup) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  const scale = width / 5.9;
  const cx = width / 2;
  const cy = height / 2;
  const r = setup.radius * scale;
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  function line(x, y, tx, ty, color, weight = 2) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function circle(x, y, radius, fill, stroke, weight = 2) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  const glass = ctx.createRadialGradient(cx - .2 * r, cy - .2 * r, 0, cx, cy, r);
  glass.addColorStop(0, '#4132838a');
  glass.addColorStop(.8, '#27224a68');
  glass.addColorStop(1, '#7862d459');
  circle(cx, cy, r, glass, '#a99aff', 3);
  ctx.setLineDash([7, 10]);
  line(0, cy, width, cy, '#ad9fe74a');
  ctx.setLineDash([]);

  for (const angle of ANGLES) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const atProbe = angle === PROBE_ANGLE;
    const field = gaussNormalField([dx, dy, 0], setup);
    const x = cx + r * dx;
    const y = cy - r * dy;

    if (field !== null && Math.abs(field) > .05) {
      const dir = Math.sign(field);
      const length = scale * Math.min(.49, .105 * Math.log1p(Math.abs(field) / 2));
      const vx = dx * dir;
      const vy = -dy * dir;
      const endX = x + vx * length;
      const endY = y + vy * length;
      const color = field > 0 ? OUT : IN;
      const head = Math.min(10, length * .4);
      ctx.shadowBlur = atProbe ? 11 : 4;
      ctx.shadowColor = color;
      line(x, y, endX, endY, color, atProbe ? 4 : 2.6);
      line(endX, endY, endX - vx * head - vy * head * .6, endY - vy * head + vx * head * .6, color, 2.4);
      line(endX, endY, endX - vx * head + vy * head * .6, endY - vy * head - vx * head * .6, color, 2.4);
      ctx.shadowBlur = 0;
    }
    if (atProbe) circle(x, y, 7, '#f5eeff', '#211744', 3);
  }

  const x = cx + setup.firstX * scale;
  const charge = ctx.createRadialGradient(x - 6, cy - 8, 0, x, cy, 22);
  charge.addColorStop(0, '#fff6c9');
  charge.addColorStop(.6, '#ffad74');
  charge.addColorStop(1, '#f06d81');
  ctx.shadowBlur = 26;
  ctx.shadowColor = '#fc8290';
  circle(x, cy, 22, charge, '#ffe2bb');
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#331735';
  ctx.font = '800 30px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('+', x, cy);
}

export default function GaussMotion() {
  const canvas = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const running = playing && elapsed < TOTAL;
  const step = Math.min(Math.floor(elapsed / STEP_TIME), STEPS.length - 1);
  const [title, , detail, x, radius] = STEPS[step];
  const [, , , fromX, fromRadius] = STEPS[Math.max(0, step - 1)];
  const t = Math.min(1, (elapsed - step * STEP_TIME) / TRANSITION);
  const ease = t * t * (3 - 2 * t);
  const firstX = interpolate(fromX, x, ease);
  const surfaceRadius = interpolate(fromRadius, radius, ease);
  const setup = { first: 1, firstX, second: 0, secondX: 0, radius: surfaceRadius };
  const flux = gaussFlux(setup);
  const probe = gaussNormalField(PROBE, setup);

  useEffect(() => {
    if (!running) return;
    let frame;
    let previous;
    function advance(time) {
      if (previous !== undefined) {
        const dt = Math.min((time - previous) / 1000, .1);
        setElapsed(value => Math.min(TOTAL, value + dt));
      }
      previous = time;
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  useEffect(() => {
    drawSection(canvas.current, { first: 1, firstX, second: 0, secondX: 0, radius: surfaceRadius });
  }, [firstX, surfaceRadius]);

  function toggle() {
    if (elapsed === TOTAL) setElapsed(0);
    setPlaying(!running);
  }

  return (
    <section className="gauss-guide" aria-label="Visualize">
      <div className="gauss-guide-copy">
        <p className="gauss-step">Step {step + 1} of {STEPS.length}</p>
        <h2>{title}</h2>
        <p>{detail}</p>
      </div>
      <div className="gauss-guide-stage">
        <canvas ref={canvas} width={900} height={584} role="img"
          aria-label="Cross section of a spherical Gaussian surface with a moving positive point charge and normal field arrows" />
        <div className="gauss-key" aria-label="Diagram legend">
          <span><i className="gauss-key-out" /> Outward</span>
          <span><i className="gauss-key-in" /> Inward</span>
          <span><i className="gauss-key-probe" /> Probe</span>
        </div>
        <dl className="gauss-guide-values">
          <div><dt>Enclosed charge</dt><dd>{flux ? number(flux.enclosed) + ' nC' : 'On surface'}</dd></div>
          <div><dt>Net flux</dt><dd>{flux ? number(flux.net) + ' N·m²/C' : 'Undefined'}</dd></div>
          <div><dt>Probe normal field</dt><dd>{probe === null ? 'Undefined' : number(probe) + ' N/C'}</dd></div>
        </dl>
        <div className="gauss-transport">
          <button type="button" className="gauss-play" onClick={toggle}>{running ? 'Pause' : elapsed === TOTAL ? 'Replay' : 'Play'}</button>
          <input type="range" aria-label="Lesson timeline" aria-valuetext={Math.floor(elapsed) + ' seconds, ' + title}
            min="0" max={TOTAL} step=".1" value={elapsed}
            onChange={event => { setPlaying(false); setElapsed(Number(event.target.value)); }} />
          <span aria-hidden="true">{Math.floor(elapsed)} / {TOTAL} s</span>
        </div>
      </div>
      <ol className="gauss-guide-steps" aria-label="Lesson steps">
        {STEPS.map(([heading, label], index) => (
          <li key={heading}>
            <button type="button" aria-current={index === step ? 'step' : undefined}
              onClick={() => setElapsed(index * STEP_TIME + (running ? 0 : TRANSITION))}>
              <span aria-hidden="true">{index + 1}</span>{label}
            </button>
          </li>
        ))}
      </ol>
      <p className="gauss-guide-note">The arrows show the component of the electric field perpendicular to the surface. Their lengths use a compressed scale.</p>
    </section>
  );
}
