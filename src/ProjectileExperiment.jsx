import { useEffect, useMemo, useState } from "react";
import "./ProjectileExperiment.css";

const GROUND = 245;

export default function ProjectileExperiment() {
  const [angle, setAngle] = useState(45);
  const [speed, setSpeed] = useState(25);
  const [gravity, setGravity] = useState(9.81);
  const [height, setHeight] = useState(0);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showVectors, setShowVectors] = useState(true);
  const [showTrail, setShowTrail] = useState(true);

  const radians = (angle * Math.PI) / 180;
  const vx = speed * Math.cos(radians);
  const vy = speed * Math.sin(radians);

  const flightTime =
    (vy + Math.sqrt(vy * vy + 2 * gravity * height)) / gravity;

  const range = vx * flightTime;
  const maxHeight = height + (vy * vy) / (2 * gravity);

  const currentTime = Math.min(time, flightTime);
  const x = vx * currentTime;
  const y = height + vy * currentTime -
    0.5 * gravity * currentTime * currentTime;

  const currentVx = vx;
  const currentVy = vy - gravity * currentTime;
  const currentSpeed = Math.sqrt(
    currentVx * currentVx + currentVy * currentVy
  );

  const finished = time >= flightTime;

  useEffect(() => {
    if (!running) return;

    let frame;
    let previous = 0;

    const animate = (timestamp) => {
      if (!previous) previous = timestamp;

      const delta = (timestamp - previous) / 1000;
      previous = timestamp;

      setTime((oldTime) => {
        const nextTime = oldTime + delta * playbackSpeed;

        if (nextTime >= flightTime) {
          setRunning(false);
          return flightTime;
        }

        return nextTime;
      });

      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [running, playbackSpeed, flightTime]);

  useEffect(() => {
    setRunning(false);
    setTime(0);
  }, [angle, speed, gravity, height]);

  const maxRangeAtSpeedLimit = useMemo(() => {
    const maxSpeed = 50;
    const maxVx = maxSpeed * Math.cos(radians);
    const maxVy = maxSpeed * Math.sin(radians);
    const maxFlightTime =
      (maxVy + Math.sqrt(maxVy * maxVy + 2 * gravity * height)) / gravity;

    return maxVx * maxFlightTime;
  }, [radians, gravity, height]);

  const dimensions = useMemo(() => {
    const maxX = Math.max(maxRangeAtSpeedLimit * 1.12, 10);
    const maxY = Math.max(maxHeight * 1.3, 5);

    return {
      maxX,
      maxY,
      scaleX: 700 / maxX,
      scaleY: 205 / maxY,
    };
  }, [maxRangeAtSpeedLimit, maxHeight]);
  const toScreen = (worldX, worldY) => ({
    x: 65 + worldX * dimensions.scaleX,
    y: GROUND - worldY * dimensions.scaleY,
  });

  const trajectoryPoints = Array.from({ length: 81 }, (_, index) => {
    const t = (flightTime * index) / 80;
    const px = vx * t;
    const py = height + vy * t - 0.5 * gravity * t * t;
    return toScreen(px, Math.max(0, py));
  });

  const trajectoryPath = trajectoryPoints
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const projectile = toScreen(x, Math.max(0, y));
  const launchPoint = toScreen(0, height);
  const landingPoint = toScreen(range, 0);

  const vectorScale = 2.1;
  const velocityEnd = {
    x: projectile.x + currentVx * vectorScale,
    y: projectile.y - currentVy * vectorScale,
  };

  const verticalEnd = {
    x: projectile.x,
    y: projectile.y + 45,
  };

  const reset = () => {
    setRunning(false);
    setTime(0);
  };

  const togglePlay = () => {
    if (finished) setTime(0);
    setRunning(!running || finished);
  };

  const format = (value) => value.toFixed(2);

  return (
    <main className="experiment-lab">
      <header className="experiment-header">
        <div>
          <span className="experiment-eyebrow">CONCEPTLAB / PHYSICS LAB</span>
          <h1>Projectile Motion</h1>
          <p>
            Change the launch conditions, run the experiment and observe
            how the projectile behaves.
          </p>
        </div>

        <div className="experiment-status">
          <span className={running ? "status-dot active" : "status-dot"} />
          {running ? "SIMULATION RUNNING" : finished ? "EXPERIMENT COMPLETE" : "READY TO LAUNCH"}
        </div>
      </header>

      <section className="experiment-stage">
        <div className="stage-heading">
          <div>
            <span className="experiment-eyebrow">01 / LIVE ENVIRONMENT</span>
            <h2>Observe the trajectory</h2>
          </div>
          <span className="stage-time">TIME {format(currentTime)} s</span>
        </div>

        <div className="scene-wrap">
          <svg
            className="projectile-scene"
            viewBox="0 0 800 300"
            role="img"
            aria-label="Animated projectile motion in an outdoor environment"
          >
            <defs>
              <linearGradient id="skyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b9dafa" />
                <stop offset="100%" stopColor="#edf5fb" />
              </linearGradient>
              <linearGradient id="groundGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8ebc91" />
                <stop offset="100%" stopColor="#537e62" />
              </linearGradient>
              <linearGradient id="trailGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#8066dc" />
                <stop offset="100%" stopColor="#18a999" />
              </linearGradient>
              <filter id="projectileShadow">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>

            <rect width="800" height="300" fill="url(#skyGradient)" />

            <circle cx="680" cy="55" r="25" fill="#fff2bd" opacity=".9" />

            <path
              d="M0 180 Q100 120 205 175 T420 165 T650 170 T800 145 L800 300 L0 300Z"
              fill="#b5d0c0"
            />
            <path
              d="M0 205 Q150 155 300 198 T570 190 T800 180 L800 300 L0 300Z"
              fill="#91b99c"
            />

            <rect x="0" y={GROUND} width="800" height="55" fill="url(#groundGradient)" />

            <g opacity=".22" stroke="#ffffff" strokeWidth="1">
              {Array.from({ length: 8 }, (_, i) => (
                <line key={i} x1={65 + i * 90} y1="0" x2={65 + i * 90} y2={GROUND} />
              ))}
              {Array.from({ length: 4 }, (_, i) => (
                <line key={i} x1="0" y1={45 + i * 50} x2="800" y2={45 + i * 50} />
              ))}
            </g>

            <line
              x1="0"
              y1={GROUND}
              x2="800"
              y2={GROUND}
              stroke="#486b50"
              strokeWidth="2"
            />

            {showTrail && (
              <path
                d={trajectoryPath}
                fill="none"
                stroke="url(#trailGradient)"
                strokeWidth="3"
                strokeDasharray="7 6"
                strokeLinecap="round"
              />
            )}

            <path
              d={`M ${launchPoint.x} ${GROUND} L ${launchPoint.x} ${launchPoint.y}`}
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="4 4"
              opacity=".7"
            />

            <g transform={`translate(${launchPoint.x}, ${GROUND})`}>
              <path d="M-20 0 L20 0 L12 -9 L-12 -9Z" fill="#35465d" />
              <circle cx="0" cy="-9" r="8" fill="#657b95" />
              <g transform={`rotate(${-angle})`}>
                <rect x="-5" y="-14" width="48" height="10" rx="5" fill="#34445d" />
                <rect x="28" y="-12" width="8" height="6" rx="2" fill="#8da4bd" />
              </g>
            </g>

            <circle
              cx={projectile.x}
              cy={projectile.y + 5}
              r="10"
              fill="#23354a"
              opacity=".2"
              filter="url(#projectileShadow)"
            />
            <circle
              cx={projectile.x}
              cy={projectile.y}
              r="8"
              fill="#f8a94b"
              stroke="#ffffff"
              strokeWidth="2"
            />

            {showVectors && (
              <g>
                <line
                  x1={projectile.x}
                  y1={projectile.y}
                  x2={velocityEnd.x}
                  y2={velocityEnd.y}
                  stroke="#7556cf"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <polygon
                  points={`${velocityEnd.x},${velocityEnd.y} ${velocityEnd.x - 9},${velocityEnd.y + 3} ${velocityEnd.x - 3},${velocityEnd.y + 10}`}
                  fill="#7556cf"
                />
                <line
                  x1={projectile.x}
                  y1={projectile.y}
                  x2={verticalEnd.x}
                  y2={verticalEnd.y}
                  stroke="#e36b55"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <text x={projectile.x + 12} y={projectile.y - 17} fill="#34445d" fontSize="11">
                  Velocity
                </text>
                <text x={projectile.x + 12} y={verticalEnd.y + 12} fill="#b34b3b" fontSize="11">
                  Gravity
                </text>
              </g>
            )}

            <circle cx={landingPoint.x} cy={GROUND} r="5" fill="#ffffff" stroke="#168d7c" strokeWidth="3" />

            <text x="20" y="25" fill="#536b82" fontSize="11">SIDE VIEW • IDEAL CONDITIONS</text>
            <text x="20" y="285" fill="#ffffff" fontSize="11">GROUND LEVEL</text>
            <text x={Math.min(landingPoint.x + 10, 700)} y="265" fill="#ffffff" fontSize="11">
              Landing point
            </text>
          </svg>
        </div>

        <div className="scene-legend">
          <span><i className="legend-dot projectile-dot" /> Projectile</span>
          <span><i className="legend-dot trail-dot" /> Trajectory</span>
          <span><i className="legend-dot vector-dot" /> Velocity vector</span>
          <label className="toggle-control">
            <input
              type="checkbox"
              checked={showVectors}
              onChange={(e) => setShowVectors(e.target.checked)}
            />
            Show vectors
          </label>
          <label className="toggle-control">
            <input
              type="checkbox"
              checked={showTrail}
              onChange={(e) => setShowTrail(e.target.checked)}
            />
            Show trajectory
          </label>
        </div>

        <div className="playback-controls">
          <button className="play-button" onClick={togglePlay}>
            {running ? "Ⅱ Pause" : finished ? "↻ Replay" : "▶ Launch"}
          </button>
          <button className="secondary-button" onClick={reset}>↺ Reset</button>

          <div className="playback-speed">
            <span>Playback speed</span>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
            >
              <option value="0.5">0.5×</option>
              <option value="1">1×</option>
              <option value="2">2×</option>
            </select>
          </div>

          <div className="timeline">
            <span>{format(currentTime)} s</span>
            <input
              type="range"
              min="0"
              max={flightTime}
              step="0.01"
              value={currentTime}
              onChange={(e) => {
                setRunning(false);
                setTime(Number(e.target.value));
              }}
            />
            <span>{format(flightTime)} s</span>
          </div>
        </div>
      </section>

      <div className="experiment-columns">
        <section className="experiment-card controls-card">
          <span className="experiment-eyebrow">02 / CHANGE CONDITIONS</span>
          <h2>Experiment controls</h2>
          <p className="card-description">Adjust the launch conditions and see how the motion changes.</p>

          <div className="experiment-slider">
            <div className="slider-heading">
              <label htmlFor="exp-angle">Launch angle</label>
              <strong>{angle}°</strong>
            </div>
            <input id="exp-angle" type="range" min="5" max="85" value={angle}
              onChange={(e) => setAngle(Number(e.target.value))} />
            <div className="slider-limits"><span>5°</span><span>85°</span></div>
          </div>

          <div className="experiment-slider">
            <div className="slider-heading">
              <label htmlFor="exp-speed">Initial velocity</label>
              <strong>{speed} m/s</strong>
            </div>
            <input id="exp-speed" type="range" min="5" max="50" value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))} />
            <div className="slider-limits"><span>5 m/s</span><span>50 m/s</span></div>
          </div>

          <div className="experiment-slider">
            <div className="slider-heading">
              <label htmlFor="exp-gravity">Gravity</label>
              <strong>{gravity.toFixed(2)} m/s²</strong>
            </div>
            <input id="exp-gravity" type="range" min="1" max="20" step="0.01" value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))} />
            <div className="slider-limits"><span>1 m/s²</span><span>20 m/s²</span></div>
          </div>

          <div className="experiment-slider">
            <div className="slider-heading">
              <label htmlFor="exp-height">Launch height</label>
              <strong>{height} m</strong>
            </div>
            <input id="exp-height" type="range" min="0" max="30" value={height}
              onChange={(e) => setHeight(Number(e.target.value))} />
            <div className="slider-limits"><span>0 m</span><span>30 m</span></div>
          </div>

          <button className="secondary-button full-button" onClick={() => {
            setAngle(45);
            setSpeed(25);
            setGravity(9.81);
            setHeight(0);
            reset();
          }}>
            Restore default conditions
          </button>
        </section>

        <section className="experiment-card measurements-card">
          <span className="experiment-eyebrow">03 / LIVE MEASUREMENTS</span>
          <h2>Motion data</h2>
          <p className="card-description">Values update as the projectile moves.</p>

          <div className="measurement-grid">
            <div className="measurement">
              <span>Horizontal distance</span>
              <strong>{format(x)} <small>m</small></strong>
            </div>
            <div className="measurement">
              <span>Vertical height</span>
              <strong>{format(Math.max(0, y))} <small>m</small></strong>
            </div>
            <div className="measurement">
              <span>Horizontal velocity</span>
              <strong>{format(currentVx)} <small>m/s</small></strong>
            </div>
            <div className="measurement">
              <span>Vertical velocity</span>
              <strong>{format(currentVy)} <small>m/s</small></strong>
            </div>
            <div className="measurement">
              <span>Resultant velocity</span>
              <strong>{format(currentSpeed)} <small>m/s</small></strong>
            </div>
            <div className="measurement">
              <span>Elapsed time</span>
              <strong>{format(currentTime)} <small>s</small></strong>
            </div>
          </div>

          <div className="measurement-note">
            <strong>What to notice</strong>
            <p>
              Horizontal velocity stays constant in this ideal model.
              Vertical velocity changes because of gravity.
            </p>
          </div>
        </section>
      </div>

      <section className="experiment-challenge">
        <div>
          <span className="experiment-eyebrow">05 / THINK LIKE A SCIENTIST</span>
          <h2>Try an experiment</h2>
          <p>
            Keep the initial speed and gravity constant. Compare launch angles
            of 30° and 60°. What do you notice about their horizontal ranges
            when the launch and landing heights are equal?
          </p>
        </div>
        <div className="challenge-tip">
          <span>EXPERIMENT TIP</span>
          <strong>Change one variable at a time.</strong>
          <p>This makes it easier to understand which condition caused the change.</p>
        </div>
      </section>
    </main>
  );
}