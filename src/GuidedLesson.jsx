import { useEffect, useState } from 'react';
import './GaussMotion.css';

// Keep the setup and the motion in the individual lab. This component owns lesson playback.
export default function GuidedLesson({ steps, renderFrame, note, stepSeconds = 6 }) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const total = steps.length * stepSeconds;
  const index = Math.min(steps.length - 1, Math.floor(time / stepSeconds));
  const localTime = time - index * stepSeconds;
  const running = playing && time < total;
  const [title, , detail] = steps[index];

  useEffect(() => {
    if (!running) return;
    let frame;
    let previous;
    function tick(now) {
      if (previous !== undefined) {
        const dt = Math.min((now - previous) / 1000, .1);
        setTime(value => Math.min(total, value + dt));
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, total]);

  function toggle() {
    if (time === total) setTime(0);
    setPlaying(!running);
  }

  return (
    <section className="gauss-guide" aria-label="Visualize">
      <div className="gauss-guide-copy">
        <p className="gauss-step">Step {index + 1} of {steps.length}</p>
        <h2>{title}</h2>
        <p>{detail}</p>
      </div>
      <div className="gauss-guide-stage">
        {renderFrame({ index, localTime, progress: Math.min(1, localTime / 2.4), time })}
        <div className="gauss-transport">
          <button type="button" className="gauss-play" onClick={toggle}>{running ? 'Pause' : time === total ? 'Replay' : 'Play'}</button>
          <input type="range" aria-label="Lesson timeline" aria-valuetext={Math.floor(time) + ' seconds, ' + title}
            min="0" max={total} step=".1" value={time}
            onChange={event => { setPlaying(false); setTime(Number(event.target.value)); }} />
          <span aria-hidden="true">{Math.floor(time)} / {total} s</span>
        </div>
      </div>
      <ol className="gauss-guide-steps" aria-label="Lesson steps">
        {steps.map(([heading, label], step) => (
          <li key={heading}>
            <button type="button" aria-current={step === index ? 'step' : undefined}
              onClick={() => setTime(step * stepSeconds + (running ? 0 : 2.4))}>
              <span aria-hidden="true">{step + 1}</span>{label}
            </button>
          </li>
        ))}
      </ol>
      {note && <p className="gauss-guide-note">{note}</p>}
    </section>
  );
}
