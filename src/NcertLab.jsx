import { useEffect, useRef, useState } from 'react';
import './NcertLab.css';

const sections = ['Summary', 'Visualize', 'Experiment', 'Practice'];

function ModelStage({ entry }) {
  return (
    <figure className="ncert-stage">
      <div className="ncert-model-input">{entry.input}</div>
      <span aria-hidden="true">→</span>
      <div className="ncert-model-output">{entry.output}</div>
      <figcaption>{entry.reason}</figcaption>
    </figure>
  );
}

function CaseLab({ lab }) {
  const { model } = lab;
  const [section, setSection] = useState('Summary');
  const [example, setExample] = useState(0);
  const [prediction, setPrediction] = useState('');
  const [tested, setTested] = useState(false);
  const [answer, setAnswer] = useState(null);
  const trial = model.examples[example];
  const isCorrect = prediction === trial.output;

  function changeExample(index) {
    setExample(index);
    setPrediction('');
    setTested(false);
  }

  return (
    <>
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 / {lab.subject.toUpperCase()}</span>
        <p>{lab.chapter}</p>
        <h1>{lab.name}</h1>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => (
          <button type="button" className={`lab-tab ${section === label ? 'active' : ''}`}
            key={label} aria-pressed={section === label} onClick={() => setSection(label)}>
            {label}
          </button>
        ))}
      </nav>
      <section className="ncert-panel" aria-label={section}>
        {section === 'Summary' && <>
          <h2>{lab.name}</h2>
          <p>{lab.description}</p>
          <p><strong>Model rule</strong> · {model.rule}</p>
          <a href={lab.source} target="_blank" rel="noreferrer">Open NCERT chapter ↗</a>
        </>}
        {section === 'Visualize' && <>
          <h2>Compare model cases</h2>
          <div className="ncert-cases">
            {model.examples.map(entry => <ModelStage key={entry.input} entry={entry} />)}
          </div>
        </>}
        {section === 'Experiment' && <>
          <h2>Choose an input and predict the result</h2>
          <form onSubmit={event => { event.preventDefault(); setTested(true); }} className="ncert-fields">
            <label>Model input
              <select value={example} onChange={event => changeExample(Number(event.target.value))}>
                {model.examples.map((entry, index) => <option key={entry.input} value={index}>{entry.input}</option>)}
              </select>
            </label>
            <label>Predicted result
              <select required value={prediction} onChange={event => { setPrediction(event.target.value); setTested(false); }}>
                <option value="">Choose a result</option>
                {[...new Set(model.examples.map(entry => entry.output))].sort().map(output => (
                  <option key={output}>{output}</option>
                ))}
              </select>
            </label>
            <button className="hero-button" type="submit">Run model</button>
          </form>
          {tested && <div role="status">
            <p>{isCorrect ? 'Prediction matched.' : 'Compare your prediction with the result.'}</p>
            <ModelStage entry={trial} />
          </div>}
        </>}
        {section === 'Practice' && <>
          <h2>{model.question}</h2>
          <div className="answer-grid">
            {model.answers.map((option, index) => (
              <button type="button" key={option} aria-pressed={answer === index}
                className={`answer-option ${answer === index ? (index === model.correct ? 'correct' : 'incorrect') : ''}`}
                onClick={() => setAnswer(index)}>{option}</button>
            ))}
          </div>
          {answer !== null && <p role="status">
            {answer === model.correct ? 'Correct.' : 'Try again.'} {model.explanation}
          </p>}
        </>}
      </section>
    </>
  );
}

const LENS_LAB = 'class-12-leph1-image-formation-by-a-convex-lens';
const LENS_INITIAL = { distance: 34, focal: 20, height: 7, screen: 65 };
const LENS_POSITIONS = [
  ['Beyond 2F', 2.6], ['At 2F', 2], ['Between F and 2F', 1.46], ['At F', 1], ['Inside F', 0.62],
];
const LENS_RAYS = [
  { name: 'Parallel ray', color: '#6de8ff', intercept: (height) => height },
  { name: 'Centre ray', color: '#ffcb7d', intercept: () => 0 },
  { name: 'Focal ray', color: '#e9a1ff', intercept: (height, distance, focal) => height * focal / (focal - distance) },
];
const LENS_APERTURE = 12;
const BENCH_END = 110;
const limit = (value, low, high) => Math.min(high, Math.max(low, value));
const cm = (value) => value.toFixed(1);

function solveLens(distance, focal, height) {
  const atFocus = distance === focal;
  const imageDistance = atFocus ? null : focal * distance / (distance - focal);
  const magnification = atFocus ? null : -imageDistance / distance;
  return {
    imageDistance,
    magnification,
    imageHeight: atFocus ? null : height * magnification,
    kind: atFocus ? 'Image at infinity' : imageDistance > 0 ? 'Real · inverted' : 'Virtual · upright',
  };
}

function lensPoint(radius, angle, x) {
  return [x, radius * Math.cos(angle), radius * Math.sin(angle)];
}

function drawLensBench(context, width, height, state, result, view, activeRays, experiment) {
  const { distance, focal, height: objectHeight, screen } = state;
  const { imageDistance, imageHeight } = result;
  const scale = Math.min(width / (width < 480 ? 198 : 226), height / 67);
  const originX = width * (width < 480 ? .43 : .44);
  const originY = height * .52;
  const yaw = view.yaw;
  const pitch = view.pitch;
  const project = ([x, y, z = 0]) => {
    const horizontal = x * Math.cos(yaw) + z * Math.sin(yaw);
    const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
    return [originX + scale * horizontal, originY + scale * (depth * Math.sin(pitch) - y * Math.cos(pitch))];
  };

  function shape(points, { stroke, fill, dash = [], weight = 1 } = {}) {
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    if (fill) {
      context.closePath();
      context.fillStyle = fill;
      context.fill();
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = weight;
      context.setLineDash(dash);
      context.stroke();
      context.setLineDash([]);
    }
  }

  function label(value, point, color = '#b9cadd', offset = 0) {
    const [x, y] = project(point);
    context.fillStyle = color;
    context.font = '600 11px system-ui';
    context.textAlign = 'center';
    context.fillText(value, x, y + offset);
  }

  function arrow(x, tip, color, dashed = false, z = 0) {
    const start = project([x, 0, z]);
    const end = project([x, tip, z]);
    shape([[x, 0, z], [x, tip, z]], { stroke: color, dash: dashed ? [4, 3] : [], weight: 3 });
    const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
    context.beginPath();
    context.moveTo(...end);
    for (const sign of [-1, 1]) {
      const wing = angle + Math.PI + sign * .53;
      context.lineTo(end[0] + 9 * Math.cos(wing), end[1] + 9 * Math.sin(wing));
    }
    context.closePath();
    context.fillStyle = color;
    context.fill();
  }

  context.clearRect(0, 0, width, height);
  if (pitch !== 0 || yaw !== 0) {
    for (let x = -70; x <= BENCH_END; x += 10) {
      shape([[x, -19, -17], [x, -19, 17]], { stroke: '#223950' });
    }
    for (const z of [-17, -8.5, 0, 8.5, 17]) {
      shape([[-76, -19, z], [BENCH_END, -19, z]], { stroke: '#223950' });
    }
    for (const x of [-distance, 0, ...(experiment ? [screen] : [])]) {
      shape([[x, -19, 0], [x, -12, 0]], { stroke: '#60748c', weight: 2 });
    }
  }
  shape([[-78, 0], [BENCH_END, 0]], { stroke: '#637993', dash: [5, 4] });
  for (const [x, name] of [[-2 * focal, '2F'], [-focal, 'F'], [focal, 'F′'], [2 * focal, '2F′']]) {
    shape([[x, -1.1], [x, 1.1]], { stroke: '#b0c6de' });
    label(name, [x, 0], '#b9cadd', 17);
  }

  const angles = Array.from({ length: 41 }, (_, index) => index * Math.PI / 20);
  const thickness = 1.4 + 25 / focal;
  const rim = angles.map(angle => lensPoint(LENS_APERTURE, angle, 0));
  shape(rim, { fill: '#3987ba35', stroke: '#8bcbff80' });
  for (const face of [-1, 1]) {
    for (const fraction of [.25, .5, .75]) {
      const ring = angles.map(angle => lensPoint(LENS_APERTURE * fraction, angle, face * thickness * (1 - fraction ** 2)));
      shape(ring, { stroke: '#68b9ea55' });
    }
    for (const angle of angles.filter((_, index) => index % 5 === 0 && index < 40)) {
      const rib = Array.from({ length: 13 }, (_, index) => {
        const fraction = index / 12;
        return lensPoint(LENS_APERTURE * fraction, angle, face * thickness * (1 - fraction ** 2));
      });
      shape(rib, { stroke: '#7dcfff65' });
    }
  }
  // A meridional outline makes the lens profile legible in the side-on view.
  for (const face of [-1, 1]) {
    const profile = Array.from({ length: 41 }, (_, index) => {
      const fraction = index / 20 - 1;
      return [face * thickness * (1 - fraction ** 2), fraction * LENS_APERTURE];
    });
    shape(profile, { stroke: '#a4e0ffb0', weight: 1.4 });
  }

  if (experiment) {
    const corners = [[screen, -15, -12], [screen, 15, -12], [screen, 15, 12], [screen, -15, 12]];
    shape(corners, { fill: '#8fb5e522', stroke: '#a4bddd' });
    shape([[screen, -15, 0], [screen, 15, 0]], { stroke: '#afc7e6aa', weight: 1.3 });
    label('Screen', [screen, 16.5], '#d6e6ff', -6);
  }

  const rightEdge = experiment ? screen : BENCH_END;
  for (const ray of LENS_RAYS.filter(ray => activeRays.includes(ray.name))) {
    const hit = ray.intercept(objectHeight, distance, focal);
    if (!Number.isFinite(hit) || Math.abs(hit) > LENS_APERTURE) continue;
    // Incoming slope minus the ideal thin-lens deflection at the ray's height.
    const slope = (hit - objectHeight) / distance - hit / focal;
    const endX = limit(slope === 0 ? rightEdge : (Math.sign(slope) * 40 - hit) / slope, 0, rightEdge);
    shape([[-distance, objectHeight], [0, hit], [endX, hit + slope * endX]], { stroke: ray.color, weight: 1.7 });
    if (imageDistance < 0) {
      const leftEdge = Math.max(-78, imageDistance);
      const verticalEdge = slope === 0 ? leftEdge : (Math.sign(-slope) * 40 - hit) / slope;
      const backX = Math.max(leftEdge, verticalEdge);
      shape([[0, hit], [backX, hit + slope * backX]], { stroke: ray.color, dash: [5, 4] });
    }
  }

  // Off-plane rays show the cone from the object tip in the 3D view.
  if (yaw !== 0 || pitch !== 0) {
    for (const z of [-9, 9]) {
      const coneEnd = imageDistance === null ? z : z * (1 - rightEdge / imageDistance);
      const tipAtEnd = -objectHeight * rightEdge / distance;
      shape([[-distance, objectHeight, 0], [0, 0, z], [rightEdge, tipAtEnd, coneEnd]], {
        stroke: '#8bd6ff80', weight: 1.15,
      });
    }
  }

  arrow(-distance, objectHeight, '#fff2ca');
  label('Object', [-distance, objectHeight], '#fff2ca', -11);
  label('Lens', [0, 13.5], '#a4e0ff', -8);
  const imageVisible = imageDistance !== null && imageDistance >= -78 && imageDistance <= rightEdge
    && Math.abs(imageHeight) <= 34;
  if (imageVisible) {
    const virtual = imageDistance < 0;
    arrow(imageDistance, imageHeight, '#96f5ba', virtual);
    label(virtual ? 'Virtual image' : 'Real image', [imageDistance, imageHeight], '#96f5ba', imageHeight < 0 ? 17 : -11);
  }
}

const LENS_CAMERA = { yaw: -.27, pitch: .34 };
const SIDE_CAMERA = { yaw: 0, pitch: 0 };

function OpticalScene({ initialView, alternateView, alternateLabel, label, draw }) {
  const canvas = useRef(null);
  const drag = useRef(null);
  const [view, setView] = useState(initialView);
  const alternate = view === alternateView;

  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext('2d');
    if (!context) return undefined;

    function paint() {
      const { width, height } = element.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (element.width !== pixelWidth) element.width = pixelWidth;
      if (element.height !== pixelHeight) element.height = pixelHeight;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(context, width, height, view);
    }

    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(element);
    return () => observer.disconnect();
  }, [draw, view]);

  function turn(horizontal, vertical) {
    setView(current => ({
      yaw: limit(current.yaw + horizontal, -.8, Math.PI / 2),
      pitch: limit(current.pitch + vertical, -.52, .65),
    }));
  }

  return (
    <div className="lens-bench">
      <div className="lens-view-bar" role="group" aria-label="Bench camera">
        <button type="button" aria-pressed={!alternate} onClick={() => setView(initialView)}>3D view</button>
        <button type="button" aria-pressed={alternate} onClick={() => setView(alternateView)}>{alternateLabel}</button>
        <span>Drag or use arrow keys to rotate</span>
      </div>
      <canvas ref={canvas} tabIndex={0} aria-label={label}
        onPointerDown={event => {
          drag.current = [event.clientX, event.clientY];
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (!drag.current) return;
          const [x, y] = drag.current;
          drag.current = [event.clientX, event.clientY];
          turn((event.clientX - x) * .009, (event.clientY - y) * .009);
        }}
        onLostPointerCapture={() => { drag.current = null; }}
        onKeyDown={event => {
          const directions = { ArrowLeft: [-.09, 0], ArrowRight: [.09, 0], ArrowUp: [0, -.09], ArrowDown: [0, .09] };
          const movement = directions[event.key];
          if (!movement) return;
          event.preventDefault();
          turn(...movement);
        }} />
    </div>
  );
}

function LensBench({ state, result, activeRays, experiment }) {
  return (
    <OpticalScene initialView={LENS_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Side view"
      label={`Rotatable optical bench. ${result.kind}. Object ${state.distance} centimetres from the lens.`}
      draw={(context, width, height, view) => drawLensBench(context, width, height, state, result, view, activeRays, experiment)} />
  );
}

function LensSlider({ label, value, min, max, step = 1, onChange, unit = 'cm' }) {
  return (
    <label className="lens-slider">
      <span>{label}<output>{value} {unit}</output></span>
      <input type="range" min={min} max={max} step={step} value={value}
        aria-valuetext={`${value} ${unit}`} onChange={event => onChange(Number(event.target.value))} />
    </label>
  );
}

function LensScreen({ state, result }) {
  const { imageDistance } = result;
  const blurRadius = LENS_APERTURE * Math.abs(imageDistance === null ? 1 : 1 - state.screen / imageDistance);
  const sharp = imageDistance > 0 && blurRadius <= .35;
  const tip = -state.height * state.screen / state.distance;
  const status = sharp ? 'In focus' : imageDistance < 0 ? 'Virtual image · no screen focus'
    : imageDistance === null ? 'Parallel rays · no finite focus' : 'Out of focus';
  return (
    <div className="lens-screen">
      <div className="lens-screen-preview" role="img" aria-label={`Screen view. ${status}.`}>
        <div className="lens-screen-arrow" style={{
          height: `${Math.max(4, -tip * 3.3)}%`,
          filter: `blur(${Math.min(18, blurRadius * 1.15)}px)`,
        }} />
      </div>
      <div>
        <strong>{status}</strong>
        <p>Blur radius at screen <b>{cm(blurRadius)} cm</b></p>
      </div>
    </div>
  );
}

const LENS_TASKS = [
  {
    prompt: 'Make an inverted image the same size as the object.',
    test: ({ magnification }) => magnification !== null && Math.abs(magnification + 1) <= .06,
    hint: 'Compare the gold and green arrows as you move the object across the 2F marker.',
    explanation: 'At 2F the image forms at 2F′. The image and object distances match, so the magnification is −1.',
  },
  {
    prompt: 'Make an upright image at least twice as tall as the object.',
    test: ({ magnification }) => magnification >= 2,
    hint: 'Try moving the object inside F and follow the dashed extensions.',
    explanation: 'Inside F, the outgoing rays diverge. Their backward extensions meet on the object side and give an upright, enlarged virtual image.',
  },
  {
    prompt: 'Make the outgoing principal rays parallel.',
    test: ({ imageDistance }) => imageDistance === null,
    hint: 'Look for the position where the image switches sides.',
    explanation: 'At the focal point, the emerging rays are parallel and there is no finite image distance.',
  },
];

const lensGuideCases=[
  {label:'Outside F',distance:4,heading:'The rays meet at a real image',note:'The refracted rays cross on the far side, below the principal axis. A screen placed there can catch the image.'},
  {label:'At F',distance:2,heading:'The rays emerge parallel',note:'Both outgoing rays have the same slope. They have no finite crossing point.'},
  {label:'Inside F',distance:1,heading:'Back-tracing reveals a virtual image',note:'The rays diverge after the lens. Their dashed backward extensions cross on the object side.'},
];

function drawLensGuide(context,width,height,view,distance) {
  const plot=mathPlane(context,width,height,view,6.65,5.05);
  const focal=2;
  const image=solveLens(distance,focal,1);
  plot.path([[-6,0],[6,0]],{stroke:'#799abc'});
  plot.path([[0,-3],[0,3]],{stroke:'#a0dbff',weight:3});
  plot.label('Lens',[0,3.35]);
  for(const [x,label] of [[-focal,'F'],[focal,'F′']]){
    plot.point([x,0],'#b3cee9',3);
    plot.label(label,[x,-.45]);
  }
  const tip=[-distance,1];
  plot.path([[-distance,0],tip],{stroke:'#f4f6fb',weight:3});
  plot.point(tip,'#f4f6fb');
  plot.path([tip,[0,1],[4.65,1-4.65/focal]],{stroke:'#a5ffd0',weight:2.45});
  plot.path([tip,[4.65,-4.65/distance]],{stroke:'#ffd194',weight:2.45});
  if(image.imageDistance!==null){
    const x=image.imageDistance,y=image.imageHeight;
    if(x<0){
      plot.path([[0,1],[x,y]],{stroke:'#a5ffd0',dash:[5,4]});
      plot.path([[0,0],[x,y]],{stroke:'#ffd194',dash:[5,4]});
    }
    plot.path([[x,0],[x,y]],{stroke:'#d2b3ff',weight:2.6,dash:x<0?[3,3]:[]});
    plot.point([x,y],'#d2b3ff');
    plot.label('Image',[x,y+(y<0?-.35:.45)],'#d2b3ff');
  }
}

function LensGuide() {
  const [index,choose]=useState(0);
  const current=lensGuideCases[index];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Follow two rays from the arrow tip</h2>
    <p>Choose where the object sits relative to the focal point, then trace what the lens does to each ray.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Object relative to the focal point">
      {lensGuideCases.map(({label},i)=><button type="button" key={label} aria-pressed={i===index} onClick={()=>choose(i)}>{label}</button>)}
    </div>
    <div className="hydrogen-visual-grid">
      <OpticalScene initialView={SIDE_CAMERA} alternateView={MATH_CAMERA} alternateLabel="Oblique view"
        label="Two principal rays through a convex lens with the focal points and image marked"
        draw={(ctx,width,height,view)=>drawLensGuide(ctx,width,height,view,current.distance)} />
      <div className="interference-explanation" role="status"><strong>{current.heading}</strong><p>{current.note}</p>
        <p>Green enters parallel to the axis and bends through F′. Gold passes straight through the optical centre.</p>
      </div>
    </div>
  </section>;
}
function ConvexLensLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [state, setState] = useState(LENS_INITIAL);
  const [rays, setRays] = useState(LENS_RAYS.map(ray => ray.name));
  const [taskIndex, setTaskIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const result = solveLens(state.distance, state.focal, state.height);
  const task = LENS_TASKS[taskIndex];
  const experiment = section === 'Experiment';
  const showBench = experiment || section === 'Practice';
  const focalRayMisses = state.distance === state.focal
    || Math.abs(LENS_RAYS[2].intercept(state.height, state.distance, state.focal)) > LENS_APERTURE;

  function change(key, value) {
    setState(current => ({ ...current, [key]: value }));
    setFeedback(null);
  }

  function reset() {
    setState(LENS_INITIAL);
    setRays(LENS_RAYS.map(ray => ray.name));
    setFeedback(null);
    setShowHint(false);
  }

  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · RAY OPTICS</span>
        <h1>Convex Lens Image Formation</h1>
        <p>Move the object through the focal point. Watch where the rays meet and find out which images a screen can catch.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => (
          <button type="button" key={label} aria-pressed={section === label}
            className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>
        ))}
      </nav>
      {section === 'Summary' && (
        <section className="lens-summary" aria-label="Summary">
          <h2>Follow the rays from one point on the object</h2>
          <ul>
            <li>A ray entering parallel to the axis bends through F′. A ray through the optical centre continues straight.</li>
            <li>Outside F, refracted rays meet on the far side. The real image is inverted and can be focused on a screen.</li>
            <li>At F, emerging rays are parallel. Inside F, their backward extensions meet on the object side, giving an upright virtual image.</li>
          </ul>
          <p><strong>Thin-lens equation</strong> <span className="lens-equation">1/v − 1/u = 1/f</span> The bench measures the positive object distance d, so u = −d. Magnification is v/u.</p>
          <p>The lens body shows its shape. The rays use an ideal thin lens and bend at the optical plane. The screen preview represents geometric defocus.</p>
          <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part II · Chapter 9, Figure 9.17 ↗</a>
        </section>
      )}
      {section === 'Visualize' && <LensGuide />}
      {showBench && (
        <section className="lens-workspace" aria-label={section}>
          {experiment && <div className="lens-inquiry">
            <h2>Catch an image on the screen</h2>
            <p>Slide the screen until the arrow sharpens. Then move the object inside F and see whether any screen position will bring it into focus.</p>
          </div>}
          {section === 'Practice' && <div className="lens-inquiry">
            <small>Challenge {taskIndex + 1} of {LENS_TASKS.length}</small>
            <h2>{task.prompt}</h2>
            <div className="lens-actions">
              <button type="button" onClick={() => setFeedback(task.test(result))}>Check my setup</button>
              <button type="button" aria-expanded={showHint} onClick={() => setShowHint(value => !value)}>Hint</button>
              {feedback === true && taskIndex < LENS_TASKS.length - 1 && (
                <button type="button" onClick={() => {
                  setTaskIndex(index => index + 1);
                  setFeedback(null);
                  setShowHint(false);
                }}>Next challenge →</button>
              )}
            </div>
            {showHint && <p>{task.hint}</p>}
            {feedback !== null && <p role="status" className={feedback ? 'lens-success' : undefined}>
              {feedback ? task.explanation : 'Adjust the object or lens and check again.'}
              {feedback && taskIndex === LENS_TASKS.length - 1 && ' All challenges complete.'}
            </p>}
          </div>}
          <div className="lens-grid">
            <div>
              <LensBench state={state} result={result} activeRays={rays} experiment={experiment} />
              <div className="lens-ray-controls" role="group" aria-label="Principal rays">
                {LENS_RAYS.map(ray => (
                  <button type="button" key={ray.name} style={{ '--ray-color': ray.color }}
                    aria-pressed={rays.includes(ray.name)} onClick={() => setRays(current => current.includes(ray.name)
                      ? current.filter(name => name !== ray.name) : [...current, ray.name])}>{ray.name}</button>
                ))}
              </div>
              {focalRayMisses && rays.includes('Focal ray') && (
                <p className="lens-optics-note">The focal ray misses the lens aperture at this setting.</p>
              )}
              {experiment && <LensScreen state={state} result={result} />}
            </div>
            <aside className="lens-controls" aria-label="Optical bench controls">
              <div className="lens-controls-header"><h2>Bench controls</h2><button type="button" onClick={reset}>Reset</button></div>
              <LensSlider label="Object distance" value={state.distance} min={6} max={76} onChange={value => change('distance', value)} />
              <LensSlider label="Focal length" value={state.focal} min={12} max={28} onChange={value => change('focal', value)} />
              <LensSlider label="Object height" value={state.height} min={2} max={10} onChange={value => change('height', value)} />
              {experiment && <LensSlider label="Screen distance" value={state.screen} min={8} max={BENCH_END} step={.5}
                onChange={value => change('screen', value)} />}
              {section !== 'Practice' && <>
                <p className="lens-positions-label">Jump to an object position</p>
                <div className="lens-positions" role="group" aria-label="Object positions">
                  {LENS_POSITIONS.map(([label, ratio]) => {
                    const distance = Math.round(state.focal * ratio);
                    return <button type="button" key={label} aria-pressed={state.distance === distance}
                      onClick={() => change('distance', distance)}>{label}</button>;
                  })}
                </div>
              </>}
            </aside>
          </div>
          {section !== 'Practice' && (
            <dl className="lens-readouts">
              <div><dt>Image type</dt><dd>{result.kind}</dd></div>
              <div><dt>Image distance v</dt><dd>{result.imageDistance === null ? '∞' : `${cm(result.imageDistance)} cm`}</dd></div>
              <div><dt>Magnification</dt><dd>{result.magnification === null ? '—' : `${result.magnification.toFixed(2)}×`}</dd></div>
              <div><dt>Image size</dt><dd>{result.imageHeight === null ? '—' : `${cm(Math.abs(result.imageHeight))} cm`}</dd></div>
            </dl>
          )}
          {result.imageDistance !== null && (result.imageDistance < -78 || result.imageDistance > BENCH_END || Math.abs(result.imageHeight) > 34)
            && <p className="lens-optics-note">The image lies outside the field of view. Follow the direction of the rays.</p>}
        </section>
      )}
    </article>
  );
}

const DOUBLE_SLIT_LAB = 'class-12-leph1-double-slit-fringe-spacing';
const SLIT_START = { wavelength: 550, separation: .36, screenDistance: 1.3 };
const SCREEN_HALF_WIDTH = 10;

function fringeWidth({ wavelength, separation, screenDistance }) {
  return wavelength * screenDistance / (1000 * separation);
}

function fringeIntensity(fringeOrder, openSlits) {
  if (openSlits < 2) return openSlits / 4;
  return Math.cos(Math.PI * fringeOrder) ** 2;
}

function waveColor(wavelength) {
  // A display hue for orientation. RGB screens approximate monochromatic light.
  const anchors = [[420, 270], [460, 232], [490, 186], [520, 132], [560, 77], [590, 40], [650, 0]];
  const next = anchors.findIndex(([limit]) => wavelength <= limit);
  if (next <= 0) return anchors[Math.max(0, next === -1 ? anchors.length - 1 : next)][1];
  const [[from, hue], [to, nextHue]] = anchors.slice(next - 1, next + 1);
  return hue + (nextHue - hue) * (wavelength - from) / (to - from);
}

function drawDoubleSlitScene(context, width, height, setup, probe, open, view) {
  context.clearRect(0, 0, width, height);
  const faceOn = view === SLIT_SCREEN_VIEW;
  const scale = faceOn ? Math.min(width / 85, height / 68) : Math.min(width / 238, height / 108);
  const distance = 25 + 36 * setup.screenDistance;
  const separation = 5 + 16 * setup.separation;
  const hue = waveColor(setup.wavelength);
  const spacing = fringeWidth(setup);
  const openSlits = open.filter(Boolean).length;
  const targetZ = probe / SCREEN_HALF_WIDTH * 27;
  const [first, second] = [-separation / 2, separation / 2];
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const project = ([x, y, z]) => [
    width * (faceOn ? .5 : .39) + scale * (x * cos + z * sin),
    height * .55 + scale * ((z * cos - x * sin) * Math.sin(view.pitch) - y * Math.cos(view.pitch)),
  ];

  function draw(points, { fill, stroke, lineWidth = 1 } = {}) {
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    if (fill) {
      context.closePath();
      context.fillStyle = fill;
      context.fill();
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = lineWidth;
      context.stroke();
    }
  }

  function plane(x, left, right, bottom, top, fill, stroke) {
    draw([[x, bottom, left], [x, top, left], [x, top, right], [x, bottom, right]], { fill, stroke });
  }

  function label(value, point) {
    context.fillStyle = '#d4e6fa';
    context.font = '600 12px system-ui';
    context.textAlign = 'center';
    context.fillText(value, ...project(point));
  }

  for (const z of faceOn ? [] : [-35, -21, -7, 7, 21, 35]) {
    draw([[-68, -28, z], [111, -28, z]], { stroke: '#243950' });
  }
  for (let x = -64; !faceOn && x <= 110; x += 12) {
    draw([[x, -28, -35], [x, -28, 35]], { stroke: '#243950' });
  }

  plane(distance, -29, 29, -22, 24, '#101a2b', '#99b5d7');
  // Draw the pattern on the physical screen plane using the same model as the close-up.
  const bands = 360;
  for (let index = 0; index < bands; index++) {
    const position = ((index + .5) / bands * 2 - 1) * SCREEN_HALF_WIDTH;
    const intensity = fringeIntensity(position / spacing, openSlits);
    const z = (index / bands * 2 - 1) * 27;
    plane(distance, z, z + 54 / bands + .12, -19, 21, `hsl(${hue} 92% ${5 + 65 * intensity}%)`);
  }

  draw([[distance, -21, targetZ], [distance, 23, targetZ]], { stroke: '#f3f8ff', lineWidth: 1.5 });
  label('Screen', [distance, 29, 0]);
  if (faceOn) return;

  for (const [left, right] of [[-31, first - 1], [first + 1, second - 1], [second + 1, 31]]) {
    plane(0, left, right, -20, 21, '#344e68', '#7798b8');
  }
  [first, second].forEach((z, index) => {
    plane(0, z - 1, z + 1, -16, 17, open[index] ? `hsl(${hue} 88% 72%)` : '#151d2a', '#7798b8');
    if (!open[index]) return;
    const rayColor = index === 0 ? '#8ee9fa' : '#ffcf88';
    draw([[-59, 0, 0], [0, 0, z], [distance, 0, targetZ]], { stroke: rayColor, lineWidth: 1.7 });
  });
  label('Two slits', [0, 28, 0]);
  label('Source', [-59, 8, 0]);
  const [sourceX, sourceY] = project([-59, 0, 0]);
  context.beginPath();
  context.arc(sourceX, sourceY, 4, 0, Math.PI * 2);
  context.fillStyle = `hsl(${hue} 95% 72%)`;
  context.fill();
}

function WavePhase({ open, order }) {
  const angle = (order % 1) * 360;
  return (
    <div className="slit-phase">
      <div className="slit-phase-wheel" aria-hidden="true">
        {open[0] && <i style={{ '--phase-angle': '0deg', '--phase-color': '#8ee9fa' }} />}
        {open[1] && <i style={{ '--phase-angle': `${angle}deg`, '--phase-color': '#ffcf88' }} />}
      </div>
      <div>
        <strong>Waves at the probe</strong>
        <p>{open.every(Boolean)
          ? `${Math.round(Math.abs(angle))}° phase difference modulo one cycle. Arrows together reinforce. Opposite arrows cancel.`
          : 'Open both slits to compare how the waves arrive.'}</p>
      </div>
    </div>
  );
}

function SlitPattern({ setup, openSlits, probe, onProbe, marks }) {
  const spacing = fringeWidth(setup);
  const hue = waveColor(setup.wavelength);
  const samples = Array.from({ length: 401 }, (_, index) => {
    const percent = index / 400 * 100;
    const position = (percent / 50 - 1) * SCREEN_HALF_WIDTH;
    return { percent, intensity: fringeIntensity(position / spacing, openSlits) };
  });
  const colors = samples.map(point => `hsl(${hue} 93% ${4 + 66 * point.intensity}%) ${point.percent}%`);
  const coordinates = samples.map(point => `${point.percent}% ${100 - point.intensity * 97}%`);
  const probePercent = (probe / SCREEN_HALF_WIDTH + 1) * 50;
  return (
    <section className="slit-pattern" aria-label="Screen close-up">
      <div className="slit-pattern-title"><h2>Screen close-up</h2><span>Relative intensity</span></div>
      <div className="slit-samples" aria-hidden="true">
        <div className="slit-stripes" style={{ background: `linear-gradient(90deg, ${colors.join(',')})` }} />
        <div className="slit-plot"><i style={{
          backgroundColor: `hsl(${hue} 80% 69%)`,
          clipPath: `polygon(0% 100%,${coordinates.join(',')},100% 100%)`,
        }} /></div>
        <i className="slit-probe-line" style={{ left: `${probePercent}%` }} />
        {marks.map((mark, index) => (
          <i className="slit-mark-line" key={index} style={{ left: `${(mark / SCREEN_HALF_WIDTH + 1) * 50}%` }}>{index + 1}</i>
        ))}
      </div>
      <div className="slit-ruler" aria-hidden="true"><span>−10 mm</span><span>0</span><span>+10 mm</span></div>
      <LensSlider label="Screen probe" value={probe} min={-SCREEN_HALF_WIDTH} max={SCREEN_HALF_WIDTH}
        step={.02} onChange={onProbe} unit="mm" />
    </section>
  );
}

const INTERFERENCE_STOPS = [
  { order: 0, label: 'Central bright fringe', path: '0', explanation: 'The paths are equal in length. The waves reach the screen in step, so their fields add to make a bright band.' },
  { order: .25, label: 'Between bright and dark', path: '¼ λ', explanation: 'The waves arrive a quarter-cycle apart. The combined field oscillates with a smaller amplitude, giving half the maximum intensity.' },
  { order: .5, label: 'First dark fringe', path: '½ λ', explanation: 'One path is half a wavelength longer. At every instant, one wave’s upward field equals the other’s downward field, so their sum is zero.' },
  { order: 1, label: 'Next bright fringe', path: '1 λ', explanation: 'The longer path adds a whole cycle. The waves line up again, so the next bright fringe is as bright as the centre in this model.' },
];

function fieldAt(time, order) {
  return Math.sin(2 * Math.PI * (time - order));
}

function WaveTrace({ label, color, time, signal, span = 2 }) {
  const canvas = useRef(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext('2d');
    if (!context) return;
    const { width, height } = element;
    const midpoint = height / 2;
    const end = width - 14;
    const start = 7;
    const yAt = fraction => midpoint - signal(time - (1 - fraction) * span) * height / 5;

    context.clearRect(0, 0, width, height);
    context.strokeStyle = '#3c5168';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(start, midpoint);
    context.lineTo(end, midpoint);
    context.moveTo(end, 4);
    context.lineTo(end, height - 4);
    context.stroke();
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.beginPath();
    for (let index = 0; index <= 160; index++) {
      const fraction = index / 160;
      const x = start + fraction * (end - start);
      const y = yAt(fraction);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
    context.fillStyle = color;
    context.beginPath();
    context.arc(end, yAt(1), 5, 0, Math.PI * 2);
    context.fill();
  }, [color, time, signal, span]);

  return (
    <div className="interference-trace">
      <strong style={{ color }}>{label}</strong>
      <canvas ref={canvas} width="900" height="115" aria-hidden="true" />
    </div>
  );
}

function InterferenceVisual() {
  const [stop, setStop] = useState(0);
  const [time, setTime] = useState(.25);
  const [playing, setPlaying] = useState(false);
  const { order, path, explanation } = INTERFERENCE_STOPS[stop];
  const intensity = Math.round(100 * fringeIntensity(order, 2));

  useEffect(() => {
    if (!playing) return undefined;
    let previous;
    let frame;
    function advance(timestamp) {
      if (previous !== undefined) {
        const increment = Math.min(timestamp - previous, 100) / 2500;
        setTime(value => (value + increment) % 1);
      }
      previous = timestamp;
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>How two waves make a fringe</h2>
      <p>Choose a point on the screen. Watch how the fields arriving from the two slits add at that point.</p>
      <div className="interference-screen lens-actions" role="group" aria-label="Screen positions">
        {INTERFERENCE_STOPS.map(({ label }, index) => (
          <button type="button" key={label} aria-pressed={stop === index} onClick={() => setStop(index)}>{label}</button>
        ))}
      </div>
      <div className="interference-light-strip" aria-hidden="true">
        <i style={{ left: `${order * 100}%` }} />
      </div>
      <div className="interference-grid">
        <figure className="interference-scope" aria-label="Three time traces showing the electric fields from slit 1, slit 2 and their sum on the same scale">
          <WaveTrace label="Field from slit 1" color="#8ee9fa" time={time} signal={t => fieldAt(t, 0)} />
          <WaveTrace label="Field from slit 2" color="#ffcf88" time={time} signal={t => fieldAt(t, order)} />
          <WaveTrace label="Combined field" color="#c6f5a2" time={time} signal={t => fieldAt(t, 0) + fieldAt(t, order)} />
          <figcaption>All three traces use the same scale. The dots show the fields at the current instant.</figcaption>
        </figure>
        <div className="interference-explanation">
          <dl>
            <div><dt>Path difference</dt><dd>{path}</dd></div>
            <div><dt>Relative intensity</dt><dd>{intensity}%</dd></div>
          </dl>
          <p>{explanation}</p>
        </div>
      </div>
      <div className="interference-playback lens-actions">
        <button type="button" onClick={() => setPlaying(value => !value)}>{playing ? 'Pause' : 'Play slow motion'}</button>
        <label className="lens-slider">
          <span>Scrub through one wave cycle</span>
          <input type="range" min="0" max="1" step=".01" value={time}
            onChange={event => { setPlaying(false); setTime(Number(event.target.value)); }} />
        </label>
      </div>
    </section>
  );
}


function DoubleSlitLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [setup, setSetup] = useState(SLIT_START);
  const [probe, setProbe] = useState(0);
  const [open, setOpen] = useState([true, true]);
  const [marks, setMarks] = useState([]);
  const spacing = fringeWidth(setup);
  const openSlits = open.filter(Boolean).length;
  const order = probe / spacing;
  const intensity = fringeIntensity(order, openSlits);

  function change(key, value) {
    setSetup(current => ({ ...current, [key]: value }));
    setMarks([]);
  }

  function reset() {
    setSetup(SLIT_START);
    setProbe(0);
    setOpen([true, true]);
    setMarks([]);
  }

  return (
    <article className="lens-lab slit-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · WAVE OPTICS</span>
        <h1>Young’s Double-Slit Experiment</h1>
        <p>Move the screen, change the slit gap, and measure where two light waves reinforce or cancel.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' ? (
        <section className="lens-summary" aria-label="Summary">
          <h2>Why alternating bands appear</h2>
          <ul>
            <li>One light source illuminates two narrow openings. The outgoing waves stay in step at their sources.</li>
            <li>At the screen, the two paths generally have different lengths. A whole number of wavelengths gives a bright fringe. An odd number of half wavelengths gives a dark fringe.</li>
            <li>The small-angle fringe spacing is <strong>β = λD/d</strong>, where λ is wavelength, D is screen distance and d is slit separation.</li>
          </ul>
          <p>The bench exaggerates the slit gap and uses equal-strength, narrow slits. With one slit open, the display shows the interference model’s single contribution. Finite slit width and its diffraction envelope are outside this model.</p>
          <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part II · Chapter 10 ↗</a>
        </section>
      ) : section === 'Visualize' ? (
        <InterferenceVisual />
      ) : section === 'Practice' ? (
        <PracticePlaceholder />
      ) : (
        <section className="lens-workspace" aria-label="Experiment">
          <div className="lens-inquiry">
            <h2>Measure a fringe</h2>
            <p>Place the probe on a bright peak and mark it. Find the next bright peak and mark it too. Compare your measured spacing with β, then change one control and repeat.</p>
          </div>
          <div className="lens-grid">
            <div>
              <OpticalScene initialView={SLIT_CAMERA} alternateView={SLIT_SCREEN_VIEW}
                alternateLabel="Screen view"
                label={`Rotatable double-slit apparatus with ${openSlits} slits open`}
                draw={(context, width, height, view) => drawDoubleSlitScene(context, width, height, setup, probe, open, view)} />
              <p className="lens-optics-note">Cyan and gold show the two paths to the white probe line. Bench dimensions are schematic.</p>
              <SlitPattern setup={setup} openSlits={openSlits} probe={probe} onProbe={setProbe} marks={marks} />
              <WavePhase open={open} order={order} />
              <div className="lens-actions slit-measurement">
                <button type="button" disabled={openSlits !== 2 || marks.length === 2}
                  onClick={() => setMarks(current => [...current, probe])}>Mark peak {Math.min(2, marks.length + 1)}</button>
                <button type="button" disabled={!marks.length} onClick={() => setMarks([])}>Clear marks</button>
                <output aria-live="polite">{marks.length === 2
                  ? `Measured spacing: ${Math.abs(marks[1] - marks[0]).toFixed(2)} mm`
                  : marks.length === 1 ? `First mark: ${marks[0].toFixed(2)} mm` : ''}</output>
              </div>
            </div>
            <aside className="lens-controls" aria-label="Double-slit controls">
              <div className="lens-controls-header"><h2>Bench controls</h2><button type="button" onClick={reset}>Reset</button></div>
              <LensSlider label="Wavelength" value={setup.wavelength} min={420} max={650} step={5}
                onChange={value => change('wavelength', value)} unit="nm" />
              <LensSlider label="Slit separation" value={setup.separation} min={.18} max={.72} step={.01}
                onChange={value => change('separation', value)} unit="mm" />
              <LensSlider label="Screen distance" value={setup.screenDistance} min={.7} max={2.1} step={.05}
                onChange={value => change('screenDistance', value)} unit="m" />
              <div className="slit-switches">
                {open.map((enabled, index) => <label key={index}>
                  <input type="checkbox" checked={enabled} onChange={() => {
                    setOpen(current => current.map((value, slot) => slot === index ? !value : value));
                    setMarks([]);
                  }} /> Slit {index + 1} open
                </label>)}
              </div>
            </aside>
          </div>
          <dl className="lens-readouts slit-readouts">
            <div><dt>Fringe spacing β</dt><dd>{openSlits === 2 ? `${spacing.toFixed(2)} mm` : '—'}</dd></div>
            <div><dt>Probe position</dt><dd>{probe.toFixed(2)} mm</dd></div>
            <div><dt>Path difference Δℓ</dt><dd>{openSlits === 2 ? `${Math.abs(order).toFixed(2)} λ` : '—'}</dd></div>
            <div><dt>Probe intensity</dt><dd>{Math.round(intensity * 100)}%</dd></div>
          </dl>
        </section>
      )}
    </article>
  );
}

const SLIT_CAMERA = { yaw: .51, pitch: .43 };
const SLIT_SCREEN_VIEW = { yaw: Math.PI / 2, pitch: 0 };

const PHOTOELECTRIC_LAB = 'class-12-leph1-photoelectric-threshold';
const PHOTON_CONSTANT = 1239.841984; // hc in eV nm
const PHOTO_METALS = [
  { name: 'Caesium', work: 2.14 },
  { name: 'Potassium', work: 2.30 },
  { name: 'Sodium', work: 2.75 },
];
const PHOTO_START = { wavelength: 405, metal: 0, intensity: 60, voltage: .5 };
const PHOTO_CAMERA = { yaw: -.44, pitch: .32 };
const PHOTO_VOLTAGE_LIMIT = 5;

function photoelectricState(wavelength, work) {
  const energy = PHOTON_CONSTANT / wavelength;
  return { energy, work, threshold: PHOTON_CONSTANT / work, maximum: Math.max(0, energy - work) };
}

function photoCurrent(voltage, intensity, maximum) {
  if (maximum <= 0 || voltage <= -maximum) return 0;
  // Simple collection model: a uniform normal-energy distribution for the
  // retarding branch and a geometry-dependent collection ramp above zero.
  const collected = voltage < 0 ? .7 * (1 + voltage / maximum) : .7 + .3 * Math.min(voltage / 1.5, 1);
  return intensity * collected;
}

function PracticePlaceholder() {
  return <section className="lens-summary" aria-label="Practice"><h2>Practice</h2><p>Reserved for the AI practice experience.</p></section>;
}

const PHOTO_OBSERVATIONS = [
  { label: 'Below threshold', wavelength: 650, explanation: 'A photon carries too little energy to free an electron. More photons of this wavelength still cannot cause emission in this model.' },
  { label: 'Just above threshold', wavelength: 570, explanation: 'The photon pays the work function and leaves the fastest electrons with very little kinetic energy.' },
  { label: 'Well above threshold', wavelength: 380, explanation: 'The metal requires the same escape energy. The additional photon energy increases the maximum kinetic energy.' },
];

function PhotoEnergyVisual() {
  const [observation, setObservation] = useState(0);
  const { wavelength, explanation } = PHOTO_OBSERVATIONS[observation];
  const { energy, work, maximum } = photoelectricState(wavelength, PHOTO_METALS[0].work);
  const scale = 4;
  return (
    <section className="interference-visual photo-visual" aria-label="Visualize">
      <h2>Where does one photon’s energy go?</h2>
      <p>Compare three photons striking the same caesium surface. The work function is the minimum energy needed to escape.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Photon energy examples">
        {PHOTO_OBSERVATIONS.map(({ label }, index) => <button type="button" key={label}
          aria-pressed={index === observation} onClick={() => setObservation(index)}>{label}</button>)}
      </div>
      <figure className="photo-energy" aria-label={`Photon energy ${energy.toFixed(2)} electron volts. Work function ${work.toFixed(2)} electron volts. ${maximum > 0 ? 'Emission' : 'No emission'}.`}>
        <div className="photo-energy-label"><strong>Incident photon</strong><span>{wavelength} nm · {energy.toFixed(2)} eV</span></div>
        <div className="photo-energy-track"><div className="photo-energy-photon" style={{ width: `${energy / scale * 100}%` }} />
          <i style={{ left: `${work / scale * 100}%` }} /></div>
        <div className="photo-energy-label"><strong>Energy after absorption</strong>
          <span>{maximum > 0 ? `Maximum kinetic energy ${maximum.toFixed(2)} eV` : 'No photoelectron'}</span></div>
        <div className="photo-energy-track">
          {maximum > 0 && <>
            <div className="photo-energy-work" style={{ width: `${work / scale * 100}%` }} />
            <div className="photo-energy-electron" style={{ width: `${maximum / scale * 100}%` }} />
          </>}
          <i style={{ left: `${work / scale * 100}%` }} />
        </div>
        <div className="photo-energy-axis" aria-hidden="true">{[0, 1, 2, 3, 4].map(value => <span key={value}>{value} eV</span>)}</div>
        <figcaption>Dashed marker = caesium’s work function ({work.toFixed(2)} eV). Amber = escape energy. Green = remaining kinetic energy.</figcaption>
      </figure>
      <p className="photo-observation" role="status">{explanation}</p>
    </section>
  );
}

function drawPhotoTube(context, width, height, view, setup, result, tick) {
  context.clearRect(0, 0, width, height);
  const scale = Math.min(width / 200, height / 107);
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const planeX = 47;
  const beamHue = setup.wavelength < 420 ? 270 : waveColor(setup.wavelength);
  const project = ([x, y, z]) => [
    width * .5 + scale * (x * cos + z * sin),
    height * .53 + scale * ((z * cos - x * sin) * Math.sin(view.pitch) - y * Math.cos(view.pitch)),
  ];

  function path(points, color, fill, lineWidth = 1) {
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    if (fill) {
      context.closePath();
      context.fillStyle = fill;
      context.fill();
    }
    context.strokeStyle = color;
    context.lineWidth = lineWidth;
    context.stroke();
  }

  function dot(point, color, radius) {
    context.beginPath();
    context.arc(...project(point), radius, 0, 2 * Math.PI);
    context.fillStyle = color;
    context.fill();
  }

  function label(heading, point) {
    context.fillStyle = '#d7e8fa';
    context.font = '600 12px system-ui';
    context.textAlign = 'center';
    context.fillText(heading, ...project(point));
  }

  const ring = x => Array.from({ length: 37 }, (_, index) => {
    const angle = index / 36 * 2 * Math.PI;
    return [x, 21 * Math.cos(angle), 18 * Math.sin(angle)];
  });
  for (const x of [-58, 58]) path(ring(x), '#7299bc99', '#31537633');
  for (const [y, z] of [[21, 0], [-21, 0], [0, -18], [0, 18]]) path([[-58, y, z], [58, y, z]], '#6d8ca877');
  for (const [x, color, fill] of [[-planeX, '#79d8ff', '#276688aa'], [planeX, '#e5c69e', '#926e4aaa']]) {
    path([[x, -15, -10], [x, 15, -10], [x, 15, 10], [x, -15, 10]], color, fill, 1.4);
    path([[x, -15, 0], [x, 15, 0]], color, null, 1.4);
    path([[x, -15, 0], [x, -31, 0], [x / 4, -31, 0]], color);
  }
  path([[-10, -27, 0], [-10, -35, 0]], '#c2d6e9');
  path([[10, -26, 0], [10, -36, 0]], '#c2d6e9');
  label('Emitter', [-planeX, 26, 0]);
  label('Collector', [planeX, 26, 0]);
  label('Adjustable bias', [0, -41, 0]);
  label('Light', [-73, 32, 0]);

  const packetCount = Math.ceil(setup.intensity / 11);
  for (let index = 0; index < packetCount; index++) {
    const phase = (tick * .9 + index / packetCount) % 1;
    const offset = (index % 3 - 1) * 4;
    dot([-77 + 30 * phase, 27 * (1 - phase) + offset, offset], `hsl(${beamHue} 90% 74%)`, 2.6);
  }

  if (result.maximum <= 0) return;
  const electronCount = Math.ceil(setup.intensity / 6);
  for (let index = 0; index < electronCount; index++) {
    const fraction = ((index * 7 % electronCount) + .5) / electronCount;
    const energy = result.maximum * fraction;
    const speed = Math.sqrt(energy);
    const voltage = setup.voltage;
    const reaches = energy + voltage >= 0;
    const transit = reaches ? 2 / (speed + Math.sqrt(Math.max(0, energy + voltage))) : -4 * speed / voltage;
    const elapsed = ((tick * (.55 + .14 * Math.min(2, speed)) + index / electronCount) % 1) * 1.22;
    if (elapsed > 1) continue;
    const t = elapsed * transit;
    const progress = limit(speed * t + voltage * t ** 2 / 4, 0, 1);
    const spread = (index % 5 - 2) * 3.2;
    dot([-planeX + 2 * planeX * progress, spread, (index % 3 - 1) * 5], reaches ? '#a9f2a9' : '#ffbc93', 2.5);
  }
}

function PhotoTube({ setup, result }) {
  const [moving, setMoving] = useState(() => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [tick, setTick] = useState(.2);

  useEffect(() => {
    if (!moving) return undefined;
    const timer = window.setInterval(() => setTick(value => value + .04), 40);
    return () => window.clearInterval(timer);
  }, [moving]);

  return (
    <>
      <OpticalScene initialView={PHOTO_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Side view"
        label="Rotatable evacuated tube with illuminated emitter and collector"
        draw={(context, width, height, view) => drawPhotoTube(context, width, height, view, setup, result, tick)} />
      <div className="lens-actions photo-motion">
        <button type="button" onClick={() => setMoving(value => !value)}>{moving ? 'Pause particles' : 'Animate particles'}</button>
        <span>Violet represents short-wavelength light. Green electrons can cross the gap. Amber electrons turn back.</span>
      </div>
    </>
  );
}

function PhotoGraph({ setup, result, readings }) {
  const makeX = voltage => (voltage / PHOTO_VOLTAGE_LIMIT + 1) * 50;
  const curve = Array.from({ length: 201 }, (_, index) => {
    const voltage = (index / 100 - 1) * PHOTO_VOLTAGE_LIMIT;
    return `${index / 2}% ${100 - photoCurrent(voltage, setup.intensity, result.maximum) * .96}%`;
  });
  const current = photoCurrent(setup.voltage, setup.intensity, result.maximum);
  return (
    <figure className="slit-pattern photo-graph" aria-label={`Photocurrent versus collector voltage. At ${setup.voltage} volts, relative current is ${current.toFixed(1)} percent.`}>
      <figcaption className="slit-pattern-title"><strong>Photocurrent vs collector bias</strong><span>Relative current (%)</span></figcaption>
      <div className="photo-plot">
        <i className="photo-curve" style={{ clipPath: `polygon(0 100%,${curve.join(',')},100% 100%)` }} />
        <i className="photo-graph-cursor" style={{ left: `${makeX(setup.voltage)}%`, bottom: `${current * .96}%` }} />
        {readings.map(point => <i key={point.voltage} className="photo-recorded-point"
          style={{ left: `${makeX(point.voltage)}%`, bottom: `${point.current * .96}%` }} />)}
      </div>
      <div className="slit-ruler" aria-hidden="true"><span>−5 V</span><span>0 V</span><span>+5 V</span></div>
    </figure>
  );
}

function PhotoExperiment({ setup, setSetup, readings, setReadings }) {
  const metal = PHOTO_METALS[setup.metal];
  const result = photoelectricState(setup.wavelength, metal.work);
  const current = photoCurrent(setup.voltage, setup.intensity, result.maximum);

  function change(key, value) {
    setSetup(previous => ({ ...previous, [key]: value }));
    if (key !== 'voltage') setReadings([]);
  }

  function record() {
    setReadings(previous => [...previous.filter(point => point.voltage !== setup.voltage),
      { voltage: setup.voltage, current }].sort((a, b) => a.voltage - b.voltage));
  }

  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Stop the photocurrent</h2>
        <p>Start at positive collector bias. Lower it until the current first reaches zero and record that bias. Increase intensity at the same wavelength and check whether the cutoff moves.</p>
      </div>
      <div className="lens-grid">
        <div>
          <PhotoTube setup={setup} result={result} />
          <PhotoGraph setup={setup} result={result} readings={readings} />
          <div className="lens-actions photo-motion">
            <button type="button" onClick={record}>Record reading</button>
            <button type="button" disabled={!readings.length} onClick={() => setReadings([])}>Clear readings</button>
          </div>
          {readings.length > 0 && <div className="photo-table">
            <table><caption>Recorded readings for this light and emitter</caption>
              <thead><tr><th scope="col">Collector bias (V)</th><th scope="col">Relative current (%)</th></tr></thead>
              <tbody>{readings.map(({ voltage, current: value }) =>
                <tr key={voltage}><td>{voltage.toFixed(2)}</td><td>{value.toFixed(1)}</td></tr>)}</tbody>
            </table>
          </div>}
        </div>
        <aside className="lens-controls" aria-label="Photoelectric apparatus controls">
          <div className="lens-controls-header"><h2>Apparatus controls</h2>
            <button type="button" onClick={() => { setSetup(PHOTO_START); setReadings([]); }}>Reset</button>
          </div>
          <label className="photo-metal"><span>Emitter metal</span>
            <select value={setup.metal} onChange={event => change('metal', Number(event.target.value))}>
              {PHOTO_METALS.map(({ name, work }, index) => <option key={name} value={index}>{name} · {work.toFixed(2)} eV</option>)}
            </select>
          </label>
          <LensSlider label="Wavelength" value={setup.wavelength} min={180} max={750} step={1}
            onChange={value => change('wavelength', value)} unit="nm" />
          <LensSlider label="Relative light intensity" value={setup.intensity} min={0} max={100}
            onChange={value => change('intensity', value)} unit="%" />
          <LensSlider label="Collector bias" value={setup.voltage} min={-PHOTO_VOLTAGE_LIMIT} max={PHOTO_VOLTAGE_LIMIT}
            step={.05} onChange={value => change('voltage', value)} unit="V" />
          <p className="lens-optics-note">Bias is measured relative to the emitter. Negative bias repels electrons.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Photon energy</dt><dd>{result.energy.toFixed(2)} eV</dd></div>
        <div><dt>Threshold wavelength</dt><dd>{Math.round(result.threshold)} nm</dd></div>
        <div><dt>Emitter work function</dt><dd>{metal.work.toFixed(2)} eV</dd></div>
        <div><dt>Relative photocurrent</dt><dd>{current.toFixed(1)}%</dd></div>
      </dl>
      <details className="photo-explanation">
        <summary>Compare with the predicted cutoff</summary>
        <p>{result.maximum > 0 && setup.intensity > 0
          ? `The current should reach zero at a collector bias of −${result.maximum.toFixed(2)} V. The stopping potential magnitude is ${result.maximum.toFixed(2)} V.`
          : 'To measure a cutoff, first turn on the light and choose a wavelength short enough to cause emission.'}</p>
      </details>
      <p className="lens-optics-note">The curve uses a simplified collection model. Dots show representative paths, with time and apparatus dimensions exaggerated. Relative current is scaled to the full-intensity saturation level.</p>
    </section>
  );
}

function PhotoelectricLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [setup, setSetup] = useState(PHOTO_START);
  const [readings, setReadings] = useState([]);
  return (
    <article className="lens-lab photo-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · DUAL NATURE OF RADIATION AND MATTER</span>
        <h1>The Photoelectric Effect</h1>
        <p>See light free electrons from a metal, then change the collector voltage to find out how much energy they carry.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>One photon transfers energy to one electron</h2>
        <ul>
          <li>Photon energy is <strong>E = hν = hc/λ</strong>. The work function φ depends on the metal surface.</li>
          <li>Above the threshold frequency φ/h, the fastest emitted electrons have <strong>Kₘₐₓ = hν − φ</strong>.</li>
          <li>A negative collector bias can stop those electrons. The stopping potential magnitude satisfies <strong>eVₛ = Kₘₐₓ</strong>.</li>
          <li>At fixed frequency and emitter material, increasing intensity raises current without changing stopping potential.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part II · Chapter 11, sections 11.4–11.6 ↗</a>
      </section>}
      {section === 'Visualize' && <PhotoEnergyVisual />}
      {section === 'Experiment' && <PhotoExperiment setup={setup} setSetup={setSetup} readings={readings} setReadings={setReadings} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const HYDROGEN_LAB = 'class-12-leph1-hydrogen-energy-levels';
const HYDROGEN_LEVELS = [1, 2, 3, 4, 5, 6];
const HYDROGEN_SERIES = ['Lyman', 'Balmer', 'Paschen', 'Brackett', 'Pfund'];
const HYDROGEN_CAMERA = { yaw: -.44, pitch: .56 };
const HYDROGEN_TOP = { yaw: 0, pitch: Math.PI / 2 };

const hydrogenEnergy = level => -13.6 / level ** 2;

function hydrogenTransition(initial, final) {
  const change = hydrogenEnergy(final) - hydrogenEnergy(initial);
  const energy = Math.abs(change);
  const wavelength = energy === 0 ? null : PHOTON_CONSTANT / energy;
  const band = wavelength === null ? null : wavelength < 380 ? 'Ultraviolet' : wavelength <= 750 ? 'Visible' : 'Infrared';
  return { initial, final, energy, wavelength, band, type: change < 0 ? 'Emission' : change > 0 ? 'Absorption' : 'No transition' };
}

function hydrogenLineColor({ wavelength, band }) {
  if (band === 'Visible') return `hsl(${waveColor(wavelength)} 90% 70%)`;
  return band === 'Ultraviolet' ? '#b9a5ff' : '#ffc38d';
}

const HYDROGEN_EXAMPLES = [
  { initial: 2, final: 1, label: 'Drop to the ground state', note: 'The large energy gap produces an ultraviolet photon.' },
  { initial: 3, final: 2, label: 'Drop to level 2', note: 'This smaller gap produces the red hydrogen line.' },
  { initial: 2, final: 3, label: 'Climb to level 3', note: 'The reverse transition absorbs a photon of the same energy and wavelength.' },
];

function HydrogenVisual() {
  const [example, setExample] = useState(0);
  const { initial, final, note } = HYDROGEN_EXAMPLES[example];
  const transition = hydrogenTransition(initial, final);
  const y = level => hydrogenEnergy(level) / -13.6 * 86 + 6;
  const top = Math.min(y(initial), y(final));
  const drop = transition.type === 'Emission';

  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Each photon carries the gap between two levels</h2>
      <p>Follow a jump on the energy ladder. Compare a large gap, a smaller gap and the same jump in reverse.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Example transitions">
        {HYDROGEN_EXAMPLES.map(({ label }, index) => <button type="button" key={label} aria-pressed={example === index}
          onClick={() => setExample(index)}>{label}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="hydrogen-ladder" role="img"
          aria-label={`${transition.type} from level ${initial} to level ${final}. Levels become closer together as energy increases towards zero.`}>
          <span className="hydrogen-limit">0 eV · ionisation limit</span>
          {[1, 2, 3].map(level => <div key={level} className="hydrogen-level"
            data-active={level === initial || level === final} style={{ top: `${y(level)}%` }}>
            <span>n = {level}</span><span>{hydrogenEnergy(level).toFixed(2)} eV</span>
          </div>)}
          <i key={example} className={`hydrogen-jump ${drop ? 'hydrogen-jump-down' : 'hydrogen-jump-up'}`}
            style={{ top: `${top}%`, height: `${Math.abs(y(initial) - y(final))}%`, color: hydrogenLineColor(transition) }} />
        </div>
        <div className="interference-explanation">
          <dl>
            <div><dt>Transition</dt><dd>n = {initial} → {final}</dd></div>
            <div><dt>Photon energy</dt><dd>{transition.energy.toFixed(2)} eV</dd></div>
            <div><dt>{transition.type} wavelength</dt><dd>{transition.wavelength.toFixed(1)} nm</dd></div>
          </dl>
          <p role="status">{note}</p>
        </div>
      </div>
    </section>
  );
}

function drawHydrogenAtom(context, width, height, view, initial, observed, progress) {
  context.clearRect(0, 0, width, height);
  const scale = Math.min(width / 192, height / 106);
  const radius = level => 10 + 7 * level;
  const turning = Math.cos(view.yaw);
  const across = Math.sin(view.yaw);

  function project([x, y, z]) {
    const horizontal = x * turning + z * across;
    const depth = z * turning - x * across;
    return [width / 2 + scale * horizontal,
      height * .5 + scale * (depth * Math.sin(view.pitch) - y * Math.cos(view.pitch))];
  }

  function curve(points, color, weight) {
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }

  function glowingPoint(point, size, color) {
    const [x, y] = project(point);
    const fill = context.createRadialGradient(x, y, 1, x, y, size * 2.6);
    fill.addColorStop(0, '#fff');
    fill.addColorStop(.25, color);
    fill.addColorStop(1, 'transparent');
    context.beginPath();
    context.arc(x, y, size * 2.6, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill();
  }

  const degree = .72;
  const orbitPoint = (level, angle) => [radius(level) * Math.cos(angle), 0, radius(level) * Math.sin(angle)];
  // A bound electron changes level at the animation's event time.
  const transferred = observed && progress >= .48;
  const active = transferred ? observed.final : initial;
  for (const level of HYDROGEN_LEVELS) {
    const points = Array.from({ length: 81 }, (_, index) => orbitPoint(level, index / 80 * 2 * Math.PI));
    curve(points, level === active ? '#8bd5f6' : '#526b86', level === active ? 2 : 1);
    const end = project(orbitPoint(level, Math.PI));
    context.fillStyle = level === active ? '#d2f3ff' : '#bac9db';
    context.font = '600 11px system-ui';
    context.textAlign = 'center';
    context.fillText(String(level), end[0], end[1] - 5);
  }
  glowingPoint([0, 0, 0], 6, '#ffd094');
  glowingPoint(orbitPoint(active, degree), 4.8, '#8edbff');
  if (!observed || progress >= 1) return;

  const emission = observed.type === 'Emission';
  if ((emission && progress < .48) || (!emission && transferred)) return;
  const [x0, , z0] = orbitPoint(observed.final, degree);
  const [absorbX, , absorbZ] = orbitPoint(initial, degree);
  const sweep = emission ? (progress - .48) / .52 : 1 - progress / .48;
  const length = 14;
  const start = (emission ? x0 : absorbX) + 7 + sweep * 46;
  const z = emission ? z0 : absorbZ;
  const wave = Array.from({ length: 29 }, (_, index) => {
    const fraction = index / 28;
    const envelope = Math.sin(Math.PI * fraction);
    return [start + fraction * length, 4 * envelope * Math.sin(5 * Math.PI * fraction), z];
  });
  curve(wave, hydrogenLineColor(observed), 2.4);
}

function HydrogenAtomScene({ initial, observed, run }) {
  const [frame, setFrame] = useState({ run: 0, progress: 1 });
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (!run || reducedMotion) return undefined;
    let first;
    let handle;
    function tick(timestamp) {
      first ??= timestamp;
      const progress = Math.min(1, (timestamp - first) / 1200);
      setFrame({ run, progress });
      if (progress < 1) handle = requestAnimationFrame(tick);
    }
    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }, [run, reducedMotion]);

  const progress = !observed || reducedMotion ? 1 : frame.run === run ? frame.progress : 0;
  return <OpticalScene initialView={HYDROGEN_CAMERA} alternateView={HYDROGEN_TOP} alternateLabel="Top view"
    label={`Rotatable Bohr model of hydrogen. Highlighted level n equals ${observed && progress >= .48 ? observed.final : initial}.`}
    draw={(context, width, height, view) => drawHydrogenAtom(context, width, height, view, initial, observed, progress)} />;
}

const spectrumPosition = wavelength => Math.log(wavelength / 85) / Math.log(8000 / 85) * 100;

function HydrogenSpectrum({ readings, observed }) {
  const lines = readings.filter(reading => reading.type === 'Emission');
  const ultraviolet = spectrumPosition(380);
  const visible = spectrumPosition(750);
  return (
    <div className="slit-pattern hydrogen-spectrum" aria-label="Hydrogen spectrometer">
      <div className="slit-pattern-title"><h2>Recorded emission lines</h2><span>Log wavelength scale</span></div>
      <div className="hydrogen-spectrum-regions" aria-hidden="true"
        style={{ gridTemplateColumns: `${ultraviolet}fr ${visible - ultraviolet}fr ${100 - visible}fr` }}>
        <span>UV</span><span>Visible</span><span>IR</span>
      </div>
      <div className="hydrogen-spectrum-track">
        {lines.map(line => <i key={`${line.initial}-${line.final}`} title={`n = ${line.initial} → ${line.final}: ${line.wavelength.toFixed(1)} nm`}
          data-current={observed?.type === 'Emission' && observed.initial === line.initial && observed.final === line.final}
          style={{ left: `${spectrumPosition(line.wavelength)}%`, color: hydrogenLineColor(line) }} />)}
      </div>
      <div className="slit-ruler" aria-hidden="true"><span>85 nm</span><span>8,000 nm</span></div>
      {!lines.length && <p className="lens-optics-note">Run an emission transition to add its line.</p>}
      {readings.length > 0 && <div className="photo-table">
        <table><caption>Recorded transitions</caption>
          <thead><tr><th scope="col">Levels</th><th scope="col">Photon energy</th><th scope="col">Wavelength</th><th scope="col">Process</th></tr></thead>
          <tbody>{readings.map(reading => (
            <tr key={`${reading.initial}-${reading.final}`}>
              <td>{reading.initial} → {reading.final}</td><td>{reading.energy.toFixed(2)} eV</td>
              <td>{reading.wavelength.toFixed(1)} nm</td><td>{reading.type}{reading.type === 'Emission' ? ` · ${HYDROGEN_SERIES[reading.final - 1]}` : ''}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>}
      <p className="lens-optics-note">UV and IR lines use representative colours. Line brightness is schematic.</p>
    </div>
  );
}

const HYDROGEN_START = { initial: 3, final: 2, readings: [], observed: null, run: 0 };

function HydrogenExperiment({ setup, update }) {
  const { initial, final, observed, readings, run } = setup;
  const next = hydrogenTransition(initial, final);
  const active = observed?.final ?? initial;

  function change(key, level) {
    update(state => ({ ...state, [key]: level, observed: null }));
  }

  function fire() {
    if (next.wavelength === null) return;
    update(state => {
      const known = state.readings.some(reading => reading.initial === initial && reading.final === final);
      return { ...state, observed: next, run: state.run + 1, readings: known ? state.readings : [...state.readings, next] };
    });
  }

  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry">
        <h2>Build a hydrogen spectrum</h2>
        <p>Record 3 → 2, 4 → 2 and 5 → 2. Compare the three Balmer lines, then reverse one transition to see which wavelength the atom absorbs.</p>
      </div>
      <div className="lens-grid">
        <div>
          <HydrogenAtomScene initial={initial} observed={observed} run={run} />
          <p className="lens-optics-note">The rings show Bohr’s allowed levels with compressed spacing. The model shows a level change as a jump. Photon motion is slowed for observation.</p>
          <HydrogenSpectrum readings={readings} observed={observed} />
        </div>
        <aside className="lens-controls" aria-label="Hydrogen transition controls">
          <div className="lens-controls-header"><h2>Set a transition</h2><button type="button" onClick={() => update(HYDROGEN_START)}>Reset</button></div>
          {[['Initial level', 'initial', initial], ['Final level', 'final', final]].map(([label, key, value]) => (
            <fieldset className="hydrogen-selector" key={key}>
              <legend>{label}</legend>
              <div className="lens-positions">
                {HYDROGEN_LEVELS.map(level => <button type="button" key={level} aria-pressed={level === value}
                  onClick={() => change(key, level)}>{level}</button>)}
              </div>
            </fieldset>
          ))}
          <div className="lens-actions hydrogen-run">
            <button type="button" disabled={initial === final} onClick={fire}>
              {initial === final ? 'Choose different levels' : next.type === 'Emission' ? 'Trigger emission' : 'Send matching photon'}
            </button>
          </div>
          <p className="lens-optics-note">
            {initial === final ? 'A photon is exchanged only when the level changes.'
              : next.type === 'Absorption' ? 'This source supplies a photon tuned to the selected energy gap.'
                : 'The atom starts in the selected excited state.'}
          </p>
        </aside>
      </div>
      <dl className="lens-readouts" aria-label="Transition readouts">
        <div><dt>Final model state</dt><dd>n = {active}</dd></div>
        <div><dt>Photon energy</dt><dd>{observed ? `${observed.energy.toFixed(2)} eV` : '—'}</dd></div>
        <div><dt>Wavelength</dt><dd>{observed ? `${observed.wavelength.toFixed(1)} nm` : '—'}</dd></div>
        <div><dt>Spectral region</dt><dd>{observed?.band ?? '—'}</dd></div>
      </dl>
    </section>
  );
}

function HydrogenLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [setup, setSetup] = useState(HYDROGEN_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · ATOMS</span>
        <h1>Hydrogen Energy Levels</h1>
        <p>Watch an electron change levels, then build a spectrum one photon at a time.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Hydrogen has discrete energy levels</h2>
        <ul>
          <li>In the Bohr model, allowed energies are <strong>Eₙ = −13.6/n² eV</strong>. Level 1 is the ground state. The ionisation limit is 0 eV.</li>
          <li>A transition down emits a photon. A transition up absorbs a photon with the matching energy. For either direction <strong>hν = |E𝒇 − Eᵢ|</strong>.</li>
          <li>Emission lines ending at n = 1 are in the Lyman series, those at n = 2 in the Balmer series, and those at n = 3 in the Paschen series.</li>
        </ul>
        <p>The model uses Bohr’s levels for hydrogen and explores transitions among n = 1 through 6. The rings represent the historical model of the atom.</p>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part II · Chapter 12, sections 12.4–12.5 ↗</a>
      </section>}
      {section === 'Visualize' && <HydrogenVisual />}
      {section === 'Experiment' && <HydrogenExperiment setup={setup} update={setSetup} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const BINDING_LAB = 'class-12-leph1-binding-energy-per-nucleon';
const HYDROGEN_ATOMIC_MASS = 1.00782503223;
const NEUTRON_MASS = 1.00866491606;
const MASS_ENERGY = 931.49410372; // MeV per u
const NUCLEUS_CAMERA = { yaw: -.48, pitch: .31 };
const NUCLEUS_FRONT = { yaw: 0, pitch: 0 };

const NUCLEI = [
  { symbol: 'H', name: 'Hydrogen', a: 2, z: 1, mass: 2.01410177812 },
  { symbol: 'He', name: 'Helium', a: 3, z: 2, mass: 3.0160293201 },
  { symbol: 'He', name: 'Helium', a: 4, z: 2, mass: 4.00260325413 },
  { symbol: 'Li', name: 'Lithium', a: 6, z: 3, mass: 6.0151228874 },
  { symbol: 'C', name: 'Carbon', a: 12, z: 6, mass: 12 },
  { symbol: 'O', name: 'Oxygen', a: 16, z: 8, mass: 15.99491461957 },
  { symbol: 'Fe', name: 'Iron', a: 56, z: 26, mass: 55.93493633 },
  { symbol: 'Ni', name: 'Nickel', a: 62, z: 28, mass: 61.92834537 },
  { symbol: 'Pb', name: 'Lead', a: 208, z: 82, mass: 207.9766525 },
];

function bindingEnergy({ a, z, mass }) {
  const neutrons = a - z;
  // Neutral atomic masses keep electron counts equal on both sides.
  const separated = z * HYDROGEN_ATOMIC_MASS + neutrons * NEUTRON_MASS;
  const defect = separated - mass;
  const total = defect * MASS_ENERGY;
  return { neutrons, separated, defect, total, average: total / a };
}

function BindingVisual() {
  const [separated, setSeparated] = useState(false);
  const helium = NUCLEI.find(nucleus => nucleus.a === 4);
  const energy = bindingEnergy(helium);

  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Separating a nucleus takes energy</h2>
      <p>Switch between a helium-4 nucleus and its four separated nucleons. Watch how the rest mass changes between the two states.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Helium-4 configuration">
        <button type="button" aria-pressed={!separated} onClick={() => setSeparated(false)}>Bound nucleus</button>
        <button type="button" aria-pressed={separated} onClick={() => setSeparated(true)}>Separated nucleons</button>
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="binding-figure">
          <div className="binding-cluster" aria-hidden="true" data-separated={separated}>
            {[['P', -1, -1], ['N', 1, -1], ['N', -1, 1], ['P', 1, 1]].map(([kind, x, y], index) =>
              <span key={index} className={`binding-sphere binding-${kind}`} style={{ '--x': x, '--y': y }}>{kind}</span>)}
          </div>
          <figcaption>{separated ? 'Two separated protons and two separated neutrons' : 'Two protons and two neutrons bound together'}</figcaption>
          <div className="binding-mass-detail">
            <strong>Zoom in on the mass difference</strong>
            <div className="binding-mass-track" aria-hidden="true"><i data-separated={separated} /></div>
            <span>Bound mass</span><span>Mass of separated parts</span>
          </div>
        </figure>
        <div className="interference-explanation">
          <dl>
            <div><dt>Mass defect Δm</dt><dd>{energy.defect.toFixed(5)} u</dd></div>
            <div><dt>Energy to separate all four</dt><dd>{energy.total.toFixed(2)} MeV</dd></div>
            <div><dt>Energy per nucleon</dt><dd>{energy.average.toFixed(2)} MeV</dd></div>
          </dl>
          <p role="status">{separated
            ? 'The separated parts have the greater total rest mass. The energy supplied to separate them equals the mass difference times c².'
            : 'The bound state has the lower rest mass. Forming it from free nucleons releases energy.'}</p>
        </div>
      </div>
    </section>
  );
}

function nucleusPoints(a, z) {
  // Close-packed schematic positions. Assign exactly Z protons among A points.
  const lattice = [];
  for (let x = -6; x <= 6; x++) {
    for (let y = -6; y <= 6; y++) {
      for (let depth = -6; depth <= 6; depth++) {
        if ((x + y + depth) % 2 === 0) lattice.push({ x, y, depth, distance: x ** 2 + y ** 2 + depth ** 2 });
      }
    }
  }
  const points = lattice.sort((first, second) => first.distance - second.distance).slice(0, a);
  const centre = ['x', 'y', 'depth'].map(axis => points.reduce((sum, point) => sum + point[axis], 0) / a);
  return points.map(({ x, y, depth }, index) => ({
    x: x - centre[0], y: y - centre[1], depth: depth - centre[2],
    proton: Math.floor((index + 1) * z / a) > Math.floor(index * z / a),
  }));
}

function drawNucleus(context, width, height, view, points, cutaway) {
  context.clearRect(0, 0, width, height);
  const extent = Math.max(...points.map(point => Math.hypot(point.x, point.y, point.depth)));
  const scale = Math.min(width, height) * .38 / (extent + .8);
  const radius = scale * .74;
  const cosYaw = Math.cos(view.yaw);
  const sinYaw = Math.sin(view.yaw);
  const cosPitch = Math.cos(view.pitch);
  const sinPitch = Math.sin(view.pitch);
  const rotated = points.map(({ x, y, depth, proton }) => {
    const dx = x * cosYaw + depth * sinYaw;
    const dz = depth * cosYaw - x * sinYaw;
    return {
      x: width * .5 + scale * dx,
      y: height * .5 - scale * (y * cosPitch - dz * sinPitch),
      depth: y * sinPitch + dz * cosPitch,
      proton,
    };
  });
  const visible = cutaway ? rotated.filter(point => point.depth <= 0) : rotated;
  visible.sort((first, second) => first.depth - second.depth);
  for (const point of visible) {
    const light = context.createRadialGradient(point.x - radius * .3, point.y - radius * .36, 0, point.x, point.y, radius);
    light.addColorStop(0, point.proton ? '#fff3d9' : '#eaf9ff');
    light.addColorStop(.38, point.proton ? '#ffb678' : '#89d7f9');
    light.addColorStop(1, point.proton ? '#a44e39' : '#284e89');
    context.beginPath();
    context.arc(point.x, point.y, radius, 0, Math.PI * 2);
    context.fillStyle = light;
    context.fill();
    context.lineWidth = 1;
    context.strokeStyle = '#101b2bd1';
    context.stroke();
  }
}

function BindingGraph({ metric, onMetric, readings, current, onPoint }) {
  const average = metric === 'average';
  const ceiling = average ? 10 : 1800;
  const yTicks = average ? [10, 7.5, 5, 2.5, 0] : [1800, 1350, 900, 450, 0];
  return (
    <section className="slit-pattern" aria-label="Binding energy plot">
      <div className="slit-pattern-title"><h2>Recorded binding energies</h2><span>{average ? 'MeV per nucleon' : 'MeV'}</span></div>
      <div className="lens-actions binding-metric" role="group" aria-label="Plot quantity">
        <button type="button" aria-pressed={average} onClick={() => onMetric('average')}>Per nucleon</button>
        <button type="button" aria-pressed={!average} onClick={() => onMetric('total')}>Total energy</button>
      </div>
      <div className="binding-chart">
        <div className="binding-y-ticks" aria-hidden="true">{yTicks.map(tick => <span key={tick}>{tick}</span>)}</div>
        <div className="binding-plot">
          {readings.map(isotope => {
            const value = bindingEnergy(isotope)[metric];
            const text = `${isotope.name}-${isotope.a}, ${value.toFixed(2)} ${average ? 'MeV per nucleon' : 'MeV'}`;
            return <button type="button" key={isotope.a} aria-label={text} title={text}
              aria-pressed={current.a === isotope.a} onClick={() => onPoint(isotope)}
              style={{ left: `${isotope.a / 220 * 100}%`, bottom: `${value / ceiling * 100}%` }} />;
          })}
        </div>
        <div className="binding-x-ticks" aria-hidden="true">{[0, 55, 110, 165, 220].map(tick => <span key={tick}>{tick}</span>)}</div>
      </div>
      <p className="binding-axis-label">Mass number A</p>
      {readings.length > 0 && <div className="photo-table">
        <table><caption>Recorded isotope measurements</caption>
          <thead><tr><th scope="col">Isotope</th><th scope="col">Total (MeV)</th><th scope="col">MeV per nucleon</th></tr></thead>
          <tbody>{readings.map(isotope => {
            const energy = bindingEnergy(isotope);
            return <tr key={isotope.a}><td>{isotope.name}-{isotope.a}</td>
              <td>{energy.total.toFixed(2)}</td><td>{energy.average.toFixed(3)}</td></tr>;
          })}</tbody>
        </table>
      </div>}
    </section>
  );
}

function BindingExperiment({ isotope, onSelect, readings, setReadings }) {
  const [cutaway, setCutaway] = useState(false);
  const [metric, setMetric] = useState('average');
  const current = NUCLEI[isotope];
  const energy = bindingEnergy(current);
  const points = nucleusPoints(current.a, current.z);
  const recorded = readings.includes(current);

  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry">
        <h2>Compare light, medium and heavy nuclei</h2>
        <p>Plot hydrogen-2, iron-56 and lead-208. Switch between total binding energy and energy per nucleon to see why the two comparisons give different answers.</p>
      </div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={NUCLEUS_CAMERA} alternateView={NUCLEUS_FRONT} alternateLabel="Front view"
            label={`Rotatable ${current.name}-${current.a} nucleus with ${current.z} protons and ${energy.neutrons} neutrons${cutaway ? ', cutaway view' : ''}.`}
            draw={(context, width, height, view) => drawNucleus(context, width, height, view, points, cutaway)} />
          <p className="lens-optics-note">Amber = proton. Blue = neutron. The arrangement is schematic.</p>
          <BindingGraph metric={metric} onMetric={setMetric} readings={readings} current={current}
            onPoint={nucleus => onSelect(NUCLEI.indexOf(nucleus))} />
        </div>
        <aside className="lens-controls" aria-label="Nucleus and measurement controls">
          <div className="lens-controls-header"><h2>Choose a nucleus</h2></div>
          <div className="lens-positions binding-isotopes" role="group" aria-label="Isotopes ordered by mass">
            {NUCLEI.map(({ a, symbol, name }, index) => (
              <button type="button" key={a} aria-pressed={isotope === index} aria-label={`${name}-${a}`}
                onClick={() => onSelect(index)}>{symbol}-{a}</button>
            ))}
          </div>
          <label className="binding-toggle"><input type="checkbox" checked={cutaway}
            onChange={event => setCutaway(event.target.checked)} /> Cutaway view</label>
          <dl className="binding-details">
            <div><dt>Protons Z</dt><dd>{current.z}</dd></div>
            <div><dt>Neutrons N</dt><dd>{energy.neutrons}</dd></div>
            <div><dt>Mass number A</dt><dd>{current.a}</dd></div>
            <div><dt>Mass defect Δm</dt><dd>{energy.defect.toFixed(6)} u</dd></div>
          </dl>
          <div className="lens-actions photo-motion">
            <button type="button" disabled={recorded} onClick={() => setReadings(previous => [...previous, current].sort((a, b) => a.a - b.a))}>
              {recorded ? `${current.symbol}-${current.a} plotted` : 'Plot selected isotope'}
            </button>
            <button type="button" disabled={!readings.length} onClick={() => setReadings([])}>Clear plot</button>
          </div>
          <details className="photo-explanation">
            <summary>Show mass calculation</summary>
            <p>Separated reference mass {energy.separated.toFixed(6)} u</p>
            <p>Neutral isotope mass {current.mass.toFixed(6)} u</p>
            <p>Mass difference × 931.494 MeV/u gives {energy.total.toFixed(2)} MeV.</p>
          </details>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Isotope</dt><dd>{current.name}-{current.a}</dd></div>
        <div><dt>Total binding energy</dt><dd>{energy.total.toFixed(2)} MeV</dd></div>
        <div><dt>Binding energy per nucleon</dt><dd>{energy.average.toFixed(3)} MeV</dd></div>
      </dl>
    </section>
  );
}

function BindingLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [isotope, setIsotope] = useState(2);
  const [readings, setReadings] = useState([]);

  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · NUCLEI</span>
        <h1>Binding Energy per Nucleon</h1>
        <p>See where mass defect comes from, then compare how tightly different nuclei are bound.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Mass defect measures nuclear binding</h2>
        <ul>
          <li>The rest mass of a bound nucleus is smaller than the sum for its separated nucleons. The difference Δm gives the energy needed to separate the nucleus, <strong>B = Δmc²</strong>.</li>
          <li>Divide the total by mass number A to compare <strong>B/A</strong>. Medium-mass nuclei around iron and nickel have high binding energy per nucleon.</li>
          <li>The model uses neutral atomic masses. A neutral hydrogen atom replaces each reference proton so the electron counts cancel. The much smaller corrections for electron binding are ignored.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part II · Chapter 13, Figure 13.1 ↗</a>
        {' · '}
        <a href="https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ascii=html" target="_blank" rel="noreferrer">NIST isotope masses ↗</a>
      </section>}
      {section === 'Visualize' && <BindingVisual />}
      {section === 'Experiment' && <BindingExperiment isotope={isotope} onSelect={setIsotope} readings={readings} setReadings={setReadings} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const DIODE_LAB = 'class-12-leph1-the-p-n-junction-diode';
const DIODE_CAMERA = { yaw: -.36, pitch: .35 };
const DIODE_MAX = .85;
const DIODE_MIN = -DIODE_MAX;
const DIODE_THERMAL_FACTOR = .0517;

function diodeCurrent(voltage) {
  // Illustrative silicon diode at room temperature, with ideality factor 2.
  return 1e-6 * Math.expm1(voltage / DIODE_THERMAL_FACTOR); // mA
}

const junctionWidth = voltage => 12 * Math.sqrt(Math.max(.14, 1 - voltage / .9));

function diodeCurrentText(current) {
  return Math.abs(current) >= .001 ? `${current.toFixed(3)} mA`
    : Math.abs(current) >= .000001 ? `${(current * 1000).toFixed(3)} μA`
      : `${(current * 1e6).toFixed(2)} nA`;
}

const BIAS_CASES = [
  { name: 'Zero bias', voltage: 0, terminals: 'No battery bias', motion: 'Diffusion and drift balance, making the net current zero.' },
  { name: 'Forward bias', voltage: .7, terminals: 'p positive · n negative', motion: 'The depletion region narrows. Holes move from p to n and electrons move from n to p, both contributing to forward current.' },
  { name: 'Reverse bias', voltage: -1, terminals: 'p negative · n positive', motion: 'The depletion region widens. Most majority carriers stay on their own sides, leaving a small minority-carrier current.' },
];

function DiodeVisual() {
  const [selected, setSelected] = useState(0);
  const example = BIAS_CASES[selected];
  const width = junctionWidth(example.voltage) * 1.8;
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Bias changes the junction barrier</h2>
      <p>Compare the same junction at equilibrium and with the battery connected in each direction.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Bias examples">
        {BIAS_CASES.map(({ name }, index) => <button type="button" key={name} aria-pressed={selected === index}
          onClick={() => setSelected(index)}>{name}</button>)}
      </div>
      <div className="diode-cross-section" role="img" aria-label={`${example.name}. ${example.terminals}.`} style={{ '--depletion': `${width}%` }}>
        <div className="diode-side diode-p"><strong>p-type</strong><span aria-hidden="true">+ + +</span><small>Mobile holes</small></div>
        <div className="diode-side diode-n"><strong>n-type</strong><span aria-hidden="true">− − −</span><small>Mobile electrons</small></div>
        <div className="diode-depletion"><span aria-hidden="true">− −</span><span aria-hidden="true">+ +</span></div>
      </div>
      <p className="diode-caption">Centre band = depletion region. Its − and + signs are fixed ions. The particles outside it represent mobile charge carriers.</p>
      <div className="interference-explanation" role="status">
        <strong>{example.terminals}</strong><p>{example.motion}</p>
      </div>
    </section>
  );
}

function drawJunction(context, width, height, view, voltage) {
  context.clearRect(0, 0, width, height);
  const scale = Math.min(width / 168, height / 85);
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const edge = junctionWidth(voltage);
  const project = ([x, y, z]) => {
    const depth = z * cos - x * sin;
    return [width / 2 + scale * (x * cos + z * sin),
      height * .52 + scale * (depth * Math.sin(view.pitch) - y * Math.cos(view.pitch))];
  };

  function face(points, fill, border) {
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.lineWidth = 1;
    context.strokeStyle = border;
    context.stroke();
  }

  const regions = [
    [-61, -edge, '#774b67', '#9f6083'],
    [-edge, edge, '#55546d', '#77758d'],
    [edge, 61, '#315771', '#417a99'],
  ];
  for (const [start, end, front, top] of regions) {
    face([[start, -16, 13], [start, 16, 13], [end, 16, 13], [end, -16, 13]], front, '#adc5dc');
    face([[start, 16, -13], [end, 16, -13], [end, 16, 13], [start, 16, 13]], top, '#adc5dc');
  }
  if (sin < 0) face([[61, -16, -13], [61, 16, -13], [61, 16, 13], [61, -16, 13]], '#25445f', '#adc5dc');
  if (sin > 0) face([[-61, -16, -13], [-61, 16, -13], [-61, 16, 13], [-61, -16, 13]], '#623b55', '#adc5dc');

  function label(text, world, color = '#e1efff') {
    context.font = '600 12px system-ui';
    context.textAlign = 'center';
    context.fillStyle = color;
    context.fillText(text, ...project(world));
  }

  const hole = voltage > 0 ? -edge - 9 : -48;
  const electron = -hole;
  label('p-type', [-43, 27, 13]);
  label('n-type', [43, 27, 13]);
  label('Depletion region', [0, -28, 13]);
  for (const y of [-9, 2, 12]) {
    label('+', [hole, y, 13], '#ffd6aa');
    label('−', [electron, y, 13], '#adeaff');
    label('−', [-edge * .55, y, 13], '#f4eaff');
    label('+', [edge * .55, y, 13], '#f4eaff');
  }
}

function DiodePlot({ points, voltage }) {
  // An expanded forward voltage axis makes the knee visible. Reverse points
  // are still recorded in the same table, where nanoamps can be read.
  const x = value => value / DIODE_MAX * 100;
  const y = value => value / 15 * 100;
  const curve = Array.from({ length: 101 }, (_, index) => {
    const value = DIODE_MAX * index / 100;
    return `${x(value)}% ${100 - y(diodeCurrent(value))}%`;
  });
  return (
    <figure className="slit-pattern" aria-label="Forward diode current versus junction voltage">
      <figcaption className="slit-pattern-title"><strong>Forward characteristic</strong><span>0–15 mA</span></figcaption>
      <div className="photo-plot">
        <i className="photo-curve" style={{ clipPath: `polygon(0 100%,${curve.join(',')},100% 100%)` }} />
        {points.filter(value => value >= 0).map(value => <i key={value} className="photo-recorded-point"
          style={{ left: `${x(value)}%`, bottom: `${y(diodeCurrent(value))}%` }} />)}
        {voltage >= 0 && <i className="photo-graph-cursor"
          style={{ left: `${x(voltage)}%`, bottom: `${y(diodeCurrent(voltage))}%` }} />}
      </div>
      <div className="slit-ruler"><span>0 V</span><span>0.85 V</span></div>
      <p className="lens-optics-note">Reverse currents are recorded in the table, where they can be read on a nanoamp scale.</p>
    </figure>
  );
}

function DiodeExperiment({ voltage, setVoltage, points, setPoints }) {
  const bias = voltage > 0 ? 'Forward bias' : voltage < 0 ? 'Reverse bias' : 'Zero bias';
  const recorded = points.includes(voltage);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Measure current in both directions</h2>
        <p>Record −0.75 V and +0.75 V, then take readings between +0.5 V and +0.85 V to see how rapidly the current rises.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={DIODE_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Side view"
            label={`Rotatable p–n junction model. ${bias}.`}
            draw={(context, width, height, view) => drawJunction(context, width, height, view, voltage)} />
          <DiodePlot points={points} voltage={voltage} />
          {points.length > 0 && <div className="photo-table"><table><caption>Recorded current measurements</caption>
            <thead><tr><th scope="col">Junction voltage</th><th scope="col">Signed current</th></tr></thead>
            <tbody>{points.map(value => <tr key={value}><td>{value.toFixed(2)} V</td><td>{diodeCurrentText(diodeCurrent(value))}</td></tr>)}</tbody>
          </table></div>}
        </div>
        <aside className="lens-controls" aria-label="Diode voltage controls">
          <div className="lens-controls-header"><h2>Silicon diode</h2></div>
          <LensSlider label="Junction voltage (p relative to n)" value={voltage} min={DIODE_MIN} max={DIODE_MAX}
            step={.01} unit="V" onChange={setVoltage} />
          <div className="lens-actions photo-motion">
            <button type="button" onClick={() => setVoltage(voltage === 0 ? 0 : -voltage)}>Reverse polarity</button>
            <button type="button" onClick={() => setVoltage(0)}>Zero bias</button>
          </div>
          <div className="lens-actions photo-motion">
            <button type="button" disabled={recorded} onClick={() => setPoints(current => [...current, voltage].sort((a, b) => a - b))}>
              {recorded ? 'Reading recorded' : 'Record reading'}
            </button>
            <button type="button" disabled={!points.length} onClick={() => setPoints([])}>Clear readings</button>
          </div>
          <p className="lens-optics-note">The junction width and current are illustrative. The voltage range stays below reverse breakdown.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Bias</dt><dd>{bias}</dd></div>
        <div><dt>Junction voltage</dt><dd>{voltage.toFixed(2)} V</dd></div>
        <div><dt>Current</dt><dd>{diodeCurrentText(diodeCurrent(voltage))}</dd></div>
      </dl>
    </section>
  );
}

function DiodeLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [voltage, setVoltage] = useState(.7);
  const [points, setPoints] = useState([]);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · SEMICONDUCTOR ELECTRONICS</span>
        <h1>The p–n Junction Diode</h1>
        <p>Change the junction bias to see why a diode conducts much more easily in one direction.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>The depletion region responds to voltage</h2>
        <ul>
          <li>Diffusion leaves behind fixed acceptor and donor ions near the junction. This region has few mobile carriers.</li>
          <li>Forward bias makes p positive relative to n, reducing the barrier and narrowing the depletion region.</li>
          <li>Reverse bias makes p negative relative to n, widening the depletion region. A small reverse current remains below breakdown.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part II · Chapter 14, sections 14.5–14.6 ↗</a>
      </section>}
      {section === 'Visualize' && <DiodeVisual />}
      {section === 'Experiment' && <DiodeExperiment voltage={voltage} setVoltage={setVoltage} points={points} setPoints={setPoints} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const COULOMB_LAB = 'class-12-leph1-coulomb-force';
const COULOMB_CAMERA = { yaw: -.3, pitch: .32 };
const CHARGE_START = { left: 2, right: -2, distance: 1 };
const CHARGE_MIN_DISTANCE = .25;
const CHARGE_MAX_DISTANCE = 2;
const COULOMB_MN = 8.9875517923; // k converted for μC, m and mN

function coulombForce({ left, right, distance }) {
  return COULOMB_MN * left * right / distance ** 2;
}

function forceDirection(signedForce) {
  return signedForce > 0 ? 'Repulsion' : signedForce < 0 ? 'Attraction' : 'Zero force';
}

function chargeText(charge) {
  return charge > 0 ? `+${charge}` : String(charge).replace('-', '−');
}

function CoulombVisual() {
  const [opposite, setOpposite] = useState(false);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Distance changes strength. Charge signs change direction.</h2>
      <p>Compare the same two charges at three distances. Each pair feels equal forces in opposite directions.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Charge signs">
        <button type="button" aria-pressed={!opposite} onClick={() => setOpposite(false)}>Like charges</button>
        <button type="button" aria-pressed={opposite} onClick={() => setOpposite(true)}>Unlike charges</button>
      </div>
      <div className="coulomb-comparison">
        {[1, 2, 3].map(gap => (
          <figure key={gap} className="coulomb-example">
            <div className="coulomb-pair" aria-hidden="true" style={{ '--gap': `${1.45 * gap}rem` }}>
              <i className={`coulomb-demo-arrow ${opposite ? '' : 'outward'}`} />
              <span className="coulomb-positive">+</span>
              <span className={opposite ? 'coulomb-negative' : 'coulomb-positive'}>{opposite ? '−' : '+'}</span>
              <i className={`coulomb-demo-arrow ${opposite ? 'outward' : ''}`} />
            </div>
            <figcaption><strong>{gap === 1 ? 'r' : `${gap}r`}</strong>
              <span>{gap === 1 ? 'Full reference force' : `1/${gap ** 2} of the reference force`}</span>
            </figcaption>
            <div className="coulomb-comparison-meter" aria-hidden="true"><i style={{ width: `${100 / gap ** 2}%` }} /></div>
          </figure>
        ))}
      </div>
      <p className="coulomb-explanation" role="status">{opposite ? 'Unlike charges attract' : 'Like charges repel'}. Tripling the distance leaves one ninth of the force.</p>
    </section>
  );
}

function drawChargeTrack(context, width, height, view, setup) {
  context.clearRect(0, 0, width, height);
  const scale = Math.min(width / 206, height / 87);
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const offset = setup.distance * 30;
  const signed = coulombForce(setup);

  function project([x, y, z = 0]) {
    return [width / 2 + scale * (x * cos + z * sin),
      height * .49 + scale * ((z * cos - x * sin) * Math.sin(view.pitch) - y * Math.cos(view.pitch))];
  }

  function line(start, end, color, weight = 1) {
    context.beginPath();
    context.moveTo(...project(start));
    context.lineTo(...project(end));
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }

  function label(text, point, color = '#d8e8f9') {
    context.fillStyle = color;
    context.font = '600 12px system-ui';
    context.textAlign = 'center';
    context.fillText(text, ...project(point));
  }

  for (const z of [-13, 0, 13]) line([-85, -18, z], [85, -18, z], '#426079');
  for (let x = -80; x <= 80; x += 10) line([x, -18, -13], [x, -18, 13], '#314b62');
  line([-offset, -26], [offset, -26], '#99b6d4');
  for (const x of [-offset, offset]) {
    line([x, -23], [x, -29], '#99b6d4');
    line([x, -18], [x, -7], '#8babc8', 2);
  }
  label(`${setup.distance.toFixed(2)} m`, [0, -35]);

  for (const [x, charge, name, side] of [[-offset, setup.left, 'q₁', -1], [offset, setup.right, 'q₂', 1]]) {
    const [px, py] = project([x, 0]);
    const radius = Math.max(9, scale * 5.5);
    const gradient = context.createRadialGradient(px - radius * .3, py - radius * .3, 0, px, py, radius);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(.42, charge > 0 ? '#ffbc82' : charge < 0 ? '#77d8ff' : '#afbacb');
    gradient.addColorStop(1, charge > 0 ? '#a85238' : charge < 0 ? '#28568a' : '#46576d');
    context.beginPath();
    context.arc(px, py, radius, 0, 2 * Math.PI);
    context.fillStyle = gradient;
    context.fill();
    label(charge > 0 ? '+' : charge < 0 ? '−' : '0', [x, -1], '#101b2a');
    label(`${name} ${chargeText(charge)} μC`, [x, 13]);
    if (signed !== 0) {
      const arrowLength = 6 + 23 * Math.log1p(Math.abs(signed)) / Math.log1p(3600);
      const direction = side * Math.sign(signed);
      const tip = x + direction * arrowLength;
      line([x, 23], [tip, 23], '#aaf5b8', 2);
      for (const y of [20.5, 25.5]) line([tip, 23], [tip - direction * 3, y], '#aaf5b8', 2);
    }
  }
}

function CoulombGraph({ setup, readings }) {
  const range = CHARGE_MAX_DISTANCE - CHARGE_MIN_DISTANCE;
  const sampled = distance => Math.abs(coulombForce({ ...setup, distance }));
  const peak = sampled(CHARGE_MIN_DISTANCE);
  const scale = peak || 1;
  const x = distance => (distance - CHARGE_MIN_DISTANCE) / range * 100;
  const curve = Array.from({ length: 101 }, (_, index) => {
    const distance = CHARGE_MIN_DISTANCE + index / 100 * range;
    return `${index}% ${100 - sampled(distance) / scale * 96}%`;
  });
  return (
    <figure className="slit-pattern" aria-label="Force magnitude versus separation for the selected charges">
      <figcaption className="slit-pattern-title"><strong>Force vs separation</strong><span>0–{peak.toFixed(1)} mN</span></figcaption>
      <div className="photo-plot">
        <i className="photo-curve" style={{ clipPath: `polygon(0 100%,${curve.join(',')},100% 100%)` }} />
        {readings.map(distance => <i key={distance} className="photo-recorded-point"
          style={{ left: `${x(distance)}%`, bottom: `${sampled(distance) / scale * 96}%` }} />)}
        <i className="photo-graph-cursor"
          style={{ left: `${x(setup.distance)}%`, bottom: `${sampled(setup.distance) / scale * 96}%` }} />
      </div>
      <div className="slit-ruler"><span>0.25 m</span><span>2.00 m</span></div>
      {readings.length > 0 && <div className="photo-table">
        <table><caption>Measurements at the selected charges</caption>
          <thead><tr><th scope="col">Separation</th><th scope="col">Force on each charge</th></tr></thead>
          <tbody>{readings.map(distance => <tr key={distance}><td>{distance.toFixed(2)} m</td><td>{sampled(distance).toFixed(2)} mN</td></tr>)}</tbody>
        </table>
      </div>}
    </figure>
  );
}

function CoulombExperiment({ setup, setSetup, readings, setReadings }) {
  const signed = coulombForce(setup);
  const recorded = readings.includes(setup.distance);

  function change(key, value) {
    setSetup(current => ({ ...current, [key]: value }));
    if (key !== 'distance') setReadings([]);
  }

  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Test the inverse-square law</h2>
        <p>Record the force at 0.50 m, 1.00 m and 1.50 m. Then reverse one charge and watch what happens to the force arrows.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={COULOMB_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Side view"
            label={`Rotatable two-charge track. ${forceDirection(signed)} at a separation of ${setup.distance} metres.`}
            draw={(context, width, height, view) => drawChargeTrack(context, width, height, view, setup)} />
          <p className="lens-optics-note">Green arrows show force direction. Their lengths use a compressed scale to stay visible.</p>
          <CoulombGraph setup={setup} readings={readings} />
        </div>
        <aside className="lens-controls" aria-label="Charge and distance controls">
          <div className="lens-controls-header"><h2>Track controls</h2>
            <button type="button" onClick={() => { setSetup(CHARGE_START); setReadings([]); }}>Reset</button>
          </div>
          <LensSlider label="Left charge q₁" value={setup.left} min={-3} max={3} step={.25} unit="μC" onChange={value => change('left', value)} />
          <LensSlider label="Right charge q₂" value={setup.right} min={-3} max={3} step={.25} unit="μC" onChange={value => change('right', value)} />
          <LensSlider label="Separation" value={setup.distance} min={CHARGE_MIN_DISTANCE} max={CHARGE_MAX_DISTANCE} step={.05}
            unit="m" onChange={value => change('distance', value)} />
          <div className="lens-actions photo-motion">
            <button type="button" disabled={setup.right === 0} onClick={() => change('right', -setup.right)}>Reverse q₂</button>
            <button type="button" disabled={recorded} onClick={() => setReadings(items => [...items, setup.distance].sort((a, b) => a - b))}>
              {recorded ? 'Reading recorded' : 'Record force'}
            </button>
            <button type="button" disabled={!readings.length} onClick={() => setReadings([])}>Clear readings</button>
          </div>
          <p className="lens-optics-note">The graph follows the current charge pair. Changing either charge starts a new set of readings.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Interaction</dt><dd>{forceDirection(signed)}</dd></div>
        <div><dt>Force on left charge</dt><dd>{Math.abs(signed).toFixed(2)} mN {signed > 0 ? '←' : signed < 0 ? '→' : ''}</dd></div>
        <div><dt>Force on right charge</dt><dd>{Math.abs(signed).toFixed(2)} mN {signed > 0 ? '→' : signed < 0 ? '←' : ''}</dd></div>
      </dl>
    </section>
  );
}

function CoulombLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [setup, setSetup] = useState(CHARGE_START);
  const [readings, setReadings] = useState([]);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · ELECTRIC CHARGES AND FIELDS</span>
        <h1>Coulomb Force</h1>
        <p>Move two charges along a track and measure how strongly they push or pull on each other.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Two point charges exert equal and opposite forces</h2>
        <ul>
          <li>In vacuum, the magnitude on either charge is <strong>F = k|q₁q₂|/r²</strong>.</li>
          <li>Like signs repel, and unlike signs attract. Both forces act along the line joining the charges.</li>
          <li>Doubling the separation gives one quarter of the force when the two charges stay fixed.</li>
        </ul>
        <p>The spheres mark the locations of point charges. The model treats zero charge as zero Coulomb force and omits polarisation.</p>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 1, section 1.5 ↗</a>
      </section>}
      {section === 'Visualize' && <CoulombVisual />}
      {section === 'Experiment' && <CoulombExperiment setup={setup} setSetup={setSetup} readings={readings} setReadings={setReadings} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const GAUSS_LAB = 'class-12-leph1-electric-field-and-gauss-s-law';
const GAUSS_CAMERA = { yaw: -.32, pitch: .42 };
const GAUSS_EPSILON = 8.8541878128e-12;
const GAUSS_START = { radius: 1, first: 1, firstX: 0, second: 0, secondX: 1.8, angle: 45 };

function gaussCharges({ first, firstX, second, secondX }) {
  return [[first, firstX], [second, secondX]].filter(([value]) => value !== 0);
}

function gaussFlux(setup) {
  const { radius } = setup;
  const charges = gaussCharges(setup);
  if (charges.some(([, x]) => Math.abs(Math.abs(x) - radius) < 1e-8)) return null;
  const enclosed = charges.reduce((total, [value, x]) => total + (Math.abs(x) < radius ? value : 0), 0);
  return { enclosed, net: enclosed * 1e-9 / GAUSS_EPSILON };
}

function gaussNormalField(normal, setup) {
  const [nx, ny, nz] = normal;
  let total = 0;
  for (const [value, position] of gaussCharges(setup)) {
    const x = nx * setup.radius - position;
    const y = ny * setup.radius;
    const z = nz * setup.radius;
    const distance = Math.hypot(x, y, z);
    if (distance < 1e-8) return null;
    total += value * 1e-9 * (x * nx + y * ny + z * nz) / (4 * Math.PI * GAUSS_EPSILON * distance ** 3);
  }
  return total;
}

function GaussVisual() {
  const [outside, setOutside] = useState(false);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>A closed surface counts charge inside it</h2>
      <p>Follow the field as a positive charge moves from inside a sphere to outside it.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Charge location">
        <button type="button" aria-pressed={!outside} onClick={() => setOutside(false)}>Charge inside</button>
        <button type="button" aria-pressed={outside} onClick={() => setOutside(true)}>Charge outside</button>
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="gauss-example" data-outside={outside}>
          <div className="gauss-disc" aria-hidden="true">
            <span className="gauss-demo-charge coulomb-positive">+</span>
            <i className="gauss-demo-arrow gauss-demo-left">←</i>
            <i className="gauss-demo-arrow gauss-demo-right">{outside ? '←' : '→'}</i>
            {!outside && <><i className="gauss-demo-arrow gauss-demo-top">↑</i><i className="gauss-demo-arrow gauss-demo-bottom">↓</i></>}
          </div>
          <figcaption>Cross-section of a closed spherical surface</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <strong>{outside ? 'Net flux is zero' : 'Net flux is outward'}</strong>
          <p>{outside
            ? 'The field still crosses the sphere. It enters on the side near the charge and leaves elsewhere. Inward and outward flux balance.'
            : 'The field points outward across the whole sphere. The net flux is positive because the enclosed charge is positive.'}</p>
        </div>
      </div>
    </section>
  );
}

const gaussProbe = angle => [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180), 0];

function drawGaussSphere(context, width, height, view, setup) {
  context.clearRect(0, 0, width, height);
  const scale = Math.min(width / 5.6, height / 4.3);
  const yaw = Math.cos(view.yaw);
  const sinYaw = Math.sin(view.yaw);
  const pitch = Math.cos(view.pitch);
  const sinPitch = Math.sin(view.pitch);
  const position = ([x, y, z]) => {
    const depth = z * yaw - x * sinYaw;
    return { x: width * .5 + scale * (x * yaw + z * sinYaw),
      y: height * .5 + scale * (depth * sinPitch - y * pitch),
      depth: y * sinPitch + depth * pitch };
  };

  function trace(points, color, weight = 1) {
    context.beginPath();
    points.forEach((point, index) => {
      const { x, y } = position(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }

  function dot({ x, y }, radius, color) {
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.fillStyle = color;
    context.fill();
  }

  const { radius, angle } = setup;
  dot(position([0, 0, 0]), radius * scale, '#4076a524');
  const points = Array.from({ length: 77 }, (_, index) => index / 76 * 2 * Math.PI);
  for (const circle of [
    (c, s) => [c, s, 0], (c, s) => [0, c, s], (c, s) => [c, 0, s],
  ]) trace(points.map(t => circle(Math.cos(t), Math.sin(t)).map(v => v * radius)), '#79a9cd76');

  const probe = gaussProbe(angle);
  const samples = Array.from({ length: 58 }, (_, index) => {
    const x = 1 - (2 * index + 1) / 58;
    const radial = Math.sqrt(1 - x * x);
    const turn = index * Math.PI * (3 - Math.sqrt(5));
    return [x, radial * Math.cos(turn), radial * Math.sin(turn)];
  });
  for (const normal of samples) {
    const base = normal.map(v => v * radius);
    const projected = position(base);
    const value = gaussNormalField(normal, setup);
    if (value === null || Math.abs(value) < .01) {
      dot(projected, 1.5, '#95aaca');
      continue;
    }
    const sign = Math.sign(value);
    const length = .13 + .078 * Math.log1p(Math.min(250, Math.abs(value)));
    const tip = normal.map(v => v * (radius + sign * length));
    // The visible dots mark the surface. The small terminal dot follows the signed normal component.
    const color = value > 0 ? '#8ee9fa' : '#ffc588';
    trace([base, tip], color, projected.depth >= 0 ? 1.5 : .7);
    dot(position(tip), projected.depth >= 0 ? 2.1 : 1, color);
  }

  for (const [value, x] of gaussCharges(setup)) {
    const point = position([x, 0, 0]);
    dot(point, 11, value > 0 ? '#ffb57b' : '#83d9ff');
    context.fillStyle = '#142033';
    context.font = '800 14px system-ui';
    context.textAlign = 'center';
    context.fillText(value > 0 ? '+' : '−', point.x, point.y + 5);
  }
  const marker = position(probe.map(v => v * radius));
  dot(marker, 5, '#fff');
  context.fillStyle = '#fff';
  context.font = '600 11px system-ui';
  context.textAlign = 'center';
  context.fillText('Probe', marker.x, marker.y - 9);
}

function GaussExperiment({ setup, setSetup }) {
  const flux = gaussFlux(setup);
  const normalField = gaussNormalField(gaussProbe(setup.angle), setup);
  const settings = [
    ['Surface radius', 'radius', .6, 1.7, .1, 'm'],
    ['Charge 1', 'first', -3, 3, .5, 'nC'],
    ['Charge 1 position', 'firstX', -2.4, 2.4, .1, 'm'],
    ['Charge 2', 'second', -3, 3, .5, 'nC'],
    ['Charge 2 position', 'secondX', -2.4, 2.4, .1, 'm'],
    ['Probe angle from +x', 'angle', 0, 180, 5, '°'],
  ];

  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Change what the surface encloses</h2>
        <p>Move charge 1 away from the centre but keep it inside. Compare the probe field with net flux. Then move the charge outside and check the readings again.</p>
      </div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={GAUSS_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label="Rotatable Gaussian sphere with movable point charges and a surface probe"
            draw={(context, width, height, view) => drawGaussSphere(context, width, height, view, setup)} />
          <p className="lens-optics-note">Cyan marks outward field through the sphere. Amber marks inward field. Each segment shows only the field’s normal component, with compressed lengths.</p>
          <dl className="lens-readouts">
            <div><dt>Enclosed charge</dt><dd>{flux ? `${flux.enclosed.toFixed(1)} nC` : '—'}</dd></div>
            <div><dt>Net electric flux</dt><dd>{flux ? `${flux.net.toFixed(1)} N·m²/C` : 'Undefined'}</dd></div>
            <div><dt>Probe normal field</dt><dd>{normalField === null ? 'Undefined' : `${normalField.toFixed(1)} N/C`}</dd></div>
          </dl>
          {!flux && <p className="gauss-warning" role="status">A point charge lies on the surface. Move it slightly inside or outside to calculate net flux.</p>}
        </div>
        <aside className="lens-controls" aria-label="Gaussian sphere controls">
          <div className="lens-controls-header"><h2>Sphere controls</h2><button type="button" onClick={() => setSetup(GAUSS_START)}>Reset</button></div>
          {settings.map(([label, key, min, max, step, unit]) => (
            <LensSlider key={key} label={label} min={min} max={max} step={step} unit={unit}
              value={setup[key]} onChange={value => setSetup(previous => ({ ...previous, [key]: value }))} />
          ))}
        </aside>
      </div>
    </section>
  );
}

function GaussLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [setup, setSetup] = useState(GAUSS_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · ELECTRIC CHARGES AND FIELDS</span>
        <h1>Electric Field and Gauss’s Law</h1>
        <p>Inspect the field on a closed surface and discover which charges change its net flux.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Net flux depends only on the enclosed charge</h2>
        <ul>
          <li>Electric flux adds the outward normal component of the electric field over the surface.</li>
          <li>For a closed surface, <strong>Φ = Qₑₙ𝒸/ε₀</strong>. Enclosed charges contribute with their signs.</li>
          <li>Outside charges can affect the field at individual points. Their contributions to net flux cancel.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 1, sections 1.9 and 1.13 ↗</a>
      </section>}
      {section === 'Visualize' && <GaussVisual />}
      {section === 'Experiment' && <GaussExperiment setup={setup} setSetup={setSetup} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const CAPACITOR_LAB = 'class-12-leph1-parallel-plate-capacitance';
const CAPACITOR_CAMERA = { yaw: -.57, pitch: .37 };
const CAPACITOR_START = { area: 100, gap: 4, dielectric: 1, battery: 12, fixedCharge: null };

function capacitorValues(setup) {
  // Convert cm² and mm to SI, then express capacitance and charge in pico-units.
  const capacitance = GAUSS_EPSILON * setup.dielectric * (setup.area * 1e-4) / (setup.gap * 1e-3) * 1e12;
  const charge = setup.fixedCharge ?? capacitance * setup.battery;
  const voltage = charge / capacitance;
  return { capacitance, charge, voltage, nanojoules: charge * voltage / 2000 };
}

function CapacitorVisual() {
  const [connected, setConnected] = useState(true);
  const [inserted, setInserted] = useState(false);
  const factor = inserted ? 2 : 1;
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>What stays fixed when a dielectric is inserted?</h2>
      <p>Start with the same charged capacitor. Choose whether the battery stays connected, then slide a dielectric into the gap.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Battery connection">
        <button type="button" aria-pressed={connected} onClick={() => setConnected(true)}>Battery connected</button>
        <button type="button" aria-pressed={!connected} onClick={() => setConnected(false)}>Battery disconnected</button>
        <button type="button" aria-pressed={inserted} onClick={() => setInserted(value => !value)}>
          {inserted ? 'Remove dielectric' : 'Insert dielectric (K = 2)'}
        </button>
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="capacitor-illustration">
          <div className="capacitor-plates" data-inserted={inserted} aria-hidden="true">
            <i className="capacitor-slab" />
            <div className="capacitor-plate-positive">+ {connected && inserted ? '+ +' : '+'}</div>
            <div className="capacitor-plate-negative">− {connected && inserted ? '− −' : '−'}</div>
          </div>
          <figcaption>{inserted ? 'Dielectric fills the gap' : 'Empty plate gap'}</figcaption>
        </figure>
        <div className="interference-explanation">
          <dl>
            <div><dt>Capacitance</dt><dd>{factor === 2 ? '2C₀' : 'C₀'}</dd></div>
            <div><dt>Charge magnitude</dt><dd>{connected && inserted ? '2Q₀' : 'Q₀'}</dd></div>
            <div><dt>Plate voltage</dt><dd>{!connected && inserted ? '½V₀' : 'V₀'}</dd></div>
          </dl>
          <p role="status">{!inserted ? 'Both setups begin with the same charge and voltage.'
            : connected ? 'The battery holds voltage steady. Extra charge flows onto the plates.'
              : 'The isolated plates keep their charge. Doubling capacitance halves their voltage.'}</p>
        </div>
      </div>
    </section>
  );
}

function drawCapacitor(context, width, height, view, setup, values) {
  context.clearRect(0, 0, width, height);
  const scale = Math.min(width / 125, height / 95);
  const plate = Math.sqrt(setup.area) * 2.15;
  const halfGap = 5 + setup.gap * 2.35;
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const project = ([x, y, z = 0]) => {
    const depth = z * cos - x * sin;
    return [width * .50 + scale * (x * cos + z * sin),
      height * .53 + scale * (depth * Math.sin(view.pitch) - y * Math.cos(view.pitch))];
  };

  function shape(points, stroke, fill = null) {
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    if (fill) {
      context.closePath();
      context.fillStyle = fill;
      context.fill();
    }
    context.lineWidth = 1.2;
    context.strokeStyle = stroke;
    context.stroke();
  }

  function label(text, point, color = '#e2edfd') {
    context.fillStyle = color;
    context.font = '600 12px system-ui';
    context.textAlign = 'center';
    context.fillText(text, ...project(point));
  }

  function surface(x, stroke, fill) {
    shape([[x,-plate,-plate], [x,plate,-plate], [x,plate,plate], [x,-plate,plate]], stroke, fill);
  }

  shape([[-halfGap, -plate, 0], [-halfGap, -40, 0], [-6, -40, 0]], '#ffb686');
  shape([[halfGap, -plate, 0], [halfGap, -40, 0], [6, -40, 0]], '#92e1ff');
  shape(setup.fixedCharge === null ? [[-6,-40,0], [6,-40,0]] : [[-6,-40,0], [3,-35,0]], '#94aabf');
  label(setup.fixedCharge === null ? 'Battery connected' : 'Open switch', [0,-47]);

  surface(-halfGap, '#ffc091', '#b4684869');
  if (setup.dielectric > 1) {
    shape([[-halfGap,plate,-plate], [halfGap,plate,-plate], [halfGap,plate,plate], [-halfGap,plate,plate]], '#bca6ff', '#8b75cd55');
    shape([[-halfGap,-plate,plate], [-halfGap,plate,plate], [halfGap,plate,plate], [halfGap,-plate,plate]], '#bca6ff', '#785bbc44');
  }
  surface(halfGap, '#a9e1ff', '#567fbd5a');
  const density = values.charge / setup.area;
  const markers = density > 0 ? Math.min(5, Math.max(1, Math.ceil(density / 5))) : 0;
  for (const [x, sign, color] of [[-halfGap, '+', '#ffe3bc'], [halfGap, '−', '#c6f2ff']]) {
    for (let index = 0; index < markers; index++) {
      const y = plate * ((index + .5) / markers * 2 - 1);
      label(sign, [x, y, plate], color);
    }
  }
  label('Plate A', [-halfGap, plate + 5, 0], '#ffc091');
  label('Plate B', [halfGap, plate + 5, 0], '#a9e1ff');
  if (setup.dielectric > 1) label(`K = ${setup.dielectric.toFixed(1)}`, [0, 0, plate + 2], '#deceff');
}

function CapacitorExperiment({ setup, update, baseline, setBaseline }) {
  const values = capacitorValues(setup);
  const connected = setup.fixedCharge === null;
  const controls = [
    ['Plate area', 'area', 64, 196, 4, 'cm²'],
    ['Plate gap', 'gap', 1, 6, .5, 'mm'],
    ['Dielectric constant K', 'dielectric', 1, 6, .5, ''],
  ];
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare connected and isolated plates</h2>
        <p>Save the starting reading. Set K to 2 while connected, then reset and repeat after disconnecting the battery. Compare charge and voltage in each case.</p>
      </div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={CAPACITOR_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Side view"
            label="Rotatable parallel plates with a dielectric and a battery switch"
            draw={(context, width, height, view) => drawCapacitor(context, width, height, view, setup, values)} />
          <p className="lens-optics-note">Plate gap and charge symbols are exaggerated. The slab fully fills the space between the plates.</p>
          <div className="photo-table">
            <table><caption>Compare with a saved reading</caption>
              <thead><tr><th scope="col">Quantity</th><th scope="col">Current</th><th scope="col">Saved</th></tr></thead>
              <tbody>{[
                ['Capacitance', 'capacitance', 'pF'],
                ['Charge magnitude', 'charge', 'pC'],
                ['Plate voltage', 'voltage', 'V'],
                ['Stored energy', 'nanojoules', 'nJ'],
              ].map(([label, key, unit]) => <tr key={key}><th scope="row">{label}</th>
                <td>{values[key].toFixed(2)} {unit}</td><td>{baseline ? `${baseline[key].toFixed(2)} ${unit}` : '—'}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <aside className="lens-controls" aria-label="Capacitor controls">
          <div className="lens-controls-header"><h2>Plate controls</h2>
            <button type="button" onClick={() => { update(CAPACITOR_START); setBaseline(null); }}>Reset</button></div>
          {controls.map(([label, key, min, max, step, unit]) => <LensSlider key={key} label={label} min={min} max={max}
            step={step} unit={unit} value={setup[key]} onChange={value => update(state => ({ ...state, [key]: value }))} />)}
          {connected && <LensSlider label="Battery voltage" min={0} max={24} step={1} unit="V" value={setup.battery}
            onChange={value => update(state => ({ ...state, battery: value }))} />}
          <div className="lens-actions photo-motion">
            <button type="button" onClick={() => update(state => ({ ...state,
              fixedCharge: state.fixedCharge === null ? capacitorValues(state).charge : null,
            }))}>{connected ? 'Disconnect battery' : 'Reconnect battery'}</button>
            <button type="button" onClick={() => setBaseline(values)}>Save reading</button>
          </div>
          <p className="lens-optics-note">{connected ? 'Battery connected · voltage held constant' : 'Battery disconnected · plate charge held constant'}</p>
        </aside>
      </div>
    </section>
  );
}

function CapacitorLab({ lab }) {
  const [section, setSection] = useState('Visualize');
  const [setup, update] = useState(CAPACITOR_START);
  const [baseline, setBaseline] = useState(null);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · ELECTROSTATIC POTENTIAL AND CAPACITANCE</span>
        <h1>Parallel Plate Capacitance</h1>
        <p>Change the plate geometry or fill the gap with a dielectric. See how the battery connection determines what happens next.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Capacitance is charge stored per volt</h2>
        <ul>
          <li>With a dielectric filling the gap, <strong>C = Kε₀A/d</strong>. This assumes large, parallel plates and negligible edge effects.</li>
          <li>A connected ideal battery sets V, so <strong>Q = CV</strong>. For isolated plates, Q stays fixed and <strong>V = Q/C</strong>.</li>
          <li>The electrostatic energy stored is <strong>U = ½QV</strong>.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 2, sections 2.12–2.15 ↗</a>
      </section>}
      {section === 'Visualize' && <CapacitorVisual />}
      {section === 'Experiment' && <CapacitorExperiment setup={setup} update={update} baseline={baseline} setBaseline={setBaseline} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const CURRENT_LAB = 'class-12-leph1-resistance-and-current';
const CIRCUIT_START = { voltage: 6, first: 2, second: 4, parallel: false, closed: true };
const CIRCUIT_CAMERA = { yaw: -.27, pitch: .56 };
const CIRCUIT_TOP = { yaw: 0, pitch: Math.PI / 2 };

function circuitValues({ voltage, first, second, parallel, closed }) {
  const resistance = parallel ? first * second / (first + second) : first + second;
  const total = closed ? voltage / resistance : 0;
  const i1 = parallel && closed ? voltage / first : total;
  const i2 = parallel && closed ? voltage / second : total;
  return { resistance, total, i1, i2, v1: i1 * first, v2: i2 * second };
}

function CircuitVisual() {
  const [parallel, setParallel] = useState(false);
  const values = circuitValues({ ...CIRCUIT_START, parallel });
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Current follows the available paths</h2>
      <p>Keep the 6 V source and both resistors fixed. Change only how the resistors are wired.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Circuit arrangement">
        <button type="button" aria-pressed={!parallel} onClick={() => setParallel(false)}>One path · series</button>
        <button type="button" aria-pressed={parallel} onClick={() => setParallel(true)}>Two paths · parallel</button>
      </div>
      <div className="hydrogen-visual-grid">
        <div className="circuit-schematic" data-parallel={parallel}
          role="img" aria-label={parallel ? 'Two resistor branches connected between the same terminals' : 'Two resistors connected along a single path'}>
          <div className="circuit-simple-wire">
            <span>R₁ · 2 Ω</span><strong>{values.i1.toFixed(1)} A →</strong>
          </div>
          <div className="circuit-simple-wire">
            <span>R₂ · 4 Ω</span><strong>{values.i2.toFixed(1)} A →</strong>
          </div>
        </div>
        <div className="interference-explanation">
          <dl><div><dt>Current from battery</dt><dd>{values.total.toFixed(1)} A</dd></div>
            <div><dt>Equivalent resistance</dt><dd>{values.resistance.toFixed(2)} Ω</dd></div></dl>
          <p role="status">{parallel ? 'Both branches have 6 V across them. The path with the smaller resistance carries more current. The branch currents add.'
            : 'There is only one path. The same current flows through both resistors. The voltage drops add to 6 V.'}</p>
        </div>
      </div>
    </section>
  );
}

function circuitPoint(path, progress) {
  const lengths = path.slice(1).map(([x, z], index) => Math.hypot(x - path[index][0], z - path[index][1]));
  let remaining = progress * lengths.reduce((sum, value) => sum + value, 0);
  for (let index = 0; index < lengths.length; index++) {
    if (remaining <= lengths[index]) {
      const fraction = remaining / lengths[index];
      return path[index].map((start, axis) => start + (path[index + 1][axis] - start) * fraction);
    }
    remaining -= lengths[index];
  }
  return path.at(-1);
}

function drawCircuit(context, width, height, view, setup, values, tick) {
  context.clearRect(0, 0, width, height);
  const scale = Math.min(width / 175, height / 98);
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const project = ([x, z, y = 0]) => {
    const depth = z * cos - x * sin;
    return [width / 2 + scale * (x * cos + z * sin),
      height * .5 + scale * (depth * Math.sin(view.pitch) - y * Math.cos(view.pitch))];
  };
  function trace(points, color, weight = 1) {
    context.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }
  function label(text, point) {
    context.fillStyle = '#e1efff';
    context.font = '600 12px system-ui';
    context.textAlign = 'center';
    context.fillText(text, ...project(point));
  }
  function dot(point, size, color) {
    context.beginPath();
    context.arc(...project(point), size, 0, 2 * Math.PI);
    context.fillStyle = color;
    context.fill();
  }

  const rail = [[48,0],[48,32],[15,32]];
  const sourceRail = [[-15,32],[-48,32],[-48,0]];
  const series = [[-48,0],[-48,-23],[48,-23],[48,0]];
  const parallelPaths = [-29, 5].map(z => [[-48,0],[-40,0],[-40,z],[40,z],[40,0],[48,0]]);
  for (const z of [-36, -24, -12, 0, 12, 24, 36]) trace([[-65,z,-5],[65,z,-5]], '#243851');
  for (let x = -60; x <= 60; x += 12) trace([[x,-39,-5],[x,39,-5]], '#243851');
  const wire = '#81a0ba';
  [rail, sourceRail, ...(setup.parallel ? parallelPaths : [series])].forEach(path => trace(path, wire, 2));
  trace([[15,32],[7,32]], wire, 2);
  trace([[-15,32],[-7,32]], wire, 2);
  trace([[-7,32],setup.closed ? [7,32] : [3,22]], '#efb990', 2.5);
  dot([-7,32],2.7,'#ffdbaf');
  dot([7,32],2.7,'#ffdbaf');
  label(setup.closed ? 'Closed switch' : 'Open switch', [0,40,-4]);
  label(`Source ${setup.voltage} V`, [-38,31,10]);

  const resistors = setup.parallel ? [[0,-29,setup.first],[0,5,setup.second]]
    : [[-21,-23,setup.first],[21,-23,setup.second]];
  for (const [index,[x,z,resistance]] of resistors.entries()) {
    trace([[x-12,z],[x+12,z]], '#c4966b', 11);
    for(const offset of [-6,0,6]) trace([[x+offset,z-2.5],[x+offset,z+2.5]], '#594133', 2);
    label(`R${index+1} · ${resistance} Ω`, [x,z,8]);
  }

  function flow(path,current) {
    if (current <= 0) return;
    for (let index=0; index<Math.min(8, Math.ceil(2+current)); index++) {
      const position = (tick * (.15 + Math.min(8,current)*.028) + index/8) % 1;
      dot(circuitPoint(path,position),2.6,'#9ef6b5');
    }
  }
  if (setup.parallel) {
    flow(parallelPaths[0],values.i1);
    flow(parallelPaths[1],values.i2);
  } else flow(series,values.total);
  flow([...rail,[7,32],[-7,32],...sourceRail],values.total);
}

function CircuitScene({ setup, values }) {
  const [moving, setMoving] = useState(() => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!moving || values.total === 0) return undefined;
    const timer = window.setInterval(() => setTick(value => value + .045), 45);
    return () => window.clearInterval(timer);
  }, [moving, values.total]);
  return <>
    <OpticalScene initialView={CIRCUIT_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
      label={`Rotatable ${setup.parallel ? 'parallel' : 'series'} circuit. Switch ${setup.closed ? 'closed' : 'open'}.`}
      draw={(context,width,height,view) => drawCircuit(context,width,height,view,setup,values,tick)} />
    <div className="lens-actions photo-motion">
      <button type="button" onClick={() => setMoving(value => !value)}>{moving ? 'Pause flow markers' : 'Animate flow markers'}</button>
      <span>Green dots show conventional current direction. Their speed is schematic.</span>
    </div>
  </>;
}

function CircuitExperiment({ setup, update }) {
  const values = circuitValues(setup);
  const controls = [['Source voltage','voltage',0,12,.5,'V'],['Resistance R₁','first',1,15,.5,'Ω'],['Resistance R₂','second',1,15,.5,'Ω']];
  const set = (key,value) => update(state => ({...state,[key]:value}));
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Measure both branches</h2>
        <p>Start in series, then rewire in parallel. Compare the current and voltage at each resistor. Open the switch and check the current again.</p></div>
      <div className="lens-grid">
        <div>
          <CircuitScene setup={setup} values={values} />
          <div className="photo-table"><table><caption>Ideal meter readings</caption>
            <thead><tr><th scope="col">Component</th><th scope="col">Current</th><th scope="col">Voltage across component</th></tr></thead>
            <tbody>
              <tr><th scope="row">R₁</th><td>{values.i1.toFixed(2)} A</td><td>{values.v1.toFixed(2)} V</td></tr>
              <tr><th scope="row">R₂</th><td>{values.i2.toFixed(2)} A</td><td>{values.v2.toFixed(2)} V</td></tr>
              <tr><th scope="row">Source</th><td>{values.total.toFixed(2)} A</td><td>{setup.voltage.toFixed(2)} V</td></tr>
            </tbody>
          </table></div>
        </div>
        <aside className="lens-controls" aria-label="Circuit controls">
          <div className="lens-controls-header"><h2>Circuit controls</h2><button type="button" onClick={() => update(CIRCUIT_START)}>Reset</button></div>
          {controls.map(([label,key,min,max,step,unit]) => (
            <LensSlider key={key} label={label} min={min} max={max} step={step} unit={unit} value={setup[key]} onChange={value => set(key,value)} />
          ))}
          <div className="lens-actions photo-motion" role="group" aria-label="Wiring">
            <button type="button" aria-pressed={!setup.parallel} onClick={() => set('parallel',false)}>Series</button>
            <button type="button" aria-pressed={setup.parallel} onClick={() => set('parallel',true)}>Parallel</button>
          </div>
          <div className="lens-actions photo-motion">
            <button type="button" onClick={() => set('closed',!setup.closed)}>{setup.closed ? 'Open switch' : 'Close switch'}</button>
          </div>
          <p className="lens-optics-note">Equivalent resistance of the resistor network: {values.resistance.toFixed(2)} Ω.</p>
        </aside>
      </div>
    </section>
  );
}

function CurrentLab({ lab }) {
  const [section,setSection] = useState('Visualize');
  const [setup,update] = useState(CIRCUIT_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · CURRENT ELECTRICITY</span>
        <h1>Resistance and Current</h1>
        <p>Rewire two resistors and measure what changes when current has more than one path.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Ohm’s law connects current, voltage and resistance</h2>
        <ul>
          <li>An ideal ohmic resistor obeys <strong>V = IR</strong>.</li>
          <li>In series, the same current flows through each resistor and the voltage drops add. The equivalent resistance is R₁ + R₂.</li>
          <li>In parallel, both branches have the same voltage and branch currents add. The reciprocal resistances add.</li>
        </ul>
        <p>The model uses an ideal source, negligible wire resistance and resistors held at constant temperature.</p>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 3 ↗</a>
      </section>}
      {section === 'Visualize' && <CircuitVisual />}
      {section === 'Experiment' && <CircuitExperiment setup={setup} update={update} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const MAGNETIC_LAB = 'class-12-leph1-magnetic-force-on-a-charge';
const MAGNETIC_CAMERA = { yaw: -.45, pitch: .47 };
const MAGNETIC_END_VIEW = { yaw: Math.PI / 2, pitch: 0 };
const MAGNETIC_START = { speed: 6, field: 1.5, angle: 55, sign: -1 };
const ELECTRON_CHARGE = 1.602176634e-19;
const ELECTRON_MASS = 9.1093837139e-31;

function magneticMotion({ speed, field, angle }) {
  const radians = angle * Math.PI / 180;
  const velocity = speed * 1e5;
  const transverse = angle === 0 ? 0 : velocity * Math.sin(radians);
  const axial = angle === 90 ? 0 : velocity * Math.cos(radians);
  const angular = ELECTRON_CHARGE * field * 1e-3 / ELECTRON_MASS;
  const radius = transverse / angular * 1000;
  const pitch = axial * (2 * Math.PI / angular) * 1000;
  const force = ELECTRON_CHARGE * transverse * field * 1e-3;
  return { radius, pitch, force, kind: radius === 0 ? 'Straight path' : pitch === 0 ? 'Circle' : 'Helix' };
}

function magneticPoint(motion, sign, progress) {
  const angle = 2 * Math.PI * progress;
  return [(progress - .5) * motion.pitch, motion.radius * Math.sin(angle),
    sign * motion.radius * Math.cos(angle)];
}

function MagneticVisual() {
  const [angle, setAngle] = useState(45);
  const motion = magneticMotion({ ...MAGNETIC_START, angle });
  const radians = angle * Math.PI / 180;
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Only sideways velocity bends the path</h2>
      <p>Split the velocity into a component along B and a component across it.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Velocity angle examples">
        {[[0,'Along the field'],[45,'At an angle'],[90,'Across the field']].map(([value,label]) => (
          <button type="button" key={value} aria-pressed={angle === value} onClick={() => setAngle(value)}>{label}</button>
        ))}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="magnetic-vector" aria-label={`Velocity at ${angle} degrees to the magnetic field`}>
          <div className="magnetic-vectors" aria-hidden="true">
            <i className="magnetic-field-arrow"><span>B</span></i>
            <i className="magnetic-velocity-arrow" style={{ '--angle': `${-angle}deg` }}><span>v</span></i>
          </div>
          <figcaption>Blue = magnetic field. Gold = velocity. When the arrows point the same way they overlap.</figcaption>
        </figure>
        <div className="interference-explanation">
          <dl>
            <div><dt>Velocity along B</dt><dd>{Math.round(100 * Math.cos(radians))}%</dd></div>
            <div><dt>Velocity across B</dt><dd>{Math.round(100 * Math.sin(radians))}%</dd></div>
            <div><dt>Path</dt><dd>{motion.kind}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function drawMagneticPath(context, width, height, view, setup, motion, progress) {
  context.clearRect(0,0,width,height);
  const extent = Math.max(motion.pitch / 2, motion.radius, .1);
  const scale = Math.min(width,height) * .34 / extent;
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const project = ([x,y,z]) => {
    const depth = z * cos - x * sin;
    return [width/2 + scale*(x*cos + z*sin), height/2 + scale*(depth*Math.sin(view.pitch) - y*Math.cos(view.pitch))];
  };
  function trace(points,color,weight) {
    context.beginPath();
    points.forEach((point,index) => {
      const [x,y] = project(point);
      if(index === 0) context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function vector(start,end,color,text) {
    trace([start,end],color,2);
    const [x,y] = project(end);
    const [sx,sy] = project(start);
    if (Math.hypot(x-sx,y-sy) < 3) return;
    const heading = Math.atan2(y-sy,x-sx);
    context.beginPath();
    context.moveTo(x,y);
    for (const sign of [-1,1]) {
      const angle = heading + Math.PI + sign*.5;
      context.lineTo(x+8*Math.cos(angle),y+8*Math.sin(angle));
    }
    context.closePath();
    context.fillStyle=color;
    context.fill();
    context.font='700 12px system-ui';
    context.fillText(text,x+6,y-7);
  }
  vector([-extent,0,0],[extent,0,0],'#7bcaff','B');
  const trail = Array.from({length:129},(_,index) => magneticPoint(motion,setup.sign,index/128));
  trace(trail,'#a2afdc',2);
  const point = magneticPoint(motion,setup.sign,progress);
  const next = magneticPoint(motion,setup.sign,progress+.001);
  const tangent = point.map((coordinate,index) => next[index]-coordinate);
  const tangentLength = Math.hypot(...tangent);
  vector(point,point.map((coordinate,index) => coordinate + tangent[index]/tangentLength*extent*.4),'#ffce86','v');
  if(motion.radius>0) {
    vector(point,[point[0],point[1]*.25,point[2]*.25],'#aaf5b8','F');
  }
  context.beginPath();
  context.arc(...project(point),5,0,2*Math.PI);
  context.fillStyle = setup.sign > 0 ? '#ffb883' : '#a8eaff';
  context.fill();
}

function MagneticExperiment({ setup, update }) {
  const [progress,setProgress] = useState(.18);
  const [playing,setPlaying] = useState(false);
  const motion = magneticMotion(setup);
  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => setProgress(value => (value + .015) % 1), 40);
    return () => window.clearInterval(timer);
  }, [playing]);
  const sliders = [['Speed','speed',2,10,.5,'× 10⁵ m/s'],['Magnetic field B','field',.5,3,.1,'mT'],['Angle to field','angle',0,90,5,'°']];
  const set = (key,value) => update(current => ({...current,[key]:value}));
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Change the path without changing the speed</h2>
        <p>Rotate the scene, compare 0°, 45°, and 90°, then reverse the charge. Watch how the direction of bending changes.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MAGNETIC_CAMERA} alternateView={MAGNETIC_END_VIEW} alternateLabel="Along the field"
            label={`Rotatable ${motion.kind.toLowerCase()} of a charged particle with velocity and force vectors`}
            draw={(context,width,height,view) => drawMagneticPath(context,width,height,view,setup,motion,progress)} />
          <div className="lens-actions photo-motion">
            <button type="button" onClick={() => setPlaying(value => !value)}>{playing ? 'Pause motion' : 'Play motion'}</button>
            <span>One turn is shown when the path bends. The view auto-fits the path, and motion is slowed.</span>
          </div>
          <LensSlider label="Position along path" value={Math.round(progress*100)} min={0} max={100} unit="%"
            onChange={value => {setPlaying(false); setProgress(value/100);}} />
        </div>
        <aside className="lens-controls" aria-label="Magnetic motion controls">
          <div className="lens-controls-header"><h2>Field controls</h2>
            <button type="button" onClick={() => {update(MAGNETIC_START); setProgress(.18); setPlaying(false);}}>Reset</button></div>
          {sliders.map(([label,key,min,max,step,unit]) => <LensSlider key={key} label={label} min={min} max={max}
            step={step} unit={unit} value={setup[key]} onChange={value => set(key,value)} />)}
          <div className="lens-actions photo-motion" role="group" aria-label="Particle charge">
            <button type="button" aria-pressed={setup.sign === -1} onClick={() => set('sign',-1)}>Electron −e</button>
            <button type="button" aria-pressed={setup.sign === 1} onClick={() => set('sign',1)}>Positron +e</button>
          </div>
          <p className="lens-optics-note">Both particles have the same mass. Only the sign of the charge changes.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Path shape</dt><dd>{motion.kind}</dd></div>
        <div><dt>Orbit radius</dt><dd>{motion.radius ? `${motion.radius.toFixed(2)} mm` : '—'}</dd></div>
        <div><dt>Pitch per turn</dt><dd>{motion.radius ? `${motion.pitch.toFixed(2)} mm` : '—'}</dd></div>
        <div><dt>Force magnitude</dt><dd>{(motion.force * 1e15).toFixed(3)} fN</dd></div>
      </dl>
    </section>
  );
}

function MagneticLab({ lab }) {
  const [section,setSection] = useState('Visualize');
  const [setup,update] = useState(MAGNETIC_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · MOVING CHARGES AND MAGNETISM</span>
        <h1>Magnetic Force on a Charge</h1>
        <p>Explore why a uniform magnetic field can turn a particle without speeding it up.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>The force is perpendicular to velocity</h2>
        <ul>
          <li>The magnetic force is <strong>F = q(v × B)</strong>. Its magnitude is |q|vB sin θ.</li>
          <li>The perpendicular component of velocity gives a circular orbit of radius <strong>mv⊥/(|q|B)</strong>. Motion along B continues at constant speed.</li>
          <li>When both components are present, the two motions combine into a helix. The force does no work because it is perpendicular to the velocity.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 4, sections 4.2–4.3 ↗</a>
      </section>}
      {section === 'Visualize' && <MagneticVisual />}
      {section === 'Experiment' && <MagneticExperiment setup={setup} update={update} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const MATERIAL_LAB = 'class-12-leph1-response-to-a-magnetic-field';
const MATERIAL_CAMERA = { yaw: -.38, pitch: .38 };
const MATERIALS = [
  { name: 'Bismuth', type: 'Diamagnetic', chi: -.00016, color: '#f5b894' },
  { name: 'Aluminium', type: 'Paramagnetic', chi: .000022, color: '#a5d9ff' },
];

function magnetisation(material, field) {
  return material.chi * field * 1000;
}

function MaterialVisual() {
  const [active, setActive] = useState(0);
  const material = MATERIALS[active];
  const opposite = material.chi < 0;
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Compare the direction of magnetisation</h2>
      <p>Keep the applied field fixed. Switch materials and compare the direction of their induced magnetic response.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Material examples">
        {MATERIALS.map(({name}, index) => <button type="button" key={name} aria-pressed={active === index}
          onClick={() => setActive(index)}>{name}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="material-direction" aria-label={`${material.name} magnetisation ${opposite ? 'opposes' : 'aligns with'} the applied field`}>
          <div><span>Applied field H</span><strong aria-hidden="true">→</strong></div>
          <div><span>Magnetisation M</span><strong aria-hidden="true">{opposite ? '←' : '→'}</strong></div>
          <figcaption>Arrows compare directions. They use separate scales.</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <strong>{material.type}</strong>
          <p>{opposite ? 'The material develops an opposing magnetisation. Its susceptibility χ is negative.'
            : 'The material develops a magnetisation along the applied field. Its susceptibility χ is positive and small.'}</p>
        </div>
      </div>
    </section>
  );
}

function drawMaterialSample(context,width,height,view,field,material) {
  context.clearRect(0,0,width,height);
  const scale = Math.min(width / 172,height / 91);
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const project = ([x,y,z]) => [width*.5+scale*(x*cos+z*sin),
    height*.5+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function shape(points,stroke,fill,weight=1) {
    context.beginPath();
    points.forEach((point,index) => {
      const [x,y]=project(point);
      if(index===0) context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill) {context.closePath(); context.fillStyle=fill; context.fill();}
    context.strokeStyle=stroke;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(message,where,color) {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(message,...project(where));
  }
  function arrow(x,y,z,length,color) {
    const end=x+length;
    shape([[x,y,z],[end,y,z]],color,null,1.7);
    shape([[end-Math.sign(length)*4,y+2,z],[end,y,z],[end-Math.sign(length)*4,y-2,z]],color);
  }

  if(field!==0) {
    for(const y of [-24,0,24]) for(const z of [-25,25]) arrow(-60*Math.sign(field),y,z,120*Math.sign(field),'#76bfff90');
  }
  shape([[-31,-13,13],[-31,13,13],[31,13,13],[31,-13,13]],material.color,'#41516f');
  shape([[-31,13,-13],[-31,13,13],[31,13,13],[31,13,-13]],material.color,'#596985');
  const end=sin<0?31:-31;
  shape([[end,-13,-13],[end,13,-13],[end,13,13],[end,-13,13]],material.color,'#293b56');
  const response=magnetisation(material,field);
  if(response!==0) for(const y of [-6,0,6]) {
    const length=Math.sign(response)*(6+Math.min(24,Math.abs(response)*12));
    arrow(-length/2,y,13.1,length,'#ffc28c');
  }
  label(material.name,[0,22,10],'#e1efff');
  label(field===0?'No applied field':'Applied field H',[0,-31,12],'#a6d7ff');
}

function MaterialExperiment({ setup, update }) {
  const material=MATERIALS[setup.active];
  const response=magnetisation(material,setup.field);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Reverse the applied field</h2>
        <p>Set H to +5 kA/m, then −5 kA/m. Compare both materials at the same field and check what happens at zero.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MATERIAL_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable ${material.name} sample. Magnetisation ${response.toFixed(3)} amperes per metre.`}
            draw={(context,width,height,view) => drawMaterialSample(context,width,height,view,setup.field,material)} />
          <p className="lens-optics-note">Blue arrows show applied H. Amber arrows show magnetisation M. Arrow lengths exaggerate the small response.</p>
          <div className="photo-table"><table><caption>Compare both materials at the same field</caption>
            <thead><tr><th scope="col">Material</th><th scope="col">Model susceptibility χ</th><th scope="col">M (A/m)</th></tr></thead>
            <tbody>{MATERIALS.map(sample => <tr key={sample.name}><th scope="row">{sample.name}</th>
              <td>{sample.chi.toExponential(2)}</td><td>{magnetisation(sample,setup.field).toFixed(3)}</td></tr>)}</tbody>
          </table></div>
        </div>
        <aside className="lens-controls" aria-label="Magnetic material and field controls">
          <div className="lens-controls-header"><h2>Sample controls</h2></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Select sample">
            {MATERIALS.map(({name}, index) => <button type="button" key={name} aria-pressed={setup.active===index}
              onClick={() => update(state=>({...state,active:index}))}>{name}</button>)}
          </div>
          <LensSlider label="Applied field H" value={setup.field} min={-10} max={10} step={.5} unit="kA/m"
            onChange={field => update(state=>({...state,field}))} />
          <div className="lens-actions photo-motion">
            <button type="button" disabled={setup.field===0} onClick={() => update(state=>({...state,field:-state.field}))}>Reverse field</button>
            <button type="button" onClick={() => update(state=>({...state,field:0}))}>Turn field off</button>
          </div>
          <p className="lens-optics-note">The model uses approximate, representative susceptibilities and assumes a linear response.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Classification</dt><dd>{material.type}</dd></div>
        <div><dt>Magnetisation M</dt><dd>{response.toFixed(3)} A/m</dd></div>
        <div><dt>Direction relative to H</dt><dd>{setup.field===0?'No induced magnetisation':material.chi<0?'Opposite':'Aligned'}</dd></div>
      </dl>
    </section>
  );
}

function MaterialLab({ lab }) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState({active:0,field:5});
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · MAGNETISM AND MATTER</span>
        <h1>Response to a Magnetic Field</h1>
        <p>Compare how two materials respond to the same applied magnetic field.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label => <button type="button" key={label} aria-pressed={section === label}
          className={`lab-tab ${section === label ? 'active' : ''}`} onClick={() => setSection(label)}>{label}</button>)}
      </nav>
      {section === 'Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>The sign of susceptibility determines response</h2>
        <ul>
          <li>Magnetisation is magnetic moment per unit volume. In the linear model, <strong>M = χH</strong>.</li>
          <li>Diamagnetic materials such as bismuth have χ &lt; 0. Their magnetisation opposes the applied field.</li>
          <li>Paramagnetic materials such as aluminium have a small positive χ. Their magnetisation aligns with the applied field.</li>
        </ul>
        <p>Ferromagnets can respond much more strongly and can retain magnetisation. This bench models the two weak responses.</p>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 5, sections 5.4–5.5 ↗</a>
      </section>}
      {section === 'Visualize' && <MaterialVisual />}
      {section === 'Experiment' && <MaterialExperiment setup={setup} update={update} />}
      {section === 'Practice' && <PracticePlaceholder />}
    </article>
  );
}


const INDUCTION_LAB = 'class-12-leph1-induction-in-a-coil';
const INDUCTION_START = { turns: 50, field: .4, area: 100, frequency: 4 };
const COIL_CAMERA = { yaw: -.42, pitch: .38 };

function inductionValues({ turns, field, area, frequency }, angle) {
  const phase = angle * Math.PI / 180;
  const fluxPeak = field * area * 1e-4;
  const emfPeak = turns * fluxPeak * 2 * Math.PI * frequency;
  return { flux: fluxPeak * Math.cos(phase), emf: emfPeak * Math.sin(phase), fluxPeak, emfPeak };
}

function InductionVisual() {
  const [phase,setPhase] = useState(0);
  const descriptions = [
    'The coil’s area vector points along the field. Flux is largest, and its instantaneous rate of change is zero.',
    'The area vector is perpendicular to the field. Flux passes through zero as it decreases most rapidly, giving a positive peak emf.',
    'The area vector points against the field. Flux is most negative, and the induced emf is zero at this instant.',
    'Flux passes through zero as it increases most rapidly. The emf reaches its negative peak.',
  ];
  const angles = [0,90,180,270];
  const value = inductionValues(INDUCTION_START,angles[phase]);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Maximum flux and maximum emf happen at different times</h2>
      <p>Step through the four quarter-turns at a constant rotation speed.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Quarter-turn examples">
        {angles.map((angle,index) => <button key={angle} type="button" aria-pressed={phase===index}
          onClick={() => setPhase(index)}>{angle}°</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="material-direction induction-direction">
          <div><span>Magnetic flux</span><strong>{['+ maximum','Zero','− maximum','Zero'][phase]}</strong></div>
          <div><span>Induced emf</span><strong>{['Zero','+ peak','Zero','− peak'][phase]}</strong></div>
          <div className="induction-dial" aria-hidden="true"><i style={{ rotate: `${angles[phase]}deg` }} /></div>
          <figcaption>Angle is measured from the magnetic field to the coil’s area vector.</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <strong>{value.emfPeak.toFixed(2)} V peak for this coil</strong>
          <p>{descriptions[phase]}</p>
        </div>
      </div>
    </section>
  );
}

function drawInductionCoil(context,width,height,view,setup,angle) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/185,height/90);
  const yaw=Math.cos(view.yaw), sinYaw=Math.sin(view.yaw);
  const phase=angle*Math.PI/180;
  const size=Math.sqrt(setup.area)*1.95;
  function project([x,y,z]) {
    const depth=z*yaw-x*sinYaw;
    return [width/2+scale*(x*yaw+z*sinYaw),height*.5+scale*(depth*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  }
  function trace(points,color,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index) => {
      const [x,y]=project(point);
      if(index===0) context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill) {context.closePath(); context.fillStyle=fill; context.fill();}
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(text,at,color='#deefff') {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(at));
  }
  for(const y of [-24,0,24]) for(const z of [-24,24]) {
    const color=`rgba(127,198,255,${.24+setup.field*.68})`;
    trace([[-70,y,z],[70,y,z]],color,1.3);
    trace([[64,y+2.5,z],[70,y,z],[64,y-2.5,z]],color,1.3);
  }
  trace([[0,-38,0],[0,38,0]],'#91a3ba');
  const rotate=(y,z)=>[z*Math.sin(phase),y,z*Math.cos(phase)];
  for(let index=4;index>=0;index--) {
    const y=size-index*.84;
    const z=size-index*.84;
    trace([rotate(-y,-z),rotate(y,-z),rotate(y,z),rotate(-y,z),rotate(-y,-z)],
      index===0?'#ffd5a0':'#ba8063',index===0?2.8:1,index===0?'#ce96511f':null);
  }
  const normal=[27*Math.cos(phase),0,-27*Math.sin(phase)];
  trace([[0,0,0],normal],'#b4f6a7',2);
  label('Area vector',normal,'#b4f6a7');
  label('Field B',[56,31,20],'#a6d7ff');
  label(`${setup.turns} turns`,[0,-42,0]);
}

function InductionTraces({ setup, angle }) {
  const {flux,emf,fluxPeak,emfPeak}=inductionValues(setup,angle);
  return (
    <figure className="slit-pattern" aria-label="Magnetic flux and induced emf over one revolution">
      <figcaption className="slit-pattern-title"><strong>Flux and emf traces</strong><span>Separate vertical scales</span></figcaption>
      <div className="interference-scope">
        <WaveTrace label={`Flux · peak ${(fluxPeak*1000).toFixed(2)} mWb`} color="#8ee9fa" time={angle/360}
          signal={time=>setup.frequency===0 ? flux/fluxPeak : Math.cos(2*Math.PI*time)} />
        <WaveTrace label={`Induced emf · peak ${emfPeak.toFixed(2)} V`} color="#ffcf88" time={angle/360}
          signal={time=>emfPeak===0?0:Math.sin(2*Math.PI*time)} />
        <p className="lens-optics-note">Dots show the current angle. Flux {(flux*1000).toFixed(2)} mWb · emf {emf.toFixed(2)} V.</p>
      </div>
    </figure>
  );
}

function InductionExperiment({ setup, update }) {
  const [angle,setAngle]=useState(0);
  const [playing,setPlaying]=useState(false);
  const values=inductionValues(setup,angle);
  useEffect(()=>{
    if(!playing || setup.frequency===0) return undefined;
    const timer=window.setInterval(()=>setAngle(value=>(value+setup.frequency*1.8)%360),40);
    return ()=>window.clearInterval(timer);
  },[playing,setup.frequency]);
  const controls=[['Coil turns','turns',10,200,10,''],['Field B','field',.1,1,.05,'T'],['Coil area','area',36,196,4,'cm²'],['Rotation frequency','frequency',0,10,.5,'Hz']];
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Increase the peak voltage</h2>
        <p>Set the coil to 90°. Double the frequency and compare the emf. Then set the frequency to zero and check the voltage even when flux is present.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={COIL_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Side view"
            label={`Rotatable generator coil at ${Math.round(angle)} degrees`}
            draw={(context,width,height,view)=>drawInductionCoil(context,width,height,view,setup,angle)} />
          <div className="lens-actions photo-motion">
            <button type="button" disabled={setup.frequency===0} onClick={()=>setPlaying(value=>!value)}>
              {playing?'Pause animation':'Animate coil'}
            </button>
            <span>Rotation is slowed. Pausing freezes the display at the chosen model angle.</span>
          </div>
          <LensSlider label="Coil angle" value={Math.round(angle)} min={0} max={360} unit="°"
            onChange={value=>{setPlaying(false); setAngle(value);}} />
          <InductionTraces setup={setup} angle={angle} />
        </div>
        <aside className="lens-controls" aria-label="Coil controls">
          <div className="lens-controls-header"><h2>Generator controls</h2><button type="button"
            onClick={()=>{update(INDUCTION_START); setPlaying(false); setAngle(0);}}>Reset</button></div>
          {controls.map(([label,key,min,max,step,unit])=><LensSlider key={key} label={label} value={setup[key]}
            min={min} max={max} step={step} unit={unit} onChange={value=>{
              if(key==='frequency' && value===0) setPlaying(false);
              update(state=>({...state,[key]:value}));
            }} />)}
          <p className="lens-optics-note">The drawing shows representative windings. The voltage calculation uses all the selected turns.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Flux per turn</dt><dd>{(values.flux*1000).toFixed(2)} mWb</dd></div>
        <div><dt>Induced emf</dt><dd>{values.emf.toFixed(2)} V</dd></div>
        <div><dt>Peak emf</dt><dd>{values.emfPeak.toFixed(2)} V</dd></div>
      </dl>
    </section>
  );
}

function InductionLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(INDUCTION_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · ELECTROMAGNETIC INDUCTION</span>
        <h1>Induction in a Coil</h1>
        <p>Rotate a coil in a magnetic field and see how changing flux generates a voltage.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Faraday’s law connects emf to changing flux</h2>
        <ul>
          <li>Magnetic flux per turn is <strong>Φ = BA cos θ</strong>. θ is the angle between the field and the area vector.</li>
          <li>Faraday’s law gives <strong>ε = −N dΦ/dt</strong>. The sign expresses Lenz’s law.</li>
          <li>For a rotating coil, <strong>ε = NBAω sin θ</strong>. Stopping the coil makes emf zero when the field and area stay constant.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 6 ↗</a>
      </section>}
      {section==='Visualize' && <InductionVisual />}
      {section==='Experiment' && <InductionExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const RESONANCE_LAB = 'class-12-leph1-ac-resonance';
const RESONANCE_START = { frequency: 50, inductance: 100, capacitance: 40, resistance: 20 };
const RESONANCE_CAMERA = { yaw: -.38, pitch: .44 };
const RLC_VOLTAGE = 6;

function resonanceValues({frequency, inductance, capacitance, resistance}) {
  const l = inductance * .001;
  const c = capacitance * .000001;
  const omega = 2 * Math.PI * frequency;
  const natural = 1 / (2 * Math.PI * Math.sqrt(l*c));
  const xl = omega*l;
  const xc = 1/(omega*c);
  const reactance = xl-xc;
  const impedance = Math.hypot(resistance,reactance);
  return { natural,xl,xc,impedance,current:RLC_VOLTAGE/impedance,phase:Math.atan2(reactance,resistance)*180/Math.PI };
}

function ResonanceVisual() {
  const [active,setActive]=useState(1);
  const natural=resonanceValues(RESONANCE_START).natural;
  const {xl,xc,phase}=resonanceValues({...RESONANCE_START,frequency:natural*[.63,1,1.59][active]});
  const largest=Math.max(xl,xc);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Why the inductor and capacitor cancel at resonance</h2>
      <p>Their voltage phasors point in opposite directions. Compare them as the source frequency moves through resonance.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Position relative to resonance">
        {['Below resonance','At resonance','Above resonance'].map((label,index)=><button type="button" key={label}
          aria-pressed={index===active} onClick={()=>setActive(index)}>{label}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="resonance-phasors" role="img" aria-label={`Inductive reactance ${xl.toFixed(1)} ohms, capacitive reactance ${xc.toFixed(1)} ohms.`}>
          <div><strong>X<sub>L</sub></strong><i style={{width:`${xl/largest*80}%`}}>→</i><span>{xl.toFixed(1)} Ω</span></div>
          <div><strong>X<sub>C</sub></strong><i style={{width:`${xc/largest*80}%`}}>←</i><span>{xc.toFixed(1)} Ω</span></div>
        </div>
        <div className="interference-explanation" role="status">
          <strong>{active===0?'Capacitive response':active===1?'Reactances cancel':'Inductive response'}</strong>
          <p>{active===1?'Only resistance remains in the impedance, so current is largest. Current and source voltage are in phase.'
            : `The reactances differ. The phase of source voltage relative to current is ${phase.toFixed(1)}°.`}</p>
        </div>
      </div>
    </section>
  );
}

function drawResonanceBoard(context,width,height,view,setup,values) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/190,height/100);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width/2+scale*(x*cos+z*sin),
    height*.51+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function trace(points,color,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(value,point,color='#d8e9ff') {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(value,...project(point));
  }
  trace([[-72,-6,-32],[72,-6,-32],[72,-6,32],[-72,-6,32]],'#607c99',1.5,'#22374d');
  const wire='#91bedc';
  trace([[-58,0,20],[-58,0,-18],[-40,0,-18]],wire,2);
  trace([[-25,0,-18],[-15,0,-18]],wire,2);
  trace([[15,0,-18],[29,0,-18]],wire,2);
  trace([[36,0,-18],[58,0,-18],[58,0,20],[12,0,20]],wire,2);
  trace([[-12,0,20],[-58,0,20]],wire,2);
  trace([[-40,0,-18],[-25,0,-18]],'#ffc491',8);
  trace(Array.from({length:91},(_,index)=>{
    const t=index/90;
    return [-15+30*t,Math.sin(t*10*Math.PI)*4,-18+Math.cos(t*10*Math.PI)*3];
  }),'#ffc491',2);
  for(const x of [29,36])trace([[x,-3,-26],[x,8,-10]],'#bfeaff',3);
  trace([[-12,0,20],[12,0,20]],'#abdebb',10);
  label(`R · ${setup.resistance} Ω`,[-33,12,-18]);
  label(`L · ${setup.inductance} mH`,[0,15,-18]);
  label(`C · ${setup.capacitance} μF`,[37,12,-18]);
  label(`AC source · ${setup.frequency.toFixed(1)} Hz`,[0,-19,20],'#c9ebd8');
  label(`${(values.current*1000).toFixed(0)} mA RMS`,[0,29,5],'#a7f5c5');
}

function ResonanceGraph({setup,values}) {
  const min=10,max=300,span=max-min;
  const x=frequency=>(frequency-min)/span*100;
  const ceiling=RLC_VOLTAGE/10;
  const y=current=>current/ceiling*95;
  const points=Array.from({length:291},(_,index)=>min+index);
  points.push(values.natural);
  points.sort((a,b)=>a-b);
  const line=points.map(frequency=>`${x(frequency)}% ${100-y(resonanceValues({...setup,frequency}).current)}%`);
  return (
    <figure className="slit-pattern" aria-label="RMS current versus source frequency">
      <figcaption className="slit-pattern-title"><strong>Current vs frequency</strong><span>Scale 0–{(ceiling*1000).toFixed(0)} mA</span></figcaption>
      <div className="photo-plot">
        <i className="photo-curve" style={{clipPath:`polygon(0 100%,${line.join(',')},100% 100%)`}} />
        <i className="resonance-line" style={{left:`${x(values.natural)}%`}} />
        <i className="photo-graph-cursor" style={{left:`${x(setup.frequency)}%`,bottom:`${y(values.current)}%`}} />
      </div>
      <div className="slit-ruler"><span>10 Hz</span><span>300 Hz</span></div>
      <p className="lens-optics-note">Dashed marker: resonant frequency. White dot: current setting.</p>
    </figure>
  );
}

function ResonanceExperiment({ setup, update }) {
  const values=resonanceValues(setup);
  const controls=[['Source frequency','frequency',10,300,.1,'Hz'],['Inductance','inductance',40,200,5,'mH'],
    ['Capacitance','capacitance',10,100,2,'μF'],['Resistance','resistance',10,100,5,'Ω']];
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Tune the series circuit</h2>
        <p>Sweep the frequency to find the peak. Increase the capacitance and look for the new peak. Increase resistance and compare the height and width of the response.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={RESONANCE_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
            label="Rotatable series resistor, inductor and capacitor circuit"
            draw={(context,width,height,view)=>drawResonanceBoard(context,width,height,view,setup,values)} />
          <ResonanceGraph setup={setup} values={values} />
        </div>
        <aside className="lens-controls" aria-label="AC resonance controls">
          <div className="lens-controls-header"><h2>RLC controls</h2><button type="button" onClick={()=>update(RESONANCE_START)}>Reset</button></div>
          {controls.map(([label,key,min,max,step,unit])=><LensSlider key={key} label={label} min={min} max={max}
            step={step} unit={unit} value={setup[key]} onChange={value=>update(state=>({...state,[key]:value}))} />)}
          <div className="lens-actions photo-motion"><button type="button"
            onClick={()=>update(state=>({...state,frequency:Math.round(resonanceValues(state).natural*10)/10}))}>
            Tune to resonance
          </button></div>
          <p className="lens-optics-note">The source stays at 6 V RMS. The circuit uses ideal components.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Resonant frequency</dt><dd>{values.natural.toFixed(1)} Hz</dd></div>
        <div><dt>Impedance</dt><dd>{values.impedance.toFixed(1)} Ω</dd></div>
        <div><dt>Current RMS</dt><dd>{(values.current*1000).toFixed(1)} mA</dd></div>
        <div><dt>Voltage phase relative to current</dt><dd>{values.phase.toFixed(1)}°</dd></div>
      </dl>
    </section>
  );
}

function ResonanceLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(RESONANCE_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · ALTERNATING CURRENT</span>
        <h1>AC Resonance</h1>
        <p>Find the frequency where the inductor and capacitor cancel each other’s reactance.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>In series, resonance makes impedance equal to resistance</h2>
        <ul>
          <li>Inductive reactance <strong>X<sub>L</sub> = ωL</strong> increases with frequency. Capacitive reactance <strong>X<sub>C</sub> = 1/(ωC)</strong> decreases.</li>
          <li>At <strong>f₀ = 1/(2π√LC)</strong>, these reactances are equal and opposite in the impedance calculation.</li>
          <li>For fixed source voltage, <strong>I = V/√(R² + (X<sub>L</sub> − X<sub>C</sub>)²)</strong> peaks at resonance.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 7 ↗</a>
      </section>}
      {section==='Visualize' && <ResonanceVisual />}
      {section==='Experiment' && <ResonanceExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const EM_WAVE_LAB = 'class-12-leph1-frequency-and-wavelength';
const EM_CAMERA = { yaw: -.38, pitch: .36 };
const EM_END = { yaw: Math.PI / 2, pitch: 0 };
const LIGHT_SPEED = 299792458;
const EM_SOURCES = [
  { name: 'Radio', frequency: 100e6 },
  { name: 'Microwave', frequency: 10e9 },
  { name: 'Infrared', frequency: 30e12 },
  { name: 'Visible light', frequency: 5.45e14 },
  { name: 'Ultraviolet', frequency: 1e16 },
  { name: 'X-ray', frequency: 1e18 },
  { name: 'Gamma ray', frequency: 1e20 },
];

const wavelengthFor = frequency => LIGHT_SPEED / frequency;

function wavelengthText(metres) {
  if(metres>=1) return `${metres.toFixed(3)} m`;
  if(metres>=.001) return `${(metres*1000).toFixed(3)} mm`;
  if(metres>=1e-6) return `${(metres*1e6).toFixed(3)} μm`;
  if(metres>=1e-9) return `${(metres*1e9).toFixed(3)} nm`;
  return `${(metres*1e12).toFixed(3)} pm`;
}

function EmWaveVisual() {
  const [frequency,setFrequency]=useState(100);
  const periodCount=frequency/50;
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Higher frequency packs more crests into the same space</h2>
      <p>Compare two radio waves over the same {wavelengthText(wavelengthFor(50e6))} interval in vacuum.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Compare radio frequencies">
        {[100,300].map(value=><button key={value} type="button" aria-pressed={value===frequency}
          onClick={()=>setFrequency(value)}>{value} MHz</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="interference-scope">
          <WaveTrace label="Electric field along the interval" color="#8ee9fa" time={0} span={periodCount}
            signal={phase=>Math.sin(2*Math.PI*phase)} />
          <figcaption>{periodCount} wavelengths fit in this fixed interval.</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <dl><div><dt>Wavelength</dt><dd>{wavelengthText(wavelengthFor(frequency*1e6))}</dd></div>
            <div><dt>Speed in vacuum</dt><dd>≈ 3 × 10⁸ m/s</dd></div></dl>
          <p>Tripling the frequency divides the wavelength by three. The speed stays the same.</p>
        </div>
      </div>
    </section>
  );
}

function waveFields(x,phase,cycles,polarisation) {
  const value=Math.sin(2*Math.PI*(x*cycles-phase));
  const angle=polarisation*Math.PI/180;
  const y=value*Math.cos(angle);
  const z=value*Math.sin(angle);
  return {electric:[y,z],magnetic:[-z,y]};
}

function drawEmWave(context,width,height,view,phase,ratio,polarisation) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/196,height/92);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>{
    const depth=z*cos-x*sin;
    return [width/2+scale*(x*cos+z*sin),height*.5+scale*(depth*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  };
  function trace(points,color,weight=1) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(message,at,color) {
    context.fillStyle=color;
    context.font='700 12px system-ui';
    context.textAlign='center';
    context.fillText(message,...project(at));
  }
  trace([[-78,0,0],[78,0,0]],'#9bbad8');
  trace([[72,3,0],[78,0,0],[72,-3,0]],'#9bbad8');
  label('Direction of travel',[65,-17,0],'#a8c5dd');

  const colors={electric:'#8ee9fa',magnetic:'#ffcf88'};
  const cycles=3*ratio;
  const samples=Array.from({length:241},(_,index)=>index/240);
  for(const field of ['electric','magnetic']){
    const curve=samples.map(fraction=>{
      const [a,b]=waveFields(fraction,phase,cycles,polarisation)[field];
      return [-75+fraction*150,a*20,b*20];
    });
    trace(curve,colors[field],2);
    const marker=curve[120];
    trace([[0,0,0],marker],colors[field],2.6);
    label(field==='electric'?'E':'B',[marker[0],marker[1]*1.23+3,marker[2]*1.23],colors[field]);
  }
  const crest=(Math.ceil(-phase-.25)+phase+.25)/cycles;
  const next=crest+1/cycles;
  if(next<=1) {
    const start=-75+crest*150,end=-75+next*150;
    trace([[start,-34,0],[end,-34,0]],'#c5eab4');
    for(const x of [start,end])trace([[x,-30,0],[x,-38,0]],'#c5eab4');
    label('λ',[(start+end)/2,-42,0],'#c5eab4');
  }
}

const EM_START={source:0,ratio:1,polarisation:0};
function EmWaveExperiment({setup,update}) {
  const [phase,setPhase]=useState(.12);
  const [playing,setPlaying]=useState(false);
  const base=EM_SOURCES[setup.source];
  const frequency=base.frequency*setup.ratio;
  const wavelength=wavelengthFor(frequency);
  useEffect(()=>{
    if(!playing)return undefined;
    const timer=window.setInterval(()=>setPhase(value=>(value+.016)%1),40);
    return ()=>window.clearInterval(timer);
  },[playing]);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Measure a wave from crest to crest</h2>
        <p>With the source type fixed, double its frequency. Compare the wavelength marker in the same view. Rotate the field directions and check whether they stay at right angles.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={EM_CAMERA} alternateView={EM_END} alternateLabel="End-on view"
            label="Rotatable electromagnetic wave with perpendicular electric and magnetic components"
            draw={(context,width,height,view)=>drawEmWave(context,width,height,view,phase,setup.ratio,setup.polarisation)} />
          <div className="lens-actions photo-motion">
            <button type="button" onClick={()=>setPlaying(value=>!value)}>{playing?'Pause wave':'Animate wave'}</button>
            <span>Cyan E and amber B use separate amplitude scales. The animation is slowed to show the wave.</span>
          </div>
          <LensSlider label="Animation phase" value={Math.round(phase*100)} min={0} max={100} unit="%"
            onChange={value=>{setPlaying(false);setPhase(value/100);}} />
        </div>
        <aside className="lens-controls" aria-label="Wave controls">
          <div className="lens-controls-header"><h2>Wave controls</h2><button type="button"
            onClick={()=>{update(EM_START);setPhase(.12);setPlaying(false);}}>Reset</button></div>
          <label className="photo-metal"><span>Spectrum reference</span><select value={setup.source}
            onChange={event=>{const source=Number(event.target.value);update(state=>({...state,source,ratio:1}));}}>
            {EM_SOURCES.map(({name},index)=><option key={name} value={index}>{name}</option>)}
          </select></label>
          <LensSlider label="Frequency multiplier" value={setup.ratio} min={.5} max={2} step={.05} unit="×"
            onChange={ratio=>update(state=>({...state,ratio}))} />
          <LensSlider label="Polarisation angle" value={setup.polarisation} min={0} max={180} step={5} unit="°"
            onChange={polarisation=>update(state=>({...state,polarisation}))} />
          <p className="lens-optics-note">Changing the reference band rescales the view. Changing the multiplier keeps the window fixed.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Frequency</dt><dd>{frequency.toExponential(2)} Hz</dd></div>
        <div><dt>Wavelength</dt><dd>{wavelengthText(wavelength)}</dd></div>
        <div><dt>Window length</dt><dd>{wavelengthText(3*wavelengthFor(base.frequency))}</dd></div>
        <div><dt>Vacuum speed</dt><dd>≈ 3 × 10⁸ m/s</dd></div>
      </dl>
    </section>
  );
}

function EmWaveLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(EM_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 PHYSICS · ELECTROMAGNETIC WAVES</span>
        <h1>Frequency and Wavelength</h1>
        <p>Explore how an electromagnetic wave’s wavelength changes while its speed in vacuum stays fixed.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Electric and magnetic fields travel together</h2>
        <ul>
          <li>In a linearly polarised plane wave, E and B oscillate in phase. Each is perpendicular to the other and to the direction of travel.</li>
          <li>For vacuum waves, <strong>c = fλ</strong>. A larger frequency means a shorter wavelength.</li>
          <li>Radio waves, visible light and gamma rays all propagate at the same speed in vacuum. They differ in frequency and wavelength.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Physics Part I · Chapter 8, sections 8.3–8.4 ↗</a>
      </section>}
      {section==='Visualize' && <EmWaveVisual />}
      {section==='Experiment' && <EmWaveExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const MOLARITY_LAB = 'class-12-lech1-molarity-and-dilution';
const MOLARITY_START = { solute: .5, volume: .5 };
const MOLARITY_CAMERA = { yaw: -.34, pitch: .37 };

const molarity = ({solute,volume}) => solute/volume;

function DilutionVisual() {
  const [diluted,setDiluted]=useState(false);
  const volume=diluted?1:.5;
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Same amount of solute, more solution</h2>
      <p>Start with 0.50 mol dissolved in 0.50 L. Add water until the final solution volume is 1.00 L.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Dilution stages">
        <button type="button" aria-pressed={!diluted} onClick={()=>setDiluted(false)}>Before adding water</button>
        <button type="button" aria-pressed={diluted} onClick={()=>setDiluted(true)}>After adding water</button>
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="dilution-diagram" aria-label={`A ${volume.toFixed(2)} litre solution containing 0.50 mol solute`}>
          <div className="dilution-cup" aria-hidden="true">
            <div className="dilution-fill" data-diluted={diluted}>
              {[[27,29],[73,28],[46,45],[25,71],[72,73],[51,86]].map(([x,y])=>
                <i key={x} style={{left:`${x}%`,top:`${y}%`}} />)}
            </div>
          </div>
          <figcaption>The six dots represent the same dissolved amount in both views.</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <dl>
            <div><dt>Amount of solute</dt><dd>0.50 mol</dd></div>
            <div><dt>Solution volume</dt><dd>{volume.toFixed(2)} L</dd></div>
            <div><dt>Molarity</dt><dd>{molarity({solute:.5,volume}).toFixed(2)} mol/L</dd></div>
          </dl>
          <p>{diluted?'Twice the volume spreads the same amount of solute more thinly, so molarity halves.'
            :'Molarity is the amount of solute divided by the final volume of the solution.'}</p>
        </div>
      </div>
    </section>
  );
}

const fraction = value => value - Math.floor(value);

function soluteMarkers(solute) {
  return Array.from({length:Math.round(solute*40)},(_,index)=>{
    const t=index+1;
    const angle=t*2.3999632297;
    const radius=Math.sqrt(fraction(t*.6180339887));
    return [radius*Math.cos(angle),fraction(t*.7548776662),radius*Math.sin(angle)];
  });
}

function drawSolution(context,width,height,view,setup,colors) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/110,height/97);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>{
    const depth=z*yaw-x*sin;
    return {x:width/2+scale*(x*yaw+z*sin),
      y:height*.5+scale*(depth*Math.sin(view.pitch)-y*Math.cos(view.pitch)),
      depth:y*Math.sin(view.pitch)+depth*Math.cos(view.pitch)};
  };
  function trace(points,color,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const {x,y}=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=color;
    context.lineWidth=1.25;
    context.stroke();
  }
  function text(value,point,align='left') {
    const {x,y}=project(point);
    context.fillStyle='#e6f4ff';
    context.textAlign=align;
    context.font='600 12px system-ui';
    context.fillText(value,x,y);
  }
  const radius=22;
  const bottom=-33;
  const rim=32;
  const level=bottom+setup.volume*29;
  const opacity=.16+Math.min(.42,molarity(setup)*.17);
  const circle=y=>Array.from({length:65},(_,index)=>{
    const t=index/64*2*Math.PI;
    return [radius*Math.cos(t),y,radius*Math.sin(t)];
  });
  trace(circle(bottom),'#82a4c8','#7d9dba17');
  for(const [x,z] of [[-radius,0],[radius,0],[0,-radius],[0,radius]]) {
    trace([[x,bottom,z],[x,level,z]],'#4889aa70');
    trace([[x,level,z],[x,rim,z]],'#93aac45f');
  }
  trace(circle(level),'#7dd7ff',`rgba(47,152,213,${opacity})`);
  const markers=soluteMarkers(setup.solute).map(([x,y,z],index)=>({ ...project([x*18,bottom+2+y*(level-bottom-4),z*18]), color: colors?.[index] ?? '#ffd58e' }))
    .sort((a,b)=>a.depth-b.depth);
  for(const {x,y,color} of markers){
    context.beginPath();
    context.arc(x,y,2.7,0,Math.PI*2);
    context.fillStyle=color;
    context.fill();
  }
  trace(circle(rim),'#a9c8e4');
  for(const volume of [.5,1,1.5,2]){
    const y=bottom+volume*29;
    trace([[radius+2,y,0],[radius+6,y,0]],'#8fc9e5');
    text(`${volume.toFixed(1)} L`,[radius+8,y,0]);
  }
}

function DilutionExperiment({setup,update,saved,save}) {
  const concentration=molarity(setup);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Dilute without adding solute</h2>
        <p>Save the starting reading. Add water twice to take the solution from 0.50 L to 1.00 L. Compare the number of solute markers and the new molarity.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MOLARITY_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable solution vessel. ${setup.solute} moles in ${setup.volume} litres.`}
            draw={(context,width,height,view)=>drawSolution(context,width,height,view,setup)} />
          <p className="lens-optics-note">Gold dots represent dissolved solute. Adding water changes their spacing while keeping their count fixed.</p>
          <div className="photo-table"><table><caption>Current and saved readings</caption>
            <thead><tr><th scope="col">Reading</th><th scope="col">Solute</th><th scope="col">Solution volume</th><th scope="col">Molarity</th></tr></thead>
            <tbody>
              <tr><th scope="row">Current</th><td>{setup.solute.toFixed(2)} mol</td><td>{setup.volume.toFixed(2)} L</td><td>{concentration.toFixed(2)} mol/L</td></tr>
              {saved && <tr><th scope="row">Saved</th><td>{saved.solute.toFixed(2)} mol</td><td>{saved.volume.toFixed(2)} L</td><td>{molarity(saved).toFixed(2)} mol/L</td></tr>}
            </tbody>
          </table></div>
        </div>
        <aside className="lens-controls" aria-label="Solution controls">
          <div className="lens-controls-header"><h2>Solution controls</h2><button type="button"
            onClick={()=>{update(MOLARITY_START);save(null);}}>Reset</button></div>
          <LensSlider label="Amount of solute" value={setup.solute} min={0} max={1} step={.05} unit="mol"
            onChange={solute=>update(state=>({...state,solute}))} />
          <LensSlider label="Final solution volume" value={setup.volume} min={.25} max={2} step={.05} unit="L"
            onChange={volume=>update(state=>({...state,volume}))} />
          <div className="lens-actions photo-motion">
            <button type="button" disabled={setup.volume>1.75} onClick={()=>update(state=>({...state,volume:Number((state.volume+.25).toFixed(2))}))}>
              Dilute by 0.25 L
            </button>
            <button type="button" onClick={()=>save(setup)}>Save reading</button>
          </div>
          <p className="lens-optics-note">The volume slider sets final solution volume. The dilution button increases volume while holding solute amount fixed.</p>
        </aside>
      </div>
    </section>
  );
}

function MolarityLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(MOLARITY_START);
  const [saved,save]=useState(null);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · SOLUTIONS</span>
        <h1>Molarity and Dilution</h1>
        <p>Watch a fixed amount of dissolved solute spread through a larger volume.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Molarity counts dissolved moles per litre of solution</h2>
        <ul>
          <li><strong>M = n/V</strong>, where n is the dissolved amount and V is the final solution volume in litres.</li>
          <li>Adding only solvent conserves the amount of solute, so <strong>M₁V₁ = M₂V₂</strong>.</li>
          <li>Molarity uses solution volume, which can depend on temperature. This model holds temperature fixed.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part I · Solutions ↗</a>
      </section>}
      {section==='Visualize' && <DilutionVisual />}
      {section==='Experiment' && <DilutionExperiment setup={setup} update={update} saved={saved} save={save} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const FREEZING_LAB = 'class-12-lech1-freezing-point-depression';
const FREEZING_CAMERA = { yaw: -.34, pitch: .32 };
const WATER_KF = 1.86;
const FREEZING_START = { molality: .2, temperature: .1 };

function freezingSample(molality,temperature) {
  const onset=-WATER_KF*molality;
  const atOnset=Math.abs(temperature-onset)<1e-8;
  const fractionFrozen=temperature<onset && !atOnset
    ? molality===0 ? 1 : 1-onset/temperature
    : 0;
  return {onset,fractionFrozen,state:atOnset?'Freezing onset':fractionFrozen===1?'Ice':fractionFrozen>0?'Ice + solution':'Liquid'};
}

function FreezingVisual() {
  const [molality,setMolality]=useState(.2);
  const {onset}=freezingSample(molality,0);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Adding glucose moves freezing onset below 0 °C</h2>
      <p>Compare two glucose amounts. Molality means moles of glucose per kilogram of water.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Glucose amounts">
        {[.1,.2].map(value=><button key={value} type="button" aria-pressed={value===molality} onClick={()=>setMolality(value)}>
          {value.toFixed(2)} mol/kg
        </button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="freezing-scale" aria-label={`Pure water begins freezing at zero. Glucose solution begins freezing at ${onset.toFixed(3)} degrees Celsius.`}>
          <div className="freezing-axis" aria-hidden="true"><i style={{left:`${(onset+ .5)/.7*100}%`}} /><i style={{left:`${.5/.7*100}%`}} /></div>
          <div className="slit-ruler" aria-hidden="true"><span>−0.50 °C</span><span>+0.20 °C</span></div>
          <figcaption>Gold marks the solution’s onset. Cyan marks pure water’s onset.</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <dl><div><dt>Pure water</dt><dd>0.000 °C</dd></div><div><dt>Glucose solution</dt><dd>{onset.toFixed(3)} °C</dd></div></dl>
          <p>Doubling the initial molality doubles the depression for dilute glucose solutions.</p>
        </div>
      </div>
    </section>
  );
}

function drawFreezingBath(context,width,height,view,pure,mixture) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/172,height/91);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*yaw+z*sin),height*.54+scale*((z*yaw-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function shape(points,stroke,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=stroke;
    context.lineWidth=1.25;
    context.stroke();
  }
  function label(text,point) {
    context.textAlign='center';
    context.font='600 12px system-ui';
    context.fillStyle='#e3f3ff';
    context.fillText(text,...project(point));
  }
  shape([[-64,-28,-25],[64,-28,-25],[64,-28,25],[-64,-28,25]],'#6092b7','#294f70');
  for(const [x,sample,title] of [[-36,pure,'Pure water'],[36,mixture,'Glucose solution']]){
    const circle=y=>Array.from({length:49},(_,index)=>{
      const a=index/48*2*Math.PI;
      return [x+17*Math.cos(a),y,17*Math.sin(a)];
    });
    shape(circle(-21),'#79a4cb','#31587955');
    for(const [dx,z] of [[-17,0],[17,0],[0,-17],[0,17]])shape([[x+dx,-21,z],[x+dx,22,z]],'#8eb5d66e');
    shape(circle(6),'#7ac4e9',sample.fractionFrozen===1?'#8ac9e9a8':'#3d90bc62');
    const ice=Math.ceil(sample.fractionFrozen*12);
    for(let index=0;index<ice;index++){
      const column=index%4-1.5;
      const row=Math.floor(index/4)-1;
      const dx=x+column*6,z=row*7;
      shape([[dx-2.3,6,z],[dx,10,z-2.6],[dx+2.3,6,z],[dx,7,z+2.8]],'#c8f6ff','#a7dcfdbd');
    }
    shape(circle(22),'#a9cce8');
    label(title,[x,29,0]);
    label(sample.state,[x,-37,0]);
  }
}

function FreezingExperiment({setup,update}) {
  const pure=freezingSample(0,setup.temperature);
  const mixture=freezingSample(setup.molality,setup.temperature);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Find a temperature where only water freezes</h2>
        <p>Cool both samples in the same bath. Find the interval where pure water is ice and the glucose solution is still liquid. Increase the molality and look for the new onset.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={FREEZING_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable cooling bath. Water is ${pure.state}. Glucose sample is ${mixture.state}.`}
            draw={(context,width,height,view)=>drawFreezingBath(context,width,height,view,pure,mixture)} />
          <div className="photo-table"><table><caption>Samples in the same bath</caption>
            <thead><tr><th scope="col">Sample</th><th scope="col">Freezing onset</th><th scope="col">State</th><th scope="col">Water frozen</th></tr></thead>
            <tbody>{[['Pure water',pure],['Glucose solution',mixture]].map(([label,sample])=><tr key={label}><th scope="row">{label}</th>
              <td>{sample.onset.toFixed(3)} °C</td><td>{sample.state}</td>
              <td>{sample.state==='Freezing onset'?'—':`${Math.round(sample.fractionFrozen*100)}%`}</td></tr>)}</tbody>
          </table></div>
        </div>
        <aside className="lens-controls" aria-label="Cooling bath controls">
          <div className="lens-controls-header"><h2>Bath controls</h2><button type="button" onClick={()=>update(FREEZING_START)}>Reset</button></div>
          <LensSlider label="Bath temperature" min={-2} max={.5} step={.05} value={setup.temperature} unit="°C"
            onChange={temperature=>update(state=>({...state,temperature}))} />
          <LensSlider label="Initial glucose molality" min={0} max={.5} step={.05} value={setup.molality} unit="mol/kg"
            onChange={molality=>update(state=>({...state,molality}))} />
          <p className="lens-optics-note">The simulation uses equilibrium states. It omits supercooling and freezing time.</p>
        </aside>
      </div>
    </section>
  );
}

function FreezingLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(FREEZING_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · SOLUTIONS</span>
        <h1>Freezing Point Depression</h1>
        <p>Cool water and a glucose solution together and discover why they begin freezing at different temperatures.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Dissolved glucose lowers the freezing point of water</h2>
        <ul>
          <li>For dilute glucose solutions, <strong>ΔT<sub>f</sub> = K<sub>f</sub>m</strong>. Water has K<sub>f</sub> ≈ 1.86 K kg/mol.</li>
          <li>Glucose stays in the remaining liquid as pure ice forms in this idealised model. The remaining liquid becomes more concentrated.</li>
          <li>The freezing onset is the temperature at which the first ice can coexist with the initial solution.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part I · Solutions, colligative properties ↗</a>
      </section>}
      {section==='Visualize' && <FreezingVisual />}
      {section==='Experiment' && <FreezingExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const GALVANIC_LAB='class-12-lech1-galvanic-cell-voltage';
const GALVANIC_CAMERA={yaw:-.37,pitch:.36};
const GALVANIC_START={pair:0,anode:1,cathode:1,flow:false};
const GALVANIC_METALS=[
  {symbol:'Zn',ion:'Zn²⁺',potential:-.76,valence:2,color:'#c5d6f0',solution:'#437eab64'},
  {symbol:'Cu',ion:'Cu²⁺',potential:.34,valence:2,color:'#ffc18b',solution:'#439df075'},
  {symbol:'Ag',ion:'Ag⁺',potential:.80,valence:1,color:'#e4edf8',solution:'#8d9db65a'},
];
const GALVANIC_PAIRS=[[0,1],[1,2],[0,2]];

function galvanicValues({pair,anode,cathode}) {
  const [left,right]=GALVANIC_PAIRS[pair].map(index=>GALVANIC_METALS[index]);
  const electrons=2;
  const a=electrons/left.valence,c=electrons/right.valence;
  const q=anode**a/cathode**c;
  const standard=right.potential-left.potential;
  return {left,right,a,c,electrons,q,standard,emf:standard-(.05916/electrons)*Math.log10(q)};
}

const GALVANIC_STEPS=[
  {label:'Oxidation',heading:'Zinc releases electrons',detail:'A zinc atom enters the anode solution as Zn²⁺, releasing two electrons into the external circuit.'},
  {label:'Reduction',heading:'Copper ions gain electrons',detail:'The electrons reach the cathode. A dissolved Cu²⁺ ion gains two electrons and deposits as copper metal.'},
  {label:'Salt bridge',heading:'Ions keep both solutions neutral',detail:'Anions move toward the anode compartment. Cations move toward the cathode compartment as copper ions leave solution.'},
];

function GalvanicVisual() {
  const [index,setIndex]=useState(0);
  const active=GALVANIC_STEPS[index];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Follow the electron and ion paths</h2>
      <p>Step through the roles of the zinc electrode, copper electrode and salt bridge in a Daniell cell.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Daniell cell processes">
        {GALVANIC_STEPS.map(({label},step)=><button type="button" key={label} aria-pressed={step===index}
          onClick={()=>setIndex(step)}>{label}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow" aria-hidden="true">
          <span data-active={index===0}>Zn → Zn²⁺ + 2e⁻</span>
          <i data-active={index===2}>Anions ← salt bridge → cations</i>
          <span data-active={index===1}>Cu²⁺ + 2e⁻ → Cu</span>
        </div>
        <div className="interference-explanation" role="status"><strong>{active.heading}</strong><p>{active.detail}</p></div>
      </div>
    </section>
  );
}

function drawGalvanicCell(context,width,height,view,setup,value,tick) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/177,height/114);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*yaw+z*sin),height*.56+scale*((z*yaw-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function trace(points,color,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(text,point,color='#d7eaff'){
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(point));
  }
  for(const [x,material,name] of [[-36,value.left,'Anode −'],[36,value.right,'Cathode +']]){
    const ring=y=>Array.from({length:45},(_,index)=>{
      const a=index/44*2*Math.PI;
      return [x+22*Math.cos(a),y,19*Math.sin(a)];
    });
    trace(ring(-28),'#7c9dbd',1,'#25375383');
    trace(ring(-3),'#85beda',1,material.solution);
    for(const side of [-22,22])trace([[x+side,-28,0],[x+side,12,0]],'#9bb8d47a');
    trace(ring(12),'#9bb8d4');
    trace([[x,-21,0],[x,22,0]],material.color,8);
    label(`${material.symbol} · ${name}`,[x,-37,0]);
  }
  const bridge=[[-26,-12,-10],[-26,19,-10],[26,19,-10],[26,-12,-10]];
  trace(bridge,'#cab4ed',5);
  label('Salt bridge',[0,15,-12],'#ded2ff');
  trace([[-36,22,0],[-36,37,0],[-7,37,0]],'#c9dceb',2);
  trace([[7,37,0],[36,37,0],[36,22,0]],'#c9dceb',2);
  trace(setup.flow?[[-7,37,0],[7,37,0]]:[[-7,37,0],[4,45,0]],'#ffe0a9',2);
  label(setup.flow?'Circuit closed':'Circuit open',[0,47,0]);
  if(!setup.flow)return;
  for(let index=0;index<4;index++){
    const phase=(tick*.9+index*.25)%1;
    label('e⁻',[-34+68*phase,38,0],'#afeeb9');
  }
  const phase=(tick*.7)%1;
  label('−',[-25*phase,20,-10],'#ffd09a');
  label('+',[25*phase,20,-10],'#afe2ff');
}

function GalvanicScene({setup,value}) {
  const [tick,setTick]=useState(.1);
  useEffect(()=>{
    if(!setup.flow || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return undefined;
    const timer=window.setInterval(()=>setTick(current=>current+.04),40);
    return ()=>window.clearInterval(timer);
  },[setup.flow]);
  return <OpticalScene initialView={GALVANIC_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
    label="Rotatable galvanic cell with two half-cells, a salt bridge and an external wire"
    draw={(context,width,height,view)=>drawGalvanicCell(context,width,height,view,setup,value,tick)} />;
}

function GalvanicExperiment({setup,update}) {
  const value=galvanicValues(setup);
  const coefficient = amount => amount === 1 ? '' : amount;
  const set=(key,next)=>update(state=>({...state,[key]:next}));
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare cell voltages</h2>
        <p>Start with each solution at 1.00 mol/L. Switch electrode pairs and compare their standard voltages. Then change only one concentration and watch the predicted emf move.</p></div>
      <div className="lens-grid">
        <div>
          <GalvanicScene setup={setup} value={value} />
          <p className="lens-optics-note">The closed-circuit animation shows the direction of charge flow. The emf calculation uses the selected concentrations without simulating their change over time.</p>
          <p className="lens-optics-note" aria-label="Balanced cell reaction">
            {coefficient(value.a)}{value.left.symbol}(s) + {coefficient(value.c)}{value.right.ion}(aq) →{' '}
            {coefficient(value.a)}{value.left.ion}(aq) + {coefficient(value.c)}{value.right.symbol}(s)
          </p>
          <div className="photo-table"><table><caption>Half-cell comparison</caption>
            <thead><tr><th scope="col">Electrode</th><th scope="col">Process</th><th scope="col">Standard reduction potential</th></tr></thead>
            <tbody>
              <tr><th scope="row">{value.left.symbol} / {value.left.ion}</th><td>Oxidation</td><td>{value.left.potential.toFixed(2)} V</td></tr>
              <tr><th scope="row">{value.right.symbol} / {value.right.ion}</th><td>Reduction</td><td>{value.right.potential.toFixed(2)} V</td></tr>
            </tbody>
          </table></div>
        </div>
        <aside className="lens-controls" aria-label="Galvanic cell controls">
          <div className="lens-controls-header"><h2>Cell controls</h2><button type="button" onClick={()=>update(GALVANIC_START)}>Reset</button></div>
          <label className="photo-metal"><span>Electrode pair</span><select value={setup.pair} onChange={event=>set('pair',Number(event.target.value))}>
            {GALVANIC_PAIRS.map(([a,c],index)=><option key={index} value={index}>{GALVANIC_METALS[a].symbol} / {GALVANIC_METALS[c].symbol}</option>)}
          </select></label>
          <LensSlider label={`Anode ${value.left.ion} concentration`} value={setup.anode} min={.1} max={2} step={.05} unit="mol/L"
            onChange={next=>set('anode',next)} />
          <LensSlider label={`Cathode ${value.right.ion} concentration`} value={setup.cathode} min={.1} max={2} step={.05} unit="mol/L"
            onChange={next=>set('cathode',next)} />
          <div className="lens-actions photo-motion"><button type="button" onClick={()=>set('flow',!setup.flow)}>
            {setup.flow?'Open circuit':'Close circuit'}
          </button></div>
          <p className="lens-optics-note">Temperature: 298 K. Dissolved ion activities are approximated by their concentration ratios to 1 mol/L.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Standard emf E°</dt><dd>{value.standard.toFixed(3)} V</dd></div>
        <div><dt>Reaction quotient Q</dt><dd>{value.q.toFixed(3)}</dd></div>
        <div><dt>Predicted reversible emf</dt><dd>{value.emf.toFixed(3)} V</dd></div>
      </dl>
    </section>
  );
}

function GalvanicLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(GALVANIC_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · ELECTROCHEMISTRY</span>
        <h1>Galvanic Cell Voltage</h1>
        <p>Trace the redox reaction and see how electrode choice and ion concentrations affect the cell’s voltage.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>A galvanic cell separates oxidation and reduction</h2>
        <ul>
          <li>Oxidation occurs at the anode. Reduction occurs at the cathode. Electrons travel between them through the external circuit.</li>
          <li>The salt bridge carries ions and maintains charge balance in the solutions.</li>
          <li><strong>E°<sub>cell</sub> = E°<sub>cathode</sub> − E°<sub>anode</sub></strong> using tabulated reduction potentials.</li>
          <li>At 298 K, <strong>E<sub>cell</sub> = E°<sub>cell</sub> − (0.05916/n) log₁₀Q</strong>, with n electrons transferred in the balanced reaction.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part I · Electrochemistry ↗</a>
      </section>}
      {section==='Visualize' && <GalvanicVisual />}
      {section==='Experiment' && <GalvanicExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const KINETICS_LAB='class-12-lech1-first-order-half-life';
const KINETICS_START={initial:1,halfLife:8,time:0};
const KINETICS_END=60;

function kineticsValues({initial,halfLife,time}) {
  const fraction=2**(-time/halfLife);
  return {fraction,remaining:initial*fraction,product:initial*(1-fraction),rate:Math.LN2/halfLife};
}

function KineticsVisual() {
  const [intervals,setIntervals]=useState(0);
  const count=8/2**intervals;
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Each half-life halves what is left</h2>
      <p>Advance by equal time intervals. Compare the number converted in each interval and the fraction remaining.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Elapsed half-lives">
        {[0,1,2,3].map(value=><button key={value} type="button" aria-pressed={value===intervals} onClick={()=>setIntervals(value)}>
          {value===0?'Start':`${value} half-${value===1?'life':'lives'}`}
        </button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="kinetics-particles">
          <div aria-hidden="true">{Array.from({length:8},(_,index)=><i key={index} data-reactant={index<count} />)}</div>
          <figcaption>Gold = reactant. Blue = product. Each dot represents an equal amount.</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <dl><div><dt>Reactant remaining</dt><dd>{8/2**intervals} of 8 parts</dd></div>
            <div><dt>Percentage remaining</dt><dd>{100/2**intervals}%</dd></div></dl>
          <p>{intervals===0?'All eight parts are reactant at the start.':`The latest half-life converted half of the ${count*2} parts that were present at its start.`}</p>
        </div>
      </div>
    </section>
  );
}

function KineticsGraph({setup,values,readings}) {
  const x=time=>time/KINETICS_END*100;
  const y=concentration=>concentration/1.5*95;
  const line=Array.from({length:121},(_,index)=>{
    const time=index/120*KINETICS_END;
    const {remaining}=kineticsValues({...setup,time});
    return `${x(time)}% ${100-y(remaining)}%`;
  });
  return (
    <figure className="slit-pattern" aria-label="First-order reactant concentration versus elapsed time">
      <figcaption className="slit-pattern-title"><strong>Reactant concentration vs time</strong><span>0–1.5 mol/L</span></figcaption>
      <div className="photo-plot">
        <i className="photo-curve" style={{clipPath:`polygon(0 100%,${line.join(',')},100% 100%)`}} />
        {readings.map(time=><i className="photo-recorded-point" key={time} style={{
          left:`${x(time)}%`,bottom:`${y(kineticsValues({...setup,time}).remaining)}%`,
        }} />)}
        <i className="photo-graph-cursor" style={{left:`${x(setup.time)}%`,bottom:`${y(values.remaining)}%`}} />
      </div>
      <div className="slit-ruler"><span>0 s</span><span>60 s</span></div>
      {readings.length>0 && <div className="photo-table"><table><caption>Recorded samples</caption>
        <thead><tr><th scope="col">Time</th><th scope="col">Reactant remaining</th></tr></thead>
        <tbody>{readings.map(time=><tr key={time}><td>{time.toFixed(1)} s</td>
          <td>{kineticsValues({...setup,time}).remaining.toFixed(3)} mol/L</td></tr>)}</tbody>
      </table></div>}
    </figure>
  );
}

function KineticsExperiment({setup,update,readings,setReadings}) {
  const [playing,setPlaying]=useState(false);
  const values=kineticsValues(setup);
  useEffect(()=>{
    if(!playing || setup.time>=KINETICS_END)return undefined;
    const timer=window.setTimeout(()=>update(state=>({...state,time:Math.min(KINETICS_END,Number((state.time+.1).toFixed(1)))})),100);
    return ()=>window.clearTimeout(timer);
  },[playing,setup.time,update]);
  const markerCount=soluteMarkers(setup.initial).length;
  const reactantCount=Math.round(markerCount*values.fraction);
  const colors=Array.from({length:markerCount},(_,index)=>index<reactantCount?'#ffd58e':'#80d5ff');
  const recorded=readings.includes(setup.time);

  function tune(key,value) {
    setPlaying(false);
    setReadings([]);
    update(state=>({...state,[key]:value,time:0}));
  }

  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Check whether starting concentration changes half-life</h2>
        <p>Record readings at 0 s, 8 s and 16 s. Change the initial concentration, then repeat and compare the fraction remaining at the same times.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MOLARITY_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable reaction vessel. ${(values.fraction*100).toFixed(1)} percent reactant remains.`}
            draw={(context,width,height,view)=>drawSolution(context,width,height,view,{solute:setup.initial,volume:1},colors)} />
          <p className="lens-optics-note">Gold markers are reactant. Blue markers are product. Counts are rounded for display, and the readings use the continuous model.</p>
          <KineticsGraph setup={setup} values={values} readings={readings} />
        </div>
        <aside className="lens-controls" aria-label="Reaction controls">
          <div className="lens-controls-header"><h2>Reaction controls</h2><button type="button"
            onClick={()=>{setPlaying(false);update(KINETICS_START);setReadings([]);}}>Reset</button></div>
          <LensSlider label="Starting concentration" value={setup.initial} min={.25} max={1.5} step={.05} unit="mol/L"
            onChange={value=>tune('initial',value)} />
          <LensSlider label="Half-life" value={setup.halfLife} min={2} max={20} step={1} unit="s" onChange={value=>tune('halfLife',value)} />
          <LensSlider label="Elapsed time" value={Number(setup.time.toFixed(1))} min={0} max={KINETICS_END} step={.1} unit="s"
            onChange={time=>{setPlaying(false);update(state=>({...state,time}));}} />
          <div className="lens-actions photo-motion">
            <button type="button" disabled={setup.time>=KINETICS_END} onClick={()=>setPlaying(value=>!value)}>
              {playing && setup.time<KINETICS_END?'Pause':'Run reaction'}
            </button>
            <button type="button" disabled={recorded} onClick={()=>setReadings(items=>[...items,setup.time].sort((a,b)=>a-b))}>
              {recorded?'Sample recorded':'Record sample'}
            </button>
          </div>
          <p className="lens-optics-note">Changing the half-life or starting concentration starts a new run.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Reactant concentration</dt><dd>{values.remaining.toFixed(3)} mol/L</dd></div>
        <div><dt>Product concentration</dt><dd>{values.product.toFixed(3)} mol/L</dd></div>
        <div><dt>Fraction remaining</dt><dd>{(values.fraction*100).toFixed(1)}%</dd></div>
        <div><dt>Rate constant k</dt><dd>{values.rate.toFixed(3)} s⁻¹</dd></div>
      </dl>
    </section>
  );
}

function KineticsLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(KINETICS_START);
  const [readings,setReadings]=useState([]);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · CHEMICAL KINETICS</span>
        <h1>First-Order Half-Life</h1>
        <p>Follow reactant as it turns into product and measure what stays the same from one half-life to the next.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>First-order decay removes a constant fraction per half-life</h2>
        <ul>
          <li>For a first-order reaction, <strong>[A] = [A]₀e⁻ᵏᵗ</strong>.</li>
          <li>The half-life <strong>t½ = ln(2)/k</strong> is independent of starting concentration at fixed k.</li>
          <li>One, two and three half-lives leave ½, ¼ and ⅛ of the starting amount.</li>
        </ul>
        <p>The model uses a single-step conversion A → B at constant volume and temperature.</p>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part I · Chemical Kinetics ↗</a>
      </section>}
      {section==='Visualize' && <KineticsVisual />}
      {section==='Experiment' && <KineticsExperiment setup={setup} update={update} readings={readings} setReadings={setReadings} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const D_ELECTRONS_LAB='class-12-lech1-unpaired-d-electrons';
const D_CAMERA={yaw:-.57,pitch:.37};
const D_NAMES=['dₓᵧ','dₓ𝓏','dᵧ𝓏','dₓ²₋ᵧ²','d𝓏²'];
const D_IONS=[['Sc³⁺',0],['Mn²⁺',5],['Fe²⁺',6],['Cu²⁺',9],['Zn²⁺',10]];

function dShell(electrons) {
  const boxes=Array.from({length:5},(_,index)=>Number(electrons>index)+Number(electrons>index+5));
  const unpaired=boxes.filter(count=>count===1).length;
  return {boxes,unpaired,moment:Math.sqrt(unpaired*(unpaired+2))};
}

function OrbitalBoxes({bars,active=null,onSelect}) {
  const items=bars.map((count,index)=>{
    const label=`${D_NAMES[index]} · ${count===0?'empty':count===1?'one electron':'two paired electrons'}`;
    const content=<><span aria-hidden="true">{['—','↑','↑↓'][count]}</span><small aria-hidden="true">{D_NAMES[index]}</small></>;
    return onSelect ? <button type="button" key={index} aria-label={label} aria-pressed={active===index}
      onClick={()=>onSelect(index)}>{content}</button> : <div key={index} aria-label={label}>{content}</div>;
  });
  return <div className="d-orbital-boxes" role="group" aria-label="Five d orbital occupancies">{items}</div>;
}

function DVisual() {
  const [electrons,setElectrons]=useState(4);
  const state=dShell(electrons);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Electrons occupy equal-energy orbitals singly before pairing</h2>
      <p>Step from four to six d electrons. The fifth occupies the last empty orbital. The sixth pairs with one already there.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Example d electron counts">
        {[4,5,6].map(value=><button type="button" key={value} aria-pressed={electrons===value}
          onClick={()=>setElectrons(value)}>d<sup>{value}</sup></button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="interference-scope">
          <OrbitalBoxes bars={state.boxes} />
          <figcaption>Each box is an orbital. Opposite arrows in the same box indicate paired spins. The order among the five boxes is a convention for this model.</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <dl><div><dt>Unpaired electrons</dt><dd>{state.unpaired}</dd></div>
            <div><dt>Spin-only moment</dt><dd>{state.moment.toFixed(2)} μ<sub>B</sub></dd></div></dl>
          <p>One added electron can reduce the number of unpaired electrons when pairing begins.</p>
        </div>
      </div>
    </section>
  );
}

function dAngular([x,y,z],orbital) {
  return [Math.sqrt(3)*x*y,Math.sqrt(3)*x*z,Math.sqrt(3)*y*z,
    Math.sqrt(3)*(x*x-y*y)/2,(3*z*z-1)/2][orbital];
}

function drawDShape(context,width,height,view,orbital) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width,height)*.35;
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>{
    const depth=z*yaw-x*sin;
    return {x:width*.5+scale*(x*yaw+z*sin),y:height*.5+scale*(depth*Math.sin(view.pitch)-y*Math.cos(view.pitch)),
      depth:y*Math.sin(view.pitch)+depth*Math.cos(view.pitch)};
  };
  const dots=[];
  for(let index=0;index<1450;index++){
    const z=1-(2*index+1)/1450;
    const rho=Math.sqrt(1-z*z);
    const a=index*Math.PI*(3-Math.sqrt(5));
    const direction=[rho*Math.cos(a),rho*Math.sin(a),z];
    const value=dAngular(direction,orbital);
    if(Math.abs(value)<.075)continue;
    const radius=Math.abs(value);
    dots.push({...project(direction.map(axis=>axis*radius)),positive:value>0});
  }
  for(const [axis,vector] of [['x',[1,0,0]],['y',[0,1,0]],['z',[0,0,1]]]){
    const begin=project(vector.map(value=>-value*1.17));
    const end=project(vector.map(value=>value*1.17));
    context.beginPath();
    context.moveTo(begin.x,begin.y);
    context.lineTo(end.x,end.y);
    context.strokeStyle='#9bb4d188';
    context.stroke();
    context.fillStyle='#cadbf1';
    context.font='600 12px system-ui';
    context.fillText(axis,end.x+3,end.y-3);
  }
  dots.sort((a,b)=>a.depth-b.depth);
  for(const {x,y,depth,positive} of dots){
    context.beginPath();
    context.arc(x,y,Math.max(1,scale*.017),0,Math.PI*2);
    const opacity=.47+Math.max(-.2,Math.min(.22,depth*.3));
    context.fillStyle=positive?`rgba(123,212,255,${opacity})`:`rgba(255,176,130,${opacity})`;
    context.fill();
  }
}

const D_START={electrons:5,orbital:0};
function DExperiment({setup,update}) {
  const result=dShell(setup.electrons);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Build a d configuration and compare magnetic response</h2>
        <p>Compare Mn²⁺, Cu²⁺ and Zn²⁺. Select an orbital box and rotate its shape to see how its lobes are oriented.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={D_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable schematic shape for orbital ${D_NAMES[setup.orbital]}`}
            draw={(context,width,height,view)=>drawDShape(context,width,height,view,setup.orbital)} />
          <p className="lens-optics-note">The colours indicate the two phases of the orbital. Shape is shown separately from electron occupancy, and the dots describe shape only.</p>
          <OrbitalBoxes bars={result.boxes} active={setup.orbital} onSelect={orbital=>update(state=>({...state,orbital}))} />
        </div>
        <aside className="lens-controls" aria-label="d shell controls">
          <div className="lens-controls-header"><h2>d shell controls</h2><button type="button" onClick={()=>update(D_START)}>Reset</button></div>
          <LensSlider label="d electrons" value={setup.electrons} min={0} max={10} step={1} unit=""
            onChange={electrons=>update(state=>({...state,electrons}))} />
          <div className="lens-actions photo-motion" role="group" aria-label="Example ions">
            {D_IONS.map(([ion,electrons])=><button type="button" key={ion} aria-pressed={electrons===setup.electrons}
              onClick={()=>update(state=>({...state,electrons}))}>{ion}</button>)}
          </div>
          <p className="lens-optics-note">This model assumes five degenerate d orbitals. Ligands can change their energies and alter the number of unpaired electrons.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Configuration</dt><dd>d<sup>{setup.electrons}</sup></dd></div>
        <div><dt>Unpaired electrons</dt><dd>{result.unpaired}</dd></div>
        <div><dt>Spin-only moment</dt><dd>{result.moment.toFixed(2)} μ<sub>B</sub></dd></div>
        <div><dt>Response in this model</dt><dd>{result.unpaired?'Paramagnetic':'Diamagnetic'}</dd></div>
      </dl>
    </section>
  );
}

function DLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(D_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · THE D- AND F-BLOCK ELEMENTS</span>
        <h1>Unpaired d Electrons</h1>
        <p>Fill five d orbitals and connect the number of unpaired electrons to the predicted magnetic moment.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Unpaired electrons contribute to paramagnetism</h2>
        <ul>
          <li>In five equal-energy d orbitals, electrons occupy separate orbitals with parallel spins before starting to pair.</li>
          <li>For n unpaired electrons, the spin-only estimate is <strong>μ = √[n(n + 2)] μ<sub>B</sub></strong>.</li>
          <li>Cu²⁺ is 3d⁹ and has one unpaired electron. Zn²⁺ is 3d¹⁰ and has none.</li>
        </ul>
        <p>The spin-only estimate omits orbital contributions. Actual complexes can have different occupancy when the d orbital energies split.</p>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part I · The d- and f-Block Elements ↗</a>
      </section>}
      {section==='Visualize' && <DVisual />}
      {section==='Experiment' && <DExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const COORD_LAB='class-12-lech1-coordination-number';
const COORD_CAMERA={yaw:-.55,pitch:.44};
const COORD_OCT=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const COORD_TETRA=[[1,1,1],[-1,-1,1],[1,-1,-1],[-1,1,-1]].map(point=>point.map(value=>value/Math.sqrt(3)));
const COORD_COMPLEXES=[
  {formula:'[Ag(NH₃)₂]⁺',metal:'Ag',donor:'N',ligand:'NH₃',geometry:'Linear',sites:COORD_OCT.slice(0,2),groups:[[0],[1]]},
  {formula:'[Ni(CO)₄]',metal:'Ni',donor:'C',ligand:'CO',geometry:'Tetrahedral',sites:COORD_TETRA,groups:[[0],[1],[2],[3]]},
  {formula:'[PtCl₄]²⁻',metal:'Pt',donor:'Cl',ligand:'Cl⁻',geometry:'Square planar',sites:COORD_OCT.slice(0,4),groups:[[0],[1],[2],[3]]},
  {formula:'[Co(NH₃)₆]³⁺',metal:'Co',donor:'N',ligand:'NH₃',geometry:'Octahedral',sites:COORD_OCT,groups:[[0],[1],[2],[3],[4],[5]]},
  {formula:'[Co(en)₃]³⁺',metal:'Co',donor:'N',ligand:'en',geometry:'Octahedral',sites:COORD_OCT,groups:[[0,2],[1,4],[3,5]]},
];

const coordinationNumber = complex => complex.groups.reduce((total,group)=>total+group.length,0);

function CoordinationVisual() {
  const [bidentate,setBidentate]=useState(false);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Count each donor atom that bonds to the metal</h2>
      <p>Compare a single ammonia ligand with one ethane-1,2-diamine ligand, abbreviated en.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Ligand examples">
        <button type="button" aria-pressed={!bidentate} onClick={()=>setBidentate(false)}>NH₃ · one donor</button>
        <button type="button" aria-pressed={bidentate} onClick={()=>setBidentate(true)}>en · two donors</button>
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="coord-link-diagram" aria-label={bidentate?'One ligand bonds through both nitrogen atoms':'One ligand bonds through one nitrogen atom'}>
          <div className="coord-link-ligand">{bidentate?'H₂N–CH₂–CH₂–NH₂':'NH₃'}</div>
          <div className="coord-link-bonds" aria-hidden="true"><i />{bidentate && <i />}</div>
          <div className="coord-link-metal">Metal</div>
          <figcaption>Each gold line is one metal–donor bond.</figcaption>
        </figure>
        <div className="interference-explanation" role="status">
          <dl><div><dt>Ligands shown</dt><dd>1</dd></div><div><dt>Bonded donor atoms</dt><dd>{bidentate?2:1}</dd></div></dl>
          <p>{bidentate?'The two nitrogen atoms are part of the same molecule. Each bonds to the metal.'
            :'Ammonia bonds through its single nitrogen donor atom.'}</p>
        </div>
      </div>
    </section>
  );
}

function drawCoordination(context,width,height,view,complex,selected) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width,height)*.31;
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>{
    const depth=z*cos-x*sin;
    return {x:width*.5+scale*(x*cos+z*sin),y:height*.53+scale*(depth*Math.sin(view.pitch)-y*Math.cos(view.pitch)),
      depth:y*Math.sin(view.pitch)+depth*Math.cos(view.pitch)};
  };
  function trace(points,color,weight) {
    context.beginPath();
    points.forEach((point,index)=>{
      const {x,y}=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function sphere(point,label,color,radius) {
    const {x,y}=project(point);
    context.beginPath();
    context.arc(x,y,radius,0,Math.PI*2);
    context.fillStyle=color;
    context.fill();
    context.strokeStyle='#ffffffa0';
    context.lineWidth=1;
    context.stroke();
    context.fillStyle='#102033';
    context.font='800 12px system-ui';
    context.textAlign='center';
    context.fillText(label,x,y+4);
  }
  const origin=[0,0,0];
  for(const [index,group] of complex.groups.entries()){
    const color=selected===index?'#ffcf88':'#7aacc9';
    for(const site of group)trace([origin,complex.sites[site]],color,selected===index?3:1.8);
    if(group.length===2){
      const [a,b]=group.map(site=>complex.sites[site]);
      const arc=Array.from({length:31},(_,step)=>{
        const t=step/30;
        return a.map((value,axis)=>value*Math.cos(t*Math.PI/2)+b[axis]*Math.sin(t*Math.PI/2));
      });
      trace(arc,color,selected===index?4:2.4);
    }
  }
  const atoms=complex.sites.map((point,index)=>({point,text:complex.donor,
    color:complex.groups[selected]?.includes(index)?'#ffcf88':'#a7dfff',radius:12}));
  atoms.push({point:origin,text:complex.metal,color:'#c6f5a2',radius:17});
  atoms.sort((a,b)=>project(a.point).depth-project(b.point).depth);
  for(const atom of atoms)sphere(atom.point,atom.text,atom.color,atom.radius);
}

function CoordinationExperiment({setup,update}) {
  const complex=COORD_COMPLEXES[setup.complex];
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare two cobalt complexes</h2>
        <p>Switch from six ammonia ligands to three en ligands. Highlight each ligand and count how many atoms touch the metal.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={COORD_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable ${complex.geometry.toLowerCase()} ${complex.formula} complex with ${coordinationNumber(complex)} donor atoms`}
            draw={(context,width,height,view)=>drawCoordination(context,width,height,view,complex,setup.selected)} />
          <p className="lens-optics-note">The model shows donor atoms and their metal bonds. A curved connector joins the two donor atoms belonging to one en ligand.</p>
          <div className="lens-actions photo-motion" role="group" aria-label="Highlight a ligand">
            {complex.groups.map((_,index)=><button type="button" key={index} aria-pressed={setup.selected===index}
              onClick={()=>update(state=>({...state,selected:state.selected===index?null:index}))}>Ligand {index+1}</button>)}
          </div>
        </div>
        <aside className="lens-controls" aria-label="Complex controls">
          <div className="lens-controls-header"><h2>Coordination sphere</h2></div>
          <label className="photo-metal"><span>Complex</span><select value={setup.complex}
            onChange={event=>update({complex:Number(event.target.value),selected:null})}>
            {COORD_COMPLEXES.map(({formula},index)=><option key={formula} value={index}>{formula}</option>)}
          </select></label>
          <dl className="binding-details coord-details">
            <div><dt>Metal centre</dt><dd>{complex.metal}</dd></div>
            <div><dt>Ligand type</dt><dd>{complex.ligand}</dd></div>
            <div><dt>Selected ligand’s donor atoms</dt><dd>{setup.selected===null?'—':complex.groups[setup.selected].length}</dd></div>
          </dl>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Ligand count</dt><dd>{complex.groups.length}</dd></div>
        <div><dt>Coordination number</dt><dd>{coordinationNumber(complex)}</dd></div>
        <div><dt>Geometry</dt><dd>{complex.geometry}</dd></div>
      </dl>
    </section>
  );
}

function CoordinationLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState({complex:3,selected:null});
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · COORDINATION COMPOUNDS</span>
        <h1>Coordination Number</h1>
        <p>Rotate a complex, highlight each ligand and count its donor atoms around the metal.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Coordination number counts directly bonded donor atoms</h2>
        <ul>
          <li>A monodentate ligand supplies one donor atom. A bidentate ligand supplies two.</li>
          <li>Six NH₃ ligands and three en ligands can both give a coordination number of six.</li>
          <li>A coordination number can allow more than one geometry. The four-coordinate examples here show tetrahedral and square planar arrangements.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part I · Coordination Compounds ↗</a>
      </section>}
      {section==='Visualize' && <CoordinationVisual />}
      {section==='Experiment' && <CoordinationExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const SUBSTITUTION_LAB='class-12-lech1-substitution-mechanisms';
const MOLECULE_CAMERA={yaw:-.49,pitch:.36};
const ATOM_COLORS={C:'#bfd0e0',O:'#ff9b9c',N:'#a8c4ff',H:'#edf6ff',Br:'#f6b48b',Nu:'#b9f4b2'};
const atom=(label,x,y,z,color)=>({label,point:[x,y,z],color});

function drawMolecule(context,width,height,view,atoms,bonds,focus=null) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width,height)*.21;
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=point=>{
    const [x,y,z]=point;
    const depth=z*cos-x*sin;
    return {x:width*.5+scale*(x*cos+z*sin),y:height*.5+scale*(depth*Math.sin(view.pitch)-y*Math.cos(view.pitch)),
      depth:y*Math.sin(view.pitch)+depth*Math.cos(view.pitch)};
  };
  const positions=atoms.map(value=>({...project(value.point),...value}));
  for(const [a,b,order=1] of bonds){
    const from=positions[a],to=positions[b];
    const angle=Math.atan2(to.y-from.y,to.x-from.x);
    const offsets=order===2?[-2.2,2.2]:[0];
    for(const offset of offsets){
      const x=-Math.sin(angle)*offset,y=Math.cos(angle)*offset;
      context.beginPath();
      context.moveTo(from.x+x,from.y+y);
      context.lineTo(to.x+x,to.y+y);
      context.lineWidth=order===2?2:3;
      context.strokeStyle=order===0 || a===focus || b===focus ? '#e7c99d' : '#9fb4ca';
      context.setLineDash(order===0?[5,4]:[]);
      context.stroke();
    }
  }
  context.setLineDash([]);
  positions.sort((a,b)=>a.depth-b.depth);
  for(const {x,y,label,color} of positions){
    const radius=label.length<2?13:16;
    const fill=context.createRadialGradient(x-radius*.3,y-radius*.32,0,x,y,radius);
    const shade=color??ATOM_COLORS[label]??'#c6d3e5';
    fill.addColorStop(0,'#fff');
    fill.addColorStop(.45,shade);
    fill.addColorStop(1,shade);
    context.beginPath();
    context.arc(x,y,radius,0,Math.PI*2);
    context.fillStyle=fill;
    context.fill();
    context.strokeStyle='#192c43';
    context.lineWidth=1;
    context.stroke();
    context.fillStyle='#102036';
    context.font='800 11px system-ui';
    context.textAlign='center';
    context.fillText(label,x,y+4);
  }
}

const SUBSTITUTION_STAGES={
  sn1:['Starting haloalkane','Planar carbocation','Substitution product'],
  sn2:['Backside approach','One transition state','Inverted product'],
};

function substitutionGeometry(mode,stage,face) {
  const intermediate=stage===1;
  const attack=mode==='sn2'?-1:face;
  const tilt=stage===0?-.4:intermediate?0:-attack*.4;
  const atoms=[atom(mode==='sn1'&&intermediate?'C⁺':'C',0,0,0)];
  for(const [index,name] of ['R₁','R₂','R₃'].entries()){
    const angle=index/3*2*Math.PI;
    atoms.push(atom(name,tilt,Math.cos(angle),Math.sin(angle),['#b2d9ff','#d1c5ff','#ffe4a0'][index]));
  }
  atoms.push(atom('Br',stage===0?1.15:stage===1?1.63:1.92,0,0));
  const place=stage===2?attack*1.15:mode==='sn1'&&intermediate&&attack===1?1.88:attack*1.86;
  const sameSide=mode==='sn1'&&attack===1;
  atoms.push(atom('Nu',place,0,sameSide && stage!==2? .65:0));
  const bonds=[[0,1],[0,2],[0,3]];
  if(stage===0) bonds.push([0,4]);
  if(mode==='sn2'&&intermediate) bonds.push([0,4,0],[0,5,0]);
  if(stage===2) bonds.push([0,5]);
  return {atoms,bonds};
}

function SubstitutionVisual() {
  const [mode,setMode]=useState('sn2');
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>One concerted step or two successive steps</h2>
      <p>Compare the order in which the carbon–leaving group bond breaks and the new carbon–nucleophile bond forms.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Mechanism">
        {['sn2','sn1'].map(value=><button type="button" key={value} aria-pressed={value===mode}
          onClick={()=>setMode(value)}>{value==='sn1'?'SN1':'SN2'}</button>)}
      </div>
      <div className="galvanic-flow" role="list" aria-label="Mechanism sequence">
        <span role="listitem">Starting haloalkane + nucleophile</span>
        <i role="listitem" data-active="true">{mode==='sn1'?'Leaving group departs → planar carbocation':'Backside attack and leaving group departure occur in one step'}</i>
        <span role="listitem">{mode==='sn1'?'Nucleophile attacks the carbocation → substitution product':'Inverted substitution product'}</span>
      </div>
      <p className="lens-optics-note" role="status">{mode==='sn1'?'The carbocation is an intermediate. In the idealised model either face is available.'
        :'The middle geometry is a transition state. There is no stable carbocation intermediate.'}</p>
    </section>
  );
}

const SUBSTITUTION_START={mode:'sn2',stage:0,face:-1};
function SubstitutionExperiment({setup,update}) {
  const {mode,stage,face}=setup;
  const geometry=substitutionGeometry(mode,stage,face);
  const tags=SUBSTITUTION_STAGES[mode];
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Follow the bonds in 3D</h2>
        <p>Step through SN2 and track the three labelled groups as they flip. In SN1, pause at the planar intermediate and compare attacks from the two faces.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MOLECULE_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Side view"
            label={`Rotatable ${mode==='sn1'?'SN1':'SN2'} geometry. ${tags[stage]}.`}
            draw={(context,width,height,view)=>drawMolecule(context,width,height,view,geometry.atoms,geometry.bonds)} />
          <p className="lens-optics-note">Br = leaving group. Nu = incoming nucleophile. R₁, R₂ and R₃ mark distinct groups. Dashed links represent partial bonds.</p>
        </div>
        <aside className="lens-controls" aria-label="Substitution controls">
          <div className="lens-controls-header"><h2>Mechanism controls</h2><button type="button" onClick={()=>update(SUBSTITUTION_START)}>Reset</button></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Choose a route">
            {['sn2','sn1'].map(value=><button type="button" key={value} aria-pressed={mode===value}
              onClick={()=>update({...SUBSTITUTION_START,mode:value})}>{value==='sn1'?'SN1':'SN2'}</button>)}
          </div>
          <div className="lens-actions photo-motion" role="group" aria-label="Reaction stage">
            {tags.map((label,index)=><button type="button" key={label} aria-pressed={stage===index}
              onClick={()=>update(current=>({...current,stage:index}))}>{label}</button>)}
          </div>
          {mode==='sn1' && <div className="lens-actions photo-motion" role="group" aria-label="Nucleophile approach face">
            {[[-1,'Opposite face'],[1,'Same face']].map(([value,label])=><button type="button" key={value} aria-pressed={face===value}
              onClick={()=>update(current=>({...current,face:value}))}>{label}</button>)}
          </div>}
          <p className="lens-optics-note">The model shows mechanism geometry for a generic centre. The stages are schematic and are not a reaction-time scale.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Stage</dt><dd>{tags[stage]}</dd></div>
        <div><dt>Relative arrangement</dt><dd>{stage===0?'Starting tetrahedral':stage===1?'Three labelled groups in a plane'
          :mode==='sn2'||face===-1?'Inverted':'Retained'}</dd></div>
      </dl>
    </section>
  );
}

function SubstitutionLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(SUBSTITUTION_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · HALOALKANES AND HALOARENES</span>
        <h1>Substitution Mechanisms</h1>
        <p>See what changes around a carbon atom when a nucleophile replaces a leaving group.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>SN1 and SN2 differ in how bonds change</h2>
        <ul>
          <li>SN2 is concerted. The nucleophile approaches from the side opposite the leaving group, giving inversion.</li>
          <li>SN1 proceeds through a planar carbocation intermediate. Attack can occur from either face.</li>
          <li>In an idealised SN1 model, both stereochemical outcomes are possible. Real reactions can favour one face, for example because the departing ion remains nearby.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part II · Haloalkanes and Haloarenes ↗</a>
      </section>}
      {section==='Visualize' && <SubstitutionVisual />}
      {section==='Experiment' && <SubstitutionExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const OXYGEN_GROUP_LAB='class-12-lech1-alcohol-phenol-or-ether';

function aromaticOxygen(benzyl) {
  const ring=Array.from({length:6},(_,index)=>{
    const angle=index*Math.PI/3;
    return {...atom('C',-.65+.86*Math.cos(angle),.86*Math.sin(angle),0),aromatic:true};
  });
  const bonds=ring.map((_,index)=>[index,(index+1)%6,index%2===0?2:1]);
  if(benzyl) {
    ring.push(atom('C',.94,0,0));
    bonds.push([0,6]);
  }
  const oxygen=ring.length;
  ring.push(atom('O',benzyl?1.45:.85,.42,.14),atom('H',benzyl?1.95:1.38,.19,.12));
  bonds.push([benzyl?6:0,oxygen],[oxygen,oxygen+1]);
  return {atoms:ring,bonds,focus:oxygen};
}

const OXYGEN_MOLECULES=[
  {name:'Ethanol',formula:'CH₃CH₂OH',atoms:[atom('C',-1,.18,0),atom('C',-.35,-.32,.15),atom('O',.42,.1,0),atom('H',1,.02,.08)],
    bonds:[[0,1],[1,2],[2,3]],focus:2},
  {name:'Dimethyl ether',formula:'CH₃OCH₃',atoms:[atom('C',-.79,-.23,.15),atom('O',0,.33,0),atom('C',.79,-.23,.15)],
    bonds:[[0,1],[1,2]],focus:1},
  {name:'Phenol',formula:'C₆H₅OH',...aromaticOxygen(false)},
  {name:'Benzyl alcohol',formula:'C₆H₅CH₂OH',...aromaticOxygen(true)},
];

function bondedNeighbours(molecule) {
  return molecule.bonds.flatMap(([start,end,order=1])=>start===molecule.focus
    ? [{...molecule.atoms[end],order}] : end===molecule.focus ? [{...molecule.atoms[start],order}] : []);
}

function oxygenGroup(molecule) {
  const neighbours=bondedNeighbours(molecule);
  if(neighbours.every(atom=>atom.label==='C')) return 'Ether';
  return neighbours.some(atom=>atom.aromatic) ? 'Phenol' : 'Alcohol';
}

function OxygenVisual() {
  const [active,setActive]=useState(0);
  const samples=[
    ['Alcohol','C–O–H','The oxygen is part of an –OH group bonded to a saturated carbon.'],
    ['Phenol','Ar–O–H','The oxygen is part of an –OH group bonded directly to an aromatic ring carbon.'],
    ['Ether','C–O–C','The oxygen bridges two carbon groups, with no O–H bond.'],
  ];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Start with the two bonds on oxygen</h2>
      <p>Follow both bonds away from oxygen. A ring matters only if oxygen is directly attached to it.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Functional group examples">
        {samples.map(([name],index)=><button type="button" key={name} aria-pressed={active===index}
          onClick={()=>setActive(index)}>{name}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><strong className="functional-formula">{samples[active][1]}</strong>
          <span>Ar represents an aromatic ring carbon.</span></div>
        <div className="interference-explanation" role="status"><strong>{samples[active][0]}</strong><p>{samples[active][2]}</p></div>
      </div>
    </section>
  );
}

function OxygenExperiment({index,setIndex,highlight,setHighlight}) {
  const model=OXYGEN_MOLECULES[index];
  const neighbours=bondedNeighbours(model);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare the oxygen in ethanol and dimethyl ether</h2>
        <p>Both have the molecular formula C₂H₆O. Trace the highlighted oxygen bonds. Then compare phenol and benzyl alcohol to see what the extra carbon changes.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MOLECULE_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable ${model.name} molecule with its oxygen group ${highlight?'highlighted':'shown'}`}
            draw={(context,width,height,view)=>drawMolecule(context,width,height,view,model.atoms,model.bonds,highlight?model.focus:null)} />
          <p className="lens-optics-note">Nonessential hydrogens are omitted. Alternating ring bonds are a schematic representation of the aromatic ring.</p>
        </div>
        <aside className="lens-controls" aria-label="Oxygen group controls">
          <div className="lens-controls-header"><h2>Choose a molecule</h2></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Molecule examples">
            {OXYGEN_MOLECULES.map(({name},slot)=><button type="button" key={name} aria-pressed={slot===index}
              onClick={()=>setIndex(slot)}>{name}</button>)}
          </div>
          <label className="binding-toggle"><input type="checkbox" checked={highlight} onChange={event=>setHighlight(event.target.checked)} />
            Highlight oxygen bonds</label>
          <dl className="binding-details">
            <div><dt>Condensed structure</dt><dd>{model.formula}</dd></div>
            <div><dt>Oxygen neighbours</dt><dd>{neighbours.map(value=>value.aromatic?'Aromatic C':value.label).join(' + ')}</dd></div>
          </dl>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Molecule</dt><dd>{model.name}</dd></div>
        <div><dt>Functional group</dt><dd>{oxygenGroup(model)}</dd></div>
      </dl>
    </section>
  );
}

function OxygenGroupLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [index,setIndex]=useState(0);
  const [highlight,setHighlight]=useState(true);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · ALCOHOLS, PHENOLS AND ETHERS</span>
        <h1>Alcohol, Phenol or Ether?</h1>
        <p>Classify molecules by following the bonds attached to oxygen.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Bond connectivity determines the functional group</h2>
        <ul>
          <li>In an alcohol, the hydroxyl group is attached to a saturated carbon.</li>
          <li>In a phenol, hydroxyl is attached directly to an aromatic carbon. Benzyl alcohol has an extra carbon between the ring and oxygen.</li>
          <li>In an ether, oxygen links two carbon groups and has no O–H bond.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part II · Alcohols, Phenols and Ethers ↗</a>
      </section>}
      {section==='Visualize' && <OxygenVisual />}
      {section==='Experiment' && <OxygenExperiment index={index} setIndex={setIndex} highlight={highlight} setHighlight={setHighlight} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const CARBONYL_LAB='class-12-lech1-carbonyl-and-carboxyl-groups';
const CARBONYL_START={left:'CH₃',right:'H'};

function carbonylFamily({left,right}) {
  if(right==='OH') return 'Carboxylic acid';
  return left==='H'||right==='H' ? 'Aldehyde' : 'Ketone';
}

function carbonylModel({left,right}) {
  const atoms=[atom('C',0,0,0),atom('O',0,1.08,0),
    atom(left==='H'?'H':'C',-.82,-.52,0),
    atom(right==='OH'?'O':right==='H'?'H':'C',.82,-.52,0)];
  const bonds=[[0,1,2],[0,2],[0,3]];
  if(right==='OH'){
    atoms.push(atom('H',1.39,-.24,0));
    bonds.push([3,4]);
  }
  const name = right==='OH' ? left==='H'?'Methanoic acid':'Ethanoic acid'
    : left===right ? left==='H'?'Methanal':'Propanone' : 'Ethanal';
  return {atoms,bonds,name};
}

function CarbonylVisual() {
  const [right,setRight]=useState('H');
  const family=carbonylFamily({left:'CH₃',right});
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>One carbonyl group, three different families</h2>
      <p>Keep CH₃–C(=O) fixed. Replace the group bonded to the remaining side of the carbonyl carbon.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Group attached to carbonyl carbon">
        {['H','CH₃','OH'].map(group=><button type="button" key={group} aria-pressed={right===group}
          onClick={()=>setRight(group)}>Attach {group}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><strong className="functional-formula">CH₃–C(=O)–{right}</strong>
          <span>The C=O double bond stays in place.</span></div>
        <div className="interference-explanation" role="status"><strong>{family}</strong>
          <p>{right==='H'?'Hydrogen bonds directly to the carbonyl carbon.'
            :right==='OH'?'A hydroxyl group bonds to the same carbon as the carbonyl oxygen, forming –COOH.'
              :'Carbon groups occupy both sides of the carbonyl carbon.'}</p>
        </div>
      </div>
    </section>
  );
}

function CarbonylExperiment({setup,update}) {
  const model=carbonylModel(setup);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Build three carbonyl structures</h2>
        <p>Build ethanal, propanone and ethanoic acid. Rotate each model and trace the bonds that leave the highlighted carbonyl carbon.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MOLECULE_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable ${model.name} structure with carbonyl carbon highlighted`}
            draw={(context,width,height,view)=>drawMolecule(context,width,height,view,model.atoms,model.bonds,0)} />
          <p className="lens-optics-note">Double lines mark C=O. Hydrogens on methyl groups are implicit.</p>
        </div>
        <aside className="lens-controls" aria-label="Carbonyl structure controls">
          <div className="lens-controls-header"><h2>Attach groups</h2><button type="button" onClick={()=>update(CARBONYL_START)}>Reset</button></div>
          {[['left','Left group',['H','CH₃']],['right','Right group',['H','CH₃','OH']]].map(([key,label,groups])=>
            <fieldset className="hydrogen-selector" key={key}><legend>{label}</legend>
              <div className="lens-positions">{groups.map(group=><button type="button" key={group} aria-pressed={setup[key]===group}
                onClick={()=>update(state=>({...state,[key]:group}))}>{group}</button>)}</div>
            </fieldset>
          )}
          <p className="lens-optics-note">Both groups are bonded directly to the carbonyl carbon. Choosing OH adds a distinct oxygen and its hydrogen.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Structure</dt><dd>{setup.left}–C(=O)–{setup.right}</dd></div>
        <div><dt>Compound</dt><dd>{model.name}</dd></div>
        <div><dt>Family</dt><dd>{carbonylFamily(setup)}</dd></div>
      </dl>
    </section>
  );
}

function CarbonylLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(CARBONYL_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · ALDEHYDES, KETONES AND CARBOXYLIC ACIDS</span>
        <h1>Carbonyl and Carboxyl Groups</h1>
        <p>Build molecules around the same C=O bond and see how neighbouring groups change the classification.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Inspect the atoms bonded to the carbonyl carbon</h2>
        <ul>
          <li>Aldehydes have a hydrogen directly bonded to the carbonyl carbon. Methanal has two.</li>
          <li>Ketones have carbon groups on both sides of the carbonyl carbon.</li>
          <li>Carboxylic acids contain the carboxyl group, –C(=O)OH.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part II · Aldehydes, Ketones and Carboxylic Acids ↗</a>
      </section>}
      {section==='Visualize' && <CarbonylVisual />}
      {section==='Experiment' && <CarbonylExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const AMINE_LAB='class-12-lech1-classifying-amines';
const AMINE_TYPES=['Primary','Secondary','Tertiary'];
const AMINE_EXAMPLES=[
  {name:'Propan-1-amine',formula:'C₃H₉N',chains:[3,0,0]},
  {name:'N-Methylethanamine',formula:'C₃H₉N',chains:[2,1,0]},
  {name:'Trimethylamine',formula:'C₃H₉N',chains:[1,1,1]},
  {name:'tert-Butylamine',formula:'C₄H₁₁N',chains:[1,0,0],branched:true},
];
const amineDegree=({chains})=>chains.filter(length=>length>0).length;

function amineMolecule({chains,branched},lonePair) {
  const atoms=[atom('N',0,.34,0)];
  const bonds=[];
  for(const [index,length] of chains.entries()){
    const angle=Math.PI/6+index/3*2*Math.PI;
    const cos=Math.cos(angle),sin=Math.sin(angle);
    let previous=0;
    for(let n=0;n<Math.max(1,length);n++){
      const distance=.83+n*.49;
      const y=n===0?-.22:(n%2===1?.02:-.36);
      bonds.push([previous,atoms.length]);
      previous=atoms.length;
      atoms.push(atom(length===0?'H':'C',distance*cos,y,distance*sin));
    }
    if(index===0 && branched){
      for(const offset of [-1,0,1]){
        bonds.push([previous,atoms.length]);
        atoms.push(atom('C',1.42*cos-offset*.46*sin,offset===0?.37:-.48,1.42*sin+offset*.46*cos));
      }
    }
  }
  if(lonePair)atoms.push(atom('••',0,1.09,0,'#ffcf88'));
  return {atoms,bonds};
}

function AmineVisual() {
  const [degree,setDegree]=useState(1);
  const patterns=['R–NH₂','R–NH–R′','R–N(R′)–R″'];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Count the carbon groups attached directly to nitrogen</h2>
      <p>Start from ammonia’s three N–H bonds. Compare models with one, two or three hydrogens replaced by carbon groups.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Number of carbon groups">
        {[1,2,3].map(value=><button type="button" key={value} aria-pressed={degree===value}
          onClick={()=>setDegree(value)}>{value} carbon {value===1?'group':'groups'}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><strong className="functional-formula">{patterns[degree-1]}</strong>
          <span>R, R′ and R″ stand for carbon groups.</span></div>
        <div className="interference-explanation" role="status">
          <strong>{AMINE_TYPES[degree-1]} amine</strong>
          <p>{degree} direct N–C {degree===1?'bond':'bonds'} and {3-degree} N–H {degree===2?'bond':'bonds'}.</p>
        </div>
      </div>
    </section>
  );
}

function AmineExperiment({setup,update}) {
  const example=AMINE_EXAMPLES[setup.index];
  const degree=amineDegree(example);
  const model=amineMolecule(example,setup.lonePair);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Find three amines with the same molecular formula</h2>
        <p>Compare the three C₃H₉N isomers. Then inspect tert-butylamine and see why branching farther from nitrogen does not make it tertiary.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MOLECULE_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable ${example.name} with ${degree} direct nitrogen-carbon bonds`}
            draw={(context,width,height,view)=>drawMolecule(context,width,height,view,model.atoms,model.bonds,0)} />
          <p className="lens-optics-note">The highlighted bonds meet nitrogen. Hydrogens on carbon are implicit. The gold dots indicate the lone pair direction.</p>
        </div>
        <aside className="lens-controls" aria-label="Amine controls">
          <div className="lens-controls-header"><h2>Choose an amine</h2></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Amine structures">
            {AMINE_EXAMPLES.map(({name},index)=><button type="button" key={name} aria-pressed={setup.index===index}
              onClick={()=>update(state=>({...state,index}))}>{name}</button>)}
          </div>
          <label className="binding-toggle"><input type="checkbox" checked={setup.lonePair}
            onChange={event=>{const lonePair=event.target.checked;update(state=>({...state,lonePair}));}} /> Show nitrogen lone pair</label>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Molecular formula</dt><dd>{example.formula}</dd></div>
        <div><dt>Direct N–C bonds</dt><dd>{degree}</dd></div>
        <div><dt>Classification</dt><dd>{AMINE_TYPES[degree-1]}</dd></div>
      </dl>
    </section>
  );
}

function AmineLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState({index:0,lonePair:false});
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · AMINES</span>
        <h1>Classifying Amines</h1>
        <p>Compare three isomers and discover which bonds determine whether an amine is primary, secondary or tertiary.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>A neutral amine has three bonds and a lone pair at nitrogen</h2>
        <ul>
          <li>Primary, secondary and tertiary amines have one, two and three carbon groups bonded directly to nitrogen.</li>
          <li>Branches farther away do not change that count. tert-Butylamine is primary because nitrogen still bonds directly to one carbon.</li>
          <li>The three bonds form a pyramidal arrangement around nitrogen.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part II · Amines ↗</a>
      </section>}
      {section==='Visualize' && <AmineVisual />}
      {section==='Experiment' && <AmineExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const SUGAR_LAB='class-12-lech1-reducing-and-non-reducing-sugars';
const SUGARS=[
  {name:'Maltose',units:'Glucose + glucose',link:'Glucose C1 → glucose C4',free:true},
  {name:'Sucrose',units:'Glucose + fructose',link:'Glucose C1 ↔ fructose C2',free:false},
];

function sugarStructure(choice,unfold) {
  const sugar=SUGARS[choice];
  const open=sugar.free && unfold;
  const atoms=[];
  const bonds=[];
  function ring(labels,center,angleOffset) {
    const start=atoms.length;
    for(const [index,label] of labels.entries()) {
      const angle=angleOffset+index/labels.length*2*Math.PI;
      atoms.push(atom(label,center+.64*Math.cos(angle),.64*Math.sin(angle),index%2===0?.09:-.09,
        label.startsWith('O')?'#ff9b9c':'#c3d7e7'));
      bonds.push([start+index,start+(index+1)%labels.length]);
    }
    return start;
  }
  const glucose=['C1','O5','C5','C4','C3','C2'];
  const first=ring(glucose,-1.04,0);
  const second=ring(sugar.free?glucose:['C2','O5','C5','C4','C3'],1.04,sugar.free?0:Math.PI);
  const otherLink=second+(sugar.free?3:0);
  const bridge=atoms.length;
  atoms.push(atom('O',0,-.17,.12,'#ffcf88'));
  bonds.push([first,bridge],[bridge,otherLink]);
  if(sugar.free) {
    const oxygen=atoms.length;
    atoms.push(atom(open?'O':'OH',open?2.14:1.99,open ? .51 : .22,.13,'#ff9b9c'));
    bonds.push([second,oxygen,open?2:1]);
    if(open){
      const positions=[[1.78,.20,.07],[.76,1.02,.02],[.75,.60,.05],[.40,0,.0],[.90,-.35,.12],[1.41,-.24,-.06]];
      for(const [index,point] of positions.entries()) atoms[second+index].point=point;
      const ringBond=bonds.findIndex(([start,end])=>start===second&&end===second+1);
      bonds.splice(ringBond,1);
    }
  }
  return {atoms,bonds,focus:sugar.free?second:bridge,open};
}

function SugarVisual() {
  const [selected,setSelected]=useState(0);
  const sugar=SUGARS[selected];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>The anomeric carbon is the key to ring opening</h2>
      <p>Compare which atoms the oxygen bridge joins in maltose and sucrose.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Disaccharide examples">
        {SUGARS.map(({name},index)=><button key={name} type="button" aria-pressed={selected===index}
          onClick={()=>setSelected(index)}>{name}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><strong>{sugar.units}</strong><i data-active="true">{sugar.link}</i>
          <span>{sugar.free?'Second glucose C1 remains free':'Both anomeric carbons are linked'}</span></div>
        <div className="interference-explanation" role="status"><strong>{sugar.free?'Reducing sugar':'Non-reducing sugar'}</strong>
          <p>{sugar.free?'A free anomeric centre lets the second glucose ring open and expose an aldehyde.'
            :'The linkage locks both anomeric centres in their ring forms, so intact sucrose has no reducing end.'}</p>
        </div>
      </div>
    </section>
  );
}

function SugarExperiment({setup,update}) {
  const sugar=SUGARS[setup.choice];
  const model=sugarStructure(setup.choice,setup.unfold);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Open the reducing end</h2>
        <p>Rotate maltose and find the free C1 on the second glucose ring. Open that ring and look for a C=O bond. Compare with sucrose’s intact linkage.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MOLECULE_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable ${sugar.name} scaffold with ${model.open?'an open reducing end':'its ring linkage shown'}`}
            draw={(context,width,height,view)=>drawMolecule(context,width,height,view,model.atoms,model.bonds,model.focus)} />
          <p className="lens-optics-note">The gold oxygen marks the glycosidic bridge. The scaffold shows relevant bonds and carbon numbers. Side groups and most hydrogens are omitted.</p>
        </div>
        <aside className="lens-controls" aria-label="Sugar structure controls">
          <div className="lens-controls-header"><h2>Compare linkages</h2></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Disaccharide">
            {SUGARS.map(({name},choice)=><button type="button" key={name} aria-pressed={choice===setup.choice}
              onClick={()=>update({choice,unfold:false})}>{name}</button>)}
          </div>
          <div className="lens-actions photo-motion">
            <button type="button" disabled={!sugar.free} aria-pressed={model.open}
              onClick={()=>update(state=>({...state,unfold:!state.unfold}))}>{model.open?'Close reducing ring':'Open reducing ring'}</button>
          </div>
          <p className="lens-optics-note">{sugar.free?'One glucose C1 is free to open without breaking the link between sugars.'
            :'In intact sucrose, the glycosidic bridge uses both anomeric centres.'}</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Linkage</dt><dd>{sugar.link}</dd></div>
        <div><dt>Free anomeric centre</dt><dd>{sugar.free?'One':'None'}</dd></div>
        <div><dt>Model state</dt><dd>{model.open?'Open-chain aldehyde':'Two rings'}</dd></div>
      </dl>
    </section>
  );
}

function SugarLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState({choice:0,unfold:false});
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 CHEMISTRY · BIOMOLECULES</span>
        <h1>Reducing and Non-reducing Sugars</h1>
        <p>Trace the glycosidic bond to find out why maltose has a reducing end and sucrose does not.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Linkage determines whether the sugar can expose a reducing group</h2>
        <ul>
          <li>Maltose joins C1 of one glucose to C4 of the other. The second glucose still has a free anomeric C1.</li>
          <li>Sucrose joins glucose C1 to fructose C2. Both anomeric centres are part of the bond.</li>
          <li>Ring opening at a free glucose anomeric centre can expose an aldehyde, giving maltose its reducing behaviour.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Chemistry Part II · Biomolecules, disaccharides ↗</a>
      </section>}
      {section==='Visualize' && <SugarVisual />}
      {section==='Experiment' && <SugarExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const POLLINATION_LAB='class-12-lebo1-pollination-pathways';
const FLOWER_CAMERA={yaw:-.34,pitch:.35};
const FLOWERS=[
  {label:'A1',plant:'A',point:[-43,13,-9]},
  {label:'A2',plant:'A',point:[-13,18,11]},
  {label:'B1',plant:'B',point:[42,16,0]},
];
const POLLINATION_TYPES=[
  {name:'Autogamy',description:'The pollen moves between anther and stigma of the same flower.'},
  {name:'Geitonogamy',description:'The pollen moves between two flowers on the same plant.'},
  {name:'Xenogamy',description:'The pollen moves between flowers on different plants of the same species.'},
];

function pollinationType(from,to) {
  return POLLINATION_TYPES[from===to?0:FLOWERS[from].plant===FLOWERS[to].plant?1:2];
}

function PollinationVisual() {
  const [to,setTo]=useState(0);
  const type=pollinationType(0,to);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Follow pollen from anther to stigma</h2>
      <p>Start at flower A1. Change the destination and see whether the pollen crosses a flower boundary or a plant boundary.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Choose a route">
        {['Same flower','Same plant, another flower','Different plant'].map((label,index)=><button type="button" key={label}
          aria-pressed={to===index} onClick={()=>setTo(index)}>{label}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="pollination-map">
          <div aria-label="Plant A"><strong>Plant A</strong><span data-destination={to===0}>A1</span><span data-destination={to===1}>A2</span></div>
          <div aria-label="Plant B"><strong>Plant B</strong><span data-destination={to===2}>B1</span></div>
          <figcaption>Source: A1 anther. Highlighted flower: destination stigma.</figcaption>
        </figure>
        <div className="interference-explanation" role="status"><strong>{type.name}</strong><p>{type.description}</p></div>
      </div>
    </section>
  );
}

function pollenPoint(from,to,progress) {
  const source=FLOWERS[from].point;
  const target=FLOWERS[to].point;
  const start=[source[0]-6,source[1]+5,source[2]];
  const end=[target[0],target[1]+11,target[2]];
  return start.map((value,index)=>value+(end[index]-value)*progress+(index===1?Math.sin(progress*Math.PI)*18:0));
}

function drawPollination(context,width,height,view,setup,progress) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/168,height/105);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*yaw+z*sin),height*.58+scale*((z*yaw-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function line(points,color,weight=1) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.lineWidth=weight;
    context.strokeStyle=color;
    context.stroke();
  }
  function ellipse(point,rx,ry,angle,color) {
    context.beginPath();
    context.ellipse(...project(point),rx,ry,angle,0,Math.PI*2);
    context.fillStyle=color;
    context.fill();
  }
  function label(text,point,color='#d5eafb') {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(point));
  }
  for(const [x,plant] of [[-29,'A'],[42,'B']]){
    ellipse([x,-29,0],scale*16,Math.max(3,scale*5),0,'#314d51');
    line([[x,-29,0],[x,-13,0]],'#92c495',3);
    label(`Plant ${plant}`,[x,-37,0]);
  }
  FLOWERS.forEach(({label:name,plant,point:[x,y,z]},index)=>{
    const root=plant==='A'?-29:42;
    line([[root,-13,0],[x,y-5,z],[x,y,z]],'#92c495',2.8);
    ellipse([(x+root)/2,(y-18)/2,z*.5],scale*6,scale*2.8,-.45,'#548e80');
    for(let petal=0;petal<5;petal++){
      const a=petal/5*2*Math.PI+view.yaw;
      const point=[x+9*Math.cos(a),y-1,z+9*Math.sin(a)];
      ellipse(point,scale*5.3,scale*3.3,a*.6,'#c78bd8');
    }
    ellipse([x,y-1,z],scale*4,scale*3.5,0,'#ecc0f3');
    line([[x,y,z],[x,y+11,z]],'#97edbe',2);
    ellipse([x,y+11,z],4.4,2.9,0,index===setup.to?'#ccffda':'#9dd6ab');
    for(const side of [-6,6]){
      line([[x,y,z],[x+side,y+5,z]],'#e2bd81',1.4);
      ellipse([x+side,y+5,z],4,2.7,0,index===setup.from && side===-6?'#ffcf88':'#d9a46f');
    }
    label(name,[x,y+18,z]);
  });
  const route=Array.from({length:41},(_,index)=>pollenPoint(setup.from,setup.to,index/40));
  context.setLineDash([4,4]);
  line(route,'#fbda9d9a',1.6);
  context.setLineDash([]);
  if(progress!==null)ellipse(pollenPoint(setup.from,setup.to,progress),4.1,4.1,0,'#ffe6a5');
}

const POLLEN_START={from:0,to:1};
function PollinationExperiment({setup,update}) {
  const [play,setPlay]=useState(0);
  const [frame,setFrame]=useState({play:0,progress:0});
  const type=pollinationType(setup.from,setup.to);
  const reduced=typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(()=>{
    if(!play || reduced)return undefined;
    let first;
    let handle;
    function tick(timestamp) {
      first??=timestamp;
      const progress=Math.min(1,(timestamp-first)/1150);
      setFrame({play,progress});
      if(progress<1)handle=requestAnimationFrame(tick);
    }
    handle=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(handle);
  },[play,reduced]);
  const progress=play===0?null:reduced?1:frame.play===play?frame.progress:0;
  const label=progress===1?'Pollen reached the stigma':progress===null?'Select a route, then transfer pollen':'Pollen in transit';
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare three pollen routes</h2>
        <p>Keep A1 as the source. Transfer pollen to A1, then A2, then B1. Rotate the scene to follow each route.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={FLOWER_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable flowering plants. Pollen route from ${FLOWERS[setup.from].label} to ${FLOWERS[setup.to].label}.`}
            draw={(context,width,height,view)=>drawPollination(context,width,height,view,setup,progress)} />
          <p className="lens-optics-note">Gold structures are anthers and the green tip is the stigma. The transfer path is illustrative.</p>
        </div>
        <aside className="lens-controls" aria-label="Pollination controls">
          <div className="lens-controls-header"><h2>Choose the flowers</h2></div>
          {[['from','Anther that releases pollen'],['to','Stigma that receives pollen']].map(([key,heading])=>
            <fieldset className="hydrogen-selector" key={key}><legend>{heading}</legend><div className="lens-positions">
              {FLOWERS.map(({label},index)=><button type="button" key={label} aria-pressed={setup[key]===index}
                onClick={()=>{update(state=>({...state,[key]:index}));setPlay(0);}}>{label}</button>)}
            </div></fieldset>
          )}
          <div className="lens-actions photo-motion"><button type="button" onClick={()=>{setFrame({play:0,progress:0});setPlay(value=>value+1);}}>Transfer pollen</button></div>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Route</dt><dd>{FLOWERS[setup.from].label} → {FLOWERS[setup.to].label}</dd></div>
        <div><dt>Pollination type</dt><dd>{type.name}</dd></div>
        <div><dt>Transfer status</dt><dd>{label}</dd></div>
      </dl>
      <p className="lens-optics-note">{type.description} This model ends when pollen lands on the stigma.</p>
    </section>
  );
}

function PollinationLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(POLLEN_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · SEXUAL REPRODUCTION IN FLOWERING PLANTS</span>
        <h1>Pollination Pathways</h1>
        <p>Follow a pollen grain across flowers and see how the route determines the type of pollination.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Pollination transfers pollen from anther to stigma</h2>
        <ul>{POLLINATION_TYPES.map(({name,description})=><li key={name}><strong>{name}</strong> {description}</li>)}</ul>
        <p>Pollination comes before fertilisation. This model uses bisexual flowers of the same species.</p>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Chapter 1, Pollination ↗</a>
      </section>}
      {section==='Visualize' && <PollinationVisual />}
      {section==='Experiment' && <PollinationExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const FERTILISATION_LAB='class-12-lebo1-double-fertilisation';
const EMBRYO_CAMERA={yaw:-.34,pitch:.27};
const FUSIONS=[
  {name:'Syngamy',count:2,result:'Zygote',outcome:'The zygote develops into the embryo.'},
  {name:'Triple fusion',count:3,result:'Primary endosperm nucleus',outcome:'The central cell forms endosperm that supports the developing embryo.'},
];
const FUSION_START={egg:false,central:false};

function fusionState({egg,central}) {
  return {zygote:egg?2:null,endosperm:central?3:null,count:Number(egg)+Number(central)};
}

function FertilisationVisual() {
  const [index,setIndex]=useState(0);
  const event=FUSIONS[index];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Two male gametes, two different fusions</h2>
      <p>Compare what each male gamete fuses with and what the resulting nucleus does.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Fusion events">
        {FUSIONS.map(({name},position)=><button type="button" key={name} aria-pressed={position===index}
          onClick={()=>setIndex(position)}>{name}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="fusion-figure"><div className="fusion-equation">
          {Array.from({length:event.count},(_,position)=><span key={position} data-male={position===0}>n</span>)}
          <strong aria-hidden="true">→</strong><span className="fusion-outcome">{event.count}n</span>
        </div><figcaption>Gold = male gamete. Blue = egg nucleus or polar nuclei.</figcaption></figure>
        <div className="interference-explanation" role="status"><strong>{event.result} · {event.count}n</strong>
          <p>{index===0?'One male gamete fuses with the egg nucleus.':'One male gamete fuses with the two polar nuclei in the central cell.'} {event.outcome}</p></div>
      </div>
    </section>
  );
}

function drawEmbryoSac(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/5.2,height/4.65);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  function project([x,y,z]){
    const depth=z*yaw-x*sin;
    return [width*.48+scale*(x*yaw+z*sin),height*.51+scale*(depth*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  }
  function trace(points,color,fill=null,width=1.3){
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=color;
    context.lineWidth=width;
    context.stroke();
  }
  function cell(point,radius,color,text){
    const [x,y]=project(point);
    context.beginPath();
    context.arc(x,y,radius*scale,0,2*Math.PI);
    context.fillStyle=color;
    context.fill();
    context.strokeStyle='#e8f5ff8a';
    context.stroke();
    context.fillStyle='#122739';
    context.font='800 11px system-ui';
    context.textAlign='center';
    context.fillText(text,x,y+4);
  }
  function label(text,point){
    context.fillStyle='#dfedff';
    context.font='600 11px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(point));
  }

  const turn=Array.from({length:73},(_,index)=>index/72*2*Math.PI);
  trace(turn.map(t=>[.90*Math.cos(t),1.52*Math.sin(t),0]),'#99c5df','#53789b40');
  trace(turn.map(t=>[0,1.52*Math.sin(t),.53*Math.cos(t)]),'#99c5df75');
  trace(turn.map(t=>[.90*Math.cos(t),0,.53*Math.sin(t)]),'#99c5df65');
  trace([[-1.0,-1.73,.12],[-.62,-1.47,.05],[-.43,-1.08,0]],'#ffd59a',null,3.5);
  label('Pollen tube',[-1.25,-1.69,0]);
  for(const [x,z] of [[-.28,.05],[0,-.12],[.28,.05]])cell([x,1.03,z],.10,'#779ec9','');
  label('Antipodal cells',[0,1.36,0]);
  for(const x of [-.38,.38])cell([x,-.89,0],.14,'#91b7d4','');
  label('Synergids',[1.23,-.97,0]);
  cell([0,-.74,.18],setup.egg ? .19 : .145,setup.egg?'#b3f1a7':'#9ae6ff',setup.egg?'2n':'n');
  label(setup.egg?'Zygote':'Egg',[1.23,-.6,0]);
  if(setup.central){
    cell([0,.27,.09],.21,'#b3f1a7','3n');
    label('Endosperm nucleus',[1.29,.41,0]);
  }else{
    cell([-.23,.27,.06],.135,'#a7d6fb','n');
    cell([.23,.27,.06],.135,'#a7d6fb','n');
    label('Polar nuclei',[1.16,.42,0]);
  }
  if(!setup.egg)cell([-.26,-1.11,.26],.105,'#ffcf88','n');
  if(!setup.central)cell([.01,-1.15,.26],.105,'#ffcf88','n');
}

function FertilisationExperiment({setup,update}) {
  const result=fusionState(setup);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Observe both fusion products</h2>
        <p>The pollen tube has released two male gametes near a synergid. Rotate the sac, then trigger each fusion and compare the chromosome-set counts.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={EMBRYO_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable embryo sac with ${result.count} of two fusions complete`}
            draw={(context,width,height,view)=>drawEmbryoSac(context,width,height,view,setup)} />
          <p className="lens-optics-note">The sac is shown as a transparent schematic. Gold marks the male gametes. The model uses the typical two-polar-nuclei arrangement.</p>
        </div>
        <aside className="lens-controls" aria-label="Fusion controls">
          <div className="lens-controls-header"><h2>Follow the gametes</h2><button type="button" onClick={()=>update(FUSION_START)}>Reset</button></div>
          <div className="lens-actions photo-motion">
            <button type="button" disabled={setup.egg} onClick={()=>update(state=>({...state,egg:true}))}>Fuse with egg</button>
            <button type="button" disabled={setup.central} onClick={()=>update(state=>({...state,central:true}))}>Fuse with polar nuclei</button>
          </div>
          <p className="lens-optics-note" role="status">{result.count===2?'Double fertilisation complete. Compare the diploid and triploid products.'
            :`${result.count} of 2 events complete`}</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Egg pathway</dt><dd>{result.zygote?'Zygote · 2n':'Egg · n'}</dd></div>
        <div><dt>Central cell pathway</dt><dd>{result.endosperm?'Primary endosperm nucleus · 3n':'Two polar nuclei · n + n'}</dd></div>
      </dl>
    </section>
  );
}

function FertilisationLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(FUSION_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · SEXUAL REPRODUCTION IN FLOWERING PLANTS</span>
        <h1>Double Fertilisation</h1>
        <p>Follow two male gametes as one forms the zygote and the other initiates endosperm development.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Two fusions take place in the embryo sac</h2>
        <ul>
          <li>In syngamy, one haploid male gamete fuses with the egg nucleus, producing a diploid zygote.</li>
          <li>In triple fusion, the other male gamete joins the two polar nuclei, producing a triploid primary endosperm nucleus.</li>
          <li>The zygote develops into the embryo. The fertilised central cell gives rise to endosperm.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Chapter 1, Double Fertilisation ↗</a>
      </section>}
      {section==='Visualize' && <FertilisationVisual />}
      {section==='Experiment' && <FertilisationExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const IMPLANTATION_LAB='class-12-lebo1-from-ovulation-to-implantation';
const REPRO_CAMERA={yaw:-.25,pitch:.25};
const DEVELOPMENT_STAGES=[
  {name:'Ovulation',place:'Near the fimbriae',note:'An ovary releases a secondary oocyte. Fimbriae help guide it into the oviduct.',point:[-60,4,0],cells:1},
  {name:'Fertilisation',place:'Ampullary–isthmic junction',note:'Fertilisation typically takes place at the junction of the ampulla and isthmus, producing a zygote.',point:[-39,22,0],cells:1},
  {name:'Cleavage',place:'Oviduct',note:'The zygote divides as it moves along the oviduct toward the uterus.',point:[-25,19,0],cells:4},
  {name:'Morula',place:'Approaching the uterus',note:'A compact ball of about 8 to 16 cells is called a morula.',point:[-12,10,0],cells:12},
  {name:'Blastocyst',place:'Uterine cavity',note:'A fluid-filled cavity develops and cells are arranged into an outer layer and an inner cell mass.',point:[0,-8,2],cells:10},
  {name:'Implantation',place:'Uterine lining',note:'The blastocyst attaches to and becomes embedded in the endometrium.',point:[10,-13,2],cells:10},
];

function developmentPoint(step,rightSide) {
  const [x,y,z]=DEVELOPMENT_STAGES[step].point;
  return [rightSide?-x:x,y,z];
}

function DevelopmentVisual() {
  const [location,setLocation]=useState(0);
  const points=[
    ['Ovary','Ovulation','An oocyte is released from the ovary.'],
    ['Oviduct','Fertilisation and early cleavage','The zygote forms in the oviduct. It begins dividing on its way toward the uterus.'],
    ['Uterus','Blastocyst and implantation','The blastocyst reaches the uterus and implants in the lining.'],
  ];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Fertilisation and implantation happen in different places</h2>
      <p>Follow the route through three locations.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Locations along the route">
        {points.map(([place],index)=><button key={place} type="button" aria-pressed={location===index}
          onClick={()=>setLocation(index)}>{place}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow" aria-label="Route overview">
          {points.map(([place,event],index)=><span key={place} data-active={location===index}>{place} · {event}</span>)}
        </div>
        <div className="interference-explanation" role="status"><strong>{points[location][1]}</strong><p>{points[location][2]}</p></div>
      </div>
    </section>
  );
}

function drawDevelopment(context,width,height,view,step,rightSide) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/180,height/106);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*yaw+z*sin),height*.5+scale*((z*yaw-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function trace(points,color,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(value,point,color) {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(value,...project(point));
  }
  function sphere(point,radius,color) {
    context.beginPath();
    context.arc(...project(point),radius,0,Math.PI*2);
    context.fillStyle=color;
    context.fill();
  }
  const body=[[-20,14,0],[-13,17,1],[0,18,2],[13,17,1],[20,14,0],[17,0,-1],[13,-16,0],[7,-29,2],
    [-7,-29,2],[-13,-16,0],[-17,0,-1]];
  trace(body.map(([x,y,z])=>[x,y,z-11]),'#a981b0',1.8,'#583956a0');
  trace(body,'#e4aeca',2,'#8b507391');
  const lining=[[-14,12,2],[0,14,3],[14,12,2],[10,-12,3],[5,-22,3],[-5,-22,3],[-10,-12,3]];
  trace(lining,'#ffb3cb',1.6,'#d188a94f');
  label('Uterine lining',[0,-36,4],'#ffc6db');
  for(const direction of [-1,1]) {
    const tube=[[15,12,0],[25,19,0],[39,22,0],[51,17,0],[59,8,0]].map(([x,y,z])=>[x*direction,y,z]);
    trace(tube,'#e1a0b8',5);
    trace(tube.map(([x,y,z])=>[x,y,z+3]),'#ffc4d6',1.4);
    for(const y of [3,6,9])trace([[59*direction,8,0],[65*direction,y,1]],'#e1a0b8',1.65);
    sphere([68*direction,-3,0],11,'#c093bb');
    label('Ovary',[69*direction,-14,0],'#e2b4de');
  }
  label('Oviduct',[-43,33,0],'#ffc6db');
  const route=Array.from({length:step+1},(_,index)=>developmentPoint(index,rightSide));
  context.setLineDash([4,4]);
  trace(route,'#ffcf88',1.45);
  context.setLineDash([]);
  const point=developmentPoint(step,rightSide);
  const [x,y]=project(point);
  const color=step===0?'#ffddad':'#c6f5a2';
  context.beginPath();
  context.arc(x,y,8,0,Math.PI*2);
  context.strokeStyle='#f1ffdf';
  context.stroke();
  if(step<2){
    context.fillStyle=color;
    context.fill();
  }else{
    const cells=DEVELOPMENT_STAGES[step].cells;
    for(let i=0;i<cells;i++){
      const t=i/cells*2*Math.PI;
      const radius=step>=4?6:4.1;
      context.beginPath();
      context.arc(x+radius*Math.cos(t),y+radius*Math.sin(t),1.8,0,Math.PI*2);
      context.fillStyle=color;
      context.fill();
    }
    if(step>=4){
      context.beginPath();
      context.arc(x-2,y+3,2.8,0,Math.PI*2);
      context.fill();
    }
  }
}

const DEVELOPMENT_START={step:0,rightSide:false};
function DevelopmentExperiment({setup,update}) {
  const stage=DEVELOPMENT_STAGES[setup.step];
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Trace the route in a 3D cutaway</h2>
        <p>Step through the stages and compare the positions of fertilisation and implantation. Switch the starting ovary and trace the mirrored route.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={REPRO_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable schematic. ${stage.name} near ${stage.place}.`}
            draw={(context,width,height,view)=>drawDevelopment(context,width,height,view,setup.step,setup.rightSide)} />
          <p className="lens-optics-note">The anatomy is schematic and the developmental marker is enlarged. Stages are shown in sequence without a fixed time scale.</p>
        </div>
        <aside className="lens-controls" aria-label="Development stage controls">
          <div className="lens-controls-header"><h2>Route controls</h2><button type="button" onClick={()=>update(DEVELOPMENT_START)}>Reset</button></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Starting side in the model">
            <button type="button" aria-pressed={!setup.rightSide} onClick={()=>update(state=>({...state,rightSide:false}))}>Left in view</button>
            <button type="button" aria-pressed={setup.rightSide} onClick={()=>update(state=>({...state,rightSide:true}))}>Right in view</button>
          </div>
          <LensSlider label="Stage" value={setup.step+1} min={1} max={DEVELOPMENT_STAGES.length} step={1} unit=""
            onChange={value=>update(state=>({...state,step:value-1}))} />
          <div className="lens-actions photo-motion">
            <button type="button" disabled={setup.step===0} onClick={()=>update(state=>({...state,step:state.step-1}))}>Previous</button>
            <button type="button" disabled={setup.step===DEVELOPMENT_STAGES.length-1}
              onClick={()=>update(state=>({...state,step:state.step+1}))}>Next stage</button>
          </div>
          <p className="lens-optics-note" role="status">{stage.note}</p>
        </aside>
      </div>
      <dl className="lens-readouts"><div><dt>Stage</dt><dd>{stage.name}</dd></div><div><dt>Location</dt><dd>{stage.place}</dd></div></dl>
    </section>
  );
}

function DevelopmentLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(DEVELOPMENT_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · HUMAN REPRODUCTION</span>
        <h1>From Ovulation to Implantation</h1>
        <p>Follow the oocyte and early embryo through the oviduct into the uterus.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Early development begins before implantation</h2>
        <ul>
          <li>Ovulation releases an oocyte. Fertilisation typically takes place near the ampullary–isthmic junction.</li>
          <li>The zygote undergoes cleavage as it moves toward the uterus. A compact 8–16-cell stage is the morula.</li>
          <li>A blastocyst forms and implants in the uterine endometrium.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Human Reproduction ↗</a>
      </section>}
      {section==='Visualize' && <DevelopmentVisual />}
      {section==='Experiment' && <DevelopmentExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const CONTRACEPTION_LAB='class-12-lebo1-contraceptive-mechanisms';
const PATHWAY_CAMERA={yaw:-.4,pitch:.4};
const PATHWAY_START={barrier:false,suppress:false,step:0};

function pathwayState({barrier,suppress}) {
  return {spermPasses:!barrier,ovulation:!suppress,pathsMeet:!barrier&&!suppress};
}

function ContraceptionVisual() {
  const [hormonal,setHormonal]=useState(false);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Different methods act at different points</h2>
      <p>Compare a physical barrier with a method that suppresses ovulation.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Contraceptive mechanisms">
        <button type="button" aria-pressed={!hormonal} onClick={()=>setHormonal(false)}>Barrier</button>
        <button type="button" aria-pressed={hormonal} onClick={()=>setHormonal(true)}>Ovulation suppression</button>
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow">
          <span data-active={!hormonal}>Sperm passage {hormonal?'may occur':'is blocked by a physical barrier'}</span>
          <span data-active={hormonal}>Ovulation {hormonal?'is suppressed in this example':'can still occur'}</span>
          <strong>These routes normally have to meet for fertilisation.</strong>
        </div>
        <div className="interference-explanation" role="status"><strong>{hormonal?'Hormonal mechanism':'Physical mechanism'}</strong>
          <p>{hormonal?'Some hormonal methods act by preventing release of an oocyte.'
            :'A barrier acts on sperm passage. It does not act by suppressing ovulation.'}</p></div>
      </div>
    </section>
  );
}

function drawContraceptivePaths(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/168,height/98);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>{
    const depth=z*cos-x*sin;
    return [width/2+scale*(x*cos+z*sin),height*.52+scale*(depth*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  };
  function trace(points,color,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.lineWidth=weight;
    context.strokeStyle=color;
    context.stroke();
  }
  function label(message,point,color) {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(message,...project(point));
  }
  function marker(point,color) {
    context.beginPath();
    context.arc(...project(point),6,0,Math.PI*2);
    context.fillStyle=color;
    context.fill();
  }

  const routes=[{start:[-58,0,23],color:'#8ee9fa',title:'Sperm passage',blocked:setup.barrier},
    {start:[-58,0,-23],color:'#ffd999',title:'Oocyte release',blocked:setup.suppress}];
  const target=[47,0,0];
  for(const route of routes){
    const [x,y,z]=route.start;
    trace([route.start,[0,y,z],target],route.color,2);
    label(route.title,[x,13,z],route.color);
    if(route.blocked) {
      const stop=route.title==='Oocyte release'?-51:-27;
      trace([[stop,-7,z-5],[stop,9,z-5],[stop,9,z+5],[stop,-7,z+5]],'#f6b6bd',1.5,'#b76b817a');
      label('Blocked',[stop,-15,z], '#ffbac9');
    }
  }
  if(setup.step===0){
    marker(routes[0].start,routes[0].color);
    marker(routes[1].start,routes[1].color);
  }else{
    marker(setup.barrier?[-32,0,23]:setup.step===1?[0,0,23]:[43,0,1],routes[0].color);
    marker(setup.suppress?routes[1].start:setup.step===1?[0,0,-23]:[51,0,-1],routes[1].color);
  }
  label('Possible meeting point',[47,15,0],'#dceaff');
}

function ContraceptionExperiment({setup,update}) {
  const result=pathwayState(setup);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Test each pathway separately</h2>
        <p>Run the model with neither mechanism enabled. Reset the stage and turn on each mechanism in turn. Compare which route is interrupted.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={PATHWAY_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
            label="Rotatable pathway model with separate routes for sperm passage and oocyte release"
            draw={(context,width,height,view)=>drawContraceptivePaths(context,width,height,view,setup)} />
          <p className="lens-optics-note">The tracks represent prerequisites for fertilisation. They are an abstract model of the mechanisms rather than an anatomical route.</p>
        </div>
        <aside className="lens-controls" aria-label="Mechanism controls">
          <div className="lens-controls-header"><h2>Set the mechanism</h2><button type="button" onClick={()=>update(PATHWAY_START)}>Reset</button></div>
          {[['barrier','Physical barrier'],['suppress','Suppress ovulation']].map(([key,label])=>
            <label key={key} className="binding-toggle"><input type="checkbox" checked={setup[key]}
              onChange={event=>{const enabled=event.target.checked;update(state=>({...state,[key]:enabled,step:0}));}} />{label}</label>
          )}
          <LensSlider label="Pathway stage" value={setup.step+1} min={1} max={3} step={1} unit=""
            onChange={value=>update(state=>({...state,step:value-1}))} />
          <div className="lens-actions photo-motion"><button type="button" onClick={()=>update(state=>({...state,step:(state.step+1)%3}))}>
            {setup.step===2?'Restart stages':'Advance one stage'}
          </button></div>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Sperm passage</dt><dd>{result.spermPasses?'Open':'Blocked'}</dd></div>
        <div><dt>Ovulation</dt><dd>{result.ovulation?'Occurs in model':'Suppressed'}</dd></div>
        <div><dt>End of model</dt><dd>{setup.step<2?'Advance the pathway':result.pathsMeet?'Routes can meet':'Routes are separated'}</dd></div>
      </dl>
      <p className="lens-optics-note">This model compares mechanisms. It does not estimate real-world effectiveness or show all effects of hormonal methods.</p>
    </section>
  );
}

function ContraceptionLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(PATHWAY_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · REPRODUCTIVE HEALTH</span>
        <h1>Contraceptive Mechanisms</h1>
        <p>Compare how a barrier and ovulation suppression act at different points before fertilisation.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Contraceptive methods work through different mechanisms</h2>
        <ul>
          <li>A physical barrier limits sperm passage.</li>
          <li>Some hormonal methods suppress ovulation and may have other effects, such as changing cervical mucus.</li>
          <li>This lesson models these two mechanisms conceptually. NCERT also discusses other categories of contraception.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Reproductive Health ↗</a>
      </section>}
      {section==='Visualize' && <ContraceptionVisual />}
      {section==='Experiment' && <ContraceptionExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const INHERITANCE_LAB='class-12-lebo1-monohybrid-inheritance';
const CROSS_CAMERA={yaw:-.42,pitch:.55};
const PEA_GENOTYPES=['TT','Tt','tt'];
const CROSS_START={first:'Tt',second:'Tt',counts:{TT:0,Tt:0,tt:0},last:null};

function peaCross(first,second) {
  return [...first].flatMap(allele=>[...second].map(other=>[allele,other].sort().join('')));
}

function peaCounts(trials) {
  const counts={TT:0,Tt:0,tt:0};
  for(const genotype of trials)counts[genotype]++;
  return counts;
}

function InheritanceVisual() {
  const [testCross,setTestCross]=useState(false);
  const second=testCross?'tt':'Tt';
  const outcomes=peaCross('Tt',second);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Each offspring gets one allele from each parent</h2>
      <p>Keep one parent Tt. Change the other parent and compare the four equally likely allele combinations.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Choose a parent cross">
        <button type="button" aria-pressed={!testCross} onClick={()=>setTestCross(false)}>Tt × Tt</button>
        <button type="button" aria-pressed={testCross} onClick={()=>setTestCross(true)}>Tt × tt</button>
      </div>
      <div className="hydrogen-visual-grid">
        <div className="inheritance-outcomes" role="group" aria-label="Four allele combinations">
          {outcomes.map((genotype,index)=><div key={index} data-dwarf={genotype==='tt'}>
            <strong>{genotype}</strong><span>{genotype==='tt'?'Dwarf':'Tall'}</span>
          </div>)}
        </div>
        <div className="interference-explanation" role="status"><strong>{testCross?'1 tall : 1 dwarf':'3 tall : 1 dwarf'}</strong>
          <p>In this example T is dominant. TT and Tt plants are both tall, while tt plants are dwarf.</p></div>
      </div>
    </section>
  );
}

function drawPeaBoard(context,width,height,view,first,second,outcomes,last) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/156,height/105);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.52+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function shape(points,stroke,fill=null,weight=1.25) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=stroke;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(message,point,color='#e0f0ff') {
    context.fillStyle=color;
    context.font='650 12px system-ui';
    context.textAlign='center';
    context.fillText(message,...project(point));
  }
  for (const [index,allele] of [...first].entries()) label(allele,[-61,-10,index===0?-21:21],'#c6e8fb');
  for (const [index,allele] of [...second].entries()) label(allele,[index===0?-28:28,-10,-45],'#ffcf88');
  const tiles=[[-28,-21],[28,-21],[-28,21],[28,21]];
  for(const [index,[x,z]] of tiles.entries()){
    const genotype=outcomes[index];
    const tall=genotype!=='tt';
    const top=tall?25:10;
    shape([[x-25,-12,z-17],[x+25,-12,z-17],[x+25,-12,z+17],[x-25,-12,z+17]],
      last===index?'#ffcf88':'#6786a4',last===index?'#435048':'#253c50',last===index?3:1.3);
    shape([[x,-12,z],[x,top,z]],tall?'#a6e6a9':'#edc48b',3);
    for(const side of [-1,1]){
      const leaf=top-7+(side+1)*2;
      shape([[x,leaf,z],[x+side*8,leaf+4,z],[x+side*6,leaf+7,z],[x,leaf+1,z]],
        '#b2e7ab','#72aa79');
    }
    label(genotype,[x,top+8,z]);
  }
}

function InheritanceExperiment({setup,update}) {
  const outcomes=peaCross(setup.first,setup.second);
  const expected=peaCounts(outcomes);
  const count=Object.values(setup.counts).reduce((sum,value)=>sum+value,0);
  function sample(amount) {
    const cells=Array.from({length:amount},()=>Math.floor(Math.random()*4));
    const added=peaCounts(cells.map(cell=>outcomes[cell]));
    update(state=>({...state,counts:Object.fromEntries(PEA_GENOTYPES.map(genotype=>[genotype,state.counts[genotype]+added[genotype]])),
      last:cells.at(-1)}));
  }
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare predicted ratios with a sample</h2>
        <p>Cross two Tt parents. Sample a single offspring, then add batches of 20. Compare the observed counts with the predicted probabilities.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={CROSS_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
            label={`Rotatable Punnett board for ${setup.first} crossed with ${setup.second}`}
            draw={(context,width,height,view)=>drawPeaBoard(context,width,height,view,setup.first,setup.second,outcomes,setup.last)} />
          <p className="lens-optics-note">The board shows four equally likely combinations. Gold outlines the most recently sampled square.</p>
          <div className="photo-table"><table><caption>Prediction and {count} sampled offspring</caption>
            <thead><tr><th scope="col">Genotype</th><th scope="col">Predicted chance</th><th scope="col">Observed count</th></tr></thead>
            <tbody>{PEA_GENOTYPES.map(genotype=><tr key={genotype}><th scope="row">{genotype}</th>
              <td>{expected[genotype]*25}%</td><td>{setup.counts[genotype]}</td></tr>)}</tbody>
          </table></div>
        </div>
        <aside className="lens-controls" aria-label="Pea cross controls">
          <div className="lens-controls-header"><h2>Choose the parents</h2></div>
          {[['first','Parent 1'],['second','Parent 2']].map(([key,label])=><label className="photo-metal" key={key}>
            <span>{label}</span><select value={setup[key]} onChange={event=>{
              const value=event.target.value;update(state=>({...CROSS_START,first:state.first,second:state.second,[key]:value}));
            }}>{PEA_GENOTYPES.map(genotype=><option key={genotype}>{genotype}</option>)}</select>
          </label>)}
          <div className="lens-actions photo-motion">
            <button type="button" onClick={()=>sample(1)}>Sample one</button>
            <button type="button" onClick={()=>sample(20)}>Sample 20</button>
            <button type="button" disabled={count===0} onClick={()=>update(state=>({...state,counts:CROSS_START.counts,last:null}))}>
              Clear sample
            </button>
          </div>
          <p className="lens-optics-note">Random samples can differ from the expected ratio, especially when the sample is small.</p>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Expected tall</dt><dd>{(expected.TT+expected.Tt)*25}%</dd></div>
        <div><dt>Expected dwarf</dt><dd>{expected.tt*25}%</dd></div>
        <div><dt>Last sampled genotype</dt><dd>{setup.last===null?'—':outcomes[setup.last]}</dd></div>
      </dl>
    </section>
  );
}

function InheritanceLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(CROSS_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · PRINCIPLES OF INHERITANCE AND VARIATION</span>
        <h1>Monohybrid Inheritance</h1>
        <p>Cross pea plants and compare Punnett square predictions with simulated offspring.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Alleles segregate into gametes</h2>
        <ul>
          <li>A Tt parent produces T and t gametes in equal proportions in this model.</li>
          <li>Tt × Tt gives expected genotype proportions 1 TT : 2 Tt : 1 tt.</li>
          <li>With complete dominance of T, the expected phenotype ratio is 3 tall : 1 dwarf.</li>
        </ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Principles of Inheritance and Variation ↗</a>
      </section>}
      {section==='Visualize' && <InheritanceVisual />}
      {section==='Experiment' && <InheritanceExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const DNA_LAB='class-12-lebo1-complementary-base-pairing';
const DNA_CAMERA={yaw:-.34,pitch:.19};
const DNA_BASES={
  A:{name:'Adenine',partner:'T',count:2,color:'#b9f4b2'},
  T:{name:'Thymine',partner:'A',count:2,color:'#ffd299'},
  G:{name:'Guanine',partner:'C',count:3,color:'#b3a7ff'},
  C:{name:'Cytosine',partner:'G',count:3,color:'#91e0ff'},
};
const DNA_START={bases:['A','G','T','C','A','C','G','T'],index:2};

function pairing(base) {
  const {partner,count}=DNA_BASES[base];
  return {partner,count};
}

function DnaVisual() {
  const [base,setBase]=useState('A');
  const {partner,count}=pairing(base);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Each DNA base has a complementary partner</h2>
      <p>Switch pair type and compare the hydrogen bonds across the two strands.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Base pair types">
        <button type="button" aria-pressed={base==='A'} onClick={()=>setBase('A')}>A–T</button>
        <button type="button" aria-pressed={base==='G'} onClick={()=>setBase('G')}>G–C</button>
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="dna-pair">
          <span style={{background:DNA_BASES[base].color}}>{base}</span>
          <div className="dna-bond-stack" aria-hidden="true">{Array.from({length:count},(_,index)=><i key={index} />)}</div>
          <span style={{background:DNA_BASES[partner].color}}>{partner}</span>
          <figcaption>Dashed lines show hydrogen bonds between the bases.</figcaption>
        </figure>
        <div className="interference-explanation" role="status"><strong>{DNA_BASES[base].name} + {DNA_BASES[partner].name}</strong>
          <p>{count} hydrogen bonds. Both pair types put one purine opposite one pyrimidine, helping keep the helix width uniform.</p>
        </div>
      </div>
    </section>
  );
}

function dnaPosition(row,strand,radius=22) {
  const turn=row*Math.PI/5 + strand*Math.PI;
  return [radius*Math.cos(turn),(row-3.5)*10,radius*Math.sin(turn)];
}

function drawDna(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/112,height/113);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*yaw+z*sin),height*.5+scale*((z*yaw-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function trace(points,color,weight=1) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(text,point,color) {
    context.fillStyle=color;
    context.font='700 12px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(point));
  }
  for(const [strand,color] of [[0,'#73aecf'],[1,'#b9a6e4']]){
    trace(Array.from({length:107},(_,index)=>dnaPosition(index/106*7,strand)),color,2.6);
    for(const [row,end] of [[0,strand===0?'5′':'3′'],[7,strand===0?'3′':'5′']]){
      const [x,y,z]=dnaPosition(row,strand);
      label(end,[x,y+(row===0?-8:8),z],color);
    }
  }
  for(const [row,base] of setup.bases.entries()){
    const {partner,count}=pairing(base);
    const active=row===setup.index;
    const [leftX,leftY,leftZ]=dnaPosition(row,0,7);
    const [rightX,rightY,rightZ]=dnaPosition(row,1,7);
    for(let bond=0;bond<count;bond++){
      const shift=(bond-(count-1)/2)*1.35;
      context.setLineDash([2.6,2.4]);
      trace([[leftX,leftY+shift,leftZ],[rightX,rightY+shift,rightZ]],active?'#ffdc9c':'#b7cae0a0',active?1.65:1);
      context.setLineDash([]);
    }
    for(const [strand,letter] of [[0,base],[1,partner]]){
      trace([dnaPosition(row,strand),dnaPosition(row,strand,7)],DNA_BASES[letter].color,active?3.4:1.65);
      const point=dnaPosition(row,strand,14);
      const [x,y]=project(point);
      context.beginPath();
      context.arc(x,y,active?8:5,0,2*Math.PI);
      context.fillStyle=DNA_BASES[letter].color;
      context.fill();
      if(active)label(letter,[point[0],point[1]-1.25,point[2]],'#162338');
    }
  }
}

function DnaExperiment({setup,update}) {
  const selected=setup.bases[setup.index];
  const {partner,count}=pairing(selected);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Change a rung of the double helix</h2>
        <p>Move to a rung and change its first base. Rotate to check the opposite strand and count the bonds at the highlighted rung.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={DNA_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable eight-rung DNA teaching model. Rung ${setup.index+1} shows ${selected} paired with ${partner}.`}
            draw={(context,width,height,view)=>drawDna(context,width,height,view,setup)} />
          <p className="lens-optics-note">The two backbones run in opposite directions. Bases point inward. The helix and bond spacing are schematic.</p>
        </div>
        <aside className="lens-controls" aria-label="DNA rung controls">
          <div className="lens-controls-header"><h2>Pair controls</h2><button type="button" onClick={()=>update(DNA_START)}>Reset</button></div>
          <LensSlider label="Highlighted rung" min={1} max={DNA_START.bases.length} step={1} unit="" value={setup.index+1}
            onChange={value=>update(state=>({...state,index:value-1}))} />
          <div className="lens-actions photo-motion" role="group" aria-label="Replace the base on the first strand">
            {Object.entries(DNA_BASES).map(([letter,{name}])=><button type="button" key={letter} aria-label={name}
              aria-pressed={selected===letter} onClick={()=>update(state=>({...state,
                bases:state.bases.map((value,index)=>index===state.index?letter:value)}))}>{letter}</button>)}
          </div>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>First strand</dt><dd>{DNA_BASES[selected].name}</dd></div>
        <div><dt>Complement</dt><dd>{DNA_BASES[partner].name}</dd></div>
        <div><dt>Hydrogen bonds at rung</dt><dd>{count}</dd></div>
      </dl>
    </section>
  );
}

function DnaLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(DNA_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · MOLECULAR BASIS OF INHERITANCE</span>
        <h1>Complementary Base Pairing</h1>
        <p>Rotate the double helix, change one rung and inspect the base across from it.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Complementary bases connect the two DNA strands</h2>
        <ul><li>A pairs with T through two hydrogen bonds. G pairs with C through three.</li>
          <li>The sugar–phosphate backbones run antiparallel, with one 5′ end opposite a 3′ end.</li>
          <li>Each pair includes one purine and one pyrimidine.</li></ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Molecular Basis of Inheritance ↗</a>
      </section>}
      {section==='Visualize' && <DnaVisual />}
      {section==='Experiment' && <DnaExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const HARDY_LAB='class-12-lebo1-hardy-weinberg-proportions';
const HARDY_CAMERA={yaw:-.4,pitch:.53};
const HARDY_START={p:.5,size:60,sample:[]};
const HARDY_KEYS=['AA','Aa','aa'];
const HARDY_COLOURS=['#8ee9fa','#d2b8ff','#ffcf88'];

function hardyProportions(p) {
  const q=1-p;
  return [p*p,2*p*q,q*q];
}

function hardySample(p,size,random=Math.random) {
  return Array.from({length:size},()=>{
    const copies=Number(random()<p)+Number(random()<p);
    return HARDY_KEYS[2-copies];
  });
}

function HardyVisual() {
  const [p,setP]=useState(.5);
  const q=1-p;
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Two ways to make a heterozygote</h2>
      <p>Draw two alleles from the same pool. One A and one a can arrive in either order.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Compare starting allele proportions">
        {[.2,.5,.8].map(value=><button type="button" key={value} aria-pressed={p===value} onClick={()=>setP(value)}>p = {value}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="inheritance-outcomes" aria-label="The four possible draws">
          {[['AA',p*p],['Aa',p*q],['aA',p*q],['aa',q*q]].map(([key,part])=><div key={key} data-dwarf={key==='aa'}>
            <strong>{key}</strong><span>{(part*100).toFixed(0)}%</span></div>)}
        </div>
        <div className="interference-explanation" role="status"><strong>Aa total · {(2*p*q*100).toFixed(0)}%</strong>
          <p>A then a contributes pq. The reverse order contributes another pq. Together they give 2pq.</p></div>
      </div>
    </section>
  );
}

function drawHardySample(context,width,height,view,sample) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/154,height/113);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.52+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function trace(points,color,fill) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.closePath();
    context.fillStyle=fill;
    context.fill();
    context.strokeStyle=color;
    context.stroke();
  }
  trace([[-56,-10,-38],[56,-10,-38],[56,-10,38],[-56,-10,38]],'#6384a4','#263a52');
  for(const [index,genotype] of sample.entries()){
    const column=index%12,row=Math.floor(index/12);
    const [x,y]=project([-49+column*8.9,-3,-31+row*6.9]);
    context.beginPath();
    context.arc(x,y,Math.max(2.25,scale*1.8),0,Math.PI*2);
    context.fillStyle=HARDY_COLOURS[HARDY_KEYS.indexOf(genotype)];
    context.fill();
  }
}

function HardyExperiment({setup,update}) {
  const expected=hardyProportions(setup.p);
  const counts=HARDY_KEYS.map(key=>setup.sample.filter(value=>value===key).length);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare predictions with a finite sample</h2>
        <p>Try several samples at p = 0.50. Compare small and large samples, then change p and see which genotype increases.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={HARDY_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
            label={`Rotatable population tray containing ${setup.sample.length} sampled individuals`}
            draw={(context,width,height,view)=>drawHardySample(context,width,height,view,setup.sample)} />
          <p className="lens-optics-note">Cyan = AA. Violet = Aa. Gold = aa. Each marker represents one sampled individual.</p>
          <div className="photo-table"><table><caption>Genotype proportions</caption>
            <thead><tr><th scope="col">Genotype</th><th scope="col">Expected</th><th scope="col">Observed count</th><th scope="col">Observed proportion</th></tr></thead>
            <tbody>{HARDY_KEYS.map((key,index)=><tr key={key}><th scope="row">{key}</th>
              <td>{(100*expected[index]).toFixed(1)}%</td><td>{setup.sample.length?counts[index]:'—'}</td>
              <td>{setup.sample.length?`${(100*counts[index]/setup.sample.length).toFixed(1)}%`:'—'}</td></tr>)}</tbody>
          </table></div>
        </div>
        <aside className="lens-controls" aria-label="Population sample controls">
          <div className="lens-controls-header"><h2>Population controls</h2><button type="button" onClick={()=>update(HARDY_START)}>Reset</button></div>
          <LensSlider label="Frequency of A (p)" min={0} max={1} step={.01} unit="" value={setup.p}
            onChange={p=>update(state=>({...state,p,sample:[]}))} />
          <LensSlider label="Sample size" min={12} max={120} step={12} unit="" value={setup.size}
            onChange={size=>update(state=>({...state,size,sample:[]}))} />
          <div className="lens-actions photo-motion"><button type="button" onClick={()=>{
            const sample=hardySample(setup.p,setup.size);update(state=>({...state,sample}));
          }}>Draw sample</button></div>
          <p className="lens-optics-note">Each simulated individual receives two independent allele draws. Sample differences can arise from chance.</p>
        </aside>
      </div>
      <dl className="lens-readouts"><div><dt>p (A)</dt><dd>{setup.p.toFixed(2)}</dd></div>
        <div><dt>q (a)</dt><dd>{(1-setup.p).toFixed(2)}</dd></div>
        <div><dt>Sampled individuals</dt><dd>{setup.sample.length}</dd></div></dl>
    </section>
  );
}

function HardyLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(HARDY_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · EVOLUTION</span>
        <h1>Hardy–Weinberg Proportions</h1>
        <p>Compare genotype probabilities predicted from allele frequencies with the counts in a simulated population sample.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Allele and genotype frequencies are different quantities</h2>
        <ul><li>With two alleles, their frequencies satisfy p + q = 1.</li>
          <li>Random pairing gives genotype proportions <strong>p², 2pq and q²</strong> for AA, Aa and aa.</li>
          <li>Hardy–Weinberg equilibrium assumes random mating and negligible effects from selection, mutation, migration and drift.</li></ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Evolution, Hardy–Weinberg Principle ↗</a>
      </section>}
      {section==='Visualize' && <HardyVisual />}
      {section==='Experiment' && <HardyExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const IMMUNITY_LAB='class-12-lebo1-innate-and-adaptive-immunity';
const IMMUNITY_CAMERA={yaw:-.31,pitch:.37};
const IMMUNE_SYMBOLS=['Circle','Diamond'];
const IMMUNITY_START={symbol:0,inside:false,memory:[false,false],event:null,step:0};

function immuneResponse(inside,remembered) {
  return inside ? remembered?'Recall response':'Primary response' : 'Stopped at barrier';
}

function immuneMarkers(response,step) {
  if(response==='Stopped at barrier')return 0;
  return (response==='Recall response'?[0,4,8,10]:[0,0,2,5])[step];
}

function advanceImmuneEncounter(state) {
  if (!state.event || state.step >= 3) return state;
  const step = state.step + 1;
  const memory = step === 3 && state.event.inside
    ? state.memory.map((value, index) => value || index === state.event.symbol)
    : state.memory;
  return { ...state, step, memory };
}

function ImmunityVisual() {
  const [adaptive,setAdaptive]=useState(false);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Broad barriers and specific memory have different jobs</h2>
      <p>Compare the skin barrier with a response that recognises an antigen it has encountered before.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Defence types">
        <button type="button" aria-pressed={!adaptive} onClick={()=>setAdaptive(false)}>Innate barrier</button>
        <button type="button" aria-pressed={adaptive} onClick={()=>setAdaptive(true)}>Adaptive memory</button>
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow" aria-label="Defence sequence">
          {(adaptive?['First encounter','Antigen-specific response','Memory supports a faster response later']
            :['Foreign material reaches skin','Skin provides a physical barrier','The barrier acts broadly']).map((label,index)=>
            <span key={label} data-active={index===1}>{label}</span>)}
        </div>
        <div className="interference-explanation" role="status"><strong>{adaptive?'Specific memory':'Broad protection'}</strong>
          <p>{adaptive?'Memory cells support a stronger response when the same antigen is encountered again.'
            :'Intact skin helps block entry. It does not need an earlier encounter with a specific antigen.'}</p></div>
      </div>
    </section>
  );
}

function drawImmuneArena(context,width,height,view,event,step) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/165,height/102);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*yaw+z*sin),height*.52+scale*((z*yaw-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function line(points,stroke,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.lineWidth=weight;
    context.strokeStyle=stroke;
    context.stroke();
  }
  function label(text,point,color='#d9efff') {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(point));
  }
  line([[-65,-19,-24],[65,-19,-24],[65,-19,24],[-65,-19,24]],'#668aa8',1,'#223e56');
  line([[-10,-15,-24],[-10,13,-24],[-10,13,24],[-10,-15,24]],'#c4a8cf',1.5,'#795f9abc');
  label('Skin barrier',[-10,20,11],'#e2caed');
  label('Outside',[-42,-27,4]);
  label('Inside',[38,-27,4]);
  if(!event)return;
  const x=event.inside?25:step===0?-52:-20;
  const [cx,cy]=project([x,3,3]);
  context.beginPath();
  if(event.symbol===0)context.arc(cx,cy,8,0,Math.PI*2);
  else {
    context.moveTo(cx,cy-9);context.lineTo(cx+9,cy);context.lineTo(cx,cy+9);context.lineTo(cx-9,cy);context.closePath();
  }
  context.fillStyle='#ffcf88';
  context.fill();
  const count=immuneMarkers(event.response,step);
  for(let index=0;index<count;index++){
    const offset=index*2.39996323;
    const rx=25+16*Math.cos(offset);
    const y=2+13*Math.sin(offset);
    const z=(index%3-1)*10;
    line([[rx,y-3,z],[rx,y,z],[rx-2,y+3,z]],'#9adfff',1.9);
    line([[rx,y,z],[rx+2,y+3,z]],'#9adfff',1.9);
  }
}

function ImmunityExperiment({setup,update}) {
  const {event,step}=setup;
  function change(key,value) {
    update(state=>({...state,[key]:value,event:null,step:0}));
  }
  function start() {
    update(state=>({...state,event:{symbol:state.symbol,inside:state.inside,
      response:immuneResponse(state.inside,state.memory[state.symbol])},step:0}));
  }
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare a first encounter with a repeat</h2>
        <p>Choose an antigen inside the model and complete the stages twice. Then choose the other shape and see whether the existing memory applies.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={IMMUNITY_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label="Rotatable conceptual skin barrier and antibody response model"
            draw={(context,width,height,view)=>drawImmuneArena(context,width,height,view,event,step)} />
          <p className="lens-optics-note">Gold shapes represent imaginary antigens. Blue Y marks indicate a schematic antibody response. Stages and counts are illustrative.</p>
        </div>
        <aside className="lens-controls" aria-label="Immune response controls">
          <div className="lens-controls-header"><h2>Encounter controls</h2><button type="button" onClick={()=>update(IMMUNITY_START)}>Reset</button></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Antigen symbol">
            {IMMUNE_SYMBOLS.map((label,index)=><button type="button" key={label} aria-pressed={setup.symbol===index}
              onClick={()=>change('symbol',index)}>{label}</button>)}
          </div>
          <div className="lens-actions photo-motion" role="group" aria-label="Initial antigen location">
            <button type="button" aria-pressed={!setup.inside} onClick={()=>change('inside',false)}>At intact skin</button>
            <button type="button" aria-pressed={setup.inside} onClick={()=>change('inside',true)}>Already inside</button>
          </div>
          <div className="lens-actions photo-motion">
            <button type="button" onClick={start}>Start encounter</button>
            <button type="button" disabled={!event||step===3} onClick={()=>update(advanceImmuneEncounter)}>Next stage</button>
          </div>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Response type</dt><dd>{event?.response??'—'}</dd></div>
        <div><dt>Stage</dt><dd>{event?`${step+1} of 4`:'—'}</dd></div>
        <div><dt>Memory in the model</dt><dd>{IMMUNE_SYMBOLS.filter((_,index)=>setup.memory[index]).join(', ')||'None yet'}</dd></div>
      </dl>
    </section>
  );
}

function ImmunityLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(IMMUNITY_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · HUMAN HEALTH AND DISEASE</span>
        <h1>Innate and Adaptive Immunity</h1>
        <p>Explore how a physical barrier differs from an antigen-specific response that can remember.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Different defences contribute to immunity</h2>
        <ul><li>Physical barriers such as skin are part of innate immunity.</li>
          <li>Adaptive immunity recognises specific antigens and can build memory after an encounter.</li>
          <li>A later encounter with the same antigen can produce a faster and stronger response.</li></ul>
        <p>The model shows one antibody-based response using imaginary antigens.</p>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Human Health and Disease, Immunity ↗</a>
      </section>}
      {section==='Visualize' && <ImmunityVisual />}
      {section==='Experiment' && <ImmunityExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const MICROBES_LAB='class-12-lebo1-microbes-in-food-and-treatment';
const MICROBES_CAMERA={yaw:-.36,pitch:.35};
const MICROBES_START={milk:true,enabled:true,step:0};
const MICROBIAL_PATHS={
  milk:['Milk','Acid accumulates','Milk proteins coagulate'],
  treatment:['Primary effluent','Aerobic flocs consume organic matter','Flocs settle'],
};

function microbeStage({milk,enabled,step}) {
  const route=milk?'milk':'treatment';
  if(!enabled)return {label:milk?'Milk remains in the model':'Primary effluent only',change:'No modelled change',fraction:1};
  const changes=milk?['Starting acidity','Acidity rises','Curd forms']:['Starting BOD','BOD falls','BOD is lower'];
  return {label:MICROBIAL_PATHS[route][step],change:changes[step],fraction:milk?1:[1,.6,.3][step]};
}

function MicrobesVisual() {
  const [milk,setMilk]=useState(true);
  const labels=MICROBIAL_PATHS[milk?'milk':'treatment'];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Useful microbes change what is in their surroundings</h2>
      <p>Compare what microbes change in milk with what they remove during secondary wastewater treatment.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Microbial applications">
        <button type="button" aria-pressed={milk} onClick={()=>setMilk(true)}>Milk to curd</button>
        <button type="button" aria-pressed={!milk} onClick={()=>setMilk(false)}>Secondary treatment</button>
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow">{labels.map((label,index)=><span key={label} data-active={index===1}>{label}</span>)}</div>
        <div className="interference-explanation" role="status"><strong>{milk?'Acid changes the milk proteins':'Less biodegradable organic matter remains'}</strong>
          <p>{milk?'Lactic acid bacteria acidify milk. The changing acidity causes milk proteins to coagulate.'
            :'Aerobic microbial flocs consume biodegradable organic material, lowering the effluent’s biochemical oxygen demand.'}</p></div>
      </div>
    </section>
  );
}

function drawMicrobialProcess(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/135,height/104);
  const yaw=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*yaw+z*sin),height*.51+scale*((z*yaw-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function shape(points,stroke,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=stroke;
    context.lineWidth=1.25;
    context.stroke();
  }
  const ring=y=>Array.from({length:65},(_,index)=>{
    const angle=index/64*2*Math.PI;
    return [33*Math.cos(angle),y,25*Math.sin(angle)];
  });
  shape(ring(-24),'#87a9c8','#34547161');
  shape(ring(4),'#9cc5df',setup.milk?'#dce5e39c':'#739ba96e');
  for(const x of [-33,33])shape([[x,-24,0],[x,22,0]],'#a1bfdc');
  shape(ring(22),'#b6d0e8');

  const {fraction}=microbeStage(setup);
  const step=setup.enabled?setup.step:0;
  const count=setup.milk?24:Math.round(32*fraction);
  for(let index=0;index<count;index++){
    const angle=index*2.39996323;
    const distance=11+(index%4)*5;
    const grouped=setup.milk && step===2;
    const offset=grouped?8:distance;
    const x=Math.cos(angle)*offset+(grouped?(index%3-1)*12:0);
    const y=-20+(index*17%22);
    const z=Math.sin(angle)*offset*.72;
    context.beginPath();
    context.arc(...project([x,y,z]),grouped?3.7:2.4,0,2*Math.PI);
    context.fillStyle=setup.milk?'#ffe2b2':'#f3bb89';
    context.fill();
  }
  if(!setup.milk && step>0)for(let index=0;index<7;index++){
    const x=(index-3)*7;
    const y=step===2?-23:-18+(index*7%19);
    context.beginPath();
    context.arc(...project([x,y,5]),4.4,0,2*Math.PI);
    context.fillStyle='#9dd6aa';
    context.fill();
  }
}

function MicrobesExperiment({setup,update}) {
  const result=microbeStage(setup);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare each process with its starting material</h2>
        <p>Rotate the vessel and advance to the final stage. Then switch off the modelled microbial step and compare what remains.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MICROBES_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable teaching vessel. ${result.label}.`}
            draw={(context,width,height,view)=>drawMicrobialProcess(context,width,height,view,setup)} />
          <p className="lens-optics-note">{setup.milk?'Gold particles represent milk proteins, which aggregate as acidity rises.'
            :'Gold markers represent biodegradable organic matter. Green clusters represent flocs. Marker counts are illustrative.'}</p>
        </div>
        <aside className="lens-controls" aria-label="Process controls">
          <div className="lens-controls-header"><h2>Process controls</h2><button type="button" onClick={()=>update(MICROBES_START)}>Reset</button></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Select process">
            <button type="button" aria-pressed={setup.milk} onClick={()=>update(state=>({...state,milk:true,step:0}))}>Milk to curd</button>
            <button type="button" aria-pressed={!setup.milk} onClick={()=>update(state=>({...state,milk:false,step:0}))}>Secondary treatment</button>
          </div>
          <label className="binding-toggle"><input type="checkbox" checked={setup.enabled}
            onChange={event=>{const enabled=event.target.checked;update(state=>({...state,enabled,step:0}));}} /> Include microbial step</label>
          <LensSlider label="Process stage" value={setup.step+1} min={1} max={3} step={1} unit=""
            onChange={value=>update(state=>({...state,step:value-1}))} />
        </aside>
      </div>
      <dl className="lens-readouts"><div><dt>Stage in model</dt><dd>{result.label}</dd></div><div><dt>Observation</dt><dd>{result.change}</dd></div></dl>
    </section>
  );
}

function MicrobesLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(MICROBES_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · MICROBES IN HUMAN WELFARE</span>
        <h1>Microbes in Food and Treatment</h1>
        <p>Compare how microbial activity alters milk and reduces biodegradable matter in wastewater.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Microbial activity can produce useful changes</h2>
        <ul><li>Lactic acid bacteria produce acid in milk. This contributes to coagulation of milk proteins.</li>
          <li>In secondary treatment, aerobic microbial flocs use biodegradable organic material. The flocs can then settle.</li>
          <li>Biochemical oxygen demand, or BOD, is a measure related to the oxygen needed to break down organic matter.</li></ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Microbes in Human Welfare ↗</a>
      </section>}
      {section==='Visualize' && <MicrobesVisual />}
      {section==='Experiment' && <MicrobesExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const GEL_LAB='class-12-lebo1-size-separation-on-a-gel';
const GEL_CAMERA={yaw:-.31,pitch:.58};
const GEL_SIZES=['Short','Medium','Long'];
const GEL_MIXES=[[0,2],[0,1],[1,2]];
const GEL_START={mix:0,progress:0,selected:0};

function gelPosition(size,progress) {
  return progress*[1,.69,.39][size];
}

function GelVisual() {
  const [advanced,setAdvanced]=useState(false);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Smaller fragments move farther through the matrix</h2>
      <p>Both groups start at the same end. Move the illustration forward and compare where they reach.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Migration example">
        <button type="button" aria-pressed={!advanced} onClick={()=>setAdvanced(false)}>At the wells</button>
        <button type="button" aria-pressed={advanced} onClick={()=>setAdvanced(true)}>After migration</button>
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="gel-migration"><div><span>Short</span><i style={{left:advanced?'86%':'29%'}} /></div>
          <div><span>Long</span><i style={{left:advanced?'51%':'29%'}} /></div>
          <figcaption>Distance is measured from the same starting edge.</figcaption>
        </figure>
        <div className="interference-explanation" role="status"><strong>{advanced?'Short fragments travel farther':'Same starting position'}</strong>
          <p>{advanced?'The matrix acts like a sieve. Longer fragments migrate more slowly under the same conditions.'
            :'Bands at the starting edge have not separated yet.'}</p></div>
      </div>
    </section>
  );
}

function drawGel(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/160,height/135);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.52+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function area(points,stroke,fill,weight=1) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.closePath();
    context.fillStyle=fill;
    context.fill();
    context.strokeStyle=stroke;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(text,point,color='#e2efff') {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(point));
  }
  area([[-54,-8,-41],[54,-8,-41],[54,-8,47],[-54,-8,47]],'#7c91ba','#2b3e63');
  area([[-54,0,-41],[54,0,-41],[54,0,47],[-54,0,47]],'#9bafd0','#1b2e4d');
  area([[-54,-8,47],[54,-8,47],[54,0,47],[-54,0,47]],'#7c91ba','#3c5480');
  const lanes=[[0,1,2],GEL_MIXES[setup.mix]];
  for(const [index,sizes] of lanes.entries()){
    const x=index===0?-25:25;
    const border=setup.selected===index?'#ffcf88':'#5e789d';
    area([[x-14,1,-35],[x+14,1,-35],[x+14,1,42],[x-14,1,42]],border,'#18274460');
    area([[x-11,1,-32],[x+11,1,-32],[x+11,1,-28],[x-11,1,-28]],'#8096b2','#384d65');
    for(const size of sizes){
      const z=-30+gelPosition(size,setup.progress)*66;
      area([[x-10,2,z-1.3],[x+10,2,z-1.3],[x+10,2,z+1.3],[x-10,2,z+1.3]],'#8ee9fa','#7bd6eda0');
    }
    label(index===0?'Reference':'Sample',[x,2,-47],border);
  }
}

function GelExperiment({setup,update}) {
  const sizes=setup.selected===0?[0,1,2]:GEL_MIXES[setup.mix];
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare a sample with the reference lane</h2>
        <p>Advance the migration slider to separate the bands. Switch sample mixtures and compare bands that stop at the same distance from the wells.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={GEL_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
            label="Rotatable teaching gel with a reference lane and a sample lane"
            draw={(context,width,height,view)=>drawGel(context,width,height,view,setup)} />
          <p className="lens-optics-note">This is a schematic of band positions. Distances and progress use relative, unitless values.</p>
        </div>
        <aside className="lens-controls" aria-label="Gel model controls">
          <div className="lens-controls-header"><h2>Gel controls</h2><button type="button" onClick={()=>update(GEL_START)}>Reset</button></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Sample mixtures">
            {GEL_MIXES.map((_,mix)=><button type="button" key={mix} aria-pressed={setup.mix===mix}
              onClick={()=>update(state=>({...state,mix}))}>Mix {mix+1}</button>)}
          </div>
          <LensSlider label="Migration progress" value={Math.round(setup.progress*100)} min={0} max={100} step={1} unit="%"
            onChange={value=>update(state=>({...state,progress:value/100}))} />
          <div className="lens-actions photo-motion" role="group" aria-label="Inspect a lane">
            {['Reference','Sample'].map((label,index)=><button type="button" key={label} aria-pressed={setup.selected===index}
              onClick={()=>update(state=>({...state,selected:index}))}>{label}</button>)}
          </div>
        </aside>
      </div>
      <dl className="lens-readouts"><div><dt>Inspected lane</dt><dd>{setup.selected===0?'Reference':'Sample'}</dd></div>
        <div><dt>Fragment classes</dt><dd>{sizes.map(index=>GEL_SIZES[index]).join(' + ')}</dd></div>
        <div><dt>Band positions</dt><dd>{sizes.map(index=>gelPosition(index,setup.progress).toFixed(2)).join(' · ')}</dd></div></dl>
    </section>
  );
}

function GelLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(GEL_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · BIOTECHNOLOGY PRINCIPLES AND PROCESSES</span>
        <h1>Size Separation on a Gel</h1>
        <p>Follow separation by size and compare band positions across lanes.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>A gel separates linear fragments by how far they migrate</h2>
        <ul><li>In the same gel, smaller linear DNA fragments generally migrate farther than larger fragments.</li>
          <li>Each lane starts from a well. A band represents fragments with similar migration.</li>
          <li>A reference lane helps compare relative migration distances across samples.</li></ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Biotechnology Principles and Processes ↗</a>
      </section>}
      {section==='Visualize' && <GelVisual />}
      {section==='Experiment' && <GelExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const BIOTECH_APPLICATION_LAB='class-12-lebo1-recombinant-insulin-and-diagnostic-tests';
const BIOTECH_CAMERA={yaw:-.36,pitch:.4};
const APPLICATION_START={mode:'protein',precursor:false,sample:'Circle',probe:'Circle'};

function probeSignal(sample,probe) {
  return sample!=='Blank' && sample===probe;
}

function BiotechVisual() {
  const [precursor,setPrecursor]=useState(true);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Compare proinsulin with the mature protein</h2>
      <p>Two chains make up mature insulin. The precursor also contains a connecting peptide.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Insulin form">
        <button type="button" aria-pressed={precursor} onClick={()=>setPrecursor(true)}>Proinsulin</button>
        <button type="button" aria-pressed={!precursor} onClick={()=>setPrecursor(false)}>Mature insulin</button>
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><span>Chain A</span>{precursor && <i data-active="true">Connecting C-peptide</i>}<span>Chain B</span></div>
        <div className="interference-explanation" role="status"><strong>{precursor?'C-peptide present':'C-peptide absent'}</strong>
          <p>{precursor?'Proinsulin has an extra stretch connecting the A and B sequences.'
            :'Mature insulin retains A and B. Disulfide bridges link the chains.'}</p></div>
      </div>
    </section>
  );
}

function drawBiotechApplication(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/167,height/103);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.51+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function trace(points,color,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(text,point,color='#dbeeff') {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(point));
  }
  if(setup.mode==='protein'){
    const chainA=[],chainB=[];
    for(let index=0;index<=40;index++){
      const x=-42+index*2.1;
      chainA.push([x,13+5*Math.sin(index*.35),6*Math.cos(index*.35)]);
      chainB.push([x,-13+5*Math.sin(index*.32),-6*Math.cos(index*.32)]);
    }
    trace(chainA,'#8ee9fa',3.3);
    trace(chainB,'#c5aeff',3.3);
    for(const index of [12,30])trace([chainA[index],chainB[index]],'#ffcf88',2.4);
    trace([chainA[4],[-27,22,4],chainA[16]],'#ffcf88',1.6);
    if(setup.precursor){
      trace([chainB[40],[52,-13,10],[59,0,14],[52,20,10],chainA[40]],'#f4a9a0',2.5);
      label('C-peptide',[57,25,9],'#ffc2bb');
    }
    label('A chain',[-44,27,1],'#8ee9fa');
    label('B chain',[-44,-25,2],'#c5aeff');
    label('Disulfide bridges',[0,-34,2],'#ffcf88');
    return;
  }
  const match=probeSignal(setup.sample,setup.probe);
  trace([[-60,-17,-24],[60,-17,-24],[60,-17,24],[-60,-17,24]],'#7595b6',1.4,'#293c5c');
  for(const [x,name] of [[-35,'Sample marker'],[35,'Probe']]){
    label(name,[x,-27,13]);
    trace([[x-16,-13,-11],[x+16,-13,-11],[x+16,-13,11],[x-16,-13,11]],'#7898ba',1.2,'#3e5777');
  }
  for(const [x,value,color] of [[-35,setup.sample,'#ffcf88'],[35,setup.probe,'#8ee9fa']]){
    const [px,py]=project([x,0,0]);
    context.beginPath();
    if(value==='Circle')context.arc(px,py,10,0,2*Math.PI);
    if(value==='Diamond'){
      context.moveTo(px,py-11);context.lineTo(px+11,py);context.lineTo(px,py+11);context.lineTo(px-11,py);context.closePath();
    }
    context.fillStyle=color;
    context.fill();
  }
  label(match?'Matching signal':'No matching signal',[0,24,0],match?'#aaf5b8':'#d6e4f4');
}

function BiotechExperiment({setup,update}) {
  const protein=setup.mode==='protein';
  const signal=probeSignal(setup.sample,setup.probe);
  const set=(key,value)=>update(state=>({...state,[key]:value}));
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Inspect a protein or a marker signal</h2>
        <p>Compare both protein forms, then switch to Marker reader. Use a blank, a matching sample and a different sample to see how the hypothetical signal changes.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={BIOTECH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={protein?'Rotatable schematic of insulin chains and disulfide bridges':'Rotatable model of a sample marker and a matching probe'}
            draw={(context,width,height,view)=>drawBiotechApplication(context,width,height,view,setup)} />
          <p className="lens-optics-note">{protein?'Coloured lines represent chain segments, not amino acid sequences. The chain paths are schematic.'
            :'The shapes are imaginary markers and probes. A match is a model observation, not a clinical diagnosis.'}</p>
        </div>
        <aside className="lens-controls" aria-label="Biotechnology model controls">
          <div className="lens-controls-header"><h2>Choose a view</h2></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Application">
            <button type="button" aria-pressed={protein} onClick={()=>set('mode','protein')}>Protein viewer</button>
            <button type="button" aria-pressed={!protein} onClick={()=>set('mode','marker')}>Marker reader</button>
          </div>
          {protein ? <label className="binding-toggle"><input type="checkbox" checked={setup.precursor}
            onChange={event=>set('precursor',event.target.checked)} /> Show the precursor</label>
            : [['sample','Sample',['Blank','Circle','Diamond']],['probe','Probe',['Circle','Diamond']]].map(([key,label,items])=>
              <label className="photo-metal" key={key}><span>{label}</span><select value={setup[key]} onChange={event=>set(key,event.target.value)}>
                {items.map(value=><option key={value}>{value}</option>)}</select></label>)}
        </aside>
      </div>
      <dl className="lens-readouts">
        {protein?<><div><dt>Protein form</dt><dd>{setup.precursor?'Proinsulin':'Mature insulin'}</dd></div>
          <div><dt>C-peptide</dt><dd>{setup.precursor?'Present':'Absent'}</dd></div></>
          :<><div><dt>Sample</dt><dd>{setup.sample}</dd></div><div><dt>Probe</dt><dd>{setup.probe}</dd></div>
            <div><dt>Signal in model</dt><dd>{signal?'Match':'No match'}</dd></div></>}
      </dl>
    </section>
  );
}

function BiotechApplicationLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(APPLICATION_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · BIOTECHNOLOGY AND ITS APPLICATIONS</span>
        <h1>Recombinant Insulin and Diagnostic Tests</h1>
        <p>Explore the structure of one therapeutic protein and how a specific probe can detect a marker.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Biotechnology can supply a protein or detect a marker</h2>
        <ul><li>Recombinant human insulin is an example of a therapeutic protein.</li>
          <li>Mature insulin contains A and B chains connected by disulfide bridges. The C-peptide belongs to the precursor.</li>
          <li>A diagnostic test can use specific binding to detect a marker. The signal is one piece of evidence about the sample.</li></ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Biotechnology and Its Applications ↗</a>
      </section>}
      {section==='Visualize' && <BiotechVisual />}
      {section==='Experiment' && <BiotechExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const INTERACTIONS_LAB='class-12-lebo1-population-interactions';
const INTERACTIONS_CAMERA={yaw:-.37,pitch:.45};
const INTERACTIONS_START={kind:0,stock:8,run:false};
const POPULATION_PAIRS=[
  {name:'Mutualism',a:'Flowering plant',b:'Pollinator',effect:['Benefits','Benefits'],note:'Pollination benefits the plant. Nectar gives food to the pollinator.'},
  {name:'Competition',a:'Seed-eater A',b:'Seed-eater B',effect:['Cost','Cost'],note:'Both must share the same limited food.'},
  {name:'Predation',a:'Predator',b:'Prey',effect:['Benefits','Cost'],note:'The predator obtains food, and the prey is harmed.'},
];

function sharedResource(stock) {
  return {alone:Math.min(6,stock),together:Math.min(6,stock/2)};
}

function InteractionVisual() {
  const [kind,setKind]=useState(0);
  const pair=POPULATION_PAIRS[kind];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Describe the effect on both species</h2>
      <p>Compare benefits and costs from the point of view of each participant.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Population interaction examples">
        {POPULATION_PAIRS.map(({name},index)=><button key={name} type="button" aria-pressed={kind===index}
          onClick={()=>setKind(index)}>{name}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="inheritance-outcomes">
          {[pair.a,pair.b].map((name,index)=><div key={name} data-dwarf={pair.effect[index]==='Cost'}>
            <strong>{pair.effect[index]==='Cost'?'−':'+'}</strong><span>{name}</span><span>{pair.effect[index]}</span></div>)}
        </div>
        <div className="interference-explanation" role="status"><strong>{pair.name}</strong><p>{pair.note}</p></div>
      </div>
    </section>
  );
}

function drawInteractions(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/164,height/110);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.51+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function line(points,color,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=color;
    context.lineWidth=weight;
    context.stroke();
  }
  function mark(point,color,radius) {
    context.beginPath();context.arc(...project(point),radius,0,Math.PI*2);context.fillStyle=color;context.fill();
  }
  function label(message,point,color='#dfedff') {
    context.fillStyle=color;context.font='600 12px system-ui';context.textAlign='center';context.fillText(message,...project(point));
  }
  const pair=POPULATION_PAIRS[setup.kind];
  for(const [x,name,color] of [[-42,pair.a,'#92e4bd'],[42,pair.b,'#a8c9ff']]){
    line([[x-22,-14,-17],[x+22,-14,-17],[x+22,-14,17],[x-22,-14,17]],'#6084a4',1,'#293e55');
    for(const dx of [-10,0,10])mark([x+dx,0,dx*.7],5.6,color);
    label(name,[x,13,0],color);
  }
  if(setup.kind===1){
    const {together}=sharedResource(setup.stock);
    for(let index=0;index<setup.stock;index++){
      const served=setup.run && index<together*2;
      const x=served?(index%2===0?-42:42):0;
      mark([x+(index%4-1.5)*4,-8,11+Math.floor(index/4)*3],3.1,'#ffcf88');
    }
    label('Shared seed tokens',[0,12,0],'#ffcf88');
  }else if(setup.run){
    const arrows=setup.kind===0?[[-18,18,4],[18,-18,-4]]:[[18,-18,0]];
    for(const [from,to,z] of arrows){
      line([[from,1,z],[to,1,z]],'#ffcf88',2.3);
      const tip=to-Math.sign(to-from)*5;
      line([[tip,4,z],[to,1,z],[tip,-2,z]],'#ffcf88',1.6);
    }
  }
}

function InteractionExperiment({setup,update}) {
  const pair=POPULATION_PAIRS[setup.kind];
  const {alone,together}=sharedResource(setup.stock);
  const result=setup.kind===1 && setup.run && together===alone?['Needs met','Needs met']:pair.effect;
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Test what changes when two species interact</h2>
        <p>Run the food-sharing model with 8 seeds, then with 16. Compare each species’ share with what it could gather alone. Switch the interaction to compare the direction of the effect.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={INTERACTIONS_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
            label={`Rotatable teaching model for ${pair.name.toLowerCase()}`}
            draw={(context,width,height,view)=>drawInteractions(context,width,height,view,setup)} />
          <p className="lens-optics-note">Markers represent participants and resources in an illustrative model.</p>
        </div>
        <aside className="lens-controls" aria-label="Population interaction controls">
          <div className="lens-controls-header"><h2>Interaction controls</h2></div>
          <div className="lens-actions photo-motion" role="group" aria-label="Choose a scenario">
            {POPULATION_PAIRS.map(({name},kind)=><button key={name} type="button" aria-pressed={setup.kind===kind}
              onClick={()=>update(state=>({...state,kind,run:false}))}>{name}</button>)}
          </div>
          {setup.kind===1 && <LensSlider label="Available seed tokens" value={setup.stock} min={2} max={16} step={2} unit=""
            onChange={stock=>update(state=>({...state,stock,run:false}))} />}
          <div className="lens-actions photo-motion"><button type="button" onClick={()=>update(state=>({...state,run:!state.run}))}>
            {setup.run?'Reset interaction':'Run interaction'}</button></div>
          {setup.kind===1 && <p className="lens-optics-note">Each species can use at most six tokens. The model divides shared food equally.</p>}
        </aside>
      </div>
      <dl className="lens-readouts">
        {[pair.a,pair.b].map((name,index)=><div key={name}><dt>{name}</dt><dd>{setup.run?result[index]:'—'}</dd></div>)}
        {setup.kind===1 && <div><dt>Food per species (alone → together)</dt><dd>{setup.run?`${alone} → ${together} tokens`:'—'}</dd></div>}
      </dl>
    </section>
  );
}

function InteractionLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(INTERACTIONS_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · ORGANISMS AND POPULATIONS</span>
        <h1>Population Interactions</h1>
        <p>Compare what each species gains or loses in three different ecological interactions.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Interactions can be beneficial or costly to either species</h2>
        <ul><li>In mutualism, both species benefit.</li><li>In competition, a shared constraint can reduce both species’ success.</li>
          <li>In predation, one species benefits while its prey is harmed.</li></ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Organisms and Populations ↗</a>
      </section>}
      {section==='Visualize' && <InteractionVisual />}
      {section==='Experiment' && <InteractionExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const TROPHIC_LAB='class-12-lebo1-energy-through-trophic-levels';
const TROPHIC_CAMERA={yaw:-.48,pitch:.38};
const TROPHIC_START={initial:1000,efficiency:10,level:2};
const TROPHIC_NAMES=['Producers','Primary consumers','Secondary consumers','Tertiary consumers','Quaternary consumers'];
const TROPHIC_COLORS=['#8bdcb0','#8ad8f7','#b7b0f6','#e2b0d9','#ffd095'];

function trophicEnergy(initial,efficiency,transfers) {
  return initial*(efficiency/100)**transfers;
}

function TrophicVisual() {
  const [transfers,setTransfers]=useState(1);
  const first=trophicEnergy(1000,10,transfers-1);
  const next=trophicEnergy(1000,10,transfers);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Ten per cent applies to each step</h2>
      <p>Follow one transfer at a time. Each step starts with the energy available at the level immediately below it.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Transfer example">
        {[1,2,3].map(step=><button key={step} type="button" aria-pressed={transfers===step} onClick={()=>setTransfers(step)}>
          Transfer {step}
        </button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <figure className="kinetics-particles trophic-dots"><div aria-hidden="true">
          {Array.from({length:10},(_,index)=><i key={index} data-reactant={index===0} />)}
        </div><figcaption>Gold = transferred onward. Blue = stays outside the next trophic level.</figcaption></figure>
        <div className="interference-explanation" role="status">
          <strong>{first.toFixed(0)} → {next.toFixed(0)} energy units</strong>
          <p>Only one tenth of the energy at {TROPHIC_NAMES[transfers-1].toLowerCase()} is available to {TROPHIC_NAMES[transfers].toLowerCase()} in this example.</p>
        </div>
      </div>
    </section>
  );
}

function drawTrophicPyramid(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/170,height/104);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.5+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function face(points,stroke,fill) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.closePath();
    context.fillStyle=fill;
    context.fill();
    context.strokeStyle=stroke;
    context.lineWidth=1.4;
    context.stroke();
  }
  for(let level=0;level<TROPHIC_NAMES.length;level++) {
    const base=-34+level*14;
    const top=base+9;
    const fraction=trophicEnergy(1,setup.efficiency,level);
    const size=8+45*fraction**.32;
    const span=size*.50;
    const color=TROPHIC_COLORS[level];
    const edge=level===setup.level?'#fff0ca':color;
    face([[-size,base,span],[-size,top,span],[size,top,span],[size,base,span]],edge,color+'63');
    face([[-size,top,-span],[-size,top,span],[size,top,span],[size,top,-span]],edge,color+'9c');
    const x=sin<0?size:-size;
    face([[x,base,-span],[x,top,-span],[x,top,span],[x,base,span]],edge,color+'46');
    context.fillStyle='#e7f1ff';
    context.textAlign='left';
    context.font='600 11px system-ui';
    context.fillText(level===0?'1 · Producers':`${level+1} · Consumers`,...project([size+5,base+4,span]));
  }
}

function TrophicExperiment({setup,update}) {
  const set=(key,value)=>update(state=>({...state,[key]:value}));
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Change how much energy is transferred</h2>
        <p>Start at 10%. Compare the first and third transfers. Increase the efficiency and check how the energy at the top changes.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={TROPHIC_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label="Rotatable five-level energy pyramid"
            draw={(context,width,height,view)=>drawTrophicPyramid(context,width,height,view,setup)} />
          <p className="lens-optics-note">Tier widths use a compressed scale. The table gives the actual model values in energy units.</p>
          <div className="photo-table"><table><caption>Energy at each level</caption>
            <thead><tr><th scope="col">Trophic level</th><th scope="col">Available energy</th><th scope="col">Energy not transferred from below</th></tr></thead>
            <tbody>{TROPHIC_NAMES.map((name,index)=>{
              const energy=trophicEnergy(setup.initial,setup.efficiency,index);
              return <tr key={name}><th scope="row">{name}</th><td>{energy.toFixed(3)}</td>
                <td>{index===0?'—':(trophicEnergy(setup.initial,setup.efficiency,index-1)-energy).toFixed(3)}</td></tr>;
            })}</tbody>
          </table></div>
        </div>
        <aside className="lens-controls" aria-label="Energy pyramid controls">
          <div className="lens-controls-header"><h2>Energy controls</h2><button type="button" onClick={()=>update(TROPHIC_START)}>Reset</button></div>
          <LensSlider label="Producer energy" value={setup.initial} min={1000} max={10000} step={500} unit="units" onChange={value=>set('initial',value)} />
          <LensSlider label="Transfer efficiency" value={setup.efficiency} min={5} max={30} step={1} unit="%" onChange={value=>set('efficiency',value)} />
          <LensSlider label="Highlighted level" value={setup.level+1} min={1} max={5} step={1} unit="" onChange={value=>set('level',value-1)} />
          <p className="lens-optics-note">The model uses the same transfer efficiency for every step. Actual efficiencies vary.</p>
        </aside>
      </div>
      <dl className="lens-readouts"><div><dt>Highlighted tier</dt><dd>{TROPHIC_NAMES[setup.level]}</dd></div>
        <div><dt>Energy available</dt><dd>{trophicEnergy(setup.initial,setup.efficiency,setup.level).toFixed(3)} units</dd></div></dl>
    </section>
  );
}

function TrophicLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(TROPHIC_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · ECOSYSTEM</span>
        <h1>Energy Through Trophic Levels</h1>
        <p>Follow energy up a food chain and see why less is available at each step.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>Energy available decreases through a food chain</h2>
        <ul><li>Producers form the base of an energy pyramid.</li>
          <li>The 10% example transfers one tenth of the energy from one level to the next.</li>
          <li>Energy that does not reach the next level includes energy used in metabolism, dissipated as heat, or left in uneaten material.</li></ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Ecosystem, Energy Flow ↗</a>
      </section>}
      {section==='Visualize' && <TrophicVisual />}
      {section==='Experiment' && <TrophicExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


const CONSERVATION_LAB='class-12-lebo1-conservation-strategies';
const CONSERVATION_CAMERA={yaw:-.38,pitch:.57};
const LANDSCAPE_PATCHES=[
  {name:'North woodland',initial:3,x:-39,z:-14},
  {name:'Stream edge',initial:2,x:0,z:13},
  {name:'Meadow',initial:4,x:39,z:-12},
];
const CONSERVATION_START={groups:[false,false,false],bank:false,disturbed:false};

function conservationResult({groups,bank,disturbed}) {
  const counts=LANDSCAPE_PATCHES.map(({initial},index)=>!disturbed||groups[index]?initial:0);
  return {counts,total:counts.reduce((sum,count)=>sum+count,0),banked:bank};
}

function ConservationVisual() {
  const [inSitu,setInSitu]=useState(true);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Where is biodiversity being protected?</h2>
      <p>Compare keeping plants in their native habitat with keeping a seed collection elsewhere.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Conservation approach">
        <button type="button" aria-pressed={inSitu} onClick={()=>setInSitu(true)}>In situ</button>
        <button type="button" aria-pressed={!inSitu} onClick={()=>setInSitu(false)}>Ex situ</button>
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><span data-active={inSitu}>Native habitat · plant population and its ecosystem</span>
          <span data-active={!inSitu}>Off-site seed bank · stored seeds</span></div>
        <div className="interference-explanation" role="status"><strong>{inSitu?'Protect the habitat':'Preserve material outside the habitat'}</strong>
          <p>{inSitu?'In situ conservation protects species in the places they naturally live.'
            :'A seed bank preserves plant material elsewhere. Retaining seeds can support later recovery where suitable habitat is available.'}</p></div>
      </div>
    </section>
  );
}

function drawConservation(context,width,height,view,setup,result) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/164,height/122);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.52+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function shape(points,stroke,fill,weight=1) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);
      else context.lineTo(x,y);
    });
    context.closePath();
    context.fillStyle=fill;
    context.fill();
    context.strokeStyle=stroke;
    context.lineWidth=weight;
    context.stroke();
  }
  function label(text,point,color) {
    context.fillStyle=color;
    context.font='600 12px system-ui';
    context.textAlign='center';
    context.fillText(text,...project(point));
  }
  const square=(x,y,z,half)=>[[x-half,y,z-half],[x+half,y,z-half],[x+half,y,z+half],[x-half,y,z+half]];
  for(const [index,{name,x,z}] of LANDSCAPE_PATCHES.entries()){
    const intact=result.counts[index]>0;
    const edge=setup.groups[index]?'#ffcf88':'#80a496';
    shape(square(x,-15,z,17),edge,intact?'#36594d':'#65525d',setup.groups[index]?2.4:1);
    for(let tree=0;tree<result.counts[index];tree++){
      const dx=x+(tree%2===0?-5:5),dz=z+(tree<2?-6:6);
      shape([[dx-4,-13,dz],[dx,1,dz],[dx+4,-13,dz]],'#a5e4a2','#79ac78');
    }
    label(name,[x,8,z],intact?'#d8f6d9':'#f4c5bc');
  }
  shape(square(0,-13,-39,13),'#97bbde','#365174');
  label(setup.bank?'Seed bank · stored':'Seed bank · empty',[0,5,-39],'#cde4ff');
  if(setup.bank)for(const x of [-6,0,6]){
    context.beginPath();context.arc(...project([x,-10,-39]),2.7,0,2*Math.PI);
    context.fillStyle='#ffd58e';context.fill();
  }
}

function ConservationExperiment({setup,update}) {
  const result=conservationResult(setup);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare habitat protection and seed storage</h2>
        <p>Protect a patch and collect seeds. Apply the same model disturbance to the landscape, then check which plants remain in place and whether seeds are still stored.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={CONSERVATION_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
            label={`Rotatable landscape model with ${result.total} plants remaining across three patches`}
            draw={(context,width,height,view)=>drawConservation(context,width,height,view,setup,result)} />
          <p className="lens-optics-note">Gold borders mark protected patches. Trees represent individuals of one imaginary plant species.</p>
        </div>
        <aside className="lens-controls" aria-label="Conservation scenario controls">
          <div className="lens-controls-header"><h2>Landscape controls</h2><button type="button" onClick={()=>update(CONSERVATION_START)}>Reset</button></div>
          {LANDSCAPE_PATCHES.map(({name},index)=><label className="binding-toggle" key={name}>
            <input type="checkbox" checked={setup.groups[index]} onChange={event=>{
              const enabled=event.target.checked;update(state=>({...state,groups:state.groups.map((value,slot)=>slot===index?enabled:value),disturbed:false}));
            }} /> Protect {name.toLowerCase()}
          </label>)}
          <label className="binding-toggle"><input type="checkbox" checked={setup.bank} onChange={event=>{
            const bank=event.target.checked;update(state=>({...state,bank,disturbed:false}));
          }} /> Store a seed collection off-site</label>
          <div className="lens-actions photo-motion"><button type="button" onClick={()=>update(state=>({...state,disturbed:!state.disturbed}))}>
            {setup.disturbed?'Reset disturbance':'Apply habitat loss'}</button></div>
        </aside>
      </div>
      <dl className="lens-readouts">
        <div><dt>Plants remaining in habitat</dt><dd>{result.total} of 9</dd></div>
        <div><dt>Off-site seed collection</dt><dd>{result.banked?'Stored':'None'}</dd></div>
        <div><dt>Landscape state</dt><dd>{setup.disturbed?'After model habitat loss':'Before habitat loss'}</dd></div>
      </dl>
      <p className="lens-optics-note">The scenario removes plants in unprotected patches. This rule illustrates the difference between conservation approaches and is not a real forecast.</p>
    </section>
  );
}

function ConservationLab({lab}) {
  const [section,setSection]=useState('Visualize');
  const [setup,update]=useState(CONSERVATION_START);
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 BIOLOGY · BIODIVERSITY AND CONSERVATION</span>
        <h1>Conservation Strategies</h1>
        <p>Compare plants protected inside a habitat with seeds preserved outside it.</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        <h2>In situ and ex situ protect biodiversity in different places</h2>
        <ul><li>In situ conservation protects species in native ecosystems. Protected areas can conserve both species and habitat.</li>
          <li>Ex situ conservation preserves organisms or biological material outside natural habitats. Seed banks are one example.</li>
          <li>The approaches can complement one another. A stored seed collection is different from protecting the ecosystem where plants live.</li></ul>
        <a href={lab.source} target="_blank" rel="noreferrer">NCERT Biology · Biodiversity and Conservation ↗</a>
      </section>}
      {section==='Visualize' && <ConservationVisual />}
      {section==='Experiment' && <ConservationExperiment setup={setup} update={update} />}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}


function TopicLabShell({lab,category,title,intro,summary,visual,experiment}) {
  const [section,setSection]=useState('Visualize');
  return (
    <article className="lens-lab">
      <header className="lab-heading"><div>
        <span className="tag">CLASS 12 {lab.subject.toUpperCase()} · {category.toUpperCase()}</span>
        <h1>{title??lab.name}</h1><p>{intro}</p>
      </div></header>
      <nav className="lab-tabs" aria-label="Topic sections">
        {sections.map(label=><button type="button" key={label} aria-pressed={section===label}
          className={`lab-tab ${section===label?'active':''}`} onClick={()=>setSection(label)}>{label}</button>)}
      </nav>
      {section==='Summary' && <section className="lens-summary" aria-label="Summary">
        {summary}<a href={lab.source} target="_blank" rel="noreferrer">Open NCERT chapter ↗</a>
      </section>}
      {section==='Visualize' && visual}
      {section==='Experiment' && experiment}
      {section==='Practice' && <PracticePlaceholder />}
    </article>
  );
}

const EQUIVALENCE_LAB='class-12-lemh1-equivalence-relations';
const RELATION_AXES=[1,2,3,4];
const RELATION_CAMERA={yaw:-.35,pitch:.58};

function relationMask(predicate) {
  return RELATION_AXES.reduce((mask,a,i)=>RELATION_AXES.reduce((state,b,j)=>
    predicate(a,b)?state|(1<<(4*i+j)):state,mask),0);
}
const relationContains=(mask,a,b)=>Boolean(mask & (1<<(4*(a-1)+b-1)));

function relationProperties(mask) {
  let reflexive=null,symmetric=null,transitive=null;
  for(const a of RELATION_AXES){
    if(!reflexive && !relationContains(mask,a,a))reflexive=[a,a];
    for(const b of RELATION_AXES){
      if(!relationContains(mask,a,b))continue;
      if(!symmetric && !relationContains(mask,b,a))symmetric=[a,b];
      for(const c of RELATION_AXES){
        if(!transitive && relationContains(mask,b,c) && !relationContains(mask,a,c))transitive=[a,b,c];
      }
    }
  }
  return {reflexive,symmetric,transitive};
}

const RELATION_CASES=[
  {label:'Reflexive',links:'a → a',note:'Every element must be related to itself. On the grid, every diagonal cell must be on.'},
  {label:'Symmetric',links:'a → b and b → a',note:'Every arrow must have a reverse arrow. On the grid, pairs reflect across the diagonal.'},
  {label:'Transitive',links:'a → b → c implies a → c',note:'Whenever two arrows join into a chain, the direct link from start to end must also be present.'},
];

function RelationVisual() {
  const [index,setIndex]=useState(0);
  const sample=RELATION_CASES[index];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Three tests define an equivalence relation</h2>
      <p>Pick a property and see which links it requires.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Relation property">
        {RELATION_CASES.map(({label},slot)=><button type="button" key={label} aria-pressed={slot===index}
          onClick={()=>setIndex(slot)}>{label}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><strong className="functional-formula">{sample.links}</strong></div>
        <div className="interference-explanation" role="status"><p>{sample.note}</p></div>
      </div>
    </section>
  );
}

function drawRelationGrid(context,width,height,view,mask) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/155,height/115);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.53+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function face(points,stroke,fill) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);else context.lineTo(x,y);
    });
    context.closePath();context.fillStyle=fill;context.fill();context.strokeStyle=stroke;context.stroke();
  }
  function label(value,point,color='#dcefff') {
    context.fillStyle=color;context.font='700 12px system-ui';context.textAlign='center';context.fillText(String(value),...project(point));
  }
  for(const a of RELATION_AXES)for(const b of RELATION_AXES){
    const x=(b-2.5)*23,z=(a-2.5)*20;
    const active=relationContains(mask,a,b);
    const top=active?4:-9;
    const stroke=a===b?'#ffd194':'#7299bc';
    face([[x-9,-9,z+8],[x-9,top,z+8],[x+9,top,z+8],[x+9,-9,z+8]],stroke,'#39586c');
    face([[x-9,top,z-8],[x+9,top,z-8],[x+9,top,z+8],[x-9,top,z+8]],stroke,active?'#367b89':'#1b2f47');
    if(active)label('●',[x,top+2,z],'#b9f3d0');
  }
  RELATION_AXES.forEach(value=>{
    label(value,[(value-2.5)*23,-5,-49]);
    label(value,[-52,-5,(value-2.5)*20]);
  });
}

function RelationExperiment({mask,setMask}) {
  const {reflexive,symmetric,transitive}=relationProperties(mask);
  const missing=[
    reflexive?`(${reflexive[0]}, ${reflexive[1]}) is absent.`:'Every diagonal pair is present.',
    symmetric?`(${symmetric[0]}, ${symmetric[1]}) is present but its reverse is absent.`:'Each pair has its reverse.',
    transitive?`(${transitive[0]}, ${transitive[1]}) and (${transitive[1]}, ${transitive[2]}) are present, but (${transitive[0]}, ${transitive[2]}) is absent.`
      :'Every two-link chain has its shortcut.',
  ];
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Build or break an equivalence relation</h2>
        <p>Load the same-parity relation. Remove a pair and inspect the counterexample. Add it back to restore the property.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={RELATION_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view" label="Rotatable relation matrix on the set 1, 2, 3, 4"
            draw={(context,width,height,view)=>drawRelationGrid(context,width,height,view,mask)} />
          <p className="lens-optics-note">Raised tiles are pairs in the relation. Gold outlines its diagonal.</p>
        </div>
        <aside className="lens-controls" aria-label="Edit the relation">
          <div className="lens-controls-header"><h2>Toggle ordered pairs</h2></div>
          <div className="relation-buttons">
            <span /><span>1</span><span>2</span><span>3</span><span>4</span>
            {RELATION_AXES.flatMap(a=>[<span key={`row-${a}`}>{a}</span>,...RELATION_AXES.map(b=>
              <button type="button" key={`${a}-${b}`} aria-label={`Pair ${a}, ${b}`} aria-pressed={relationContains(mask,a,b)}
                onClick={()=>setMask(value=>value^(1<<(4*(a-1)+b-1)))}>{relationContains(mask,a,b)?'●':'·'}</button>)])}
          </div>
          <div className="lens-actions photo-motion">
            <button type="button" onClick={()=>setMask(relationMask((a,b)=>a%2===b%2))}>Same parity</button>
            <button type="button" onClick={()=>setMask(relationMask((a,b)=>a===b))}>Identity</button>
            <button type="button" onClick={()=>setMask(0)}>Clear</button>
          </div>
        </aside>
      </div>
      <div className="relation-results" role="status">
        <strong>{!reflexive&&!symmetric&&!transitive?'Equivalence relation':'Some properties fail'}</strong>
        <ul>{missing.map((note,index)=><li key={note}><strong>{RELATION_CASES[index].label}</strong> {note}</li>)}</ul>
      </div>
    </section>
  );
}

function RelationLab({lab}) {
  const [mask,setMask]=useState(()=>relationMask((a,b)=>a%2===b%2));
  return <TopicLabShell lab={lab} category="Relations and Functions"
    intro="Edit pairs in a relation and see exactly which equivalence property changes."
    summary={<><h2>Equivalence requires reflexivity, symmetry and transitivity</h2>
      <ul><li>Reflexivity requires (a,a) for every a in the set.</li>
        <li>Symmetry requires (b,a) whenever (a,b) is present.</li>
        <li>Transitivity requires (a,c) whenever both (a,b) and (b,c) are present.</li></ul></>}
    visual={<RelationVisual />} experiment={<RelationExperiment mask={mask} setMask={setMask} />} />;
}


const MAPPING_LAB='class-12-lemh1-one-to-one-and-onto-mappings';
const MAPPING_CAMERA={yaw:-.37,pitch:.51};
const MAPPING_LABELS=['a','b','c','d'];
const MAPPING_START={arrows:[0,1,2],targets:3};

function mappingProperties(arrows,targets) {
  const hits=Array.from({length:targets},(_,index)=>arrows.filter(value=>value===index).length);
  return {hits,oneToOne:hits.every(count=>count<=1),onto:hits.every(count=>count>=1)};
}

function MappingVisual() {
  const [caseIndex,setCase]=useState(0);
  const samples=[
    {name:'One-to-one only',arrows:[0,1],targets:3},
    {name:'Onto only',arrows:[0,1,0],targets:2},
    {name:'Both',arrows:[0,1],targets:2},
    {name:'Neither',arrows:[0,0],targets:2},
  ];
  const sample=samples[caseIndex];
  const {hits,oneToOne,onto}=mappingProperties(sample.arrows,sample.targets);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Look for collisions and empty targets</h2>
      <p>One-to-one asks whether two inputs share an output. Onto asks whether every target has an incoming arrow.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Mapping cases">
        {samples.map(({name},index)=><button type="button" key={name} aria-pressed={caseIndex===index} onClick={()=>setCase(index)}>{name}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow">
          {hits.map((count,index)=><span key={index} data-active={count!==1}>{MAPPING_LABELS[index]} receives {count} {count===1?'arrow':'arrows'}</span>)}
        </div>
        <div className="interference-explanation" role="status">
          <p>{oneToOne?'No two inputs share an output.':'At least one output has multiple inputs.'}</p>
          <p>{onto?'Every codomain value is reached.':'At least one codomain value is unused.'}</p>
        </div>
      </div>
    </section>
  );
}

function drawMapping(context,width,height,view,setup) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/165,height/105);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.52+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  const place=(index,length,side)=>[side*46,(length-1-index*2)*10,index*5-7.5];
  const {arrows,targets}=setup;
  const {hits}=mappingProperties(arrows,targets);
  function point(position,label,color) {
    const [x,y]=project(position);
    context.beginPath();context.arc(x,y,10,0,Math.PI*2);context.fillStyle=color;context.fill();
    context.fillStyle='#142339';context.font='800 12px system-ui';context.textAlign='center';context.fillText(label,x,y+4);
  }
  for(const [input,output] of arrows.entries()){
    const [x,y]=project(place(input,arrows.length,-1));
    const [endX,endY]=project(place(output,targets,1));
    const heading=Math.atan2(endY-y,endX-x);
    const tip=[endX-13*Math.cos(heading),endY-13*Math.sin(heading)];
    context.beginPath();context.moveTo(x,y);context.lineTo(...tip);
    for(const angle of [heading+2.65,heading-2.65]){
      context.moveTo(...tip);context.lineTo(tip[0]+8*Math.cos(angle),tip[1]+8*Math.sin(angle));
    }
    context.strokeStyle=hits[output]>1?'#ffcf88':'#91deee';context.lineWidth=2;context.stroke();
  }
  arrows.forEach((_,index)=>point(place(index,arrows.length,-1),String(index+1),'#a1ddff'));
  hits.forEach((count,index)=>point(place(index,targets,1),MAPPING_LABELS[index],
    count===0?'#c3cbdb':count===1?'#a9e8b3':'#ffcf88'));
}

function MappingExperiment({setup,update}) {
  const {arrows,targets}=setup;
  const {hits,oneToOne,onto}=mappingProperties(arrows,targets);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Make a collision, then remove it</h2>
        <p>Send two inputs to the same output. Check the two properties. Then change the number of targets and see whether you can reach them all.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MAPPING_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label="Rotatable arrow diagram from numbered inputs to lettered targets"
            draw={(context,width,height,view)=>drawMapping(context,width,height,view,setup)} />
          <p className="lens-optics-note">Amber marks a shared target. Grey marks an unused target.</p>
        </div>
        <aside className="lens-controls" aria-label="Mapping controls">
          <div className="lens-controls-header"><h2>Mapping controls</h2><button type="button" onClick={()=>update(MAPPING_START)}>Reset</button></div>
          <LensSlider label="Inputs" value={arrows.length} min={2} max={4} step={1} unit=""
            onChange={value=>update(state=>({...state,arrows:Array.from({length:value},(_,index)=>state.arrows[index]??0)}))} />
          <LensSlider label="Targets" value={targets} min={2} max={4} step={1} unit=""
            onChange={value=>update(state=>({...state,targets:value,arrows:state.arrows.map(arrow=>Math.min(arrow,value-1))}))} />
          {arrows.map((output,index)=><label className="photo-metal" key={index}><span>Input {index+1} maps to</span>
            <select value={output} onChange={event=>{
              const target=Number(event.target.value);
              update(state=>({...state,arrows:state.arrows.map((arrow,slot)=>slot===index?target:arrow)}));
            }}>{MAPPING_LABELS.slice(0,targets).map((label,slot)=><option value={slot} key={label}>{label}</option>)}</select>
          </label>)}
        </aside>
      </div>
      <dl className="lens-readouts"><div><dt>One-to-one</dt><dd>{oneToOne?'Yes':'No'}</dd></div>
        <div><dt>Onto</dt><dd>{onto?'Yes':'No'}</dd></div>
        <div><dt>Unused targets</dt><dd>{hits.flatMap((count,index)=>count===0?[MAPPING_LABELS[index]]:[]).join(', ')||'None'}</dd></div></dl>
    </section>
  );
}

function MappingLab({lab}) {
  const [setup,update]=useState(MAPPING_START);
  return <TopicLabShell lab={lab} category="Relations and Functions" intro="Move arrows between two sets and see which mapping properties survive."
    summary={<><h2>One-to-one and onto test different things</h2><ul>
      <li>One-to-one means distinct inputs have distinct images.</li><li>Onto means every value in the codomain is the image of some input.</li>
      <li>A bijection is both one-to-one and onto.</li></ul></>}
    visual={<MappingVisual />} experiment={<MappingExperiment setup={setup} update={update} />} />;
}


const ARCSIN_LAB='class-12-lemh1-principal-values-of-inverse-sine';
const ARCSIN_CAMERA={yaw:-.32,pitch:.3};
const DEGREES=Math.PI/180;
const ARCSIN_EXAMPLES=[30,150,210,330];

function principalSine(angle) {
  const sine=Math.sin(angle*DEGREES);
  return {sine:Math.abs(sine)<1e-12?0:sine,principal:Math.round(Math.asin(sine)/DEGREES*1e6)/1e6};
}

function ArcsinVisual() {
  const [angle,setAngle]=useState(150);
  const {sine,principal}=principalSine(angle);
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Different angles can have the same sine</h2>
      <p>Compare four angles. The inverse sine always selects an angle between −90° and +90°.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Input angles">
        {ARCSIN_EXAMPLES.map(value=><button key={value} type="button" aria-pressed={angle===value} onClick={()=>setAngle(value)}>{value}°</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><span>Input angle · {angle}°</span>
          <span data-active="true">Sine height · {sine.toFixed(2)}</span><span>Principal angle · {principal}°</span></div>
        <div className="interference-explanation" role="status"><strong>arcsin(sin {angle}°) = {principal}°</strong>
          <p>The principal angle has the same sine height as the input angle. It lies in the selected range.</p></div>
      </div>
    </section>
  );
}

function drawArcsinCircle(context,width,height,view,angle) {
  context.clearRect(0,0,width,height);
  const radius=Math.min(width,height)*.32;
  const c=Math.cos(view.yaw),s=Math.sin(view.yaw);
  const project=([x,y,z=0])=>[width*.5+radius*(x*c+z*s),height*.52+radius*((z*c-x*s)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function trace(points,color,weight=1,fill=null) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=color;context.lineWidth=weight;context.stroke();
  }
  function label(text,point,color) {
    context.font='600 12px system-ui';context.textAlign='center';context.fillStyle=color;context.fillText(text,...project(point));
  }
  const unit=theta=>[Math.cos(theta),Math.sin(theta),0];
  const circle=Array.from({length:121},(_,index)=>unit(index/120*2*Math.PI));
  const range=Array.from({length:61},(_,index)=>unit((index/60-.5)*Math.PI));
  trace(circle,'#7494b8',1.3,'#263f5e52');
  trace(range,'#aaf5b8',3);
  trace([[-1.18,0],[1.18,0]],'#849bb3');
  trace([[0,-1.18],[0,1.18]],'#849bb3');
  const {sine,principal}=principalSine(angle);
  const input=unit(angle*DEGREES);
  const output=unit(principal*DEGREES);
  context.setLineDash([5,4]);trace([[-1.15,sine],[1.15,sine]],'#8ee9fa',1.3);context.setLineDash([]);
  trace([[0,0,.018],[input[0],input[1],.018]],'#ffcf88',3.8);
  trace([[0,0,-.018],[output[0],output[1],-.018]],'#aaf5b8',2);
  for(const [point,color] of [[input,'#ffcf88'],[output,'#aaf5b8']]){
    context.beginPath();context.arc(...project(point),4.2,0,Math.PI*2);context.fillStyle=color;context.fill();
  }
  label('+90°',[0,1.13],'#bdf5c2');
  label('−90°',[0,-1.16],'#bdf5c2');
}

function ArcsinExperiment({angle,setAngle}) {
  const {sine,principal}=principalSine(angle);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Find where two angles share a height</h2>
        <p>Set the input to 30° and 150°. Check the horizontal line and the returned angle. Try the same comparison below the x-axis.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={ARCSIN_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label={`Rotatable unit circle showing input angle ${angle} and principal angle ${principal} degrees`}
            draw={(context,width,height,view)=>drawArcsinCircle(context,width,height,view,angle)} />
          <p className="lens-optics-note">Gold = input. Green = principal angle and allowed semicircle. Cyan = shared sine height. The two radii overlap when the angles agree.</p>
        </div>
        <aside className="lens-controls" aria-label="Unit circle controls">
          <div className="lens-controls-header"><h2>Angle controls</h2></div>
          <LensSlider label="Input angle" value={angle} min={-180} max={360} step={1} unit="°" onChange={setAngle} />
          <div className="lens-actions photo-motion" role="group" aria-label="Jump to an example">
            {ARCSIN_EXAMPLES.map(value=><button type="button" key={value} aria-pressed={angle===value} onClick={()=>setAngle(value)}>{value}°</button>)}
          </div>
        </aside>
      </div>
      <dl className="lens-readouts"><div><dt>Input angle</dt><dd>{angle}°</dd></div>
        <div><dt>Sine height</dt><dd>{sine.toFixed(3)}</dd></div><div><dt>Principal value</dt><dd>{principal}°</dd></div></dl>
    </section>
  );
}

function ArcsinLab({lab}) {
  const [angle,setAngle]=useState(150);
  return <TopicLabShell lab={lab} category="Inverse Trigonometric Functions"
    intro="Compare any input angle with the principal angle that has the same sine."
    summary={<><h2>Inverse sine uses a restricted range</h2><ul>
      <li>arcsin takes a number in [−1, 1] and returns an angle in [−π/2, π/2].</li>
      <li>Sine is one-to-one on that angle interval. Restricting it there makes an inverse possible.</li>
      <li>arcsin(sin θ) returns the unique angle in the principal range whose sine equals sin θ.</li></ul></>}
    visual={<ArcsinVisual />} experiment={<ArcsinExperiment angle={angle} setAngle={setAngle} />} />;
}


const MATRIX_LAB='class-12-lemh1-matrix-multiplication';
const MATRIX_START={m:2,n:3,p:2,k:3,row:0,col:0,
  a:[[1,2,3],[0,-1,2],[2,1,0]],b:[[1,0],[2,1],[1,-1]].map(row=>[...row,0])};

function productMatrix({m,n,p,k,a,b}) {
  if(n!==k)return null;
  return Array.from({length:m},(_,row)=>Array.from({length:p},(_,col)=>
    a[row].slice(0,n).reduce((sum,value,index)=>sum+value*b[index][col],0)));
}

function MatrixVisual() {
  const [term,setTerm]=useState(0);
  const terms=['1 × 1','2 × 2','3 × 1'];
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>Multiply a row by a column, then add</h2>
      <p>Use the row (1, 2, 3) and the column (1, 2, 1). Inspect each matching position.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Matching positions">
        {terms.map((value,index)=><button key={value} type="button" aria-pressed={term===index} onClick={()=>setTerm(index)}>{value}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow">{terms.map((value,index)=><span key={value} data-active={term===index}>{value} = {[1,4,3][index]}</span>)}</div>
        <div className="interference-explanation" role="status"><strong>1 + 4 + 3 = 8</strong>
          <p>These three products make one entry in the result matrix.</p></div>
      </div>
    </section>
  );
}

function drawMatrixProduct(context,width,height,view,setup,result) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/188,height/110);
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z])=>[width*.5+scale*(x*cos+z*sin),height*.53+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function tile(x,z,value,selected) {
    const y=selected?8:0;
    const points=[[x-7,y,z-7],[x+7,y,z-7],[x+7,y,z+7],[x-7,y,z+7]];
    context.beginPath();
    points.forEach((point,index)=>{const [px,py]=project(point);if(index===0)context.moveTo(px,py);else context.lineTo(px,py);});
    context.closePath();context.fillStyle=selected?'#507a81':'#2e4864';context.fill();
    context.strokeStyle=selected?'#ffcf88':'#8aa7c4';context.stroke();
    context.font='700 12px system-ui';context.fillStyle='#fff';context.textAlign='center';
    context.fillText(String(value),...project([x,y,z+3]));
  }
  for(const [title,origin,rows,cols,values,picked] of [
    ['A',-61,setup.m,setup.n,setup.a,(row)=>row===setup.row],
    ['B',0,setup.k,setup.p,setup.b,(_,col)=>col===setup.col],
    ['AB',61,setup.m,setup.p,result,(row,col)=>row===setup.row&&col===setup.col],
  ]){
    context.font='700 13px system-ui';context.fillStyle='#cfe3f8';context.textAlign='center';
    context.fillText(values?title:'AB undefined',...project([origin,5,-37]));
    if(!values)continue;
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++)tile(origin+(col-(cols-1)/2)*16,(row-(rows-1)/2)*18,values[row][col],picked(row,col));
  }
}

function MatrixEntry({label,value,onValue}) {
  const [draft,setDraft]=useState(null);
  return <input type="text" inputMode="text" aria-label={label} value={draft??String(value)}
    onFocus={event=>event.currentTarget.select()} onBlur={()=>setDraft(null)}
    onChange={event=>{
      const entry=event.target.value;
      if(!/^-?[0-9]?$/.test(entry))return;
      setDraft(entry);
      if(entry!=='' && entry!=='-')onValue(Number(entry));
    }} />;
}

function EditableMatrix({name,values,rows,cols,update}) {
  return <fieldset className="hydrogen-selector"><legend>Matrix {name}</legend>
    <div className="matrix-inputs" style={{gridTemplateColumns:`repeat(${cols}, minmax(0,1fr))`}}>
      {values.slice(0,rows).flatMap((row,i)=>row.slice(0,cols).map((value,j)=>
        <MatrixEntry key={`${i}-${j}`} label={`${name} row ${i+1}, column ${j+1}`}
          value={value} onValue={next=>update(i,j,next)} />
      ))}
    </div></fieldset>;
}

function MatrixExperiment({setup,update}) {
  const result=productMatrix(setup);
  const row=Math.min(setup.row,setup.m-1),col=Math.min(setup.col,setup.p-1);
  const current={...setup,row,col};
  function edit(key,i,j,value) {
    update(state=>({...state,[key]:state[key].map((items,r)=>r===i?items.map((item,c)=>c===j?value:item):items)}));
  }
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Pick an entry in AB</h2>
        <p>Change the result row and column to see which entries are multiplied. Change either inner dimension and check when the product is undefined.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={RELATION_CAMERA} alternateView={CIRCUIT_TOP} alternateLabel="Top view"
            label="Rotatable A, B and AB matrices with a highlighted row, column and result entry"
            draw={(context,width,height,view)=>drawMatrixProduct(context,width,height,view,current,result)} />
          {result && <p className="relation-results"><strong>Entry ({row+1}, {col+1})</strong> {' '}
            {setup.a[row].slice(0,setup.n).map((value,index)=>`(${value} × ${setup.b[index][col]})`).join(' + ')} = {result[row][col]}</p>}
          {!result && <p className="relation-results" role="status">Product undefined. A has {setup.n} {setup.n===1?'column':'columns'}, while B has {setup.k} {setup.k===1?'row':'rows'}.</p>}
        </div>
        <aside className="lens-controls" aria-label="Matrix dimensions and entries">
          <div className="lens-controls-header"><h2>Matrix controls</h2><button type="button" onClick={()=>update(MATRIX_START)}>Reset</button></div>
          {[['A columns','n',3],['B rows','k',3],['Result row','row',setup.m],['Result column','col',setup.p]].map(([label,key,max],index)=>
            <LensSlider key={key} label={label} min={1} max={max} step={1} unit="" value={index===2?row+1:index===3?col+1:setup[key]}
              onChange={value=>update(state=>({...state,[key]:index>=2?value-1:value}))} />
          )}
          <EditableMatrix name="A" values={setup.a} rows={setup.m} cols={setup.n} update={(i,j,value)=>edit('a',i,j,value)} />
          <EditableMatrix name="B" values={setup.b} rows={setup.k} cols={setup.p} update={(i,j,value)=>edit('b',i,j,value)} />
        </aside>
      </div>
    </section>
  );
}

function MatrixLab({lab}) {
  const [setup,update]=useState(MATRIX_START);
  return <TopicLabShell lab={lab} category="Matrices" intro="Highlight one row and one column to see exactly how their product is formed."
    summary={<><h2>The inner dimensions must match</h2><ul>
      <li>An m × n matrix can multiply an n × p matrix. The product has dimension m × p.</li>
      <li>Each result entry is the sum of pairwise products between one row of A and one column of B.</li></ul></>}
    visual={<MatrixVisual />} experiment={<MatrixExperiment setup={setup} update={update} />} />;
}


const MATH_CAMERA={yaw:-.29,pitch:.31};

function mathPlane(context,width,height,view,xLimit,yLimit) {
  context.clearRect(0,0,width,height);
  const scale=Math.min(width/(2*xLimit+1),height/(2*yLimit+1));
  const cos=Math.cos(view.yaw),sin=Math.sin(view.yaw);
  const project=([x,y,z=0])=>[width*.5+scale*(x*cos+z*sin),height*.5+scale*((z*cos-x*sin)*Math.sin(view.pitch)-y*Math.cos(view.pitch))];
  function path(points,{stroke='#a0bed9',fill=null,weight=1.3,dash=[]}={}) {
    context.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)context.moveTo(x,y);else context.lineTo(x,y);
    });
    if(fill){context.closePath();context.fillStyle=fill;context.fill();}
    context.strokeStyle=stroke;context.lineWidth=weight;context.setLineDash(dash);context.stroke();context.setLineDash([]);
  }
  function point(position,color,radius=4.2) {
    context.beginPath();context.arc(...project(position),radius,0,Math.PI*2);context.fillStyle=color;context.fill();
  }
  function label(text,position,color='#e1efff') {
    context.font='600 12px system-ui';context.textAlign='center';context.fillStyle=color;context.fillText(String(text),...project(position));
  }
  function axes(step=1) {
    for(let x=Math.ceil(-xLimit/step)*step;x<=xLimit;x+=step)path([[x,-yLimit],[x,yLimit]],{stroke:'#344e67',weight:.7});
    for(let y=Math.ceil(-yLimit/step)*step;y<=yLimit;y+=step)path([[-xLimit,y],[xLimit,y]],{stroke:'#344e67',weight:.7});
    path([[-xLimit,0],[xLimit,0]],{stroke:'#87a8c8'});
    path([[0,-yLimit],[0,yLimit]],{stroke:'#87a8c8'});
    label('x',[xLimit,.25]);label('y',[.25,yLimit]);
  }
  return {path,point,label,axes};
}

const DET_LAB='class-12-lemh1-the-2-2-determinant';
const DET_START={a:2,b:1,c:1,d:2};
const determinant=({a,b,c,d})=>a*d-b*c;
const determinantExamples=[
  {name:'Independent rows',data:DET_START},
  {name:'Swap the rows',data:{a:1,b:2,c:2,d:1}},
  {name:'Proportional rows',data:{a:1,b:1,c:2,d:2}},
];

function DeterminantVisual() {
  const [example,setExample]=useState(0);
  const {a,b,c,d}=determinantExamples[example].data;
  const det=determinant({a,b,c,d});
  return (
    <section className="interference-visual" aria-label="Visualize">
      <h2>The sign can change while the area stays the same</h2>
      <p>Compare two independent rows, the same rows in reverse order, and a proportional pair.</p>
      <div className="lens-actions interference-screen" role="group" aria-label="Matrix examples">
        {determinantExamples.map(({name},index)=><button type="button" key={name} aria-pressed={example===index}
          onClick={()=>setExample(index)}>{name}</button>)}
      </div>
      <div className="hydrogen-visual-grid">
        <div className="galvanic-flow"><span>Row 1 · ({a}, {b})</span><span>Row 2 · ({c}, {d})</span>
          <strong className="functional-formula">{a} × {d} − {b} × {c} = {det}</strong></div>
        <div className="interference-explanation" role="status"><strong>Area = {Math.abs(det)} square units</strong>
          <p>{det===0?'The vectors point along the same line. The parallelogram has collapsed.'
            :det>0?'The ordered vectors have positive orientation.':'The order is reversed, so the determinant is negative.'}</p></div>
      </div>
    </section>
  );
}

function drawDeterminant(context,width,height,view,setup) {
  const {a,b,c,d}=setup;
  const drawing=mathPlane(context,width,height,view,6.25,6.25);
  drawing.axes();
  drawing.path([[0,0],[a,b],[a+c,b+d],[c,d]],{stroke:'#8ee9fa',fill:'#619dca55'});
  for(const [x,y,label,color] of [[a,b,'Row 1','#ffcf88'],[c,d,'Row 2','#aaf5b8']]){
    drawing.path([[0,0],[x,y]],{stroke:color,weight:2.5});
    drawing.point([x,y],color);
    drawing.label(label,[x,y+.3],color);
  }
}

function DeterminantExperiment({setup,update}) {
  const det=determinant(setup);
  return (
    <section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Change the area and orientation</h2>
        <p>Swap the rows and compare the two readouts. Then make the second row a multiple of the first and watch the parallelogram collapse.</p></div>
      <div className="lens-grid">
        <div>
          <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
            label="Rotatable coordinate plane showing the parallelogram formed by the two matrix rows"
            draw={(context,width,height,view)=>drawDeterminant(context,width,height,view,setup)} />
          <p className="lens-optics-note">Gold is row 1. Green is row 2. Each grid step is one coordinate unit.</p>
        </div>
        <aside className="lens-controls" aria-label="Determinant controls">
          <div className="lens-controls-header"><h2>Edit the two rows</h2><button type="button" onClick={()=>update(DET_START)}>Reset</button></div>
          {[['Row 1 x','a'],['Row 1 y','b'],['Row 2 x','c'],['Row 2 y','d']].map(([label,key])=>
            <LensSlider key={key} label={label} value={setup[key]} min={-3} max={3} step={.25} unit=""
              onChange={value=>update(state=>({...state,[key]:value}))} />
          )}
          <div className="lens-actions photo-motion"><button type="button"
            onClick={()=>update(({a,b,c,d})=>({a:c,b:d,c:a,d:b}))}>Swap rows</button></div>
        </aside>
      </div>
      <dl className="lens-readouts"><div><dt>Determinant</dt><dd>{det.toFixed(2)}</dd></div>
        <div><dt>Parallelogram area</dt><dd>{Math.abs(det).toFixed(2)}</dd></div>
        <div><dt>Orientation</dt><dd>{det===0?'Collapsed':det>0?'Positive':'Negative'}</dd></div></dl>
    </section>
  );
}

function DeterminantLab({lab}) {
  const [setup,update]=useState(DET_START);
  return <TopicLabShell lab={lab} category="Determinants" intro="Connect ad − bc to the shape and orientation of a parallelogram."
    summary={<><h2>The determinant measures signed area</h2><ul>
      <li>For rows (a,b) and (c,d), the determinant is ad − bc.</li>
      <li>The absolute determinant is the parallelogram’s area. Its sign tracks the order of the two vectors.</li>
      <li>Swapping rows reverses the sign. Proportional rows give zero area.</li></ul></>}
    visual={<DeterminantVisual />} experiment={<DeterminantExperiment setup={setup} update={update} />} />;
}


function CalculusScene({label,draw}) {
  return <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
    label={label} draw={draw} />;
}

function sampleCurve(fn,start,end,segments=80) {
  return Array.from({length:segments+1},(_,index)=>{
    const x=start+(end-start)*index/segments;
    return [x,fn(x)];
  });
}

function GraphFormula({formula,heading,children}) {
  return <div className="hydrogen-visual-grid">
    <div className="galvanic-flow"><strong className="functional-formula">{formula}</strong></div>
    <div className="interference-explanation"><strong>{heading}</strong><p>{children}</p></div>
  </div>;
}

const gradientChoices=[{id:'corner',label:'f(x) = |x|',fn:Math.abs},{id:'smooth',label:'f(x) = x²',fn:x=>x*x}];
const gradientStart={curve:'corner',gap:1.2};

function gradientSlopes(fn,gap) {
  return [(fn(0)-fn(-gap))/gap,(fn(gap)-fn(0))/gap];
}

function drawGradients(context,width,height,view,{curve,gap}) {
  const fn=gradientChoices.find(choice=>choice.id===curve).fn;
  const [left,right]=gradientSlopes(fn,gap);
  const plot=mathPlane(context,width,height,view,2.9,4.4);
  plot.axes();
  plot.path(sampleCurve(fn,-2,2),{stroke:'#9ce7ff',weight:3});
  for(const [x,m,color] of [[-gap,left,'#ffc987'],[gap,right,'#9cf8b0']]){
    const guide=Math.sign(x)*2;
    plot.path([[0,0],[guide,guide*m]],{stroke:color,weight:2,dash:[6,4]});
    plot.point([x,fn(x)],color);
  }
  plot.point([0,0],'#ffffff');
}

function GradientsVisual() {
  const [showLimits,setShowLimits]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Both curves meet at the origin</h2>
    <p>Continuity asks where the curves meet. Differentiability asks how the slopes approach that point.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={showLimits}
      onClick={()=>setShowLimits(value=>!value)}>{showLimits?'Show continuity':'Reveal slope limits'}</button></div>
    <GraphFormula formula={showLimits?'Left: −1 · Right: +1':'|x| → 0 from both sides'} heading="Corner at x = 0">
      {showLimits?'The secants stay tilted in different directions as their points approach the origin.':'The graph reaches the same value from the left and the right.'}
    </GraphFormula>
    <GraphFormula formula={showLimits?'Left: 0 · Right: 0':'x² → 0 from both sides'} heading="Smooth at x = 0">
      {showLimits?'Both secants approach the same horizontal tangent.':'The graph reaches the same value from the left and the right.'}
    </GraphFormula>
  </section>;
}

function GradientsLab({lab}) {
  const [setup,update]=useState(gradientStart);
  const selected=gradientChoices.find(choice=>choice.id===setup.curve);
  const [left,right]=gradientSlopes(selected.fn,setup.gap);
  return <TopicLabShell lab={lab} category="Continuity and Differentiability"
    intro="Move two points toward the origin and see whether their secant slopes approach the same number."
    summary={<><h2>A derivative needs matching one-sided limits</h2><ul>
      <li>Both |x| and x² are continuous at the origin.</li>
      <li>The one-sided derivatives of |x| at zero are −1 and +1. The curve has a corner.</li>
      <li>For x², both slopes approach 0, so the derivative at zero is 0.</li></ul></>}
    visual={<GradientsVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Bring the secants toward zero</h2>
        <p>Reduce h and watch the two slopes. Change the function while keeping the same h to compare their behaviour.</p></div>
      <div className="lens-grid"><div>
        <CalculusScene label="Rotatable graph with left and right secants through the origin"
          draw={(context,width,height,view)=>drawGradients(context,width,height,view,setup)} />
        <p className="lens-optics-note">Gold marks the left secant. Green marks the right secant. The blue line is the function.</p>
      </div><aside className="lens-controls" aria-label="Secant controls">
        <div className="lens-controls-header"><h2>Function and distance</h2><button type="button" onClick={()=>update(gradientStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Function">
          {gradientChoices.map(({id,label})=><button type="button" key={id} aria-pressed={id===setup.curve}
            onClick={()=>update(state=>({...state,curve:id}))}>{label}</button>)}
        </div>
        <LensSlider label="Distance h from the origin" value={setup.gap} min={.01} max={2} step={.01} unit=""
          onChange={gap=>update(state=>({...state,gap}))} />
      </aside></div>
      <dl className="lens-readouts"><div><dt>Left secant slope</dt><dd>{left.toFixed(2)}</dd></div>
        <div><dt>Right secant slope</dt><dd>{right.toFixed(2)}</dd></div>
        <div><dt>Gap between slopes</dt><dd>{(right-left).toFixed(2)}</dd></div></dl>
    </section>} />;
}


const turningCurves=[
  {id:'valley',label:'Valley',formula:'(x − c)²',f:t=>t*t,d:t=>2*t},
  {id:'peak',label:'Peak',formula:'−(x − c)²',f:t=>-t*t,d:t=>-2*t},
  {id:'through',label:'Flat point',formula:'(x − c)³ / 2',f:t=>t*t*t/2,d:t=>1.5*t*t},
];
const turningStart={index:0,center:0,offset:-1};

function drawTurningPoint(context,width,height,view,{index,center,offset}) {
  const {f,d}=turningCurves[index];
  const plot=mathPlane(context,width,height,view,4.2,5.5);
  plot.axes();
  const curve=delta=>sampleCurve(x=>f(x-center),center+delta[0],center+delta[1]);
  plot.path(curve([-2,0]),{stroke:'#ffd298',weight:3});
  plot.path(curve([0,2]),{stroke:'#9cf3c8',weight:3});
  const x=center+offset,y=f(offset),slope=d(offset);
  const half=.65/Math.hypot(1,slope);
  plot.path([[x-half,y-half*slope],[x+half,y+half*slope]],{stroke:'#f4f7ff',weight:2.2});
  plot.point([center,0],'#bba5fc');
  plot.point([x,y],'#ffffff');
}

function TurningVisual() {
  const [index,choose]=useState(0);
  const model=turningCurves[index];
  const signs=['−  →  0  →  +','+  →  0  →  −','+  →  0  →  +'];
  const messages=['The function falls before c and rises after it.','The function rises before c and falls after it.','The curve rises on both sides of c even though the tangent is horizontal at c.'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>A horizontal tangent can tell three different stories</h2>
    <p>The first derivative test compares the signs immediately to either side of a critical point.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Sign patterns">
      {turningCurves.map(({id,label},i)=><button type="button" key={id} aria-pressed={i===index}
        onClick={()=>choose(i)}>{label}</button>)}
    </div>
    <GraphFormula formula={signs[index]} heading={model.label}>{messages[index]}</GraphFormula>
  </section>;
}

function TurningPointLab({lab}) {
  const [setup,update]=useState(turningStart);
  const {index,center,offset}=setup;
  const model=turningCurves[index];
  const slope=model.d(offset);
  return <TopicLabShell lab={lab} category="Application of Derivatives"
    intro="Move a tangent through a stationary point and see whether the derivative changes sign."
    summary={<><h2>Read the slope on each side</h2><ul>
      <li>A change from negative to positive identifies a local minimum.</li>
      <li>A change from positive to negative identifies a local maximum.</li>
      <li>A derivative of zero can occur where the function keeps rising, as in a cubic at its stationary point.</li></ul></>}
    visual={<TurningVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Slide the tangent through c</h2>
        <p>Move the probe from a negative offset to a positive offset. Compare the slope at the same offsets on the three curves.</p></div>
      <div className="lens-grid"><div>
        <CalculusScene label="Rotatable graph showing a moving tangent on each side of a stationary point"
          draw={(ctx,width,height,view)=>drawTurningPoint(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Gold is left of c. Green is right of c. The white segment is the tangent at the probe.</p>
      </div><aside className="lens-controls" aria-label="Tangent controls">
        <div className="lens-controls-header"><h2>Curve and probe</h2><button type="button" onClick={()=>update(turningStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Curve">
          {turningCurves.map(({id,label},i)=><button type="button" key={id} aria-pressed={i===index}
            onClick={()=>update(state=>({...state,index:i}))}>{label}</button>)}
        </div>
        <LensSlider label="Critical point c" value={center} min={-1.5} max={1.5} step={.25} unit="" onChange={center=>update(state=>({...state,center}))} />
        <LensSlider label="Probe offset x − c" value={offset} min={-1.8} max={1.8} step={.05} unit="" onChange={offset=>update(state=>({...state,offset}))} />
        <p>f(x) = {model.formula}</p>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Probe x</dt><dd>{(center+offset).toFixed(2)}</dd></div>
        <div><dt>Slope f′(x)</dt><dd>{slope.toFixed(2)}</dd></div>
        <div><dt>Tangent direction</dt><dd>{slope>0?'Rising':slope<0?'Falling':'Horizontal'}</dd></div></dl>
    </section>} />;
}


const signedStart={lower:-2,upper:2};

function signedAreas({lower,upper}) {
  const left=Math.min(lower,upper),right=Math.max(lower,upper);
  const negative=(Math.min(right,0)**2-Math.min(left,0)**2)/2;
  const positive=(Math.max(right,0)**2-Math.max(left,0)**2)/2;
  return {left,right,negative,positive,integral:(upper**2-lower**2)/2};
}

function drawSignedIntegral(context,width,height,view,setup) {
  const plot=mathPlane(context,width,height,view,4.4,4.4);
  plot.axes();
  const {left,right}=signedAreas(setup);
  for(const [a,b,fill,stroke] of [[left,Math.min(right,0),'#ef9b775c','#ffb18e'],[Math.max(left,0),right,'#6be8c353','#a3f8d4']]){
    if(a<b)plot.path([[a,0],[a,a],[b,b],[b,0]],{fill,stroke,weight:1.8});
  }
  plot.path([[-4,-4],[4,4]],{stroke:'#acdbff',weight:2.5});
  for(const [x,label,color] of [[setup.lower,'a','#ffdd9d'],[setup.upper,'b','#bbc1ff']]){
    plot.point([x,0],color);
    plot.label(setup.lower===setup.upper?'a = b':label,[x,-.45],color);
  }
}

function SignedAreaVisual() {
  const [step,choose]=useState(0);
  const formulas=['−½ × 2 × 2 = −2','½ × 2 × 2 = 2','−2 + 2 = 0'];
  const titles=['Below the axis','Above the axis','The two contributions cancel'];
  const notes=['From −2 to 0, the orange triangle represents negative values of x.',
    'From 0 to 2, the green triangle represents positive values of x.',
    'The geometric area of the two triangles adds to 4. Their signed integral is zero.'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Two equal triangles can sum to zero</h2>
    <p>Trace the contribution of each side of the x-axis before adding them.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Contributions">
      {titles.map((title,index)=><button type="button" key={title} aria-pressed={index===step}
        onClick={()=>choose(index)}>{title}</button>)}
    </div>
    <GraphFormula formula={formulas[step]} heading={titles[step]}>{notes[step]}</GraphFormula>
  </section>;
}

function SignedIntegralLab({lab}) {
  const [setup,update]=useState(signedStart);
  const {integral,positive,negative}=signedAreas(setup);
  return <TopicLabShell lab={lab} category="Integrals"
    intro="Move the limits of integration and see how the regions above and below the axis combine."
    summary={<><h2>Accumulate with a sign</h2><ul>
      <li>For increasing limits, area above the x-axis contributes positively and area below it contributes negatively.</li>
      <li>An antiderivative of x is x²/2. Evaluate it at b, then subtract its value at a.</li>
      <li>Reversing the limits reverses the sign of the integral. The two geometric areas are unchanged.</li></ul></>}
    visual={<SignedAreaVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Find an interval that cancels</h2>
        <p>Start with equal distances from zero. Move one bound, then swap the bounds and compare the integral with the area.</p></div>
      <div className="lens-grid"><div>
        <CalculusScene label="Rotatable plot of y equals x with shaded positive and negative regions"
          draw={(ctx,width,height,view)=>drawSignedIntegral(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Orange is below the axis and green is above. Their readouts are measured from left to right.</p>
      </div><aside className="lens-controls" aria-label="Integration limits">
        <div className="lens-controls-header"><h2>Limits of integration</h2><button type="button" onClick={()=>update(signedStart)}>Reset</button></div>
        <LensSlider label="Start a" value={setup.lower} min={-4} max={4} step={.25} unit=""
          onChange={lower=>update(state=>({...state,lower}))} />
        <LensSlider label="End b" value={setup.upper} min={-4} max={4} step={.25} unit=""
          onChange={upper=>update(state=>({...state,upper}))} />
        <div className="lens-actions photo-motion"><button type="button" onClick={()=>update(({lower,upper})=>({lower:upper,upper:lower}))}>Swap bounds</button></div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Above the axis</dt><dd>{positive.toFixed(2)}</dd></div>
        <div><dt>Below the axis</dt><dd>{negative.toFixed(2)}</dd></div>
        <div><dt>Definite integral</dt><dd>{integral.toFixed(2)}</dd></div>
        <div><dt>Geometric area</dt><dd>{(positive-negative).toFixed(2)}</dd></div></dl>
    </section>} />;
}


const lineAreaStart={slope:1,intercept:1,end:3,count:4,edge:'left'};

function lineArea({slope,intercept,end,count,edge}) {
  const dx=end/count;
  const sections=Array.from({length:count},(_,i)=>({x:i*dx,height:intercept+slope*(i+Number(edge==='right'))*dx}));
  const exact=end*(intercept+(intercept+slope*end))/2;
  const approximate=sections.reduce((sum,{height})=>sum+height*dx,0);
  return {sections,dx,exact,approximate};
}

function drawLineArea(context,width,height,view,setup) {
  const {sections,dx}=lineArea(setup);
  const {slope,intercept,end}=setup;
  const plot=mathPlane(context,width,height,view,4.6,9.6);
  plot.axes();
  const top=intercept+slope*end;
  plot.path([[0,0],[0,intercept],[end,top],[end,0]],{stroke:'#8fead2',fill:'#58c3bc55'});
  for(const {x,height} of sections){
    plot.path([[x,0],[x,height],[x+dx,height],[x+dx,0]],{stroke:'#ffd294',fill:'#ffbc5d31',weight:1.1});
  }
  plot.path([[0,intercept],[end,top]],{stroke:'#a7fbe6',weight:2.8});
  plot.label('b',[end,-.45]);
}

function LineAreaVisual() {
  const [split,change]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Split a trapezium into a rectangle and a triangle</h2>
    <p>For y = x + 1 over 0 ≤ x ≤ 3, the starting height is 1 and the line rises by 3.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={split}
      onClick={()=>change(value=>!value)}>{split?'Show the trapezium':'Show the two pieces'}</button></div>
    <GraphFormula formula={split?'3 × 1 + ½ × 3 × 3 = 7.5':'(1 + 4) ÷ 2 × 3 = 7.5'}
      heading={split?'Base rectangle plus the rise':'Average the two endpoint heights'}>
      {split?'The intercept sets the rectangle’s height. The slope sets the triangle’s height.':
        'A straight line gives equal changes in height for equal steps in width.'}
    </GraphFormula>
  </section>;
}

function LineAreaLab({lab}) {
  const [setup,update]=useState(lineAreaStart);
  const {exact,approximate,dx}=lineArea(setup);
  function change(key,value) { update(state=>({...state,[key]:value})); }
  return <TopicLabShell lab={lab} category="Application of Integrals"
    intro="Approximate an area with vertical strips and compare it to the exact area under the line."
    summary={<><h2>Width times height, added across the interval</h2><ul>
      <li>The area under a nonnegative graph is its definite integral over the interval.</li>
      <li>With fixed bounds, using more rectangles makes each one narrower.</li>
      <li>For an increasing straight line, left endpoints underestimate and right endpoints overestimate.</li></ul></>}
    visual={<LineAreaVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Make the strips thinner</h2>
        <p>Keep the line fixed and change the rectangle count. Compare left and right endpoints, then set the slope to zero.</p></div>
      <div className="lens-grid"><div>
        <CalculusScene label="Rotatable area beneath a line with adjustable approximating rectangles"
          draw={(ctx,width,height,view)=>drawLineArea(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Green is the actual area. Gold outlines show the strips used in the estimate.</p>
      </div><aside className="lens-controls" aria-label="Line and rectangle controls">
        <div className="lens-controls-header"><h2>Line and strips</h2><button type="button" onClick={()=>update(lineAreaStart)}>Reset</button></div>
        {[['Slope m','slope',0,1.75,.25],['Intercept c','intercept',0,2,.25],['Right bound b','end',.5,4,.25],['Rectangle count','count',1,24,1]].map(([label,key,min,max,step])=>
          <LensSlider key={key} label={label} value={setup[key]} min={min} max={max} step={step} unit="" onChange={value=>change(key,value)} />)}
        <div className="lens-actions photo-motion" role="group" aria-label="Sample each strip">
          {['left','right'].map(edge=><button type="button" key={edge} aria-pressed={setup.edge===edge}
            onClick={()=>change('edge',edge)}>{edge==='left'?'Left endpoints':'Right endpoints'}</button>)}
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Strip width</dt><dd>{dx.toFixed(3)}</dd></div>
        <div><dt>Estimated area</dt><dd>{approximate.toFixed(3)}</dd></div>
        <div><dt>Exact area</dt><dd>{exact.toFixed(3)}</dd></div>
        <div><dt>Absolute error</dt><dd>{Math.abs(exact-approximate).toFixed(3)}</dd></div></dl>
    </section>} />;
}


const initialValueStart={x0:1,y0:2,probe:-1.5};

function initialValueSolution({x0,y0}) {
  const constant=y0-x0*x0;
  return {constant,at:x=>x*x+constant};
}

function drawInitialValue(context,width,height,view,setup) {
  const {x0,y0,probe}=setup;
  const {at,constant}=initialValueSolution(setup);
  const plot=mathPlane(context,width,height,view,3.25,7.25);
  plot.axes();
  for(const c of [-4,-2,0,2,4]){
    if(c!==constant)plot.path(sampleCurve(x=>x*x+c,-2.5,2.5).filter(([,y])=>y<=7),{stroke:'#6b86ae',weight:1.15});
  }
  for(let i=-4;i<=4;i++)for(let y=-6;y<=6;y+=2){
    const x=i/2,slope=2*x,dx=.23/Math.hypot(1,slope);
    plot.path([[x-dx,y-slope*dx],[x+dx,y+slope*dx]],{stroke:'#6689ab',weight:1});
  }
  plot.path(sampleCurve(at,-2.5,2.5).filter(([,y])=>y<=7),{stroke:'#86ffd7',weight:3.2});
  plot.point([x0,y0],'#ffd393');
  plot.point([probe,at(probe)],'#d9cbff');
  plot.label('Initial point',[x0,y0+.48],'#ffd393');
}

function InitialValueVisual() {
  const [step,advance]=useState(0);
  const stages=['General family','Initial point','Particular curve'];
  const formulas=['y = x² + C','2 = 1² + C','y = x² + 1'];
  const notes=['Every vertical shift has the same derivative, 2x.',
    'The condition y(1) = 2 means the curve must pass through the point (1, 2).',
    'Only C = 1 meets the condition. It shifts the whole parabola up by one unit.'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>One point picks one curve</h2>
    <p>Follow the steps that turn a family of solutions into a particular solution.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Solution steps">
      {stages.map((stage,index)=><button key={stage} type="button" aria-pressed={step===index}
        onClick={()=>advance(index)}>{stage}</button>)}
    </div>
    <GraphFormula formula={formulas[step]} heading={stages[step]}>{notes[step]}</GraphFormula>
  </section>;
}

function InitialValueLab({lab}) {
  const [setup,update]=useState(initialValueStart);
  const {constant,at}=initialValueSolution(setup);
  return <TopicLabShell lab={lab} category="Differential Equations"
    intro="Move a starting point through a slope field and watch a particular solution follow it."
    summary={<><h2>The starting value determines the constant</h2><ul>
      <li>Integrating dy/dx = 2x gives the family y = x² + C.</li>
      <li>The slope field is the same for every member because the derivative depends only on x.</li>
      <li>If y(x₀) = y₀, then the selected constant is C = y₀ − x₀².</li></ul></>}
    visual={<InitialValueVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Move the initial point through the family</h2>
        <p>Change y₀ and watch the curve shift. Move the probe to the same x on two different curves and compare its slope.</p></div>
      <div className="lens-grid"><div>
        <CalculusScene label="Rotatable slope field with several parabolas and a highlighted initial-value solution"
          draw={(ctx,width,height,view)=>drawInitialValue(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Gold is the initial point. Purple marks the independent probe on the selected green curve.</p>
      </div><aside className="lens-controls" aria-label="Initial condition controls">
        <div className="lens-controls-header"><h2>Starting point and probe</h2><button type="button" onClick={()=>update(initialValueStart)}>Reset</button></div>
        {[['Initial x₀','x0',-2,2],['Initial y₀','y0',-2,3],['Probe x','probe',-2,2]].map(([label,key,min,max])=>
          <LensSlider key={key} label={label} value={setup[key]} min={min} max={max} step={.25} unit=""
            onChange={value=>update(state=>({...state,[key]:value}))} />)}
      </aside></div>
      <dl className="lens-readouts"><div><dt>Constant C</dt><dd>{constant.toFixed(2)}</dd></div>
        <div><dt>Probe height</dt><dd>{at(setup.probe).toFixed(2)}</dd></div>
        <div><dt>Slope at probe</dt><dd>{(2*setup.probe).toFixed(2)}</dd></div></dl>
    </section>} />;
}


const vectorStart={length:3,azimuth:45,elevation:30};
const axesOrigin=[0,0,0];

function drawDepthAxis(plot,limit) {
  plot.path([[0,0,-limit],[0,0,limit]],{stroke:'#87a8c8'});
  plot.label('z',[0,.28,limit]);
}

function dotGeometry({length,azimuth,elevation}) {
  const radians=Math.PI/180;
  const roundZero=value=>Math.abs(value)<1e-12?0:value;
  const horizontal=length*Math.cos(elevation*radians);
  const b=[horizontal*Math.cos(azimuth*radians),length*Math.sin(elevation*radians),horizontal*Math.sin(azimuth*radians)].map(roundZero);
  const projection=b[0];
  return {b,projection,dot:2*projection,angle:Math.acos(Math.min(1,Math.max(-1,projection/length)))/radians};
}

function drawDotProduct(context,width,height,view,setup) {
  const {b,projection}=dotGeometry(setup);
  const foot=[projection,0,0];
  const plot=mathPlane(context,width,height,view,4.7,4.7);
  plot.axes();
  drawDepthAxis(plot,4);
  plot.path([axesOrigin,[2,0,0]],{stroke:'#ffd39d',weight:3.5});
  plot.path([axesOrigin,b],{stroke:'#a6eaff',weight:3.5});
  plot.path([b,foot],{stroke:'#c4cae1',weight:1.3,dash:[4,4]});
  plot.path([[0,-.16,0],[projection,-.16,0]],{stroke:'#a5feb4',weight:3.3});
  plot.point(b,'#a6eaff');
  plot.point([2,0,0],'#ffd39d');
  plot.point(foot,'#a5feb4',3.1);
  plot.label('a',[2,.32,0],'#ffd39d');
  plot.label('b',[b[0],b[1]+.35,b[2]],'#a6eaff');
}

function DotVisual() {
  const [kind,change]=useState(0);
  const signs=['cos θ > 0','cos θ = 0','cos θ < 0'];
  const topics=['Acute angle','Right angle','Obtuse angle'];
  const notes=['The projection of b points along a, so the dot product is positive.',
    'The projection of b onto a has zero length, so the dot product is zero.',
    'The projection of b points opposite to a, so the dot product is negative.'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>A projection carries a direction</h2>
    <p>Read the sign of the dot product from the angle between two nonzero vectors.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Angle types">
      {topics.map((topic,index)=><button type="button" key={topic} aria-pressed={index===kind}
        onClick={()=>change(index)}>{topic}</button>)}
    </div>
    <GraphFormula formula={signs[kind]} heading={topics[kind]}>{notes[kind]}</GraphFormula>
  </section>;
}

function DotProductLab({lab}) {
  const [setup,update]=useState(vectorStart);
  const {b,projection,dot,angle}=dotGeometry(setup);
  return <TopicLabShell lab={lab} category="Vector Algebra"
    intro="Rotate a vector in three dimensions and measure its signed projection onto a fixed vector."
    summary={<><h2>A dot product is a scalar</h2><ul>
      <li>For nonzero vectors, a · b = |a||b| cos θ, where θ lies between 0° and 180°.</li>
      <li>The component formula adds the corresponding products: aₓbₓ + aᵧbᵧ + a_zb_z.</li>
      <li>When the angle is 90°, the dot product is zero. In this model a = (2, 0, 0), so a · b = 2bₓ.</li></ul></>}
    visual={<DotVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Find a right angle in space</h2>
        <p>Turn b until the projection shrinks to zero. Change its length at that angle and check the dot product again.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="3D vectors with a dashed projection onto the x-axis"
          draw={(ctx,width,height,view)=>drawDotProduct(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Gold is a. Blue is b. Green marks the signed projection of b along the x-axis.</p>
      </div><aside className="lens-controls" aria-label="Vector controls">
        <div className="lens-controls-header"><h2>Direction and length of b</h2><button type="button" onClick={()=>update(vectorStart)}>Reset</button></div>
        {[['Azimuth around the y-axis','azimuth',0,360,5,'°'],['Elevation above the xz-plane','elevation',-90,90,5,'°'],['Length |b|','length',.5,4,.25,'']].map(([label,key,min,max,step,unit])=>
          <LensSlider key={key} label={label} value={setup[key]} min={min} max={max} step={step} unit={unit}
            onChange={value=>update(state=>({...state,[key]:value}))} />)}
        <p>b = ({b.map(value=>value.toFixed(2)).join(', ')})</p>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Angle θ</dt><dd>{angle.toFixed(1)}°</dd></div>
        <div><dt>Signed projection</dt><dd>{projection.toFixed(2)}</dd></div>
        <div><dt>Dot product a · b</dt><dd>{dot.toFixed(2)}</dd></div></dl>
    </section>} />;
}


const spatialLineStart={dx:2,dy:1,dz:0,t:0};
const spatialAnchor=[1,0,2];

function spatialLine({dx,dy,dz}) {
  return t=>[spatialAnchor[0]+t*dx,spatialAnchor[1]+t*dy,spatialAnchor[2]+t*dz];
}

function drawSpatialLine(context,width,height,view,setup) {
  const plot=mathPlane(context,width,height,view,7.8,7.8);
  plot.axes(2);
  drawDepthAxis(plot,7);
  const at=spatialLine(setup);
  const point=at(setup.t);
  plot.path([at(-2.5),at(2.5)],{stroke:'#a9e8ff',weight:2.35,dash:[6,4]});
  plot.path([spatialAnchor,point],{stroke:'#a4ffd5',weight:3.4});
  plot.path([point,[point[0],point[1],0]],{stroke:'#c0b6e7',dash:[3,4]});
  for(const t of [-2,-1,0,1,2]){
    const tick=at(t);
    plot.point(tick,t===0?'#ffcc94':'#a9e8ff',3.5);
    plot.label(String(t),[tick[0],tick[1]+.38,tick[2]],t===0?'#ffcc94':'#a9e8ff');
  }
  plot.point(point,'#a4ffd5',5.4);
}

function SpatialLineVisual() {
  const [step,setStep]=useState(0);
  const phases=['Start at A','Add one direction vector','Subtract one direction vector'];
  const formulas=['P(0) = (1, 0, 2)','P(1) = (3, 1, 2)','P(−1) = (−1, −1, 2)'];
  const notes=['The zero multiplier puts the point at the anchor.',
    'Add (2, 1, 0). The x-coordinate increases by 2 and the y-coordinate by 1.',
    'Subtract (2, 1, 0) to move the same distance in the opposite direction.'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>One parameter generates a line in space</h2>
    <p>Start from (1, 0, 2) and follow the vector (2, 1, 0) in either direction.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Parameter examples">
      {phases.map((phase,index)=><button type="button" key={phase} aria-pressed={index===step}
        onClick={()=>setStep(index)}>{phase}</button>)}
    </div>
    <GraphFormula formula={formulas[step]} heading={phases[step]}>{notes[step]}</GraphFormula>
  </section>;
}

function SpatialLineLab({lab}) {
  const [setup,update]=useState(spatialLineStart);
  const {dx,dy,dz,t}=setup;
  const point=spatialLine(setup)(t);
  return <TopicLabShell lab={lab} category="Three Dimensional Geometry"
    intro="Rotate a line in space and use t to move a point forward and backward along it."
    summary={<><h2>An anchor and a direction define a line</h2><ul>
      <li>P(t) = A + t d, where A is an anchor point and d is a nonzero direction vector.</li>
      <li>t = 0 gives A. Positive and negative parameters move to opposite sides of A.</li>
      <li>Any coordinate whose direction component is zero stays fixed along the line.</li></ul></>}
    visual={<SpatialLineVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Change the direction, then move along it</h2>
        <p>With d_z = 0, move the parameter and check the z-coordinate. Change d_z and repeat the same sweep.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable 3D line with a fixed anchor and a moving parameter point"
          draw={(ctx,width,height,view)=>drawSpatialLine(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Gold is the anchor at t = 0. Green is the moving point. The numbered marks show whole values of t.</p>
      </div><aside className="lens-controls" aria-label="Parametric line controls">
        <div className="lens-controls-header"><h2>Direction and parameter</h2><button type="button" onClick={()=>update(spatialLineStart)}>Reset</button></div>
        {[['Direction dₓ','dx',.5,2,.5],['Direction dᵧ','dy',-2,2,.5],['Direction d_z','dz',-2,2,.5],['Parameter t','t',-2,2,.1]].map(([label,key,min,max,step])=>
          <LensSlider key={key} label={label} value={setup[key]} min={min} max={max} step={step} unit=""
            onChange={value=>update(state=>({...state,[key]:value}))} />)}
        <p>P(t) = (1, 0, 2) + t({dx}, {dy}, {dz})</p>
      </aside></div>
      <dl className="lens-readouts">{point.map((value,index)=><div key={index}><dt>{['x','y','z'][index]}</dt><dd>{value.toFixed(2)}</dd></div>)}</dl>
    </section>} />;
}


const cornersStart={budget:3,a:3,b:2,level:55};

function cornerScores({budget,a,b}) {
  const vertices=[[0,0],[budget,0],[0,budget]];
  const scores=vertices.map(([x,y])=>a*x+b*y);
  const max=Math.max(...scores);
  return {vertices,scores,max,winners:vertices.filter((_,i)=>scores[i]===max)};
}

function drawCornerOptimisation(context,width,height,view,setup) {
  const {a,b,level}=setup;
  const {vertices,max,winners}=cornerScores(setup);
  const plot=mathPlane(context,width,height,view,5.8,5.8);
  plot.axes();
  plot.path(vertices,{stroke:'#9ce9dc',fill:'#59c1ba60',weight:2});
  const z=max*level/100;
  const span=5.4;
  const ends=[];
  for (const x of [-span,span]) {
    const y=(z-a*x)/b;
    if(Math.abs(y)<=span)ends.push([x,y]);
  }
  for (const y of [-span,span]) {
    const x=(z-b*y)/a;
    if(Math.abs(x)<span)ends.push([x,y]);
  }
  if(ends.length>=2)plot.path(ends,{stroke:'#ffd390',weight:2.5,dash:[5,3]});
  if(level===100&&winners.length===2)plot.path(winners,{stroke:'#a6ffb2',weight:4});
  for(const [i,point] of vertices.entries()){
    const winner=level===100&&winners.includes(point);
    plot.point(point,winner?'#a6ffb2':'#d4edff',winner?5.4:4);
    plot.label(['O','A','B'][i],[point[0]+.28,point[1]+.32]);
  }
}

function CornerVisual() {
  const [tie,change]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>The last contact gives the highest score</h2>
    <p>For x + y ≤ 3 with x and y nonnegative, compare two objectives on the same feasible triangle.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={tie}
      onClick={()=>change(value=>!value)}>{tie?'Compare a single winner':'Compare tied corners'}</button></div>
    <GraphFormula formula={tie?'Z = 2x + 2y':'Z = 3x + 2y'} heading={tie?'The full edge ties at 6':'The corner (3, 0) wins at 9'}>
      {tie?'Every point with x + y = 3 gets the same score.':'Moving one unit from y to x increases the score by one.'}
    </GraphFormula>
  </section>;
}

function CornersLab({lab}) {
  const [setup,update]=useState(cornersStart);
  const {vertices,scores,max,winners}=cornerScores(setup);
  return <TopicLabShell lab={lab} category="Linear Programming"
    intro="Sweep a line of equal objective value across a feasible region and find its last point of contact."
    summary={<><h2>Test the corners of the feasible region</h2><ul>
      <li>The shaded triangle contains all points satisfying x ≥ 0, y ≥ 0 and x + y ≤ the budget.</li>
      <li>A linear objective reaches its maximum somewhere among the vertices of this bounded region.</li>
      <li>When adjacent vertices tie for the maximum, their entire edge ties.</li></ul></>}
    visual={<CornerVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Move the line past the feasible region</h2>
        <p>Sweep the score line to 100% to reach its last contact. Make the two objective coefficients equal and try again.</p></div>
      <div className="lens-grid"><div>
        <CalculusScene label="Rotatable feasible triangle with a sliding objective line"
          draw={(ctx,width,height,view)=>drawCornerOptimisation(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Blue shading shows feasible points. The dashed gold line joins points with the displayed score.</p>
      </div><aside className="lens-controls" aria-label="Linear optimisation controls">
        <div className="lens-controls-header"><h2>Constraints and objective</h2><button type="button" onClick={()=>update(cornersStart)}>Reset</button></div>
        {[['Budget x + y','budget',1,5,1,''],['Weight of x','a',1,5,1,''],['Weight of y','b',1,5,1,''],['Score line as a share of maximum','level',0,110,5,'%']].map(([label,key,min,max,step,unit])=>
          <LensSlider key={key} label={label} value={setup[key]} min={min} max={max} step={step} unit={unit}
            onChange={value=>update(state=>({...state,[key]:value}))} />)}
      </aside></div>
      <dl className="lens-readouts">{vertices.map(([x,y],index)=><div key={index}>
        <dt>Score at ({x}, {y})</dt><dd>{scores[index]}</dd></div>)}
        <div><dt>Current line score</dt><dd>{(max*setup.level/100).toFixed(2)}</dd></div>
        <div><dt>Maximum</dt><dd>{max}{winners.length===2?' · full edge':''}</dd></div></dl>
    </section>} />;
}


const dieFaces=[1,2,3,4,5,6];
const probabilityStart={wanted:[6],given:[2,4,6]};

function conditionalCounts({wanted,given}) {
  const hits=given.filter(face=>wanted.includes(face));
  return {hits,ratio:given.length?hits.length/given.length:null};
}

function drawOutcomeBoard(context,width,height,view,{wanted,given},mode='conditional') {
  const plot=mathPlane(context,width,height,view,4.4,3.3);
  const edges=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  const sides=[[0,1,5,4],[0,3,7,4],[1,2,6,5],[4,5,6,7],[0,1,2,3],[3,2,6,7]];
  for(const [i,face] of dieFaces.entries()){
    const x=(i%3-1)*2.45-.55,y=(i<3?.6:-1.45);
    const match=wanted.includes(face),active=mode==='all'||given.includes(face);
    const color=active?(match&&mode==='matches'?'#78f5af':'#9dcdfa'):'#67748e';
    const fill=active?(match&&mode==='matches'?'#247756':'#315981'):'#25334d';
    const points=edges.map(([u,v,w])=>[x+u*1.1,y+v*1.1,w*.6]);
    for(const side of sides)plot.path(side.map(index=>points[index]),{stroke:color,fill,weight:1.25});
    plot.label(String(face),[x+.55,y-.32,.3],color);
  }
}

function ProbabilityVisual() {
  const [step,setStep]=useState(0);
  const phases=['All six outcomes','Keep the even outcomes','Count matches within them'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>The given event sets the denominator</h2>
    <p>Follow P(rolling a six | rolling an even number), one step at a time.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Outcome steps">
      {phases.map((phase,index)=><button type="button" key={phase} aria-pressed={index===step}
        onClick={()=>setStep(index)}>{phase}</button>)}
    </div>
    <GraphFormula formula={['1, 2, 3, 4, 5, 6','B = {2, 4, 6}','P(A | B) = 1/3'][step]} heading={phases[step]}>
      {['The fair die gives each face the same chance.','Once you know the roll is even, three possible faces remain.',
        'Only 6 appears in both A and B, so the numerator is one.'][step]}
    </GraphFormula>
  </section>;
}

function ConditionalProbabilityLab({lab}) {
  const [setup,update]=useState(probabilityStart);
  const {hits,ratio}=conditionalCounts(setup);
  function toggle(key,face) {
    update(state=>({...state,[key]:state[key].includes(face)?state[key].filter(value=>value!==face):[...state[key],face]}));
  }
  return <TopicLabShell lab={lab} category="Probability"
    intro="Build two events for a fair die, then count the outcomes they share."
    summary={<><h2>Count within the given event</h2><ul>
      <li>P(A | B) = P(A ∩ B) ÷ P(B), provided P(B) is positive.</li>
      <li>For a fair die the ratio simplifies to the number of shared faces divided by the number of faces in B.</li>
      <li>Conditioning on an empty event leaves this ratio undefined.</li></ul></>}
    visual={<ProbabilityVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Build a reduced sample space</h2>
        <p>Keep A as the face 6 and build two different sets for B. Then try excluding 6 and compare the result with the case where B is empty.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Six rotatable blocks showing the possible die faces and which belong to both events"
          draw={(ctx,width,height,view)=>drawOutcomeBoard(ctx,width,height,view,setup,'matches')} />
        <p className="lens-optics-note">Bright blocks belong to B. Green blocks also belong to A. Dark blocks are outside B.</p>
      </div><aside className="lens-controls" aria-label="Event controls">
        <div className="lens-controls-header"><h2>Toggle faces in each event</h2><button type="button" onClick={()=>update(probabilityStart)}>Reset</button></div>
        {[['wanted','A · Event of interest'],['given','B · Given event']].map(([key,label])=>
          <div key={key}><h3>{label}</h3><div className="lens-actions photo-motion" role="group" aria-label={label}>
            {dieFaces.map(face=><button type="button" key={face} aria-pressed={setup[key].includes(face)}
              aria-label={label+' face '+face} onClick={()=>toggle(key,face)}>{face}</button>)}
          </div></div>)}
      </aside></div>
      <dl className="lens-readouts"><div><dt>Faces in B</dt><dd>{setup.given.length}</dd></div>
        <div><dt>Faces in both A and B</dt><dd>{hits.length}</dd></div>
        <div><dt>P(A | B)</dt><dd>{ratio===null?'Undefined':hits.length+'/'+setup.given.length+' = '+(ratio*100).toFixed(1)+'%'}</dd></div></dl>
    </section>} />;
}


function drawRaisedTile(plot,{x,y,z=0,width=1.5,height=.9,label,active=false}) {
  const depth=.4;
  const border=active?'#a2ffd1':'#7e9dbf';
  const front=active?'#26735b':'#243e63';
  plot.path([[x,y,z],[x+width,y,z],[x+width,y+height,z],[x,y+height,z]],{stroke:border,fill:'#182b4a'});
  plot.path([[x,y,z],[x,y+height,z],[x,y+height,z+depth],[x,y,z+depth]],{stroke:border,fill:'#446287'});
  plot.path([[x+width,y,z],[x+width,y+height,z],[x+width,y+height,z+depth],[x+width,y,z+depth]],{stroke:border,fill:'#1b3455'});
  plot.path([[x,y,z+depth],[x+width,y,z+depth],[x+width,y+height,z+depth],[x,y+height,z+depth]],{stroke:border,fill:front,weight:active?2:1});
  plot.label(label,[x+width/2,y+height/2-.05,z+depth],active?'#d5ffe9':'#deecff');
}

const traceBlocks=[
  {key:'try',label:'try',x:-3.7,y:.45},
  {key:'except',label:'except',x:-.85,y:1.55},
  {key:'else',label:'else',x:-.85,y:-.65},
  {key:'finally',label:'finally',x:2,y:.45},
];

function buildExceptionTrace(input,divisor) {
  const text=input.trim();
  const integer=/^[+-]?[0-9](?:_?[0-9])*$/.test(text);
  const error=integer?(divisor===0?'ZeroDivisionError':null):'ValueError';
  const quotient=error?null:Number(text.replaceAll('_',''))/divisor;
  return error
    ?[{key:'try',description:'Evaluate int(text) / divisor.'},{key:'except',description:error+' matches an exception handler.'},{key:'finally',description:'Close the simulated input resource.'}]
    :[{key:'try',description:'Evaluate int(text) / divisor.'},{key:'else',description:'The calculation succeeds. Result: '+quotient+'.'},{key:'finally',description:'Close the simulated input resource.'}];
}

function drawExceptionTrace(context,width,height,view,trace,step) {
  const plot=mathPlane(context,width,height,view,4.5,3.1);
  const lit=new Set(trace.slice(0,step+1).map(item=>item.key));
  for(const [from,to] of [[0,1],[0,2],[1,3],[2,3]]){
    const a=traceBlocks[from],b=traceBlocks[to];
    const active=lit.has(a.key)&&lit.has(b.key);
    plot.path([[a.x+1.65,a.y+.45,.15],[b.x,b.y+.45,.15]],{stroke:active?'#a2ffd1':'#5e7698',weight:active?3:1.5,dash:active?[]:[5,4]});
  }
  for(const tile of traceBlocks)drawRaisedTile(plot,{...tile,width:1.65,active:lit.has(tile.key)});
  if(step>=0){
    const current=traceBlocks.find(item=>item.key===trace[step].key);
    plot.point([current.x+.82,current.y+1.19,.55],'#ffd293',5.7);
  }
}

function ExceptionVisual() {
  const [error,choose]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Both paths reach cleanup</h2>
    <p>The try block runs first. The next block depends on the result of the calculation.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={error} onClick={()=>choose(value=>!value)}>
      {error?'Show a successful calculation':'Show a handled exception'}</button></div>
    <GraphFormula formula={error?'try → except → finally':'try → else → finally'}
      heading={error?'A matching handler catches the exception':'The calculation finishes normally'}>
      {error?'Python skips the rest of try, enters the matching handler and then runs cleanup.':'Python executes else after try completes without an exception. Cleanup runs on exit.'}
    </GraphFormula>
  </section>;
}

function ExceptionTraceLab({lab}) {
  const [input,setInput]=useState('42');
  const [divisor,setDivisor]=useState(2);
  const [step,setStep]=useState(-1);
  const trace=buildExceptionTrace(input,divisor);
  const message=step<0?'Ready to enter try.':trace[step].description;
  return <TopicLabShell lab={lab} category="Exception Handling in Python"
    intro="Step through a calculation and follow how Python routes success, ValueError and ZeroDivisionError."
    summary={<><h2>Follow the blocks in order</h2><ul>
      <li>The try block contains an operation that can raise an exception.</li>
      <li>A matching except block handles its exception. The else block runs when try completes normally.</li>
      <li>The finally block runs when execution leaves the try statement, including after a handled exception.</li></ul></>}
    visual={<ExceptionVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Walk the program one block at a time</h2>
        <p>Try an integer, a word and then a zero divisor. Compare the route and the state of the resource.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable Python control-flow board showing the active path"
          draw={(ctx,width,height,view)=>drawExceptionTrace(ctx,width,height,view,trace,step)} />
        <p className="lens-optics-note">Green marks blocks that ran. Gold marks the current block.</p>
      </div><aside className="lens-controls" aria-label="Python inputs and trace controls">
        <div className="lens-controls-header"><h2>Calculation inputs</h2><button type="button" onClick={()=>setStep(-1)}>Restart trace</button></div>
        <label className="lens-slider"><span>Text passed to int()</span>
          <input type="text" value={input} maxLength={14} onChange={event=>{setInput(event.target.value);setStep(-1);}} /></label>
        <LensSlider label="Divisor" value={divisor} min={-5} max={5} step={1} unit="" onChange={value=>{setDivisor(value);setStep(-1);}} />
        <div className="lens-actions photo-motion"><button type="button" disabled={step===trace.length-1}
          onClick={()=>setStep(index=>index+1)}>{step<0?'Enter try':'Step forward'}</button></div>
        <p>Model input accepts signed whole numbers written with ASCII digits.</p>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Current block</dt><dd>{step<0?'Ready':trace[step].key}</dd></div>
        <div><dt>Resource state</dt><dd>{step===2?'Closed':step<0?'Ready':'Open'}</dd></div></dl>
      <p className="lens-optics-note" role="status">{message}</p>
    </section>} />;
}


const fileInitial={contents:'A|B',mode:null,cursor:0,result:'File ready.'};

function fileTransition(state,action,value='') {
  if(action==='open'){
    const contents=value==='w'?'':state.contents;
    return {contents,mode:value,cursor:value==='a'?contents.length:0,result:value==='w'?'File cleared on open.':'File opened at '+(value==='a'?'the end.':'the start.')};
  }
  if(action==='close')return {...state,mode:null,result:'File closed.'};
  if(action==='read'&&state.mode==='r')return {...state,cursor:state.contents.length,result:state.contents.slice(state.cursor)||'(end of file)'};
  if(action==='write'&&(state.mode==='w'||state.mode==='a')){
    const contents=state.contents+value;
    return {...state,contents,cursor:contents.length,result:'Text written.'};
  }
  return state;
}

function drawTextFile(context,width,height,view,model) {
  const plot=mathPlane(context,width,height,view,4.35,2.8);
  const characters=Array.from(model.contents);
  const offset=Math.max(0,characters.length-12);
  for(let i=0;i<12;i++){
    const x=(i%6-3)*1.17,y=i<6?.3:-1.05;
    const index=i+offset;
    drawRaisedTile(plot,{x,y,width:1.03,height:1,label:characters[index]??'·',active:characters[index]!==undefined});
    plot.label(String(index),[x+.515,y-.29,.22]);
  }
  const position=Array.from(model.contents.slice(0,model.cursor)).length-offset;
  if(model.mode&&position>=0){
    const i=Math.min(position,11),x=(i%6-3)*1.17+(position>11?1.03:0),y=i<6?.3:-1.05;
    plot.path([[x,y-.05,.45],[x,y+1.14,.45]],{stroke:'#ffd08c',weight:2.7});
  }
}

function FileModeVisual() {
  const [index,choose]=useState(0);
  const titles=['Read · r','Write · w','Append · a'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>The mode acts as soon as you open the file</h2>
    <p>Start with a file containing A|B and inspect the result of opening it in each mode.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="File modes">
      {titles.map((title,i)=><button type="button" key={title} aria-pressed={index===i} onClick={()=>choose(i)}>{title}</button>)}
    </div>
    <GraphFormula formula={['▏A|B','▏ · · ·','A|B▏'][index]} heading={titles[index]}>
      {['Read starts at the beginning and keeps the original contents.','Write clears the file immediately and starts at position zero.',
        'Append keeps the original contents and adds new text at the end.'][index]}
    </GraphFormula>
  </section>;
}

function FileModesLab({lab}) {
  const [model,update]=useState(fileInitial);
  const [input,setInput]=useState('|C');
  const act=(action,value)=>update(state=>fileTransition(state,action,value));
  return <TopicLabShell lab={lab} category="File Handling in Python"
    intro="Open, write and reopen a simulated text file to see how each mode changes the contents and cursor."
    summary={<><h2>Choose a mode before the operation</h2><ul>
      <li>Mode r opens an existing file for reading at the start.</li>
      <li>Mode w truncates an existing file on open. Mode a preserves it and appends writes.</li>
      <li>Closing the file ends the session. Opening it again applies the new mode.</li></ul></>}
    visual={<FileModeVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Open the same file in two different modes</h2>
        <p>Open in append mode and write new text. Close it and reopen in write mode. Watch what happens before you write again.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable file buffer with a character cursor"
          draw={(ctx,width,height,view)=>drawTextFile(ctx,width,height,view,model)} />
        <p className="lens-optics-note">The gold cursor indicates the next character position. The model shows the final 12 character slots when the file grows.</p>
      </div><aside className="lens-controls" aria-label="File operations">
        <div className="lens-controls-header"><h2>Simulated file</h2><button type="button" onClick={()=>update(fileInitial)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Open mode">
          {['r','w','a'].map(mode=><button key={mode} type="button" disabled={model.mode!==null}
            onClick={()=>act('open',mode)}>Open {mode}</button>)}
        </div>
        <label className="lens-slider"><span>Text to write</span><input type="text" value={input} maxLength={8} onChange={event=>setInput(event.target.value)} /></label>
        <div className="lens-actions photo-motion">
          <button type="button" disabled={model.mode!=='r'} onClick={()=>act('read')}>Read remaining</button>
          <button type="button" disabled={model.mode!=='w'&&model.mode!=='a'} onClick={()=>act('write',input)}>Write text</button>
          <button type="button" disabled={model.mode===null} onClick={()=>act('close')}>Close</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Handle</dt><dd>{model.mode??'Closed'}</dd></div>
        <div><dt>File contents</dt><dd>{model.contents||'(empty)'}</dd></div></dl>
      <p className="lens-optics-note" role="status">{model.result}</p>
    </section>} />;
}


const stackStart={items:['A','B'],message:'B is on top.'};
const stackLimit=6;

function stackAction({items},action,value) {
  if(action==='push'){
    return items.length===stackLimit?{items,message:'The model stack is full.'}:{items:[...items,value],message:'Pushed '+value+' onto the top.'};
  }
  if(!items.length)return {items,message:action==='pop'?'Underflow: the stack is empty.':'The stack is empty.'};
  const top=items.at(-1);
  return action==='pop'?{items:items.slice(0,-1),message:'Popped '+top+'.'}:{items,message:'Top is '+top+'. The stack stays the same.'};
}

function drawStack(context,width,height,view,items) {
  const plot=mathPlane(context,width,height,view,4,3.9);
  plot.path([[-1.55,-3.2,-.55],[1.55,-3.2,-.55],[1.55,-3.2,1],[-1.55,-3.2,1]],{stroke:'#688ab1',fill:'#233852'});
  plot.label('Bottom',[0,-3.55,.5]);
  for(const [i,label] of items.entries()){
    drawRaisedTile(plot,{x:-1.17,y:-3.08+i*.95,width:2.34,height:.78,label,active:i===items.length-1});
  }
  if(items.length)plot.label('Top',[1.92,-2.7+(items.length-1)*.95,.45],'#ffd296');
}

function StackVisual() {
  const [step,choose]=useState(0);
  const phases=['Start with A and B','Push C','Pop the top'];
  const examples=[['A','B'],['A','B','C'],['A','B']];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>The newest item leaves first</h2>
    <p>Follow a push and a pop. Both operations act at the same end of the stack.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Stack example steps">
      {phases.map((phase,i)=><button key={phase} type="button" aria-pressed={i===step} onClick={()=>choose(i)}>{phase}</button>)}
    </div>
    <GraphFormula formula={'Bottom ['+examples[step].join(', ')+'] Top'} heading={phases[step]}>
      {['B arrived after A, so B sits on top.','C goes above B and becomes the new top.','C leaves first. B becomes the top again.'][step]}
    </GraphFormula>
  </section>;
}

function StackLab({lab}) {
  const [state,update]=useState(stackStart);
  const [item,setItem]=useState('C');
  const {items,message}=state;
  const act=action=>update(current=>stackAction(current,action,item.trim()));
  return <TopicLabShell lab={lab} category="Stack"
    intro="Build and empty a stack by moving blocks at its top."
    summary={<><h2>A stack follows last in, first out</h2><ul>
      <li>Push adds to the top. Pop removes and returns the top item.</li>
      <li>Peek reads the top while preserving the stack.</li>
      <li>Popping an empty stack causes underflow. This bench displays up to six blocks.</li></ul></>}
    visual={<StackVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Build a stack and predict the removal order</h2>
        <p>Push two items, peek once and then pop until the stack is empty. Try one more pop to see underflow.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable stack of labelled blocks with the latest item on top"
          draw={(ctx,width,height,view)=>drawStack(ctx,width,height,view,items)} />
        <p className="lens-optics-note">The green block is the one that a pop will remove.</p>
      </div><aside className="lens-controls" aria-label="Stack operations">
        <div className="lens-controls-header"><h2>Stack operations</h2><button type="button" onClick={()=>{update(stackStart);setItem('C');}}>Reset</button></div>
        <label className="lens-slider"><span>Block label</span><input type="text" value={item} maxLength={5} onChange={event=>setItem(event.target.value)} /></label>
        <div className="lens-actions photo-motion">
          <button type="button" disabled={!item.trim()} onClick={()=>act('push')}>Push block</button>
          <button type="button" onClick={()=>act('peek')}>Peek at top</button>
          <button type="button" onClick={()=>act('pop')}>Pop top</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Stack size</dt><dd>{items.length}</dd></div>
        <div><dt>Bottom to top</dt><dd>{items.join(' → ')||'Empty'}</dd></div></dl>
      <p className="lens-optics-note" role="status">{message}</p>
    </section>} />;
}


const queueInitial={items:['A','B'],completed:[],message:'A is first in line.'};
const queueLimit=6;

function queueAction(state,action,value) {
  const {items,completed}=state;
  if(action==='enqueue')return items.length>=queueLimit?{...state,message:'Overflow: all six slots are occupied.'}:
    {...state,items:[...items,value],message:value+' joined at the rear.'};
  if(!items.length)return {...state,message:action==='dequeue'?'Underflow: the queue is empty.':'The queue is empty.'};
  const [first,...rest]=items;
  return action==='dequeue'?{items:rest,completed:[...completed,first],message:'Served '+first+' from the front.'}:
    {...state,message:'Next to be served: '+first+'.'};
}

function drawQueue(context,width,height,view,state) {
  const plot=mathPlane(context,width,height,view,5,2.8);
  plot.path([[-4.15,-.8,-.35],[4.15,-.8,-.35],[4.15,-.8,.85],[-4.15,-.8,.85]],{stroke:'#688ab1',fill:'#233852'});
  plot.label('Front · service',[-3.35,-1.3,.5],'#ffcf9b');
  plot.label('Rear · arrivals',[3.35,-1.3,.5],'#d5e6fd');
  for(let i=0;i<queueLimit;i++){
    drawRaisedTile(plot,{x:-4+i*1.36,y:-.4,width:1.2,height:1,label:state.items[i]??'·',active:i===0&&state.items.length>0});
  }
  const last=state.completed.at(-1);
  if(last!==undefined)drawRaisedTile(plot,{x:-.7,y:1.2,width:1.4,height:.8,label:last,active:true});
  if(last!==undefined)plot.label('Last served',[0,2.35,.4],'#a2ffd1');
}

function QueueVisual() {
  const [step,choose]=useState(0);
  const phases=['Two requests waiting','C joins','One request served'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Arrivals and departures use opposite ends</h2>
    <p>Follow three requests through a first-in, first-out queue.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Queue example steps">
      {phases.map((phase,i)=><button key={phase} type="button" aria-pressed={i===step} onClick={()=>choose(i)}>{phase}</button>)}
    </div>
    <GraphFormula formula={['Front [A, B] Rear','Front [A, B, C] Rear','Front [B, C] Rear'][step]} heading={phases[step]}>
      {['A arrived first and waits at the front.','C enters at the rear. A stays next in line.',
        'A leaves through the front. B becomes the next request.'][step]}
    </GraphFormula>
  </section>;
}

function QueueLab({lab}) {
  const [state,update]=useState(queueInitial);
  const [item,setItem]=useState('C');
  const act=action=>update(current=>queueAction(current,action,item.trim()));
  return <TopicLabShell lab={lab} category="Queue"
    intro="Send requests to the rear of a 3D queue and compare their arrival and service order."
    summary={<><h2>A queue follows first in, first out</h2><ul>
      <li>Enqueue adds to the rear. Dequeue removes from the front.</li>
      <li>Peek reads the front item while leaving it in place.</li>
      <li>Removing from an empty queue produces underflow. A queue with a fixed capacity can overflow.</li></ul></>}
    visual={<QueueVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Serve requests in arrival order</h2>
        <p>Add two requests, peek at the front, then serve the first three. Try adding another request after serving one and see where it goes.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable row of queue slots with the front and last served request marked"
          draw={(ctx,width,height,view)=>drawQueue(ctx,width,height,view,state)} />
        <p className="lens-optics-note">The green block in the row is next to be served. The detached block is the most recently served request.</p>
      </div><aside className="lens-controls" aria-label="Queue operations">
        <div className="lens-controls-header"><h2>Requests</h2><button type="button" onClick={()=>{update(queueInitial);setItem('C');}}>Reset</button></div>
        <label className="lens-slider"><span>Request label</span><input type="text" value={item} maxLength={5} onChange={event=>setItem(event.target.value)} /></label>
        <div className="lens-actions photo-motion">
          <button type="button" disabled={!item.trim()} onClick={()=>act('enqueue')}>Enqueue at rear</button>
          <button type="button" onClick={()=>act('peek')}>Peek at front</button>
          <button type="button" onClick={()=>act('dequeue')}>Dequeue from front</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Front to rear</dt><dd>{state.items.join(' → ')||'Empty'}</dd></div>
        <div><dt>Served so far</dt><dd>{state.completed.join(' → ')||'None'}</dd></div></dl>
      <p className="lens-optics-note" role="status">{state.message}</p>
    </section>} />;
}


const bubbleInitial=[5,2,4,1,6,3];

function bubbleFirstPass(values) {
  const current=[...values];
  const steps=[];
  for(let left=0;left<current.length-1;left++){
    const before=[...current];
    const pair=[current[left],current[left+1]];
    const swapped=pair[0]>pair[1];
    if(swapped){current[left]=pair[1];current[left+1]=pair[0];}
    steps.push({left,pair,swapped,before,after:[...current]});
  }
  return steps;
}

function drawBubble(context,width,height,view,values,step,finished) {
  const plot=mathPlane(context,width,height,view,4.7,4.05);
  plot.path([[-4,-2.5,.05],[4,-2.5,.05]],{stroke:'#7e9ebd'});
  for(const [i,value] of values.entries()){
    const x=(i-2.5)*1.25-.44;
    const h=.65+value*.42;
    drawRaisedTile(plot,{x,y:-2.5,width:.89,height:h,label:String(value),active:finished?i===values.length-1:step&&(i===step.left||i===step.left+1)});
    plot.label(String(i),[x+.445,-2.93,.4]);
  }
  if(step&&!finished)plot.label('Compare',[(step.left-2)*1.25,2.64,.4],'#ffd495');
  if(finished)plot.label('Maximum',[(values.length-1-2.5)*1.25,2.64,.4],'#a2ffd1');
}

function BubbleVisual() {
  const [step,choose]=useState(0);
  const phases=['Start','Compare 4 and 1','Compare 4 and 3'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>One pass moves the largest value to the end</h2>
    <p>Start with [4, 1, 3] and walk through the two adjacent comparisons.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Bubble sort example">
      {phases.map((phase,i)=><button type="button" key={phase} aria-pressed={i===step} onClick={()=>choose(i)}>{phase}</button>)}
    </div>
    <GraphFormula formula={['[4, 1, 3]','[1, 4, 3]','[1, 3, 4]'][step]} heading={phases[step]}>
      {['The first pass compares neighbouring items from left to right.','The larger value moves one position to the right.',
        'The larger value moves right again and reaches its final position.'][step]}
    </GraphFormula>
  </section>;
}

function BubbleSortLab({lab}) {
  const [input,setInput]=useState(bubbleInitial);
  const [completed,stepForward]=useState(0);
  const steps=bubbleFirstPass(input);
  const next=steps[completed];
  const previous=steps[completed-1];
  const values=previous?.after??input;
  return <TopicLabShell lab={lab} category="Sorting"
    intro="Step through one pass of bubble sort and watch the tallest block migrate to the last slot."
    summary={<><h2>Compare neighbours in order</h2><ul>
      <li>For ascending order, swap neighbours when the left value exceeds the right value.</li>
      <li>After one pass, the largest value sits at the end of the list.</li>
      <li>Later passes process the remaining unsorted prefix.</li></ul></>}
    visual={<BubbleVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Watch each comparison move a value</h2>
        <p>Build a list with its largest number first, then put that number last and compare the total swaps.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable bars showing the next adjacent comparison in bubble sort"
          draw={(ctx,width,height,view)=>drawBubble(ctx,width,height,view,values,next,!next)} />
        <p className="lens-optics-note">Green highlights the next pair. At the end of the pass, it marks the maximum.</p>
      </div><aside className="lens-controls" aria-label="Bubble sort controls">
        <div className="lens-controls-header"><h2>First pass</h2><button type="button" onClick={()=>{setInput(bubbleInitial);stepForward(0);}}>Reset</button></div>
        <div className="lens-actions photo-motion">
          <button type="button" disabled={completed===0} onClick={()=>stepForward(value=>value-1)}>Previous comparison</button>
          <button type="button" disabled={!next} onClick={()=>stepForward(value=>value+1)}>Compare next pair</button>
        </div>
        <div className="lens-actions photo-motion" role="group" aria-label="Example lists">
          <button type="button" onClick={()=>{setInput([6,5,4,3,2,1]);stepForward(0);}}>Descending</button>
          <button type="button" onClick={()=>{setInput([1,2,3,4,5,6]);stepForward(0);}}>Ascending</button>
        </div>
        {input.map((value,index)=><LensSlider key={index} label={'Value at index '+index} value={value} min={1} max={7} step={1} unit=""
          onChange={number=>{setInput(list=>list.map((entry,i)=>i===index?number:entry));stepForward(0);}} />)}
      </aside></div>
      <dl className="lens-readouts"><div><dt>Current list</dt><dd>{values.join(', ')}</dd></div>
        <div><dt>Comparisons</dt><dd>{completed} / {steps.length}</dd></div>
        <div><dt>Swaps</dt><dd>{steps.slice(0,completed).filter(step=>step.swapped).length}</dd></div></dl>
      <p className="lens-optics-note" role="status">{previous?(previous.swapped?'Swapped ':'Kept ')+previous.pair.join(' and ')+'.':'Ready to compare the first pair.'}</p>
    </section>} />;
}


const searchBase=[2,4,7,9,13,16,20];

function searchDecisions(values,target) {
  let low=0,high=values.length-1;
  const history=[];
  while(low<=high){
    const mid=Math.floor((low+high)/2);
    const value=values[mid];
    const result=target===value?'found':target<value?'lower':'upper';
    history.push({low,high,mid,value,result});
    if(result==='found')break;
    if(result==='lower')high=mid-1;else low=mid+1;
  }
  return history;
}

function drawSearchBoard(context,width,height,view,values,probe,result) {
  const plot=mathPlane(context,width,height,view,4.7,2.7);
  plot.path([[-4,-.55,.15],[4,-.55,.15]],{stroke:'#7396b9'});
  for(const [i,value] of values.entries()){
    const x=(i-3)*1.14-.5;
    const inRange=probe&&i>=probe.low&&i<=probe.high;
    drawRaisedTile(plot,{x,y:-.4,width:1,height:1.13,label:String(value),active:Boolean(inRange)});
    plot.label(String(i),[x+.5,-.8,.42]);
    if(i===(probe?.mid??result))plot.point([x+.5,1.1,.48],'#ffd291',5);
  }
  if(!probe&&result<0)plot.label('Interval is empty',[0,1.5,.2],'#ffd291');
}

function SearchVisual() {
  const [step,choose]=useState(0);
  const stages=['Compare with the middle','Discard the upper half','Find the target'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Sorted order makes half the list unnecessary</h2>
    <p>Find 4 in the list [2, 4, 6, 8, 10].</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Binary search example">
      {stages.map((stage,i)=><button key={stage} type="button" aria-pressed={i===step} onClick={()=>choose(i)}>{stage}</button>)}
    </div>
    <GraphFormula formula={['[2, 4, 6, 8, 10]','[2, 4]','4 at index 1'][step]} heading={stages[step]}>
      {['The middle value is 6. The target 4 is smaller.','The positions after 6 hold only larger values, so keep the lower interval.',
        'After comparing with 2, only the index holding 4 remains.'][step]}
    </GraphFormula>
  </section>;
}

function BinarySearchLab({lab}) {
  const [target,setTarget]=useState(13);
  const [offset,setOffset]=useState(0);
  const [completed,setCompleted]=useState(0);
  const values=searchBase.map(value=>value+offset);
  const steps=searchDecisions(values,target);
  const next=steps[completed];
  const previous=steps[completed-1];
  const result=previous?.result==='found'?previous.mid:-1;
  const detail=previous?previous.result==='found'?'Found '+target+' at index '+result+'.':
    next?target+(previous.result==='lower'?' < ':' > ')+previous.value+'. Keep the '+previous.result+' half.':
      'The interval is empty. The target is absent.':'Start with the entire ordered list.';
  return <TopicLabShell lab={lab} category="Searching"
    intro="Search for a target and watch the candidate interval shrink after each comparison."
    summary={<><h2>Compare with the midpoint of the active interval</h2><ul>
      <li>Binary search requires sorted data.</li>
      <li>On a mismatch, keep the side where the target could still occur.</li>
      <li>A match returns an index. An empty interval means the target is absent.</li></ul></>}
    visual={<SearchVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Use the same target on two lists</h2>
        <p>Try a match and an absent value. Then shift the entire sorted list and see whether the number of comparisons changes.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable binary search list with the remaining interval and its midpoint marked"
          draw={(ctx,width,height,view)=>drawSearchBoard(ctx,width,height,view,values,next,result)} />
        <p className="lens-optics-note">Green marks the remaining interval. Gold marks the next midpoint or the resulting match.</p>
      </div><aside className="lens-controls" aria-label="Search controls">
        <div className="lens-controls-header"><h2>Search settings</h2><button type="button" onClick={()=>{setTarget(13);setOffset(0);setCompleted(0);}}>Reset</button></div>
        <LensSlider label="Target" value={target} min={0} max={25} step={1} unit="" onChange={value=>{setTarget(value);setCompleted(0);}} />
        <LensSlider label="Shift sorted values" value={offset} min={0} max={5} step={1} unit="" onChange={value=>{setOffset(value);setCompleted(0);}} />
        <div className="lens-actions photo-motion">
          <button type="button" disabled={completed===0} onClick={()=>setCompleted(value=>value-1)}>Previous</button>
          <button type="button" disabled={!next} onClick={()=>setCompleted(value=>value+1)}>Compare midpoint</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Active index interval</dt><dd>{next?next.low+' to '+next.high:result>=0?'Match at '+result:'Empty'}</dd></div>
        <div><dt>Comparisons</dt><dd>{completed}</dd></div>
        <div><dt>Last probe</dt><dd>{previous?.value??'None'}</dd></div></dl>
      <p className="lens-optics-note" role="status">{detail}</p>
    </section>} />;
}


const dataBenchStart={field:'visits',offset:0,visits:8,house:'Blue'};
const typeLabels={visits:'Visit count',house:'Club',id:'Student ID'};

function dataBench({field,offset,visits,house}) {
  const rows=[{id:101+offset,house:'Blue',visits:4},{id:102+offset,house:'Gold',visits:5},
    {id:103+offset,house:'Blue',visits:6},{id:104+offset,house,visits}];
  const values=rows.map(row=>row[field]);
  if(field==='visits')return {rows,values,bars:values.map((value,index)=>['Row '+(index+1),value]),mean:values.reduce((a,b)=>a+b,0)/values.length};
  const labels=[...new Set(values)];
  return {rows,values,bars:labels.map(label=>[label,values.filter(value=>value===label).length]),mean:null};
}

function drawDataBench(context,width,height,view,bars) {
  const plot=mathPlane(context,width,height,view,4.4,3.7);
  for(const [i,[label,value]] of bars.entries()){
    const x=(i-(bars.length-1)/2)*1.65-.58;
    drawRaisedTile(plot,{x,y:-2.55,width:1.16,height:.55+value*.4,label:String(value),active:true});
    plot.label(label,[x+.58,-2.98,.4]);
  }
}

function DataTypesVisual() {
  const [field,setField]=useState('visits');
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Digits can label something or measure it</h2>
    <p>Compare three columns describing the same group of library visitors.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Data field examples">
      {Object.entries(typeLabels).map(([key,label])=><button key={key} type="button" aria-pressed={key===field} onClick={()=>setField(key)}>{label}</button>)}
    </div>
    <GraphFormula formula={{visits:'4, 5, 6, 8',house:'Blue, Gold, Blue, Blue',id:'101, 102, 103, 104'}[field]} heading={typeLabels[field]}>
      {{visits:'The difference between eight and four visits is meaningful.',house:'Count occurrences of each label to compare the clubs.',
        id:'Adding 100 to every ID changes the names used to identify the records. It changes none of their measurements.'}[field]}
    </GraphFormula>
  </section>;
}

function DataTypesLab({lab}) {
  const [setup,update]=useState(dataBenchStart);
  const {rows,bars,mean}=dataBench(setup);
  const change=(key,value)=>update(state=>({...state,[key]:value}));
  return <TopicLabShell lab={lab} category="Understanding Data"
    intro="Change a library dataset and see which graph and summary fit a measured value, a category or an identifier."
    summary={<><h2>The meaning of a column determines the analysis</h2><ul>
      <li>Measured quantities and counts support meaningful arithmetic such as a mean.</li>
      <li>Categorical data describe labels. Frequencies count records for each label.</li>
      <li>A numeric ID identifies a record. Its magnitude carries no measurement meaning.</li></ul></>}
    visual={<DataTypesVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Change a value in each kind of column</h2>
        <p>Shift all the IDs, change the last club and change the last visit count. Watch what each operation does to its graph.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="3D bars for the selected dataset field"
          draw={(ctx,width,height,view)=>drawDataBench(ctx,width,height,view,bars)} />
        <p className="lens-optics-note">{mean===null?'Bar labels are categories or IDs. Heights count records.':'Each bar is a row. Its height encodes the visitor’s visit count.'}</p>
      </div><aside className="lens-controls" aria-label="Data editing controls">
        <div className="lens-controls-header"><h2>Fields and values</h2><button type="button" onClick={()=>update(dataBenchStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Graph field">
          {Object.entries(typeLabels).map(([key,label])=><button type="button" key={key} aria-pressed={key===setup.field} onClick={()=>change('field',key)}>{label}</button>)}
        </div>
        <LensSlider label="Last student's visit count" value={setup.visits} min={0} max={10} step={1} unit="" onChange={value=>change('visits',value)} />
        <LensSlider label="Relabel IDs by adding" value={setup.offset} min={0} max={300} step={100} unit="" onChange={value=>change('offset',value)} />
        <div className="lens-actions photo-motion"><button type="button" onClick={()=>change('house',setup.house==='Blue'?'Gold':'Blue')}>Switch last student’s club</button></div>
      </aside></div>
      <div className="photo-table"><table><caption>Sample library records</caption><thead><tr><th scope="col">Student ID</th><th scope="col">Club</th><th scope="col">Visit count</th></tr></thead>
        <tbody>{rows.map(row=><tr key={row.id}><td>{row.id}</td><td>{row.house}</td><td>{row.visits}</td></tr>)}</tbody></table></div>
      <dl className="lens-readouts"><div><dt>Rows</dt><dd>{rows.length}</dd></div>
        <div><dt>Summary</dt><dd>{mean===null?bars.map(([label,count])=>label+': '+count).join(' · '):'Mean '+mean.toFixed(2)}</dd></div></dl>
    </section>} />;
}


const databaseStart={students:[1,2],loans:[1,2,1],message:'Every loan points to an existing student.'};
const databaseNames={1:'Ari',2:'Mira',3:'Dev',4:'Noor'};

function databaseAction(state,action,id) {
  if(action==='student'){
    return state.students.includes(id)?{...state,message:'Rejected: student ID '+id+' is already in use.'}:
      {...state,students:[...state.students,id],message:'Student '+id+' added.'};
  }
  if(!state.students.includes(id))return {...state,message:'Rejected: no student with ID '+id+' exists.'};
  if(state.loans.length>=6)return {...state,message:'The model board shows up to six loans.'};
  return {...state,loans:[...state.loans,id],message:'Loan '+(state.loans.length+1)+' added for student '+id+'.'};
}

function drawDatabase(context,width,height,view,state,id) {
  const plot=mathPlane(context,width,height,view,5.15,4.15);
  const studentY=index=>2.1-index*1.02;
  const loanY=index=>2.1-index*.92;
  plot.label('Students · primary key',[-2.54,3.3,.4]);
  plot.label('Loans · foreign key',[2.54,3.3,.4]);
  for(const [i,value] of state.loans.entries()){
    const selected=value===id;
    plot.path([[1.25,loanY(i)+.31,.55],[-1.25,studentY(state.students.indexOf(value))+.35,.55]],
      {stroke:selected?'#92ffd1':'#667fa8',weight:selected?2.5:1.15});
  }
  state.students.forEach((value,i)=>drawRaisedTile(plot,{x:-3.85,y:studentY(i),width:2.6,height:.7,label:value+' · '+databaseNames[value],active:value===id}));
  state.loans.forEach((value,i)=>drawRaisedTile(plot,{x:1.25,y:loanY(i),width:2.6,height:.65,label:'L'+(i+1)+' → '+value,active:value===id}));
}

function DatabaseVisual() {
  const [foreign,show]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>One student can have many loans</h2>
    <p>Inspect how two tables use the same ID for different jobs.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={foreign} onClick={()=>show(value=>!value)}>
      {foreign?'Inspect the primary key':'Inspect the foreign key'}</button></div>
    <GraphFormula formula={foreign?'L1 → 1 ← L3':'Student 1 · Ari'} heading={foreign?'Two rows refer to Ari':'One unique student row'}>
      {foreign?'Each loan has its own loan ID. Its student ID can repeat in multiple loans.':'The student ID is unique in Students. The name alone could be shared.'}
    </GraphFormula>
  </section>;
}

function DatabaseKeysLab({lab}) {
  const [state,update]=useState(databaseStart);
  const [id,setID]=useState(1);
  const act=action=>update(current=>databaseAction(current,action,id));
  return <TopicLabShell lab={lab} category="Database Concepts"
    intro="Add rows to two related tables and watch the database accept or reject their keys."
    summary={<><h2>Keys identify records and connect tables</h2><ul>
      <li>The primary key identifies exactly one row in its own table.</li>
      <li>A foreign key in Loans references a primary key in Students.</li>
      <li>Several loans may reference the same student. Every loan here requires a valid student ID.</li></ul></>}
    visual={<DatabaseVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Test a missing reference and a duplicate key</h2>
        <p>Try adding a loan for ID 3 before adding that student. Then add student 3 and try the same loan again.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable Students and Loans tables with lines between matching keys"
          draw={(ctx,width,height,view)=>drawDatabase(ctx,width,height,view,state,id)} />
        <p className="lens-optics-note">A line links each loan to its student. Green highlights rows that use the selected student ID.</p>
      </div><aside className="lens-controls" aria-label="Database controls">
        <div className="lens-controls-header"><h2>Insert a row</h2><button type="button" onClick={()=>{update(databaseStart);setID(1);}}>Reset</button></div>
        <LensSlider label="Student ID" value={id} min={1} max={4} step={1} unit="" onChange={setID} />
        <div className="lens-actions photo-motion">
          <button type="button" onClick={()=>act('student')}>Add student</button>
          <button type="button" onClick={()=>act('loan')}>Add loan for this student</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Student IDs</dt><dd>{state.students.join(', ')}</dd></div>
        <div><dt>Student IDs in Loans</dt><dd>{state.loans.join(', ')}</dd></div>
        <div><dt>Loans for selected ID</dt><dd>{state.loans.filter(value=>value===id).length}</dd></div></dl>
      <p className="lens-optics-note" role="status">{state.message}</p>
    </section>} />;
}


const queryFields=['Name','Club','Score'];
const queryRows=[['Ari','Blue',66],['Mira','Gold',81],['Dev','Blue',92],['Noor','Gold',74]];
const queryStart={selected:[0,2],minimum:75,club:'All'};

function querySample({selected,minimum,club}) {
  return queryRows.map(row=>({row,keep:row[2]>=minimum&&(club==='All'||row[1]===club)}))
    .map(entry=>({...entry,projected:selected.map(index=>entry.row[index])}));
}

function drawTableBoard(context,width,height,view,{headings,rows,isActive}) {
  const plot=mathPlane(context,width,height,view,5.05,4.2);
  const pitch=Math.min(2.22,8.8/headings.length);
  const start=-pitch*headings.length/2;
  headings.forEach((label,index)=>drawRaisedTile(plot,{x:start+index*pitch,y:2.65,width:pitch-.13,height:.65,label}));
  rows.forEach((row,r)=>row.forEach((value,c)=>drawRaisedTile(plot,{
    x:start+c*pitch,y:1.65-r*.93,width:pitch-.13,height:.73,label:String(value??'NULL'),active:isActive(r,c),
  })));
}

function QueryVisual() {
  const [step,show]=useState(0);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>A filter keeps rows. A selection keeps columns.</h2>
    <p>Trace a query that requests only names from a table of students.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Query clause examples">
      {['WHERE','SELECT'].map((name,i)=><button type="button" key={name} aria-pressed={i===step} onClick={()=>show(i)}>{name}</button>)}
    </div>
    <GraphFormula formula={step?'SELECT Name':'WHERE Score ≥ 75'} heading={step?'Keep only the name column':'Keep the records that qualify'}>
      {step?'Mira and Dev appear in the result. Score was used to filter without appearing in the output.':
        'Mira and Dev qualify. Their scores are 81 and 92.'}
    </GraphFormula>
  </section>;
}

function QueryFilterLab({lab}) {
  const [setup,update]=useState(queryStart);
  const rows=querySample(setup);
  const result=rows.filter(entry=>entry.keep);
  const {selected,minimum,club}=setup;
  const clause='SELECT '+selected.map(index=>queryFields[index]).join(', ')+' FROM Students WHERE Score >= '+minimum+(club==='All'?'':" AND Club = '"+club+"'")+';';
  const change=(key,value)=>update(state=>({...state,[key]:value}));
  return <TopicLabShell lab={lab} category="Structured Query Language (SQL)"
    intro="Build a SELECT query and watch the output change as you filter rows and project columns."
    summary={<><h2>Choose columns and apply a condition</h2><ul>
      <li>FROM identifies the source table. WHERE chooses rows that satisfy a condition.</li>
      <li>SELECT names the columns returned for each qualifying row.</li>
      <li>A column can appear in WHERE even when it is absent from the result.</li></ul></>}
    visual={<QueryVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Filter by a score you leave out of the result</h2>
        <p>Hide Score from SELECT and raise the threshold. Then keep the threshold fixed and change the columns.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable source table with qualifying cells highlighted"
          draw={(ctx,width,height,view)=>drawTableBoard(ctx,width,height,view,{headings:queryFields,rows:queryRows,
            isActive:(row,col)=>rows[row].keep&&selected.includes(col)})} />
        <p className="lens-optics-note">Green cells meet both the row filter and the column selection.</p>
      </div><aside className="lens-controls" aria-label="Query controls">
        <div className="lens-controls-header"><h2>Build the query</h2><button type="button" onClick={()=>update(queryStart)}>Reset</button></div>
        <LensSlider label="Minimum score" value={minimum} min={60} max={100} step={1} unit="" onChange={value=>change('minimum',value)} />
        <div className="lens-actions photo-motion" role="group" aria-label="Filter by club">
          {['All','Blue','Gold'].map(value=><button type="button" key={value} aria-pressed={club===value}
            onClick={()=>change('club',value)}>{value}</button>)}
        </div>
        <div className="lens-actions photo-motion" role="group" aria-label="Output columns">
          {queryFields.map((field,i)=><button type="button" key={field} aria-pressed={selected.includes(i)}
            disabled={selected.length===1&&selected.includes(i)} onClick={()=>change('selected',
              selected.includes(i)?selected.filter(col=>col!==i):[...selected,i].sort())}>{field}</button>)}
        </div>
      </aside></div>
      <p><code>{clause}</code></p>
      <div className="photo-table"><table><caption>Query result · {result.length} rows</caption>
        <thead><tr>{selected.map(index=><th scope="col" key={index}>{queryFields[index]}</th>)}</tr></thead>
        <tbody>{result.map(({row,projected})=><tr key={row[0]}>{projected.map((value,i)=><td key={i}>{value}</td>)}</tr>)}
          {!result.length&&<tr><td colSpan={selected.length}>No rows match.</td></tr>}</tbody></table></div>
    </section>} />;
}


const topologyStart={kind:'star',count:4,switchOnline:true};
const topologyNodeLimit=6;

function topologyLinks({kind,count}) {
  if(kind==='star')return Array.from({length:count},(_,index)=>[index,count]);
  return Array.from({length:count},(_,left)=>Array.from({length:count-left-1},(_,right)=>[left,left+right+1])).flat();
}

function topologyRoute({kind,count,switchOnline}) {
  return kind==='mesh'?[0,count-1]:switchOnline?[0,count,count-1]:[];
}

function drawTopology(context,width,height,view,setup) {
  const {count,kind}=setup;
  const plot=mathPlane(context,width,height,view,4.65,4);
  const nodes=Array.from({length:count},(_,i)=>{
    const angle=i*2*Math.PI/count+Math.PI/2;
    return [3.25*Math.cos(angle),2.55*Math.sin(angle),i%2*.65];
  });
  nodes.push([0,0,.55]);
  const route=topologyRoute(setup);
  const edges=topologyLinks(setup);
  for(const [a,b] of edges){
    const used=route.some((id,i)=>i>0&&((id===a&&route[i-1]===b)||(id===b&&route[i-1]===a)));
    plot.path([nodes[a],nodes[b]],{stroke:used?'#9fffd1':'#6685a9',weight:used?3.4:1.4,dash:route.length?[]:[5,4]});
  }
  nodes.slice(0,kind==='star'?count+1:count).forEach(([x,y,z],i)=>drawRaisedTile(plot,{
    x:x-.48,y:y-.36,z,width:.96,height:.72,label:i===count?'SW':String(i+1),active:route.includes(i),
  }));
}

function TopologyVisual() {
  const [mesh,change]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>The wiring determines the route</h2>
    <p>Compare how a message from computer 1 reaches computer 4.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={mesh} onClick={()=>change(value=>!value)}>
      {mesh?'Trace the star':'Trace the full mesh'}</button></div>
    <GraphFormula formula={mesh?'Computer 1 → Computer 4':'Computer 1 → Switch → Computer 4'}
      heading={mesh?'One direct link per pair':'One link per computer'}>
      {mesh?'A full mesh connects each pair directly. The link count grows rapidly as computers are added.':
        'Every computer connects to the same switch. The switch forwards traffic between endpoints.'}
    </GraphFormula>
  </section>;
}

function NetworkTopologyLab({lab}) {
  const [setup,update]=useState(topologyStart);
  const {kind,count,switchOnline}=setup;
  const route=topologyRoute(setup);
  const change=(key,value)=>update(state=>({...state,[key]:value}));
  return <TopicLabShell lab={lab} category="Computer Networks"
    intro="Rewire classroom computers between a star and a full mesh and trace a route across the model."
    summary={<><h2>Compare link count and dependency</h2><ul>
      <li>A star with n computers uses n links to a central switch.</li>
      <li>A full mesh directly connects each pair and uses n(n − 1)/2 links.</li>
      <li>When a star’s central switch is offline, its connected computers lose their route through it.</li></ul></>}
    visual={<TopologyVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Grow the network, then take the simulated switch offline</h2>
        <p>Add computers in each layout and compare link counts. Switch back to the star and see what happens to the highlighted route when its switch is offline.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable network showing computer links and the selected route"
          draw={(ctx,width,height,view)=>drawTopology(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Green shows the path from computer 1 to the last computer. SW marks the switch.</p>
      </div><aside className="lens-controls" aria-label="Topology controls">
        <div className="lens-controls-header"><h2>Wiring and availability</h2><button type="button" onClick={()=>update(topologyStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Network layout">
          {['star','mesh'].map(value=><button type="button" key={value} aria-pressed={kind===value}
            onClick={()=>change('kind',value)}>{value==='star'?'Star':'Full mesh'}</button>)}
        </div>
        <LensSlider label="Computers" value={count} min={3} max={topologyNodeLimit} step={1} unit="" onChange={value=>change('count',value)} />
        <div className="lens-actions photo-motion"><button type="button" disabled={kind!=='star'} aria-pressed={!switchOnline}
          onClick={()=>change('switchOnline',!switchOnline)}>{switchOnline?'Take switch offline':'Restore switch'}</button></div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Physical links</dt><dd>{topologyLinks(setup).length}</dd></div>
        <div><dt>Active route</dt><dd>{route.length?route.map(index=>index===count?'SW':index+1).join(' → '):'Unavailable'}</dd></div>
        <div><dt>Links traversed</dt><dd>{route.length?route.length-1:'—'}</dd></div></dl>
    </section>} />;
}


const duplexInitial={mode:'half',packets:[],deliveries:[],message:'The channel is idle.'};

function duplexAdvance(state,action) {
  const {mode,packets,deliveries}=state;
  if(action==='tick'){
    const moved=packets.map(packet=>({...packet,phase:packet.phase+1}));
    return {...state,packets:moved.filter(packet=>packet.phase<3),
      deliveries:[...deliveries,...moved.filter(packet=>packet.phase===3).map(packet=>packet.direction)],
      message:moved.some(packet=>packet.phase===3)?'Transmission delivered.':moved.length?'Signals moved along the channel.':'The channel is idle.'};
  }
  const offers=(action==='both'?['AB','BA']:[action]).filter(direction=>mode!=='simple'||direction==='AB');
  let active=[...packets];
  for(const direction of offers){
    if(active.some(packet=>packet.direction===direction)||(mode==='half'&&active.length))continue;
    active=[...active,{direction,phase:0}];
  }
  const added=active.length-packets.length;
  return {...state,packets:active,message:added===2?'Both directions started.':
    added===1?'One direction started.':mode==='simple'&&action==='BA'?'Simplex allows A to B only.':'That direction must wait for an available channel.'};
}

function drawDuplex(context,width,height,view,{mode,packets}) {
  const plot=mathPlane(context,width,height,view,4.7,3.2);
  drawRaisedTile(plot,{x:-4.05,y:-.58,width:1.3,height:1.15,label:'A',active:packets.some(p=>p.direction==='AB')});
  drawRaisedTile(plot,{x:2.75,y:-.58,width:1.3,height:1.15,label:'B',active:packets.some(p=>p.direction==='BA')});
  const lanes=mode==='full'?[.48,-.48]:[0];
  for(const y of lanes)plot.path([[-2.58,y,.1],[2.58,y,.1]],{stroke:'#7d9abb',weight:2});
  for(const {direction,phase} of packets){
    const forward=direction==='AB';
    const x=(forward?1:-1)*(-2.45+phase*1.63);
    const y=mode==='full'?(forward?.48:-.48):0;
    const fill=forward?'#89fbc6':'#ffc58f';
    const arrow=forward?1:-1;
    plot.path([[x+arrow*.32,y,.42],[x-arrow*.28,y+.26,.42],[x-arrow*.28,y-.26,.42]],{stroke:fill,fill});
  }
}

function TransmissionVisual() {
  const [mode,choose]=useState(0);
  const labels=['Simplex','Half-duplex','Full-duplex'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Direction and timing define the channel</h2>
    <p>Compare a broadcast, a push-to-talk radio and a phone conversation.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Communication modes">
      {labels.map((label,i)=><button type="button" key={label} aria-pressed={i===mode} onClick={()=>choose(i)}>{label}</button>)}
    </div>
    <GraphFormula formula={['A → B only','A → B or A ← B','A → B and A ← B'][mode]} heading={labels[mode]}>
      {['A sends and B receives.','Either endpoint can send when the other is quiet.','Both endpoints can send and receive at the same time.'][mode]}
    </GraphFormula>
  </section>;
}

function TransmissionLab({lab}) {
  const [state,update]=useState(duplexInitial);
  const send=action=>update(value=>duplexAdvance(value,action));
  return <TopicLabShell lab={lab} category="Data Communication"
    intro="Send packets from either end of a simulated channel and observe when they can cross together."
    summary={<><h2>Compare the directions the channel supports</h2><ul>
      <li>Simplex has one fixed direction.</li><li>Half-duplex supports both directions, one at a time.</li>
      <li>Full-duplex allows simultaneous transmission in both directions.</li></ul></>}
    visual={<TransmissionVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Try sending from both ends</h2>
        <p>Start both ends together in each mode. Advance the channel until the transmissions finish, then try the other direction.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable channel showing packets between endpoints A and B"
          draw={(ctx,width,height,view)=>drawDuplex(ctx,width,height,view,state)} />
        <p className="lens-optics-note">Green travels A to B. Gold travels B to A. In simultaneous mode each direction is drawn on a separate lane.</p>
      </div><aside className="lens-controls" aria-label="Transmission controls">
        <div className="lens-controls-header"><h2>Channel and signals</h2><button type="button" onClick={()=>update(duplexInitial)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Channel mode">
          {[['simple','Simplex'],['half','Half-duplex'],['full','Full-duplex']].map(([mode,label])=>
            <button type="button" key={mode} aria-pressed={state.mode===mode} onClick={()=>update({...duplexInitial,mode})}>{label}</button>)}
        </div><div className="lens-actions photo-motion">
          <button type="button" onClick={()=>send('AB')}>Send A → B</button>
          <button type="button" onClick={()=>send('BA')}>Send B → A</button>
          <button type="button" onClick={()=>send('both')}>Try both</button>
          <button type="button" onClick={()=>send('tick')}>Advance time</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>In flight</dt><dd>{state.packets.length}</dd></div>
        <div><dt>Delivered at A</dt><dd>{state.deliveries.filter(d=>d==='BA').length}</dd></div>
        <div><dt>Delivered at B</dt><dd>{state.deliveries.filter(d=>d==='AB').length}</dd></div></dl>
      <p className="lens-optics-note" role="status">{state.message}</p>
    </section>} />;
}


const safeguardsStart={role:'visitor',restricted:true,verify:true,revision:0};
const demoVersions=['Room 12','Room 14','Room 18'];

function safeguardState({role,restricted,verify,revision}) {
  const permitted=!restricted||role==='staff';
  const stored=demoVersions[revision];
  return {permitted,stored,visible:permitted?stored:null,integrity:verify?(stored===demoVersions[0]?'Matches':'Changed'):'Unchecked'};
}

function drawSafeguards(context,width,height,view,setup) {
  const status=safeguardState(setup);
  const plot=mathPlane(context,width,height,view,4.8,3.35);
  const positions=[[-3.7,.35],[0,.35],[2.9,.35]];
  for(const [i,[x,y]] of positions.entries()){
    const label=[setup.role==='staff'?'Staff':'Visitor',status.permitted?'Read allowed':'Read denied','File'][i];
    drawRaisedTile(plot,{x:x-.66,y:y-.43,width:1.65,height:.95,label,active:i===2||status.permitted});
  }
  plot.path([[-2.68,.37,.15],[-.76,.37,.15]],{stroke:'#8cc3e9',weight:2.2});
  plot.path([[1.01,.37,.15],[2.17,.37,.15]],{stroke:status.permitted?'#a7ffd4':'#e9a594',weight:2.3,dash:status.permitted?[]:[4,4]});
  if(setup.verify){
    plot.path([[3,.02,.35],[3,-1.3,.35],[.94,-1.3,.35]],{stroke:'#b4a8ef',weight:2});
    drawRaisedTile(plot,{x:-1.01,y:-1.75,width:2,height:.9,label:status.integrity,active:status.integrity==='Matches'});
    plot.label('Compare with approved copy',[0,-2.09,.4]);
  }
}

function SafeguardsVisual() {
  const [integrity,change]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Reading a file and trusting its contents are separate questions</h2>
    <p>Compare two safeguards for the same fictional school record.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={integrity} onClick={()=>change(value=>!value)}>
      {integrity?'Inspect read access':'Inspect the integrity check'}</button></div>
    <GraphFormula formula={integrity?'Current ↔ Approved copy':'Reader → Permission → File'}
      heading={integrity?'Integrity asks whether data changed':'Confidentiality controls who can read'}>
      {integrity?'The model compares the stored value with a trusted approved copy. A mismatch flags a change for review.':
        'In this model staff may read a restricted record. Visitors are denied access.'}
    </GraphFormula>
  </section>;
}

function SafeguardsLab({lab}) {
  const [setup,update]=useState(safeguardsStart);
  const status=safeguardState(setup);
  const change=(key,value)=>update(state=>({...state,[key]:value}));
  return <TopicLabShell lab={lab} category="Security Aspects"
    intro="Test read access and an approved-copy check on a fictional school record."
    summary={<><h2>Use a safeguard that fits the property</h2><ul>
      <li>Confidentiality limits who can read protected data.</li>
      <li>Integrity concerns whether data retains its intended value. This bench detects differences against an approved copy.</li>
      <li>A reader can have permission to open a file whose contents still require review.</li></ul></>}
    visual={<SafeguardsVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare access and verification</h2>
        <p>Switch between staff and visitor. Then choose a sample revised room assignment and compare the permissions result with the verification result.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable file permission gate and approved-copy comparison"
          draw={(ctx,width,height,view)=>drawSafeguards(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">The upper path models a read request. The lower path compares the simulated file with the approved copy.</p>
      </div><aside className="lens-controls" aria-label="Defensive security controls">
        <div className="lens-controls-header"><h2>Simulated record</h2><button type="button" onClick={()=>update(safeguardsStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Reader role">
          {['visitor','staff'].map(role=><button type="button" key={role} aria-pressed={setup.role===role}
            onClick={()=>change('role',role)}>{role==='visitor'?'Visitor':'Staff'}</button>)}
        </div>
        <LensSlider label="Sample revision" value={setup.revision} min={0} max={2} step={1} unit="" onChange={value=>change('revision',value)} />
        <label><input type="checkbox" checked={setup.restricted} onChange={event=>change('restricted',event.target.checked)} /> Staff-only read permission</label>
        <label><input type="checkbox" checked={setup.verify} onChange={event=>change('verify',event.target.checked)} /> Compare with approved copy</label>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Read status</dt><dd>{status.permitted?'Allowed':'Denied'}</dd></div>
        <div><dt>Value seen by reader</dt><dd>{status.visible??'Hidden'}</dd></div>
        <div><dt>Integrity check</dt><dd>{status.integrity}</dd></div></dl>
    </section>} />;
}


const projectTestStart={counts:[2,1,0],version:'distinct',result:null};

function loanTest(counts,version) {
  const borrowers=counts.filter(count=>count>0).length;
  const expected=counts.reduce((sum,count)=>sum+count,0);
  const actual=version==='distinct'?borrowers:counts.flatMap((count,index)=>Array(count).fill(index)).length;
  return {borrowers,expected,actual,passes:expected===actual};
}

function drawLoanTest(context,width,height,view,{counts,result}) {
  const plot=mathPlane(context,width,height,view,4.45,3.85);
  counts.forEach((count,index)=>{
    const x=-3.45+index*2.8;
    drawRaisedTile(plot,{x,y:-1.9,width:1.5,height:.65,label:['Ari','Mira','Dev'][index]});
    for(let i=0;i<count;i++)drawRaisedTile(plot,{x:x+.15,y:-1.04+i*.73,width:1.2,height:.53,label:'Loan',active:true});
  });
  if(result){
    plot.label('Expected '+result.expected,[-1.55,2.7,.45]);
    plot.label('Actual '+result.actual,[1.55,2.7,.45],result.passes?'#a0fed0':'#ffc091');
  }
}

function ProjectTestVisual() {
  const [boundary,change]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>A repeated borrower can reveal a counting error</h2>
    <p>The project specification asks for the total number of loans.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={boundary} onClick={()=>change(value=>!value)}>
      {boundary?'Inspect the repeated borrower':'Inspect the empty case'}</button></div>
    <GraphFormula formula={boundary?'0 loans → 0':'2 + 1 loans → 3'} heading={boundary?'Empty input':'Ari borrows twice, Mira once'}>
      {boundary?'An empty table should return zero and leave the program running.':
        'There are three loan records and two borrowers. Counting borrowers would return the wrong number.'}
    </GraphFormula>
  </section>;
}

function ProjectTestsLab({lab}) {
  const [setup,update]=useState(projectTestStart);
  const {counts,version,result}=setup;
  const inputs=(key,value)=>update(state=>({...state,[key]:value,result:null}));
  return <TopicLabShell lab={lab} category="Project Based Learning"
    intro="Build a small loan table and use an expected count to test two report implementations."
    summary={<><h2>Compare the output against the specification</h2><ul>
      <li>A test case specifies input and an expected result.</li>
      <li>Include an ordinary case and a boundary case such as empty input.</li>
      <li>Choose a case that distinguishes two plausible meanings of the same metric.</li></ul></>}
    visual={<ProjectTestVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Find an input that separates the two implementations</h2>
        <p>Run both versions with no loans. Then assign two loans to the same borrower and run them again.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable loan stacks with expected and actual report totals"
          draw={(ctx,width,height,view)=>drawLoanTest(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Each green tile is one loan record. Each column belongs to one borrower.</p>
      </div><aside className="lens-controls" aria-label="Project test controls">
        <div className="lens-controls-header"><h2>Test input and implementation</h2><button type="button" onClick={()=>update(projectTestStart)}>Reset</button></div>
        {['Ari','Mira','Dev'].map((name,index)=><LensSlider key={name} label={name+' loans'} min={0} max={4} step={1} unit=""
          value={counts[index]} onChange={value=>inputs('counts',counts.map((count,i)=>i===index?value:count))} />)}
        <div className="lens-actions photo-motion" role="group" aria-label="Program version">
          {['distinct','rows'].map(value=><button type="button" key={value} aria-pressed={version===value} onClick={()=>inputs('version',value)}>
            {value==='distinct'?'Count borrowers':'Count loan records'}</button>)}
        </div>
        <div className="lens-actions photo-motion"><button type="button" onClick={()=>update(state=>({...state,result:loanTest(state.counts,state.version)}))}>
          Run this test</button></div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Expected</dt><dd>{result?.expected??'—'}</dd></div>
        <div><dt>Actual</dt><dd>{result?.actual??'—'}</dd></div>
        <div><dt>Test result</dt><dd>{result?result.passes?'Pass':'Fail':'Ready'}</dd></div></dl>
    </section>} />;
}


const aggregateStart={values:[10,20,30,0],missing:[false,false,false,true],fn:'AVG'};
const aggregateFunctions=['SUM','AVG','MIN','MAX','COUNT(Marks)','COUNT(*)'];

function sqlAggregate({values,missing,fn}) {
  const column=values.filter((_,i)=>!missing[i]);
  if(fn==='COUNT(*)')return values.length;
  if(fn==='COUNT(Marks)')return column.length;
  if(!column.length)return null;
  if(fn==='MIN')return Math.min(...column);
  if(fn==='MAX')return Math.max(...column);
  const sum=column.reduce((a,b)=>a+b,0);
  return fn==='AVG'?sum/column.length:sum;
}

function AggregateVisual() {
  const [step,choose]=useState(0);
  const names=['Count rows','Count marks','Average marks'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>An empty mark still belongs to a row</h2>
    <p>Use the marks column [10, 20, 30, NULL] to compare the three results.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Aggregate examples">
      {names.map((name,i)=><button type="button" key={name} aria-pressed={i===step} onClick={()=>choose(i)}>{name}</button>)}
    </div>
    <GraphFormula formula={['COUNT(*) = 4','COUNT(Marks) = 3','AVG(Marks) = 60 ÷ 3 = 20'][step]} heading={names[step]}>
      {['COUNT(*) counts every record.','Counting the column counts only non-NULL marks.',
        'The total and divisor both use the three recorded values. A recorded zero would count.'][step]}
    </GraphFormula>
  </section>;
}

function AggregateFunctionsLab({lab}) {
  const [setup,update]=useState(aggregateStart);
  const {fn,missing,values}=setup;
  const answer=sqlAggregate(setup);
  const formula=fn.startsWith('COUNT')?fn:fn+'(Marks)';
  const rows=values.map((value,index)=>['R'+(index+1),missing[index]?null:value]);
  return <TopicLabShell lab={lab} category="Querying and SQL Functions"
    intro="Change marks and mark values as missing to see how each SQL aggregate responds."
    summary={<><h2>An aggregate returns one result for a group</h2><ul>
      <li>SUM, AVG, MIN and MAX use the non-NULL marks. They return NULL if all marks are missing.</li>
      <li>COUNT(Marks) counts non-NULL marks. COUNT(*) counts table rows.</li>
      <li>A numeric zero is a recorded mark and contributes to the average’s denominator.</li></ul></>}
    visual={<AggregateVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Replace a missing value with zero</h2>
        <p>Toggle the last NULL off, leaving its mark at 0. Compare AVG and both counts, then try a column of all NULL values.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable marks table with cells used in the selected aggregate highlighted"
          draw={(ctx,width,height,view)=>drawTableBoard(ctx,width,height,view,{headings:['Record','Marks'],rows,
            isActive:(r,c)=>fn==='COUNT(*)'||c===1&&!missing[r]})} />
        <p className="lens-optics-note">Green shows what the selected aggregate uses.</p>
      </div><aside className="lens-controls" aria-label="Aggregate functions and marks">
        <div className="lens-controls-header"><h2>Aggregate and marks</h2><button type="button" onClick={()=>update(aggregateStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Aggregate">
          {aggregateFunctions.map(name=><button type="button" key={name} aria-pressed={name===fn} onClick={()=>update(state=>({...state,fn:name}))}>{name}</button>)}
        </div>
        {values.map((value,i)=><div key={i}>
          <LensSlider label={'Record '+(i+1)+' mark'} value={value} min={0} max={100} step={5} unit="" onChange={number=>update(state=>({...state,values:state.values.map((v,j)=>i===j?number:v)}))} />
          <label><input type="checkbox" checked={missing[i]} onChange={event=>{const checked=event.target.checked;
            update(state=>({...state,missing:state.missing.map((v,j)=>i===j?checked:v)}));}} /> Store NULL for record {i+1}</label>
        </div>)}
      </aside></div>
      <p><code>SELECT {formula} FROM Results;</code></p>
      <dl className="lens-readouts"><div><dt>Rows</dt><dd>{values.length}</dd></div>
        <div><dt>Non-NULL marks</dt><dd>{missing.filter(value=>!value).length}</dd></div>
        <div><dt>{formula}</dt><dd>{answer===null?'NULL':Number(answer.toFixed(2))}</dd></div></dl>
    </section>} />;
}


const seriesValues={red:4,blue:7,gold:2,green:9};
const seriesStart={order:['red','blue','gold','green'],kind:'loc',label:'blue',position:0};

function seriesSelection({order,kind,label,position}) {
  const row=kind==='loc'?order.indexOf(label):position;
  if(row<0||row>=order.length)return {row:-1,error:kind==='loc'?'KeyError':'IndexError'};
  return {row,label:order[row],value:seriesValues[order[row]]};
}

function SeriesVisual() {
  const [reversed,setReversed]=useState(false);
  return <section className="interference-visual" aria-label="Visualize">
    <h2>A row carries its label when it moves</h2>
    <p>Start with red → 4 and blue → 7. Reverse the Series to see which lookup changes.</p>
    <div className="lens-actions interference-screen"><button type="button" aria-pressed={reversed}
      onClick={()=>setReversed(value=>!value)}>{reversed?'Restore original order':'Reverse row order'}</button></div>
    <GraphFormula formula={reversed?"loc['red'] = 4 · iloc[0] = 7":"loc['red'] = 4 · iloc[0] = 4"}
      heading={reversed?'Blue now occupies position zero':'Red occupies position zero'}>
      loc follows the label. iloc follows the numerical position in the current ordering.
    </GraphFormula>
  </section>;
}

function SeriesSelectionLab({lab}) {
  const [setup,update]=useState(seriesStart);
  const {order,kind,label,position}=setup;
  const found=seriesSelection(setup);
  const change=(key,value)=>update(state=>({...state,[key]:value}));
  return <TopicLabShell lab={lab} category="Data Handling using Pandas I"
    intro="Reorder a Pandas Series and see how label-based and position-based lookups behave."
    summary={<><h2>A label and a position address different things</h2><ul>
      <li>loc uses an index label. iloc uses a zero-based position.</li>
      <li>After reordering rows, a label still identifies its value. A position may now contain another value.</li>
      <li>In this Series, a missing label raises KeyError and a position above the last row raises IndexError.</li></ul></>}
    visual={<SeriesVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Rotate the rows and repeat the lookup</h2>
        <p>Select blue by label and rotate the rows. Switch to a position, keep it fixed and rotate the rows again.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable Series showing current positions, index labels and the selected value"
          draw={(ctx,width,height,view)=>drawTableBoard(ctx,width,height,view,{headings:['Position','Label','Value'],
            rows:order.map((name,index)=>[index,name,seriesValues[name]]),isActive:(row,col)=>row===found.row&&(col===2||col===(kind==='loc'?1:0))})} />
        <p className="lens-optics-note">The two green cells show the address used and the value returned.</p>
      </div><aside className="lens-controls" aria-label="Series controls">
        <div className="lens-controls-header"><h2>Selection and order</h2><button type="button" onClick={()=>update(seriesStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Index method">
          {['loc','iloc'].map(value=><button type="button" key={value} aria-pressed={kind===value} onClick={()=>change('kind',value)}>{value}</button>)}
        </div>
        {kind==='loc'?<div className="lens-actions photo-motion" role="group" aria-label="Index label">
          {[...Object.keys(seriesValues),'violet'].map(value=><button type="button" key={value} aria-pressed={label===value} onClick={()=>change('label',value)}>{value}</button>)}
        </div>:<LensSlider label="Position" value={position} min={0} max={4} step={1} unit="" onChange={value=>change('position',value)} />}
        <div className="lens-actions photo-motion"><button type="button" onClick={()=>change('order',[...order.slice(1),order[0]])}>Move first row to the end</button></div>
      </aside></div>
      <p><code>{kind==='loc'?"s.loc['"+label+"']":'s.iloc['+position+']'}</code></p>
      <dl className="lens-readouts"><div><dt>Current row order</dt><dd>{order.join(' → ')}</dd></div>
        <div><dt>Result</dt><dd>{found.error??(found.label+' → '+found.value)}</dd></div>
        <div><dt>Selected position</dt><dd>{found.row<0?'—':found.row}</dd></div></dl>
    </section>} />;
}


const groupStart={keys:['A','A','B','B'],values:[3,5,2,4],fn:'sum'};

function groupSample({keys,values,fn}) {
  const buckets=new Map();
  keys.forEach((key,index)=>buckets.set(key,[...(buckets.get(key)??[]),values[index]]));
  return [...buckets].sort(([a],[b])=>a.localeCompare(b)).map(([key,vals])=>{
    const total=vals.reduce((a,b)=>a+b,0);
    return {key,vals,value:fn==='count'?vals.length:fn==='mean'?total/vals.length:total};
  });
}

function drawGroupSample(context,width,height,view,groups) {
  const plot=mathPlane(context,width,height,view,4.7,3.9);
  for(const [index,{key,vals,value}] of groups.entries()){
    const x=groups.length===1?0:(index-.5)*4.6;
    plot.label('Group '+key,[x,2.7,.4]);
    vals.forEach((number,i)=>drawRaisedTile(plot,{x:x+(i-(vals.length-1)/2)*.83-.36,y:.78,width:.72,height:.78,
      label:String(number),active:true}));
    plot.path([[x,.65,.2],[x,-.1,.2],[x,-.95,.2]],{stroke:'#9dcfff',weight:2.4});
    drawRaisedTile(plot,{x:x-.74,y:-1.95,width:1.48,height:.82,label:String(Number(value.toFixed(2))),active:true});
  }
  plot.label('Combined result',[0,-2.65,.4]);
}

function GroupVisual() {
  const [step,change]=useState(0);
  const phases=['Split','Apply','Combine'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Summarise a group one bucket at a time</h2>
    <p>Follow three sales records through a sum grouped by category.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Aggregation steps">
      {phases.map((phase,i)=><button type="button" key={phase} aria-pressed={i===step} onClick={()=>change(i)}>{phase}</button>)}
    </div>
    <GraphFormula formula={['A: [3, 5] · B: [2]','A: 3 + 5 · B: 2','A → 8 · B → 2'][step]} heading={phases[step]}>
      {['Separate records by their category key.','Run the same function separately on each bucket.',
        'Collect one summary value per category.'][step]}
    </GraphFormula>
  </section>;
}

function GroupAggregateLab({lab}) {
  const [setup,update]=useState(groupStart);
  const groups=groupSample(setup);
  return <TopicLabShell lab={lab} category="Data Handling using Pandas II"
    intro="Move sales records between groups and see how each aggregation responds."
    summary={<><h2>Split, apply and combine</h2><ul>
      <li>Split records into groups according to a key.</li><li>Apply an aggregation separately to each group.</li>
      <li>Combine the results into one row per observed group.</li></ul></>}
    visual={<GroupVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Move a record while keeping its sale value</h2>
        <p>Watch how two group totals change when a row moves. Compare sum, mean and count on the same groups.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable grouping board with input buckets and aggregate outputs"
          draw={(ctx,width,height,view)=>drawGroupSample(ctx,width,height,view,groups)} />
        <p className="lens-optics-note">Input values sit above the result for their group.</p>
      </div><aside className="lens-controls" aria-label="Grouping controls">
        <div className="lens-controls-header"><h2>Sales and groups</h2><button type="button" onClick={()=>update(groupStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Aggregation">
          {['sum','mean','count'].map(fn=><button type="button" key={fn} aria-pressed={fn===setup.fn}
            onClick={()=>update(state=>({...state,fn}))}>{fn}</button>)}
        </div>
        {setup.values.map((sale,index)=><div key={index}>
          <LensSlider label={'Sale '+(index+1)} value={sale} min={0} max={10} step={1} unit=""
            onChange={value=>update(state=>({...state,values:state.values.map((v,i)=>i===index?value:v)}))} />
          <div className="lens-actions photo-motion"><button type="button" onClick={()=>update(state=>({...state,
            keys:state.keys.map((key,i)=>i===index?(key==='A'?'B':'A'):key),
          }))}>Sale {index+1} · Group {setup.keys[index]} · Switch</button></div>
        </div>)}
      </aside></div>
      <p><code>sales.groupby('Category')['Value'].{setup.fn}()</code></p>
      <dl className="lens-readouts">{groups.map(({key,vals,value})=><div key={key}><dt>Group {key} · {vals.length} records</dt><dd>{Number(value.toFixed(2))}</dd></div>)}</dl>
    </section>} />;
}


const plotInitial={values:[4,8,5,12,9,15],kind:'line',binWidth:4};
const dayLabels=['Mon','Tue','Wed','Thu','Fri','Sat'];
const plotLabels={line:'Line plot',bar:'Bar chart',hist:'Histogram'};

function attendanceBins(values,width) {
  return Array.from({length:20/width},(_,i)=>{
    const low=i*width,high=low+width;
    return {label:low+'–'+(high-1),count:values.filter(value=>value>=low&&value<high).length};
  });
}

function drawAttendance(context,width,height,view,{values,kind,binWidth}) {
  const histogram=kind==='hist';
  const plot=mathPlane(context,width,height,view,4.95,3.95);
  const entries=histogram?attendanceBins(values,binWidth).map(({label,count})=>[label,count]):values.map((value,i)=>[dayLabels[i],value]);
  const spacing=7.3/entries.length;
  const px=i=>(i-(entries.length-1)/2)*spacing;
  const py=value=>-2.45+value*(histogram?.76:.24);
  const max=histogram?6:20;
  for(let n=0;n<=max;n+=histogram?2:5){
    plot.path([[-4,py(n),0],[4,py(n),0]],{stroke:'#517291',weight:.9});
    plot.label(String(n),[-4.32,py(n),0]);
  }
  entries.forEach(([label,value],i)=>{
    const x=px(i),barWidth=histogram?spacing:spacing*.67;
    if(kind!=='line'&&value>0)drawRaisedTile(plot,{x:x-barWidth/2,y:py(0),width:barWidth,height:py(value)-py(0),label:String(value),active:true});
    if(kind==='line')plot.point([x,py(value),.2],'#fcd39f',4.7);
    plot.label(label,[x,-2.9,.24]);
  });
  if(kind==='line')plot.path(entries.map(([,value],i)=>[px(i),py(value),.19]),{stroke:'#a1f4dd',weight:2.5});
}

function PlotChoiceVisual() {
  const [kind,choose]=useState('line');
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Choose a plot that answers the question</h2>
    <p>Use the same library visits to ask about change over time, daily comparisons or the spread of values.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Plot examples">
      {Object.entries(plotLabels).map(([key,label])=><button key={key} type="button" aria-pressed={kind===key}
        onClick={()=>choose(key)}>{label}</button>)}
    </div>
    <GraphFormula formula={{line:'Day → Visit count',bar:'Each day → One bar',hist:'Visit range → Frequency'}[kind]} heading={plotLabels[kind]}>
      {{line:'Connect consecutive days to make increases and decreases visible.',bar:'Separate columns make the heights easy to compare.',
        hist:'Group daily totals into numeric bins. Bar heights count days in each range.'}[kind]}
    </GraphFormula>
  </section>;
}

function PlotChoiceLab({lab}) {
  const [setup,update]=useState(plotInitial);
  const {values,kind,binWidth}=setup;
  const bins=attendanceBins(values,binWidth);
  return <TopicLabShell lab={lab} category="Plotting Data using Matplotlib"
    intro="Edit a week of visits and compare how line, bar and histogram views encode the same numbers."
    summary={<><h2>Read the axes before reading the shape</h2><ul>
      <li>A line plot connects measurements in order. A bar chart compares values across labels.</li>
      <li>A histogram groups numbers into bins and shows frequency within each bin.</li>
      <li>Changing bin width changes the histogram’s shape while preserving the number of observations.</li></ul></>}
    visual={<PlotChoiceVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Move one value across a bin boundary</h2>
        <p>Change one day’s attendance while viewing the histogram. Switch to the line plot and find the day that moved.</p></div>
      <div className="lens-grid"><div>
        <CalculusScene label={'Rotatable '+plotLabels[kind]+' of the current library visit data'}
          draw={(ctx,width,height,view)=>drawAttendance(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">{kind==='hist'?'Horizontal axis: daily visit ranges. Vertical axis: number of days.':'Horizontal axis: day. Vertical axis: visits.'}</p>
      </div><aside className="lens-controls" aria-label="Plot settings and data">
        <div className="lens-controls-header"><h2>Plot and observations</h2><button type="button" onClick={()=>update(plotInitial)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Plot type">
          {Object.entries(plotLabels).map(([key,label])=><button key={key} type="button" aria-pressed={kind===key}
            onClick={()=>update(state=>({...state,kind:key}))}>{label}</button>)}
        </div>
        {kind==='hist'&&<div className="lens-actions photo-motion" role="group" aria-label="Histogram bin width">
          {[4,5,10].map(value=><button key={value} type="button" aria-pressed={value===binWidth}
            onClick={()=>update(state=>({...state,binWidth:value}))}>Width {value}</button>)}</div>}
        {values.map((value,i)=><LensSlider key={i} label={dayLabels[i]+' visits'} value={value} min={0} max={19} step={1} unit=""
          onChange={number=>update(state=>({...state,values:state.values.map((old,j)=>i===j?number:old)}))} />)}
      </aside></div>
      <dl className="lens-readouts"><div><dt>Daily values</dt><dd>{values.join(', ')}</dd></div>
        {kind==='hist'&&<div><dt>Bin frequencies</dt><dd>{bins.map(({label,count})=>label+': '+count).join(' · ')}</dd></div>}</dl>
    </section>} />;
}


const webPages={'/home':'Library home','/hours':'Library hours','/events':'Reading club events'};
const browserInitial={path:'/hours',eventsPublished:false,step:0};

function localPageResponse(path,eventsPublished) {
  const title=path==='/events'&&!eventsPublished?null:Object.hasOwn(webPages,path)?webPages[path]:null;
  return {status:title===null?404:200,title:title??'Page unavailable'};
}

function drawRequestPipeline(context,width,height,view,setup) {
  const {step,path,eventsPublished}=setup;
  const response=localPageResponse(path,eventsPublished);
  const plot=mathPlane(context,width,height,view,5.05,3.35);
  drawRaisedTile(plot,{x:-4.05,y:-.53,width:2.25,height:1.1,label:'Browser',active:step===1||step===3});
  drawRaisedTile(plot,{x:1.8,y:-.53,width:2.25,height:1.1,label:'Web server',active:step===2});
  plot.path([[-1.78,.43,.16],[1.77,.43,.16]],{stroke:step===1?'#a2ffd1':'#789bbd',weight:2.8});
  plot.path([[1.77,-.39,.16],[-1.78,-.39,.16]],{stroke:step>=2?'#ffd59a':'#789bbd',weight:2.8});
  plot.label(step>=1?'GET '+path:'Request →',[0,1.04,.23],step===1?'#a2ffd1':'#bacce2');
  plot.label(step>=2?'← '+response.status:'← Response',[0,-1.05,.23],step>=2?'#ffd59a':'#bacce2');
  if(step===3)plot.label(response.title,[-2.93,-1.25,.35],response.status===200?'#a2ffd1':'#ffd59a');
}

function BrowserVisual() {
  const [step,choose]=useState(0);
  const stages=['Request a page','Look it up','Render the response'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>Opening a page is a round trip</h2>
    <p>Follow an ordinary request for the library hours page.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Web request stages">
      {stages.map((stage,i)=><button type="button" key={stage} aria-pressed={i===step} onClick={()=>choose(i)}>{stage}</button>)}
    </div>
    <GraphFormula formula={['GET /hours','200 OK · Library hours','Browser displays Library hours'][step]} heading={stages[step]}>
      {['The browser asks for a resource at the selected path.','The server finds the page and sends back its response.',
        'The browser reads the response and presents it to the user.'][step]}
    </GraphFormula>
  </section>;
}

function BrowserServerLab({lab}) {
  const [setup,update]=useState(browserInitial);
  const {path,eventsPublished,step}=setup;
  const response=localPageResponse(path,eventsPublished);
  const change=(key,value)=>update(state=>({...state,[key]:value,step:0}));
  return <TopicLabShell lab={lab} category="Internet and Web"
    intro="Step through a local web request before and after a page is published."
    summary={<><h2>Follow the request and response</h2><ul>
      <li>The browser sends a request to a web server for a resource.</li>
      <li>In this model, an available page returns an HTTP 200 response. A missing page returns 404.</li>
      <li>The browser interprets and presents the response.</li></ul></>}
    visual={<BrowserVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Request the same page twice</h2>
        <p>Trace a request to /events. Publish the page on the simulated server and trace the same request again.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable browser and server showing the request and response directions"
          draw={(ctx,width,height,view)=>drawRequestPipeline(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">The upper path carries a browser request. The lower path carries the server’s reply.</p>
      </div><aside className="lens-controls" aria-label="Local browser simulator controls">
        <div className="lens-controls-header"><h2>Browser and server state</h2><button type="button" onClick={()=>update(browserInitial)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Requested page">
          {Object.keys(webPages).map(value=><button type="button" key={value} aria-pressed={path===value}
            onClick={()=>change('path',value)}>{value}</button>)}
        </div>
        <label><input type="checkbox" checked={eventsPublished} onChange={event=>change('eventsPublished',event.target.checked)} /> Publish the events page</label>
        <div className="lens-actions photo-motion">
          <button type="button" disabled={step===3} onClick={()=>update(state=>({...state,step:state.step+1}))}>
            {['Send request','Return response','Display response','Displayed'][step]}</button>
          <button type="button" disabled={step===0} onClick={()=>change('path',path)}>Start request over</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Request</dt><dd>{step>=1?'GET '+path:'Ready'}</dd></div>
        <div><dt>Response status</dt><dd>{step>=2?response.status:'—'}</dd></div>
        <div><dt>Browser display</dt><dd>{step===3?response.title:'—'}</dd></div></dl>
    </section>} />;
}


const footprintStart={records:[],diagnostics:true,step:0,message:'No activity recorded.'};

function footprintAction(state,action) {
  const {records,diagnostics,step}=state;
  if(action==='clear')return {...state,records:records.filter(record=>record.store!=='Browser'),
    message:'Browser history cleared. The service retains its records.'};
  const tick=step+1;
  const visit=[{label:'History',kind:'passive',store:'Browser'},{label:'Visit log',kind:'passive',store:'Service'}];
  const additions=action==='post'?[{label:'Club post',kind:'active',store:'Service'}]:
    diagnostics?[...visit,{label:'Timing',kind:'passive',store:'Service'}]:visit;
  return {...state,step:tick,records:[...records,...additions.map(record=>({...record,tick}))],
    message:action==='post'?'A deliberate post was saved by the service.':'The visit left automatic records.'};
}

function drawFootprints(context,width,height,view,{records}) {
  const plot=mathPlane(context,width,height,view,4.95,3.65);
  for(const [i,store] of ['Browser','Service'].entries()){
    const y=1.35-i*2.3;
    const entries=records.filter(record=>record.store===store);
    plot.label(store,[-3.95,y+.47,.4]);
    plot.path([[-3.35,y-.04,.02],[4.2,y-.04,.02]],{stroke:'#6f8eb4'});
    entries.slice(-4).forEach(({label,kind,tick},index)=>{
      const x=-3.2+index*1.86;
      drawRaisedTile(plot,{x,y,width:1.72,height:.83,label,active:kind==='active'});
      plot.label('Action '+tick,[x+.86,y-.32,.35]);
    });
  }
}

function FootprintsVisual() {
  const [step,setStep]=useState(0);
  const stages=['Read a post','Publish a post','Clear browser history'];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>One visit can leave records in more than one place</h2>
    <p>Compare a deliberate action with automatic records in a simulated club site.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Footprint examples">
      {stages.map((stage,i)=><button type="button" key={stage} aria-pressed={i===step} onClick={()=>setStep(i)}>{stage}</button>)}
    </div>
    <GraphFormula formula={['Browser history + Service visit log','Club post → Service','Browser entry removed'][step]} heading={stages[step]}>
      {['The site and browser can record a visit automatically.','The post is an active footprint because you chose to submit it.',
        'Deleting the history entry affects the browser. Records held by the service follow its own retention rules.'][step]}
    </GraphFormula>
  </section>;
}

function FootprintsLab({lab}) {
  const [setup,update]=useState(footprintStart);
  const {records}=setup;
  const totals=(key,value)=>records.filter(record=>record[key]===value).length;
  const act=action=>update(state=>footprintAction(state,action));
  return <TopicLabShell lab={lab} category="Societal Impacts"
    intro="Build a simulated digital trail, then clear local history and inspect what the service still holds."
    summary={<><h2>Digital footprints form through sharing and ordinary use</h2><ul>
      <li>Active footprints include information you intentionally submit, such as a post.</li>
      <li>Passive footprints include information recorded automatically during use.</li>
      <li>Local deletion affects records held by the browser. The service manages the records it stores.</li></ul></>}
    visual={<FootprintsVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>Compare two visits and a deletion</h2>
        <p>Visit with optional diagnostics on, then turn them off and visit again. Publish a post and clear browser history. Compare both stores after each action.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable timelines for local and service digital records"
          draw={(ctx,width,height,view)=>drawFootprints(ctx,width,height,view,setup)} />
        <p className="lens-optics-note">Each row shows its four most recent records. Green is deliberate sharing. Blue is automatic recording.</p>
      </div><aside className="lens-controls" aria-label="Simulated browsing controls">
        <div className="lens-controls-header"><h2>Simulated club site</h2><button type="button" onClick={()=>update(footprintStart)}>Reset</button></div>
        <label><input type="checkbox" checked={setup.diagnostics} onChange={event=>{const diagnostics=event.target.checked;
          update(state=>({...state,diagnostics}));}} /> Record optional page timings</label>
        <div className="lens-actions photo-motion">
          <button type="button" onClick={()=>act('visit')}>Visit the club page</button>
          <button type="button" onClick={()=>act('post')}>Publish a sample post</button>
          <button type="button" onClick={()=>act('clear')}>Clear browser history</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Browser records</dt><dd>{totals('store','Browser')}</dd></div>
        <div><dt>Service records</dt><dd>{totals('store','Service')}</dd></div>
        <div><dt>Active records</dt><dd>{totals('kind','active')}</dd></div>
        <div><dt>Passive records</dt><dd>{totals('kind','passive')}</dd></div></dl>
      <p className="lens-optics-note" role="status">{setup.message}</p>
    </section>} />;
}


const researchRows=[
  {id:'V1',day:'Mon',loan:null},{id:'V2',day:'Mon',loan:'Fiction'},
  {id:'V3',day:'Tue',loan:'Science'},{id:'V4',day:'Tue',loan:'Fiction'},
  {id:'V5',day:'Tue',loan:null},{id:'V6',day:'Wed',loan:'Comics'},
];
const researchQuestions={
  day:{title:'Which day was busiest?',label:'Visits by day',keys:['Mon','Tue','Wed']},
  loan:{title:'Which category was borrowed most?',label:'Loans by category',keys:['Fiction','Science','Comics']},
};
const researchStart={question:'day',rows:researchRows,stage:0,message:'Choose a question, then inspect the records.'};

function analyseResearch({question,rows}) {
  const unique=[...new Map(rows.map(row=>[row.id,row])).values()];
  const relevant=unique.filter(row=>researchQuestions[question].keys.includes(row[question]));
  const bars=researchQuestions[question].keys.map(key=>[key,relevant.filter(row=>row[question]===key).length]);
  const highest=Math.max(...bars.map(([,number])=>number));
  return {duplicateCount:rows.length-unique.length,relevant,bars,highest,winners:bars.filter(([,count])=>highest>0&&count===highest).map(([key])=>key)};
}

function drawResearch(context,width,height,view,setup,analysis) {
  if(setup.stage===2){drawDataBench(context,width,height,view,analysis.bars);return;}
  const plot=mathPlane(context,width,height,view,5.1,3.35);
  const checked=setup.stage===1;
  for(const [i,{id,day,loan}] of setup.rows.entries()){
    const x=(i%4-1.5)*2.17-1,y=i<4?.65:-1.05;
    drawRaisedTile(plot,{x,y,width:2,height:.95,label:id+' · '+day,active:checked&&analysis.relevant.some(row=>row.id===id&&row===setup.rows[i])});
    plot.label(loan??'Visit only',[x+1,y-.32,.4]);
  }
}

function DataProjectVisual() {
  const [key,choose]=useState('day');
  const example=researchQuestions[key];
  return <section className="interference-visual" aria-label="Visualize">
    <h2>The question determines which records you count</h2>
    <p>Start with a library log where some visits include a loan and others do not.</p>
    <div className="lens-actions interference-screen" role="group" aria-label="Project questions">
      {Object.entries(researchQuestions).map(([value,{title}])=><button type="button" key={value} aria-pressed={key===value}
        onClick={()=>choose(value)}>{title}</button>)}
    </div>
    <GraphFormula formula={key==='day'?'Visits → Group by day':'Loan records → Group by category'} heading={example.label}>
      {key==='day'?'Keep every valid visit and count how many occurred each day.':
        'Keep visits with a recorded loan and count which category each loan belongs to.'}
    </GraphFormula>
  </section>;
}

function DataProjectLab({lab}) {
  const [setup,update]=useState(researchStart);
  const analysis=analyseResearch(setup);
  const {question,rows,stage}=setup;
  const change=(key,value,message)=>update(state=>({...state,[key]:value,stage:0,message}));
  return <TopicLabShell lab={lab} category="Project Based Learning"
    intro="Choose a library question, validate the evidence and build a report that answers it."
    summary={<><h2>Turn a project question into a testable analysis</h2><ul>
      <li>Define the question and identify the fields that answer it.</li>
      <li>Review data quality before counting. In this lab, a repeated visit ID identifies a duplicate.</li>
      <li>Report the grouped counts and use them to support a conclusion.</li></ul></>}
    visual={<DataProjectVisual />} experiment={<section className="lens-workspace" aria-label="Experiment">
      <div className="lens-inquiry"><h2>See how a repeat row can change the story</h2>
        <p>Choose the busiest day, add a duplicate and validate the records. Then build the report and repeat with the loan category question.</p></div>
      <div className="lens-grid"><div>
        <OpticalScene initialView={MATH_CAMERA} alternateView={SIDE_CAMERA} alternateLabel="Front view"
          label="Rotatable library records and grouped project chart"
          draw={(ctx,width,height,view)=>drawResearch(ctx,width,height,view,setup,analysis)} />
        <p className="lens-optics-note">{stage===2?'Each bar shows the count for one group.':'After validation, green tiles mark records included in the analysis.'}</p>
      </div><aside className="lens-controls" aria-label="Data project controls">
        <div className="lens-controls-header"><h2>Question and evidence</h2><button type="button" onClick={()=>update(researchStart)}>Reset</button></div>
        <div className="lens-actions photo-motion" role="group" aria-label="Research question">
          {Object.entries(researchQuestions).map(([value,{title}])=><button type="button" key={value} aria-pressed={question===value}
            onClick={()=>change('question',value,'Question changed. Check which records apply.')}>{title}</button>)}
        </div>
        <div className="lens-actions photo-motion">
          <button type="button" disabled={rows.some(row=>row.id==='V7')}
            onClick={()=>change('rows',[...rows,{id:'V7',day:'Mon',loan:'Science'}],'Added a new Monday visit.')}>Add a Monday science loan</button>
          <button type="button" disabled={rows.filter(row=>row.id==='V2').length>1}
            onClick={()=>change('rows',[...rows,{...researchRows[1]}],'Added a repeated visit ID.')}>Add a duplicate record</button>
          <button type="button" onClick={()=>update(state=>({...state,stage:1,message:'Data checked. Green marks relevant, unique rows.'}))}>Validate records</button>
          <button type="button" disabled={stage!==1} onClick={()=>update(state=>({...state,stage:2,message:'Report ready.'}))}>Build report</button>
        </div>
      </aside></div>
      <dl className="lens-readouts"><div><dt>Input rows</dt><dd>{rows.length}</dd></div>
        <div><dt>Duplicates</dt><dd>{stage>0?analysis.duplicateCount:'Unchecked'}</dd></div>
        <div><dt>Included records</dt><dd>{stage>0?analysis.relevant.length:'—'}</dd></div>
        <div><dt>{researchQuestions[question].label}</dt><dd>{stage===2?analysis.winners.join(' and ')+' · '+analysis.highest:'—'}</dd></div></dl>
      <p className="lens-optics-note" role="status">{setup.message}</p>
    </section>} />;
}


const GUIDE_CAMERA={yaw:.32,pitch:.18};
const GATE_EXPRESSIONS={AND:'A and B',OR:'A or B',NOT:'not A',XOR:'A != B',NAND:'not (A and B)',NOR:'not (A or B)'};

function Class11Lab({lab,summary,visual,experiment}) {
  const [section,setSection]=useState('Visualize');
  return <article className="lens-lab">
    <header className="lab-heading"><div>
      <span className="tag">CLASS 11 · {lab.subject.toUpperCase()}</span>
      <p className="class11-chapter-label">Chapter {lab.chapterNumber} · {lab.chapter}</p>
      <h1>{lab.name}</h1><p>{lab.description}</p>
    </div></header>
    <nav className="lab-tabs" aria-label="Topic sections">
      {sections.map(label=><button key={label} type="button" aria-pressed={section===label}
        className={section===label?'lab-tab active':'lab-tab'} onClick={()=>setSection(label)}>{label}</button>)}
    </nav>
    {section==='Summary'&&<section className="lens-summary" aria-label="Summary">
      <h2>Chapter {lab.chapterNumber} · {lab.chapter}</h2>{summary}
      <a href={lab.source} target="_blank" rel="noreferrer">{lab.source.includes('cbseacademic')?'Open CBSE curriculum ↗':'Open NCERT chapter ↗'}</a>
    </section>}
    {section==='Visualize'&&visual}
    {section==='Experiment'&&experiment}
    {section==='Practice'&&<PracticePlaceholder />}
  </article>;
}

function Class11Scene({label,draw,front=false}) {
  return <OpticalScene label={label} draw={draw} initialView={front?SIDE_CAMERA:GUIDE_CAMERA}
    alternateView={front?GUIDE_CAMERA:SIDE_CAMERA} alternateLabel={front?'Oblique view':'Front view'} />;
}

function Guide11({title,description,controls,label,draw,children}) {
  return <section className="interference-visual" aria-label="Visualize">
    <h2>{title}</h2><p>{description}</p>
    <div className="lens-actions interference-screen">{controls}</div>
    <div className="hydrogen-visual-grid">
      <Class11Scene label={label} draw={draw} front />
      <div className="interference-explanation" role="status">{children}</div>
    </div>
  </section>;
}

function Workbench11({title,inquiry,label,draw,controls,legend,children}) {
  return <section className="lens-workspace" aria-label="Experiment">
    <div className="lens-inquiry"><h2>{title}</h2><p>{inquiry}</p></div>
    <div className="lens-grid">
      <div><Class11Scene label={label} draw={draw} /><p className="lens-optics-note">{legend}</p></div>
      <aside className="lens-controls" aria-label="Experiment controls">{controls}</aside>
    </div>
    {children}
  </section>;
}

function gateBit(type,a,b) {
  const result={AND:a&&b,OR:a||b,XOR:a!==b,NAND:!(a&&b),NOR:!(a||b),NOT:!a};
  return Number(result[type]);
}

function drawLogicGate(context,width,height,view,{type,a,b,phase=2}) {
  const plot=mathPlane(context,width,height,view,5.25,3.65);
  const inverted=['NAND','NOR','NOT'].includes(type);
  const curved=['OR','NOR','XOR'].includes(type);
  const solo=type==='NOT';
  const border='#84c9f2';
  const shell=solo?[[-.85,-1],[-.85,1],[.94,0]]:
    curved?[[-1.15,-1],[-.38,-.92],[.46,-.65],[1.05,0],[.46,.65],[-.38,.92],[-1.15,1],[-.76,.55],[-.65,0],[-.76,-.55]]:
    [[-1.04,-1],[0,-1],[.7,-.78],[1,-.42],[1.1,0],[1,.42],[.7,.78],[0,1],[-1.04,1]];
  const lit='#7af6b5',idle='#6b8cb0';
  const gateFace=.45;
  plot.path([[-4.6,-1.65,-.32],[4.55,-1.65,-.32],[4.55,1.65,-.32],[-4.6,1.65,-.32]],{stroke:'#2e526c',fill:'#132d43'});
  for(const [index,[bit,y]] of (solo?[[a,0]]:[[a,.52],[b,-.52]]).entries()){
    const active=phase>=0&&bit===1;
    const end=solo?-.85:curved?-.82:-1.04;
    plot.path([[-3.1,y,gateFace],[end,y,gateFace]],{stroke:active?lit:idle,weight:active?3.6:1.7});
    plot.point([-3.14,y,gateFace],active?lit:idle,4.6);
    plot.label((index===0?'A':'B')+' = '+bit,[-3.85,y+.04,gateFace],active?lit:'#caddec');
  }
  plot.path(shell.map(([x,y])=>[x,y,0]),{stroke:'#4275a1',fill:'#24425e',weight:1.4});
  const top=shell.map(([x,y])=>[x,y,gateFace]);
  plot.path(top,{stroke:phase>=1?'#a1e6ff':border,fill:phase>=1?'#28587a':'#24425e',weight:2.1});
  if(type==='XOR')plot.path([[-1.36,1,gateFace],[-.97,.54,gateFace],[-.86,0,gateFace],[-.97,-.54,gateFace],[-1.36,-1,gateFace]],{stroke:border,weight:1.4});
  plot.label(type,[0,.02,gateFace]);
  const out=gateBit(type,a,b);
  const outputStart=inverted?1.39:1.06;
  if(inverted){plot.point([1.13,0,gateFace],border,6);plot.point([1.13,0,gateFace],'#152d49',3.7);}
  const active=phase>=2&&out===1;
  plot.path([[outputStart,0,gateFace],[3.2,0,gateFace]],{stroke:active?lit:idle,weight:active?3.8:1.7});
  plot.point([3.28,0,gateFace],active?'#b4ffd0':idle,active?10:7);
  plot.label(phase>=2?'Y = '+out:'Y = ?', [3.27,-.67,gateFace],active?lit:'#ccdbea');
}

function LogicGuide() {
  const [phase,setPhase]=useState(0);
  const names=['Follow inputs','Apply AND','Read output'];
  const notes=['A carries 1. B carries 0. Follow both wires to the gate.',
    'AND asks whether both inputs are 1. Here B is 0.',
    'The output stays at 0. The indicator would light only if both inputs were 1.'];
  return <Guide11 title="Follow a signal through an AND gate"
    description="Step from the input pins to the rule inside the gate and then to the indicator."
    controls={names.map((name,i)=><button type="button" key={name} aria-pressed={i===phase} onClick={()=>setPhase(i)}>{name}</button>)}
    label="Guided AND gate with two inputs and one output"
    draw={(ctx,w,h,view)=>drawLogicGate(ctx,w,h,view,{type:'AND',a:1,b:0,phase})}>
    <strong>{names[phase]}</strong><p>{notes[phase]}</p>
  </Guide11>;
}

function LogicGates11({lab}) {
  const [type,setType]=useState('AND');
  const [a,setA]=useState(0);
  const [b,setB]=useState(0);
  const [recorded,record]=useState({});
  const key=type==='NOT'?String(a):String(a)+b;
  const rows=type==='NOT'?[[0],[1]]:[[0,0],[0,1],[1,0],[1,1]];
  const samples=recorded[type]??{};
  return <Class11Lab lab={lab} summary={<ul>
    <li>NCERT Informatics Practices introduces the Python operators and, or and not. The circuit model shows the same rules with 0 for False and 1 for True.</li><li>A truth table lists every combination of inputs and its result.</li>
    <li>AND requires both inputs to be 1. OR requires at least one. XOR requires different inputs.</li>
    <li>NOT inverts one input. To extend the core rules, try inequality (XOR) or negate a whole expression (NAND or NOR).</li>
  </ul>} visual={<LogicGuide />} experiment={<Workbench11 title="Measure a full truth table"
    inquiry="Choose any gate, toggle the inputs and record each case. Compare the completed tables for OR and XOR, especially at 11."
    label="Rotatable logic circuit with live inputs and an output indicator"
    draw={(ctx,w,h,view)=>drawLogicGate(ctx,w,h,view,{type,a,b})}
    legend="Green indicates logic 1. Each type keeps its own recorded results."
    controls={<>
      <div className="lens-controls-header"><h2>Gate and input bits</h2>
        <button type="button" onClick={()=>{setType('AND');setA(0);setB(0);record({});}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Gate type">
        {Object.keys(GATE_EXPRESSIONS).map(name=><button key={name} type="button" aria-pressed={type===name} onClick={()=>setType(name)}>{name}</button>)}
      </div>
      <div className="lens-actions photo-motion" role="group" aria-label="Input bits">
        <button type="button" aria-pressed={a===1} onClick={()=>setA(bit=>1-bit)}>A = {a}</button>
        {type!=='NOT'&&<button type="button" aria-pressed={b===1} onClick={()=>setB(bit=>1-bit)}>B = {b}</button>}
        <button type="button" onClick={()=>record(data=>({...data,[type]:{...data[type],[key]:gateBit(type,a,b)}}))}>Record this case</button>
      </div>
    </>}>
    <dl className="lens-readouts"><div><dt>Output Y</dt><dd>{gateBit(type,a,b)}</dd></div>
      <div><dt>Cases recorded</dt><dd>{Object.keys(samples).length} / {rows.length}</dd></div></dl>
    <p>Python with Boolean inputs: <code>{GATE_EXPRESSIONS[type]}</code></p>
    <div className="photo-table"><table><caption>{type} truth table</caption>
      <thead><tr><th scope="col">A</th>{type!=='NOT'&&<th scope="col">B</th>}<th scope="col">Measured Y</th></tr></thead>
      <tbody>{rows.map(bits=><tr key={bits.join('')}>
        {bits.map((bit,i)=><td key={i}>{bit}</td>)}<td>{samples[bits.join('')]??'—'}</td></tr>)}</tbody></table></div>
  </Workbench11>} />;
}


const SETS_START=[1,1,3,3,2,0,2,0];
const SET_OPERATIONS={
  union:{name:'Union',symbol:'A ∪ B',zones:[1,2,3],note:'Include every tile in either set. Count a shared tile once.'},
  intersection:{name:'Intersection',symbol:'A ∩ B',zones:[3],note:'Keep only tiles that belong to both sets.'},
  difference:{name:'Difference',symbol:'A − B',zones:[1],note:'Keep the tiles in A that are outside B.'},
  complement:{name:'Complement',symbol:'A′',zones:[0,2],note:'Keep tiles in the universal set that lie outside A.'},
};
const SET_ZONE_LABELS=['Outside','A only','B only','Both'];

function selectedSet(zones,operation) {
  return zones.flatMap((zone,index)=>SET_OPERATIONS[operation].zones.includes(zone)?[index+1]:[]);
}

function drawVenn11(context,width,height,view,zones,operation) {
  const plot=mathPlane(context,width,height,view,5.1,4.1);
  const r=2.13,d=1.19,angle=Math.acos(d/r);
  const arc=(x,start,end)=>Array.from({length:45},(_,i)=>{
    const t=start+(end-start)*i/44;
    return [x+r*Math.cos(t),r*Math.sin(t),0];
  });
  const active=SET_OPERATIONS[operation].zones;
  plot.path([[-4.56,-2.77],[4.56,-2.77],[4.56,2.77],[-4.56,2.77]],{
    stroke:'#789abe',fill:active.includes(0)?'#166663':'#142c45',weight:1.5,
  });
  const zonesPaths=[
    [...arc(-d,angle,2*Math.PI-angle),...arc(d,Math.PI+angle,Math.PI-angle)],
    [...arc(d,-Math.PI+angle,Math.PI-angle),...arc(-d,angle,-angle)],
    [...arc(-d,-angle,angle),...arc(d,Math.PI-angle,Math.PI+angle)],
  ];
  zonesPaths.forEach((shape,i)=>plot.path(shape,{stroke:'#94c5ed',fill:active.includes(i+1)?'#166663':'#203e64',weight:1.65}));
  plot.label('Universal set',[0,3.25]);
  plot.label('A',[-2.55,1.58,.1],'#b4dbff');
  plot.label('B',[2.55,1.58,.1],'#b4dbff');
  const counts=[0,0,0,0];
  for(const [index,zone] of zones.entries()){
    const slot=counts[zone]++;
    const x=[-3.62,-1.96,1.96,0][zone]+(slot%2===0?-.26:.26);
    const y=(zone===0?1.65:1.07)-Math.floor(slot/2)*.71;
    const color=active.includes(zone)?'#a4ffd3':'#b4c9ec';
    plot.point([x,y,.12],color,8);
    plot.label(index+1,[x,y-.08,.14],'#12243a');
  }
}

function SetsGuide11() {
  const [operation,choose]=useState('intersection');
  const step=SET_OPERATIONS[operation];
  return <Guide11 title="Read a set operation from the shaded region"
    description="The numbered tiles stay still while the shaded region changes. Compare which tiles each operation includes."
    controls={Object.entries(SET_OPERATIONS).map(([id,item])=><button type="button" key={id} aria-pressed={id===operation}
      onClick={()=>choose(id)}>{item.name}</button>)}
    label="Worked Venn diagram with a highlighted region"
    draw={(ctx,w,h,view)=>drawVenn11(ctx,w,h,view,SETS_START,operation)}>
    <strong>{step.symbol} = {'{'+selectedSet(SETS_START,operation).join(', ')+'}'}</strong><p>{step.note}</p>
  </Guide11>;
}

function Sets11({lab}) {
  const [zones,edit]=useState(SETS_START);
  const [operation,choose]=useState('union');
  const result=selectedSet(zones,operation);
  return <Class11Lab lab={lab} summary={<ul>
    <li>Membership in A and B divides the universal set into four regions.</li>
    <li>Union includes either set, intersection includes both, and difference keeps members of A outside B.</li>
    <li>The complement A′ contains every member of the universal set outside A.</li>
  </ul>} visual={<SetsGuide11 />} experiment={<Workbench11 title="Move tiles between the four regions"
    inquiry="Move a tile from A only into Both and compare the union with the intersection. Then move it outside both."
    label="Rotatable Venn diagram with movable numbered tiles"
    draw={(ctx,w,h,view)=>drawVenn11(ctx,w,h,view,zones,operation)}
    legend="Green tiles belong to the selected operation. Cycle any tile’s membership with its button."
    controls={<>
      <div className="lens-controls-header"><h2>Membership and operation</h2><button type="button" onClick={()=>{edit(SETS_START);choose('union');}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Set operation">
        {Object.entries(SET_OPERATIONS).map(([id,item])=><button key={id} type="button" aria-pressed={operation===id} onClick={()=>choose(id)}>{item.name}</button>)}
      </div>
      <div className="lens-actions photo-motion" role="group" aria-label="Move tiles">
        {zones.map((zone,i)=><button type="button" key={i} onClick={()=>edit(old=>old.map((value,index)=>index===i?(value+1)%4:value))}>
          {i+1} · {SET_ZONE_LABELS[zone]}</button>)}
      </div>
    </>}>
    <dl className="lens-readouts"><div><dt>{SET_OPERATIONS[operation].symbol}</dt><dd>{result.length?'{'+result.join(', ')+'}':'∅'}</dd></div>
      <div><dt>Number of members</dt><dd>{result.length}</dd></div></dl>
  </Workbench11>} />;
}


const UNIT_SCALES={m:1,cm:100,mm:1000};

function measureCube(side,unit) {
  const length=side*UNIT_SCALES[unit];
  return [length,length**2,length**3];
}

function drawMeasuredCube(context,width,height,view,{side,dimension,unit}) {
  const plot=mathPlane(context,width,height,view,4.5,3.7);
  const w=side*1.4;
  const a=[-w,-w,-w],b=[w,-w,-w],c=[w,w,-w],d=[-w,w,-w];
  const e=[-w,-w,w],f=[w,-w,w],g=[w,w,w],h=[-w,w,w];
  if(dimension===3){
    plot.path([a,b,c,d],{stroke:'#597d9a',fill:'#24364b',weight:1});
    plot.path([b,c,g,f],{stroke:'#8cc3ed',fill:'#31597a',weight:1.6});
    plot.path([d,c,g,h],{stroke:'#afdfff',fill:'#456d90',weight:1.6});
  }
  if(dimension>=2)plot.path([e,f,g,h],{stroke:'#94c6ee',fill:'#304e76',weight:1.8});
  plot.path([e,f],{stroke:'#99ffd2',weight:3.7});
  plot.point(e,'#99ffd2',3.7);
  plot.point(f,'#99ffd2',3.7);
  plot.label(measureCube(side,unit)[0].toLocaleString('en-IN')+' '+unit,[0,-w-.44,w],'#99ffd2');
  if(dimension>=2)plot.path([e,h],{stroke:'#b5d0ff',weight:2.7});
  if(dimension===3)plot.path([a,e],{stroke:'#ffd39d',weight:2.4});
}

function CubeGuide11() {
  const [dimension,select]=useState(1);
  const names=['Edge','Face','Solid'];
  const factors=['One length sets the edge: 1 m.','Two perpendicular lengths define a face: 1 m × 1 m.',
    'Three perpendicular lengths define the cube: 1 m × 1 m × 1 m.'];
  return <Guide11 title="Build a derived quantity one dimension at a time"
    description="Start with a one-metre edge, then add a perpendicular edge and a third dimension."
    controls={names.map((name,i)=><button type="button" key={name} aria-pressed={dimension===i+1} onClick={()=>select(i+1)}>{name}</button>)}
    label="Edge, square face or cube for a dimensional measurement"
    draw={(ctx,w,h,view)=>drawMeasuredCube(ctx,w,h,view,{side:1,dimension,unit:'m'})}>
    <strong>{['Length · [L]','Area · [L²]','Volume · [L³]'][dimension-1]}</strong>
    <p>{factors[dimension-1]}</p>
  </Guide11>;
}

function Measurement11({lab}) {
  const [side,adjust]=useState(1);
  const [unit,choose]=useState('cm');
  const values=measureCube(side,unit);
  return <Class11Lab lab={lab} summary={<ul>
    <li>The metre is the SI base unit of length. Area and volume have dimensions L² and L³.</li>
    <li>Converting length by a factor k converts area by k² and volume by k³.</li>
    <li>Changing units preserves the physical size of the cube.</li>
  </ul>} visual={<CubeGuide11 />} experiment={<Workbench11 title="Change the unit without changing the cube"
    inquiry="Compare the length, area and volume when you switch from metres to centimetres. Then double the physical side."
    label="Rotatable measured cube with a labelled side"
    draw={(ctx,w,h,view)=>drawMeasuredCube(ctx,w,h,view,{side,dimension:3,unit})}
    legend="The green edge is one side. Its length label uses the selected unit."
    controls={<>
      <div className="lens-controls-header"><h2>Cube and scale</h2><button type="button" onClick={()=>{adjust(1);choose('cm');}}>Reset</button></div>
      <LensSlider label="Physical side" value={side} min={.25} max={2} step={.25} unit="m" onChange={adjust} />
      <div className="lens-actions photo-motion" role="group" aria-label="Display unit">
        {Object.keys(UNIT_SCALES).map(name=><button type="button" key={name} aria-pressed={unit===name} onClick={()=>choose(name)}>{name}</button>)}
      </div>
    </>}>
    <dl className="lens-readouts">{values.map((value,i)=><div key={i}><dt>{['Edge length','Face area','Solid volume'][i]}</dt>
      <dd>{value.toLocaleString('en-IN')} {unit}{['','²','³'][i]}</dd></div>)}</dl>
  </Workbench11>} />;
}


const CHEM11_PERSPECTIVE = { yaw: -.24, pitch: .31 };
const CHEM11_FRONT = { yaw: 0, pitch: 0 };

function ChemistryStory11({title,description,steps,geometry,label,draw=drawChemistryStory11,showAtomKey=true}) {
  const [step,select]=useState(0);
  const [replay,repeat]=useState(0);
  const [camera,setCamera]=useState(CHEM11_PERSPECTIVE);
  const canvas=useRef(null);
  const pointer=useRef(null);
  const timing=useRef(1);
  const paint=useRef(null);
  const active=steps[step];
  const duration=active.duration??1450;

  useEffect(()=>{
    const surface=canvas.current;
    const ctx=surface.getContext('2d');
    if(!ctx)return undefined;
    const update=()=>{
      const {width,height}=surface.getBoundingClientRect();
      if(!width||!height)return;
      const ratio=Math.min(2,window.devicePixelRatio||1);
      const dimensions=[Math.round(width*ratio),Math.round(height*ratio)];
      if(surface.width!==dimensions[0])surface.width=dimensions[0];
      if(surface.height!==dimensions[1])surface.height=dimensions[1];
      ctx.setTransform(ratio,0,0,ratio,0,0);
      draw(ctx,width,height,camera,geometry(step,timing.current));
    };
    paint.current=update;
    update();
    const observer=new ResizeObserver(update);
    observer.observe(surface);
    return ()=>{observer.disconnect();paint.current=null;};
  },[camera,draw,geometry,step]);

  useEffect(()=>{
    if(!active.motion||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      timing.current=1;
      paint.current?.();
      return undefined;
    }
    let start;
    let next;
    function frame(now){
      start??=now;
      const elapsed=Math.min(1,(now-start)/duration);
      timing.current=elapsed*elapsed*(3-2*elapsed);
      paint.current?.();
      if(elapsed<1)next=requestAnimationFrame(frame);
    }
    timing.current=0;
    paint.current?.();
    next=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(next);
  },[active.motion,duration,step,replay]);

  function turn(dx,dy){
    setCamera(now=>({yaw:Math.max(-.86,Math.min(.86,now.yaw+dx)),pitch:Math.max(-.55,Math.min(.65,now.pitch+dy))}));
  }

  return <section aria-label="Visualize" className="argand-theatre chem11-story">
    <header className="argand-theatre-heading"><h2>{title}</h2><p>{description}</p></header>
    <figure className="argand-theatre-scene">
      <div className="argand-theatre-tools"><span>Drag or use arrow keys to rotate</span>
        {showAtomKey&&<div className="chem11-atom-key" aria-label="Atom colors"><span>Hydrogen</span><span>Oxygen</span></div>}
        <button type="button" onClick={()=>setCamera(camera===CHEM11_FRONT?CHEM11_PERSPECTIVE:CHEM11_FRONT)}>
          {camera===CHEM11_FRONT?'Perspective view':'Face-on view'}</button></div>
      <canvas ref={canvas} aria-label={label} tabIndex={0} onKeyDown={event=>{
        const delta={ArrowLeft:[-.09,0],ArrowRight:[.09,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]}[event.key];
        if(delta){event.preventDefault();turn(...delta);}
      }} onPointerDown={event=>{
        if(event.button!==0)return;
        pointer.current=[event.clientX,event.clientY];
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerMove={event=>{
        if(!pointer.current)return;
        const [x,y]=pointer.current;
        pointer.current=[event.clientX,event.clientY];
        turn((event.clientX-x)*.008,(event.clientY-y)*.008);
      }} onLostPointerCapture={()=>{pointer.current=null;}} />
      <figcaption className="argand-theatre-caption" aria-live="polite">
        <div><strong>{active.formula}</strong><span>{active.result}</span></div><p>{active.detail}</p>
        {active.motion&&<button type="button" onClick={()=>repeat(value=>value+1)}>Replay motion</button>}
      </figcaption>
    </figure>
    <div className="argand-theatre-steps" role="group" aria-label="Visual walkthrough">
      {steps.map((item,index)=><button type="button" key={item.name} aria-pressed={step===index}
        onClick={()=>step===index?repeat(value=>value+1):select(index)}>{item.name}</button>)}
    </div>
  </section>;
}

const CHEM11_ATOM_STYLES={H:['#ffffff','#c8ddf4','#647fa3'],O:['#ffe4bf','#fb947b','#9d3647']};

function drawChemistryStory11(ctx,width,height,{yaw,pitch},scene){
  ctx.clearRect(0,0,width,height);
  const scale=Math.min(width/8.8,height/4.6);
  const co=Math.cos(yaw),si=Math.sin(yaw);
  const project=([x,y,z])=>{
    const depth=z*co-x*si;
    const v=y*Math.cos(pitch)-depth*Math.sin(pitch);
    const w=depth*Math.cos(pitch)+y*Math.sin(pitch);
    const f=14/(14-w);
    return {x:width*.5+(x*co+z*si)*f*scale,y:height*.49-v*f*scale,f,depth:w};
  };
  const positions=scene.atoms.map(({element,xyz})=>({...project(xyz),element}));
  function line(a,b,color,size){
    ctx.strokeStyle=color;
    ctx.lineWidth=size;
    ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(a.x,a.y);
    ctx.lineTo(b.x,b.y);
    ctx.stroke();
  }
  if(scene.guides){
    for(const {from,to} of scene.guides){
      ctx.setLineDash([4,5]);
      line(project(from),project(to),'#6d95a2',1.3);
    }
    ctx.setLineDash([]);
  }
  for(const [first,second,opacity=1] of scene.bonds){
    const a=positions[first],b=positions[second];
    ctx.globalAlpha=opacity;
    line(a,b,'#234455',scale*.14);
    line(a,b,'#8ba4b9',scale*.075);
  }
  ctx.globalAlpha=1;
  for(const atom of positions.toSorted((a,b)=>a.depth-b.depth)){
    const radius=scale*atom.f*(atom.element==='O'?.223:.145);
    const [light,color,shadow]=CHEM11_ATOM_STYLES[atom.element];
    const gradient=ctx.createRadialGradient(atom.x-radius*.34,atom.y-radius*.38,0,atom.x,atom.y,radius);
    gradient.addColorStop(0,light);
    gradient.addColorStop(.53,color);
    gradient.addColorStop(1,shadow);
    ctx.beginPath();
    ctx.arc(atom.x,atom.y,radius,0,Math.PI*2);
    ctx.fillStyle=gradient;
    ctx.fill();
    ctx.strokeStyle='#0c2638';
    ctx.lineWidth=1;
    ctx.stroke();
  }
  for(const {text,xyz,accent} of scene.labels){
    const p=project(xyz);
    ctx.font=(width<480?'650 11px':'650 14px')+' system-ui';
    ctx.fillStyle=accent?'#ffddad':'#c3dded';
    ctx.textAlign='center';
    ctx.fillText(text,p.x,p.y);
  }
}

const WATER_STEPS=[
  {name:'Read the starting mix',formula:'4 H₂ + 3 O₂',result:'Reactants before the reaction',
    detail:'Each balanced group needs two H₂ molecules and one O₂ molecule. The third O₂ has no matching pair of H₂.'},
  {name:'Follow one group',formula:'2 H₂ + O₂ → 2 H₂O',result:'The first group makes water',motion:true,
    detail:'Watch the same four hydrogen atoms and two oxygen atoms regroup into two water molecules.'},
  {name:'Find what is left',formula:'4 H₂O + 1 O₂ left',result:'Hydrogen limits the yield',motion:true,
    detail:'After the second group reacts, no H₂ remains. The extra O₂ cannot produce more water by itself.'},
];

function waterStory11(step,progress) {
  const initial=[[-.53,.85,.13],[-.23,.85,.13],[.23,.85,-.08],[.53,.85,-.08],[-.22,-.33,0],[.22,-.33,0]];
  const product=[[-.9,-.21,.38],[-.27,-.21,-.05],[.27,.56,.13],[.9,.56,.43],[-.57,.13,.1],[.56,.93,.09]];
  const atoms=[],bonds=[],labels=[];
  for(let group=0;group<2;group++){
    const position=group===0?-2.7:0;
    const amount=step>group+1?1:step===group+1?progress:0;
    const offset=atoms.length;
    initial.forEach((point,index)=>{
      const xyz=point.map((value,axis)=>value+(product[index][axis]-value)*amount);
      xyz[0]+=position;
      xyz[2]+=Math.sin(Math.PI*amount)*.32;
      atoms.push({element:index<4?'H':'O',xyz});
    });
    for(const [first,second] of [[0,1],[2,3],[4,5]])if(amount<.65)bonds.push([offset+first,offset+second,Math.max(0,1-amount/.65)]);
    for(const [first,second] of [[4,0],[4,1],[5,2],[5,3]])if(amount>.35)bonds.push([offset+first,offset+second,(amount-.35)/.65]);
    labels.push({text:amount===1?'2 H₂O':'2 H₂ + O₂',xyz:[position,-1.24,0]});
  }
  bonds.push([atoms.length,atoms.length+1]);
  atoms.push({element:'O',xyz:[2.51,.4,.1]},{element:'O',xyz:[3.02,.52,.34]});
  labels.push({text:step===2&&progress===1?'O₂ left over':'Extra O₂',xyz:[2.72,-1.24,0],accent:true});
  return {atoms,bonds,labels};
}

function waterYield11(hydrogen,oxygen) {
  const extent=Math.min(hydrogen/2,oxygen);
  const limit=hydrogen===0||oxygen===0?'No reaction':hydrogen===2*oxygen?'Exact ratio':hydrogen<2*oxygen?'H₂':'O₂';
  return {extent,limit,left:[hydrogen-2*extent,oxygen-extent,2*extent]};
}

const WATER_CHARGE={hydrogen:4,oxygen:3};
function LimitingReactant11({lab}) {
  const [charge,setCharge]=useState(WATER_CHARGE);
  const [run,setRun]=useState(false);
  const result=waterYield11(charge.hydrogen,charge.oxygen);
  const initial=[charge.hydrogen,charge.oxygen,0];
  const shown=run?result.left:initial;
  function refill(key,value){setCharge(before=>({...before,[key]:value}));setRun(false);}

  return <Class11Lab lab={lab} summary={<ul>
    <li>A balanced equation gives a mole ratio. Two moles of H₂ require one mole of O₂ and form two moles of H₂O.</li>
    <li>Compare the available moles divided by each reactant’s stoichiometric coefficient. The smaller value limits the reaction extent.</li>
    <li>The model assumes complete consumption of the limiting reagent and reports the theoretical yield.</li>
  </ul>} visual={<ChemistryStory11 title="Watch the atoms change partners"
    description="Follow two balanced groups and see why the extra oxygen remains."
    steps={WATER_STEPS} geometry={waterStory11} label="Rotatable ball-and-stick model of hydrogen and oxygen forming water" />}
  experiment={<section aria-label="Experiment" className="lens-workspace chem11-bench">
    <div className="lens-inquiry"><h2>Change the starting amounts and measure the yield</h2>
      <p>Hold H₂ fixed and increase O₂. Look for the point where adding more oxygen stops increasing the water yield.</p></div>
    <div className="chem11-bench-controls">
      <LensSlider label="Starting hydrogen" value={charge.hydrogen} min={0} max={8} step={.5} unit="mol" onChange={value=>refill('hydrogen',value)} />
      <LensSlider label="Starting oxygen" value={charge.oxygen} min={0} max={8} step={.5} unit="mol" onChange={value=>refill('oxygen',value)} />
      <div className="lens-actions"><button type="button" onClick={()=>setRun(true)} disabled={run}>Run reaction</button>
        <button type="button" onClick={()=>{setCharge(WATER_CHARGE);setRun(false);}}>Reset</button></div>
    </div>
    <div className="chem11-meter-list" aria-label="Mole readings">
      {['H₂ · Hydrogen','O₂ · Oxygen','H₂O · Water'].map((item,index)=><div className="chem11-meter" key={item}>
        <div><strong>{item}</strong><output>{shown[index].toFixed(2)} mol</output></div>
        <div className="chem11-meter-track" aria-hidden="true">
          {initial[index]>0&&<i style={{width:initial[index]/8*100+'%'}} />}<b style={{width:shown[index]/8*100+'%'}} />
        </div>
      </div>)}
      <p>Outline shows the starting amount. Solid fill shows the current amount.</p>
    </div>
    {run&&<div className="chem11-result" role="status">
      <strong>{result.limit==='No reaction'?'No reaction: at least one reactant is missing.':result.limit==='Exact ratio'?'Exact ratio: both reactants are used up.':result.limit+' is the limiting reagent.'}</strong>
      <p>Extent = min({charge.hydrogen.toFixed(2)} ÷ 2, {charge.oxygen.toFixed(2)} ÷ 1) = {result.extent.toFixed(2)} mol.
        {' '}Theoretical water yield = 2 × {result.extent.toFixed(2)} = {shown[2].toFixed(2)} mol.</p>
    </div>}
  </section>} />;
}

const FORMULA_STEPS=[
  {name:'Count the atoms',formula:'H₂O₂',result:'One hydrogen peroxide molecule',
    detail:'The molecular formula counts two hydrogen atoms and two oxygen atoms in one molecule.'},
  {name:'Reduce the ratio',formula:'H : O = 1 : 1',result:'Two identical sets of counts',motion:true,
    detail:'Divide both counts by two. Each outline now contains one H and one O. This is a counting diagram, not a chemical reaction.'},
  {name:'Recover the molecule',formula:'(HO)₂ = H₂O₂',result:'The molar mass gives the multiplier',motion:true,
    detail:'One HO count unit has a formula mass of about 17.01 u. The measured molar mass is about 34.02 g/mol, giving two count units per molecule.'},
];

function peroxideStory11(step,progress) {
  const molecule=[[-1.02,.3,.55],[-.43,.76,.05],[.39,.76,.05],[1.02,.44,-.62]];
  const grouped=[[-1.67,.48,.52],[-1.08,.78,.05],[1.08,.78,.05],[1.67,.48,-.59]];
  const amount=step===0?0:step===1?progress:1-progress;
  const atoms=molecule.map((point,index)=>({element:index===0||index===3?'H':'O',
    xyz:point.map((value,axis)=>value+(grouped[index][axis]-value)*amount)}));
  const bonds=[[0,1],[2,3]];
  if(amount<.99)bonds.push([1,2,1-amount]);
  const headings=[{text:'2 H atoms + 2 O atoms',xyz:[0,-.65,0]}];
  const pieces=[{text:'1 H + 1 O',xyz:[-1.39,-.28,0],accent:true},{text:'1 H + 1 O',xyz:[1.39,-.28,0],accent:true}];
  const guides=[];
  if(amount>.6){
    for(const x of [-1.39,1.39]){
      const corners=[[x-.69,.04,0],[x+.69,.04,0],[x+.69,1.17,0],[x-.69,1.17,0]];
      corners.forEach((from,i)=>guides.push({from,to:corners[(i+1)%corners.length]}));
    }
  }
  return {atoms,bonds,labels:amount>.6?pieces:headings,guides};
}

const FORMULA_ATOMIC_MASS={C:12.01,H:1.008,O:16};
const FORMULA_SAMPLES=[
  {code:'A',name:'Hydrogen peroxide',formula:{H:2,O:2}},
  {code:'B',name:'Acetic acid',formula:{C:2,H:4,O:2}},
  {code:'C',name:'Glucose',formula:{C:6,H:12,O:6}},
];

function sampleFormula11(sample,mass) {
  const molarMass=Object.entries(sample.formula).reduce((sum,[element,count])=>sum+count*FORMULA_ATOMIC_MASS[element],0);
  const measured=Object.entries(sample.formula).map(([element,count])=>{
    const atomicMass=FORMULA_ATOMIC_MASS[element];
    const fraction=count*atomicMass/molarMass;
    const grams=mass*fraction;
    return {element,grams,percent:fraction*100,moles:grams/atomicMass};
  });
  const minMoles=Math.min(...measured.map(row=>row.moles));
  const rows=measured.map(row=>({...row,ratio:row.moles/minMoles}));
  const divisorScale=[1,2,3,4,5,6].find(n=>rows.every(({ratio})=>Math.abs(n*ratio-Math.round(n*ratio))<1e-8));
  const empirical=rows.map(({element,ratio})=>[element,Math.round(ratio*divisorScale)]);
  const empiricalMass=empirical.reduce((sum,[element,count])=>sum+count*FORMULA_ATOMIC_MASS[element],0);
  const multiplier=Math.round(molarMass/empiricalMass);
  return {rows,empirical,empiricalMass,multiplier,molarMass,molecular:empirical.map(([element,count])=>[element,count*multiplier])};
}

function Formula11({parts}) {
  return <span>{parts.map(([element,count])=><span key={element}>{element}{count>1&&<sub>{count}</sub>}</span>)}</span>;
}

function EmpiricalMolecular11({lab}) {
  const [index,choose]=useState(0);
  const [mass,setMass]=useState(100);
  const [stage,advance]=useState(0);
  const sample=FORMULA_SAMPLES[index];
  const readings=sampleFormula11(sample,mass);
  const actions=['Measure composition','Convert grams to moles','Find the simplest ratio','Use measured molar mass'];
  return <Class11Lab lab={lab} summary={<ul>
    <li>Mass percent is the mass of an element divided by the sample mass, multiplied by 100.</li>
    <li>Converting elemental masses to moles gives the atom ratio. Reduce to the smallest whole-number counts for the empirical formula.</li>
    <li>Divide the measured molar mass by the empirical formula mass to find how many empirical units make one molecule.</li>
  </ul>} visual={<ChemistryStory11 title="One molecule can contain several copies of a ratio"
    description="Rotate hydrogen peroxide and follow the transition from atom counts to the simplest ratio."
    steps={FORMULA_STEPS} geometry={peroxideStory11} label="Rotatable hydrogen peroxide molecule and its simplified atom-ratio groups" />}
    experiment={<section aria-label="Experiment" className="lens-workspace chem11-bench">
      <div className="lens-inquiry"><h2>Work out what the sample contains</h2>
        <p>Analyze a sample at two different masses. Then compare samples B and C. See which measurements are enough to tell them apart.</p></div>
      <div className="chem11-bench-controls">
        <div className="lens-actions" role="group" aria-label="Sample selection">
          {FORMULA_SAMPLES.map(({code},i)=><button key={code} type="button" aria-pressed={index===i}
            onClick={()=>{choose(i);advance(0);}}>Sample {code}</button>)}
        </div>
        <LensSlider label="Sample mass" value={mass} min={25} max={150} step={25} unit="g" onChange={setMass} />
        <div className="lens-actions">
          <button type="button" disabled={stage===4} onClick={()=>advance(value=>value+1)}>{actions[stage]??'Analysis complete'}</button>
          <button type="button" onClick={()=>{choose(0);setMass(100);advance(0);}}>Reset</button>
        </div>
      </div>
      {stage>0&&<>
        <div className="chem11-meter-list" aria-label="Mass percentages">
          {readings.rows.map(({element,percent})=><div className="chem11-meter" key={element}>
            <div><strong>{element}</strong><output>{percent.toFixed(2)}%</output></div>
            <div className="chem11-meter-track" aria-hidden="true"><b style={{width:percent+'%'}} /></div>
          </div>)}
        </div>
        <div className="photo-table"><table><caption>Sample {sample.code} measurements</caption>
          <thead><tr><th scope="col">Element</th><th scope="col">Mass (g)</th>
            {stage>=2&&<th scope="col">Amount (mol)</th>}{stage>=3&&<th scope="col">Relative amount</th>}</tr></thead>
          <tbody>{readings.rows.map(row=><tr key={row.element}>
            <th scope="row">{row.element}</th><td>{row.grams.toFixed(2)}</td>
            {stage>=2&&<td>{row.moles.toFixed(3)}</td>}{stage>=3&&<td>{Number(row.ratio.toFixed(3))}</td>}
          </tr>)}</tbody>
        </table></div>
      </>}
      {stage>=2&&<div className="chem11-result" role="status">
        {stage===2&&<p>For each element, divide the measured mass by its molar mass in g/mol.</p>}
        {stage>=3&&<p>Empirical formula <strong><Formula11 parts={readings.empirical} /></strong> · {readings.empiricalMass.toFixed(2)} g/mol of empirical units</p>}
        {stage===4&&<>
          <p>Measured molar mass {readings.molarMass.toFixed(2)} g/mol ÷ empirical formula molar mass {readings.empiricalMass.toFixed(2)} g/mol = {readings.multiplier}.</p>
          <p>Sample {sample.code} is <strong>{sample.name}</strong> · Molecular formula <strong><Formula11 parts={readings.molecular} /></strong></p>
        </>}
      </div>}
    </section>} />;
}

const TAXON_ROWS=[
  {name:'Lion',binomial:'Panthera leo',genus:'Panthera',family:'Felidae',order:'Carnivora',class:'Mammalia'},
  {name:'Tiger',binomial:'Panthera tigris',genus:'Panthera',family:'Felidae',order:'Carnivora',class:'Mammalia'},
  {name:'Domestic cat',binomial:'Felis catus',genus:'Felis',family:'Felidae',order:'Carnivora',class:'Mammalia'},
  {name:'Grey wolf',binomial:'Canis lupus',genus:'Canis',family:'Canidae',order:'Carnivora',class:'Mammalia'},
  {name:'Human',binomial:'Homo sapiens',genus:'Homo',family:'Hominidae',order:'Primates',class:'Mammalia'},
];
const TAXON_RANKS=['genus','family','order','class'];

function shareRank(first,second) {
  const a=TAXON_ROWS[first],b=TAXON_ROWS[second];
  const rank=TAXON_RANKS.find(key=>a[key]===b[key]);
  return first===second?{rank:'species',value:a.binomial}:{rank,value:a[rank]};
}

function drawTaxonPath(context,width,height,view,first,second,rank) {
  const plot=mathPlane(context,width,height,view,5.9,3.45);
  const a=TAXON_ROWS[first],b=TAXON_ROWS[second];
  const rankLabel=key=>key[0].toUpperCase()+key.slice(1);
  const types=rank==='genus'?['genus','family']:rank==='family'?['family','order']:['order','class'];
  const columnLabels=['Species',...types.map(rankLabel)];
  const values=[[a.name,b.name],...types.map(key=>[a[key],b[key]])];
  const layers=values.map((names,i)=>{
    const x=(i-1)*3.55;
    const shared=names[0]===names[1];
    return names.map((label,j)=>({x,y:shared?0:j===0?1.08:-1.08,label}));
  });
  for(const [i,nodes] of layers.entries()){
    plot.label(columnLabels[i],[nodes[0].x,2.25,.4]);
    if(i===0)continue;
    for(const [j,node] of nodes.entries()){
      const previous=layers[i-1][j];
      plot.path([[previous.x+1.15,previous.y,.18],[node.x-1.15,node.y,.18]],{
        stroke:j===0?'#a3ffd2':'#e7ba82',weight:2.4,
      });
    }
  }
  layers.forEach(nodes=>nodes.forEach(({x,y,label},i)=>{
    const shared=nodes[0].label===nodes[1].label;
    if(i===1&&shared)return;
    drawRaisedTile(plot,{x:x-1.15,y:y-.38,width:2.3,height:.78,label,active:shared});
  }));
}

function TaxonomyGuide11() {
  const [stage,choose]=useState(0);
  const stages=['Compare two big cats','Add the domestic cat','Add the wolf'];
  const models=[[0,1,'genus'],[0,2,'genus'],[0,3,'family']];
  const notes=['Lion and tiger join at Panthera, their shared genus.',
    'A domestic cat belongs to Felis. Its branch joins Panthera higher up, in family Felidae.',
    'A wolf belongs to Canidae. Its branch joins Felidae at the order Carnivora.'];
  return <Guide11 title="Follow species upward to a shared group"
    description="Trace two branches and see where they first meet as the comparison changes."
    controls={stages.map((name,i)=><button type="button" key={name} aria-pressed={i===stage} onClick={()=>choose(i)}>{name}</button>)}
    label="Worked taxonomy path comparing two animals"
    draw={(ctx,w,h,view)=>drawTaxonPath(ctx,w,h,view,...models[stage])}>
    <strong>{shareRank(...models[stage].slice(0,2)).value}</strong><p>{notes[stage]}</p>
  </Guide11>;
}

function Taxonomy11({lab}) {
  const [first,setFirst]=useState(0);
  const [second,setSecond]=useState(2);
  const [rank,setRank]=useState('genus');
  const match=shareRank(first,second);
  return <Class11Lab lab={lab} summary={<ul>
    <li>A scientific binomial includes the genus and the specific epithet.</li>
    <li>Species can be grouped into genera, genera into families, and families into orders.</li>
    <li>These are selected branches of the taxonomic hierarchy. Above class come phylum and kingdom.</li>
  </ul>} visual={<TaxonomyGuide11 />} experiment={<Workbench11 title="Compare any two species in the sample"
    inquiry="Choose animals that share a genus, then choose ones that meet only at class. Change the rank window to see both merges."
    label="Rotatable classification paths for two animals"
    draw={(ctx,w,h,view)=>drawTaxonPath(ctx,w,h,view,first,second,rank)}
    legend="Mint and gold trace the two species. A shared taxon appears as one tile."
    controls={<>
      <div className="lens-controls-header"><h2>Species and ranks</h2><button type="button" onClick={()=>{setFirst(0);setSecond(2);setRank('genus');}}>Reset</button></div>
      {[['First species',first,setFirst],['Second species',second,setSecond]].map(([label,value,set])=>
        <label key={label} className="lens-slider"><span>{label}</span><select value={value} onChange={event=>set(Number(event.target.value))}>
          {TAXON_ROWS.map(({name},i)=><option key={name} value={i}>{name}</option>)}
        </select></label>)}
      <div className="lens-actions photo-motion" role="group" aria-label="Rank window">
        {[['genus','Genus to family'],['family','Family to order'],['order','Order to class']].map(([id,label])=>
          <button key={id} type="button" aria-pressed={rank===id} onClick={()=>setRank(id)}>{label}</button>)}
      </div>
    </>}>
    <dl className="lens-readouts"><div><dt>First species</dt><dd><i>{TAXON_ROWS[first].binomial}</i></dd></div>
      <div><dt>Second species</dt><dd><i>{TAXON_ROWS[second].binomial}</i></dd></div>
      <div><dt>Most specific shared rank</dt><dd>{match.rank} · {match.value}</dd></div></dl>
  </Workbench11>} />;
}


function railReading(initial,acceleration,time) {
  return {x:initial*time+acceleration*time*time/2,v:initial+acceleration*time};
}

function drawRail11(context,width,height,view,{initial,acceleration,time,probe}) {
  const plot=mathPlane(context,width,height,view,5.1,4.1);
  const point=railReading(initial,acceleration,time);
  const extent=Math.max(8,...Array.from({length:21},(_,i)=>Math.abs(railReading(initial,acceleration,i/5).x)));
  plot.path([[-4.1,1.73,-.1],[4.1,1.73,-.1],[4.1,1.73,.75],[-4.1,1.73,.75]],{stroke:'#6a94b4',fill:'#224257'});
  const railX=point.x*3.42/extent;
  for (let i=-3;i<=3;i++)plot.path([[i,1.73,-.12],[i,1.73,.8]],{stroke:'#5b89a7',weight:.7});
  plot.label('Start',[0,1.2,.3]);
  drawRaisedTile(plot,{x:railX-.4,y:1.79,z:.42,width:.8,height:.38,label:'',active:true});
  plot.point([railX-.24,1.76,.84],'#f0d3a3',2.6);
  plot.point([railX+.24,1.76,.84],'#f0d3a3',2.6);
  if(probe&&Math.abs(point.v)>.05){
    const end=railX+Math.sign(point.v)*Math.min(.85,.22+Math.abs(point.v)*.09);
    plot.path([[railX,2.46,.45],[end,2.46,.45]],{stroke:'#ffcb92',weight:2.6});
    plot.path([[end-Math.sign(point.v)*.2,2.64,.45],[end,2.46,.45],[end-Math.sign(point.v)*.2,2.28,.45]],{stroke:'#ffcb92',weight:2});
  }
  const y0=-1.15,scale=1.27/extent,px=t=>-3.51+t*1.76;
  plot.path([[-3.51,-2.66],[-3.51,.33]],{stroke:'#89aac8'});
  plot.path([[-3.51,y0],[3.68,y0]],{stroke:'#89aac8'});
  plot.label('x',[-3.83,.28]);plot.label('t (s)',[4.02,y0]);
  const graph=Array.from({length:61},(_,i)=>{const t=i/15;return [px(t),y0+railReading(initial,acceleration,t).x*scale];});
  plot.path(graph,{stroke:'#92f2cb',weight:2.3});
  for(let t=0;t<=4;t++)plot.label(String(t),[px(t),y0-.32]);
  const x=px(time),y=y0+point.x*scale;
  plot.point([x,y,.22],'#ffcb92',4.6);
  if(probe){
    const spread=.45,m=point.v*scale;
    plot.path([[x-spread*1.76,y-spread*m,.1],[x+spread*1.76,y+spread*m,.1]],{stroke:'#ffd199',dash:[5,3],weight:1.7});
  }
}

function StraightMotionGuide11() {
  const [time,move]=useState(0);
  const notes=['At the start, the slope is zero. The cart is at rest.','After one second the cart has moved one metre.',
    'After two seconds it is four metres from the start. The graph becomes steeper.','After three seconds the cart has moved nine metres. The slope is now 6 m/s.'];
  return <Guide11 title="Match the cart’s motion to its position graph"
    description="Step through four snapshots of a cart that starts at rest and accelerates uniformly."
    controls={notes.map((_,i)=><button key={i} type="button" aria-pressed={time===i} onClick={()=>move(i)}>{i} s</button>)}
    label="Worked cart position graph with a moving cart and position marker"
    draw={(ctx,w,h,view)=>drawRail11(ctx,w,h,view,{initial:0,acceleration:2,time,probe:true})}>
    <strong>Position {time*time} m · velocity {2*time} m/s</strong><p>{notes[time]}</p>
  </Guide11>;
}

function StraightMotion11({lab}) {
  const start={initial:2,acceleration:-1,time:1.5};
  const [setup,update]=useState(start);
  const {x,v}=railReading(setup.initial,setup.acceleration,setup.time);
  return <Class11Lab lab={lab} summary={<ul>
    <li>Position on a straight line has a sign. Positive and negative velocity indicate opposite directions.</li>
    <li>For constant acceleration, x = v₀t + ½at² when x₀ = 0, and v = v₀ + at.</li>
    <li>The slope of a position–time graph is the instantaneous velocity. At a turning point the slope is zero.</li>
  </ul>} visual={<StraightMotionGuide11 />} experiment={<Workbench11 title="Make the cart stop and reverse"
    inquiry="Set a positive starting velocity and a negative acceleration. Scrub time until the tangent flattens, then move beyond that time."
    label="Rotatable track and position versus time plot with a moving probe"
    draw={(ctx,w,h,view)=>drawRail11(ctx,w,h,view,{...setup,probe:true})}
    legend="The gold arrow shows the current direction. The dashed gold tangent shows the rate of change of position."
    controls={<>
      <div className="lens-controls-header"><h2>Motion controls</h2><button type="button" onClick={()=>update(start)}>Reset</button></div>
      {[['Initial velocity','initial',-3,4,.5,'m/s'],['Acceleration','acceleration',-2,2,.5,'m/s²'],['Time probe','time',0,4,.1,'s']].map(([label,key,min,max,step,unit])=>
        <LensSlider key={key} label={label} min={min} max={max} step={step} unit={unit} value={setup[key]}
          onChange={value=>update(state=>({...state,[key]:value}))} />)}
    </>}>
    <dl className="lens-readouts"><div><dt>Position x</dt><dd>{x.toFixed(2)} m</dd></div><div><dt>Velocity v</dt><dd>{v.toFixed(2)} m/s</dd></div>
      <div><dt>Direction along track</dt><dd>{v>0?'Positive':v<0?'Negative':'At rest'}</dd></div></dl>
  </Workbench11>} />;
}


const REL11_X=[-1,0,1,2],REL11_Y=[0,1,2,3];
const REL11_FUNCTION=[1,0,1,2];
const REL11_START=REL11_FUNCTION.map((row,col)=>col*4+row);

function analyseRelation11(cells) {
  const columns=REL11_X.map((_,x)=>cells.filter(cell=>Math.floor(cell/4)===x).length);
  const domain=REL11_X.filter((_,i)=>columns[i]>0);
  const range=REL11_Y.filter((_,i)=>cells.some(cell=>cell%4===i));
  return {columns,domain,range,totalFunction:columns.every(count=>count===1)};
}

function drawRelation11(context,width,height,view,{cells,focus}) {
  const plot=mathPlane(context,width,height,view,4.55,3.55);
  for(let x=0;x<4;x++){
    const px=(x-1.5)*1.45;
    const selected=focus===x;
    plot.path([[px,-2.2,-.08],[px,2.12,-.08]],{stroke:selected?'#ffce8e':'#527493',weight:selected?2.9:1.1});
    plot.label(String(REL11_X[x]),[px,-2.55,.2],selected?'#ffd798':'#d1e8fa');
  }
  for(let y=0;y<4;y++){
    const py=(y-1.5)*1.12;
    plot.path([[-2.85,py,-.08],[2.85,py,-.08]],{stroke:'#527493',weight:1.1});
    plot.label(String(REL11_Y[y]),[-3.18,py-.07,.2]);
  }
  plot.label('Input x',[0,-3.03,.2]);plot.label('Output y',[-3.28,2.34,.2]);
  for(let cell=0;cell<16;cell++){
    const x=Math.floor(cell/4),y=cell%4;
    const px=(x-1.5)*1.45,py=(y-1.5)*1.12;
    if(cells.includes(cell))drawRaisedTile(plot,{x:px-.35,y:py-.25,width:.7,height:.5,label:'',active:true});
    else plot.point([px,py,0],'#577c9f',2.2);
  }
}

function CartesianGuide11() {
  const [stage,choose]=useState(0);
  const names=['One output','Two outputs','Missing output'];
  const cells=stage===0?REL11_START:stage===1?[...REL11_START,10]:REL11_START.filter(cell=>Math.floor(cell/4)!==2);
  return <Guide11 title="Check one input column at a time"
    description="The gold guide marks x = 1. See what happens when the same input has one, two or zero outputs."
    controls={names.map((name,i)=><button key={name} type="button" aria-pressed={stage===i} onClick={()=>choose(i)}>{name}</button>)}
    label="Worked relation grid and highlighted input column"
    draw={(ctx,w,h,view)=>drawRelation11(ctx,w,h,view,{cells,focus:2})}>
    <strong>{names[stage]} at x = 1</strong><p>{[
      'Each input has one tile. The selected pairs represent a function on the whole input set.',
      'The pairs (1, 1) and (1, 2) share an input. A function cannot assign both values to that input.',
      'With no tile over x = 1, the relation has no output for that input. It fails to be a function on the whole input set.',
    ][stage]}</p>
  </Guide11>;
}

function CartesianRelation11({lab}) {
  const [cells,setCells]=useState(REL11_START);
  const [focus,setFocus]=useState(2);
  const {columns,domain,range,totalFunction}=analyseRelation11(cells);
  return <Class11Lab lab={lab} summary={<ul>
    <li>The Cartesian product A × B contains every ordered pair with first entry in A and second entry in B.</li>
    <li>A relation is a subset of A × B. Its domain and range list the inputs and outputs that actually occur.</li>
    <li>A function from A to B assigns exactly one output to each input in A.</li>
  </ul>} visual={<CartesianGuide11 />} experiment={<Workbench11 title="Build a relation by adding ordered pairs"
    inquiry="Make two different inputs share an output. Then give one input two outputs and compare what the function check says."
    label="Rotatable ordered-pair grid with selected points and a column probe"
    draw={(ctx,w,h,view)=>drawRelation11(ctx,w,h,view,{cells,focus})}
    legend="Each raised tile is an ordered pair. The gold line marks the input most recently edited."
    controls={<>
      <div className="lens-controls-header"><h2>Toggle an ordered pair</h2>
        <button type="button" onClick={()=>{setCells(REL11_START);setFocus(2);}}>Reset</button></div>
      {REL11_X.map((x,i)=><div key={x} className="lens-actions photo-motion" role="group" aria-label={'Input '+x}>
        {REL11_Y.map((y,j)=>{
          const address=i*4+j;
          return <button type="button" key={y} aria-pressed={cells.includes(address)}
            onClick={()=>{setFocus(i);setCells(old=>old.includes(address)?old.filter(cell=>cell!==address):[...old,address]);}}>({x}, {y})</button>;
        })}
      </div>)}
    </>}>
    <dl className="lens-readouts"><div><dt>Domain</dt><dd>{domain.length?domain.join(', '):'∅'}</dd></div>
      <div><dt>Range</dt><dd>{range.length?range.join(', '):'∅'}</dd></div>
      <div><dt>Outputs at x = {REL11_X[focus]}</dt><dd>{columns[focus]}</dd></div>
      <div><dt>Function on A?</dt><dd>{totalFunction?'Yes':'No'}</dd></div></dl>
  </Workbench11>} />;
}


const KINGDOM_SAMPLES=[
  {name:'Nostoc cell',kingdom:'Monera',nucleus:false,wall:'Non-cellulosic',nutrition:'Photosynthesis',color:'#60cfaa',form:'oval'},
  {name:'Amoeba',kingdom:'Protista',nucleus:true,wall:'None',nutrition:'Ingestion',color:'#9de5da',form:'lobed'},
  {name:'Mushroom hypha',kingdom:'Fungi',nucleus:true,wall:'Chitin',nutrition:'Absorption',color:'#c8a8f1',form:'rod'},
  {name:'Leaf cell',kingdom:'Plantae',nucleus:true,wall:'Cellulose',nutrition:'Photosynthesis',color:'#9ce28f',form:'box'},
  {name:'Frog cell',kingdom:'Animalia',nucleus:true,wall:'None',nutrition:'Ingestion',color:'#f4b28c',form:'oval'},
];
const KINGDOM_TRAITS=[['nucleus','Nucleus'],['wall','Cell wall'],['nutrition','Nutrition']];

function kingdomMatches(index,evidence) {
  const target=KINGDOM_SAMPLES[index];
  return KINGDOM_SAMPLES.filter(candidate=>evidence.every(key=>candidate[key]===target[key]));
}

function drawKingdomCell(context,width,height,view,index,evidence) {
  const plot=mathPlane(context,width,height,view,4.85,3.6);
  const {form,color,nucleus,wall,nutrition}=KINGDOM_SAMPLES[index];
  const outline=Array.from({length:73},(_,n)=>{
    const t=n*Math.PI/36;
    const irregular=form==='lobed'?1+.17*Math.sin(5*t)+.08*Math.cos(3*t):1;
    const x=Math.cos(t),y=Math.sin(t);
    const box=v=>Math.sign(v)*Math.abs(v)**.42;
    return [2.04*(form==='box'?box(x):x)*irregular,1.38*(form==='box'?box(y):y)*irregular*(form==='rod'?.63:1),0];
  });
  const front=outline.map(([x,y])=>[x,y,.71]);
  plot.path(outline,{stroke:'#738fbd',fill:'#233c57',weight:1.4});
  plot.path(front,{stroke:color,fill:'#254c63',weight:wall==='None'?2.1:4});
  if(nucleus){
    const points=Array.from({length:37},(_,i)=>{
      const angle=i*Math.PI/18;return [.51*Math.cos(angle),.43*Math.sin(angle),.82];
    });
    plot.path(points,{stroke:'#cbb5fc',fill:'#5c4882',weight:evidence.includes('nucleus')?3:1.3});
    plot.point([.09,.05,.87],'#e8c7ff',3.1);
  }else{
    plot.path([[-.5,.03,.83],[-.37,.35,.83],[-.07,-.25,.83],[.2,.3,.83],[.43,-.13,.83]],
      {stroke:'#d5a9ff',weight:evidence.includes('nucleus')?2.9:1.4});
  }
  if(nutrition==='Photosynthesis')for(const [x,y] of [[-.91,.62],[1,.45],[.78,-.56],[-1.05,-.5]]){
    plot.path([[x-.29,y,.81],[x+.28,y,.81]],{stroke:'#a8f993',weight:evidence.includes('nutrition')?4.6:2.1});
  }
  if(evidence.includes('nucleus'))plot.label(nucleus?'Membrane-bound nucleus':'DNA region · no membrane-bound nucleus',[0,2.1,.85],'#e2c9ff');
  if(evidence.includes('wall'))plot.label('Cell wall: '+wall,[0,-2.08,.85],color);
  if(evidence.includes('nutrition'))plot.label('Organism nutrition: '+nutrition,[0,-2.64,.85],'#dbe7f9');
  plot.label(KINGDOM_SAMPLES[index].name,[0,2.65,.8]);
}

function KingdomGuide11() {
  const [step,choose]=useState(0);
  const cases=[0,3,2],names=['Prokaryotic cell','Plant cell','Fungal cell'];
  const notes=['Nostoc has DNA but no membrane-bound nucleus. This is a prokaryotic cell.',
    'A leaf cell has a nucleus, a cellulose wall and chloroplasts. It represents Plantae.',
    'Fungi also have nuclei and walls, but fungal walls contain chitin. Fungi obtain nutrients by absorption.'];
  return <Guide11 title="Zoom in on the evidence used to classify"
    description="Compare three schematic cells. Inspect the purple DNA or nucleus and the outline of the cell wall."
    controls={names.map((name,i)=><button key={name} type="button" aria-pressed={step===i} onClick={()=>choose(i)}>{name}</button>)}
    label="Guided comparison of structures used in classification"
    draw={(ctx,w,h,view)=>drawKingdomCell(ctx,w,h,view,cases[step],['nucleus','wall','nutrition'])}>
    <strong>{KINGDOM_SAMPLES[cases[step]].kingdom}</strong><p>{notes[step]}</p>
  </Guide11>;
}

function KingdomClassification11({lab}) {
  const [index,choose]=useState(0);
  const [evidence,change]=useState([]);
  const matches=kingdomMatches(index,evidence);
  const sample=KINGDOM_SAMPLES[index];
  return <Class11Lab lab={lab} summary={<ul>
    <li>Whittaker’s five-kingdom framework uses traits including cell structure, organisation and nutrition.</li>
    <li>One trait can be shared across groups. The samples show why several observations help.</li>
    <li>These cells represent selected examples. The model omits many traits and diversity within kingdoms.</li>
  </ul>} visual={<KingdomGuide11 />} experiment={<Workbench11 title="Narrow the reference list with evidence"
    inquiry="Choose a sample. Reveal one trait, then add another and see which reference samples still match."
    label="Rotatable reference cell with optional evidence labels"
    draw={(ctx,w,h,view)=>drawKingdomCell(ctx,w,h,view,index,evidence)}
    legend="The bench compares five representative samples. A match means agreement on the features you revealed."
    controls={<>
      <div className="lens-controls-header"><h2>Sample and evidence</h2><button type="button" onClick={()=>{choose(0);change([]);}}>Reset</button></div>
      <label className="lens-slider"><span>Sample</span><select value={index} onChange={event=>choose(Number(event.target.value))}>
        {KINGDOM_SAMPLES.map(({name},i)=><option value={i} key={name}>{name}</option>)}</select></label>
      <div className="lens-actions photo-motion" role="group" aria-label="Evidence to display">{KINGDOM_TRAITS.map(([key,label])=>
        <button type="button" key={key} aria-pressed={evidence.includes(key)}
          onClick={()=>change(old=>old.includes(key)?old.filter(item=>item!==key):[...old,key])}>{label}</button>)}</div>
    </>}>
    <dl className="lens-readouts">{KINGDOM_TRAITS.filter(([key])=>evidence.includes(key)).map(([key,label])=><div key={key}><dt>{label}</dt>
      <dd>{typeof sample[key]==='boolean'?sample[key]?'Present':'Absent':sample[key]}</dd></div>)}
      <div><dt>Reference matches</dt><dd>{matches.map(row=>row.kingdom).join(', ')}</dd></div></dl>
  </Workbench11>} />;
}


const MEMORY11_START={on:true,buffer:null,saved:null,message:'Type into RAM to begin.'};

function memoryAction11(state,action,value) {
  if(action==='power')return {...state,on:!state.on,buffer:null,message:state.on?'Power off. RAM was cleared.':'Power on. Open the saved file to load it.'};
  if(!state.on)return state;
  if(action==='type')return {...state,buffer:value,message:'The editor is holding this text in RAM.'};
  if(action==='save'&&state.buffer!==null)return {...state,saved:state.buffer,message:'The editor copied the current text to storage.'};
  if(action==='open'&&state.saved!==null)return {...state,buffer:state.saved,message:'The editor loaded the saved copy into RAM.'};
  return state;
}

function drawMemory11(context,width,height,view,{on,buffer,saved},path) {
  const plot=mathPlane(context,width,height,view,5.55,3.65);
  const nodes=[{label:'Editor',x:-3.6,y:.55,on},{label:'RAM',x:0,y:.55,on:on&&buffer!==null},
    {label:'Storage',x:3.6,y:.55,on:saved!==null}];
  for(let i=0;i<nodes.length-1;i++){
    const a=nodes[i],b=nodes[i+1];
    const active=path===i;
    plot.path([[a.x+1.2,.55,.14],[b.x-1.2,.55,.14]],{stroke:active?'#9bffd1':'#617a9f',weight:active?3.5:1.4});
  }
  nodes.forEach(node=>drawRaisedTile(plot,{x:node.x-1.18,y:.08,width:2.36,height:.93,label:node.label,active:node.on}));
  plot.label(on?'Power on':'Power off',[-3.6,-.58,.42]);
  plot.label(buffer??'Empty',[0,-.58,.42]);
  plot.label(saved??'Empty',[3.6,-.58,.42]);
  plot.label('Volatile',[0,-1.48,.2],'#dec9f7');
  plot.label('Nonvolatile',[3.51,-1.48,.2],'#dec9f7');
}

function MemoryGuide11() {
  const [step,choose]=useState(0);
  const stages=['Write a draft','Save a copy','Switch off','Open after restart'];
  const first={...MEMORY11_START,buffer:'Draft A'};
  const second=memoryAction11(first,'save');
  const off=memoryAction11(second,'power');
  const loaded=memoryAction11(memoryAction11(off,'power'),'open');
  const notes=['The processor works with the text in RAM. Storage is still empty.',
    'Saving copies the draft to secondary storage. Both boxes now contain the text.',
    'RAM loses its copy when the power goes off. The saved copy remains in storage.',
    'After restart, opening the file loads the stored copy back into RAM.'];
  return <Guide11 title="Trace a draft from the editor to storage"
    description="Follow the same draft through writing, saving, switching off and reopening."
    controls={stages.map((stage,i)=><button key={stage} type="button" aria-pressed={step===i} onClick={()=>choose(i)}>{stage}</button>)}
    label="Worked editor, RAM and storage flow"
    draw={(ctx,w,h,view)=>drawMemory11(ctx,w,h,view,[first,second,off,loaded][step],[0,1,-1,1][step])}>
    <strong>{stages[step]}</strong><p>{notes[step]}</p>
  </Guide11>;
}

function ComputerMemory11({lab}) {
  const [state,update]=useState(MEMORY11_START);
  const [path,setPath]=useState(-1);
  const act=(name,data)=>{update(old=>memoryAction11(old,name,data));setPath(name==='type'?0:name==='power'?-1:1);};
  const {on,buffer,saved,message}=state;
  const show=value=>value===null?'Empty':value.length?value:'Blank file';
  return <Class11Lab lab={lab} summary={<ul>
    <li>RAM holds data the computer needs while it is running. Ordinary system RAM loses its data when power is removed.</li>
    <li>Secondary storage retains saved files with the power off.</li>
    <li>Editing changes the copy in memory. Saving updates the stored copy.</li>
  </ul>} visual={<MemoryGuide11 />} experiment={<Workbench11 title="Run a save-and-restart test"
    inquiry="Type and save a draft. Make a second edit without saving. Switch off and on, then open the file and compare the two copies."
    label="Rotatable model showing the editor, volatile memory and secondary storage"
    draw={(ctx,w,h,view)=>drawMemory11(ctx,w,h,view,state,path)}
    legend="The green link marks the last transfer. The readouts show each copy independently."
    controls={<>
      <div className="lens-controls-header"><h2>Editor controls</h2><button type="button" onClick={()=>{update(MEMORY11_START);setPath(-1);}}>Reset</button></div>
      <label className="lens-slider"><span>Current draft</span><input type="text" maxLength={12} disabled={!on}
        value={buffer??''} onChange={event=>act('type',event.target.value)} /></label>
      <div className="lens-actions photo-motion">
        <button type="button" disabled={!on||buffer===null} onClick={()=>act('save')}>Save to storage</button>
        <button type="button" disabled={!on||saved===null} onClick={()=>act('open')}>Open saved file</button>
        <button type="button" onClick={()=>act('power')}>{on?'Switch off':'Switch on'}</button>
      </div>
    </>}>
    <dl className="lens-readouts"><div><dt>RAM copy</dt><dd>{show(buffer)}</dd></div><div><dt>Saved copy</dt><dd>{show(saved)}</dd></div></dl>
    <p role="status">{message}</p>
  </Workbench11>} />;
}


const RADIUS_11={
  Li:[3,152],Be:[4,111],B:[5,88],C:[6,77],N:[7,74],O:[8,66],F:[9,64],
  Na:[11,186],Mg:[12,160],Al:[13,143],Si:[14,117],P:[15,110],S:[16,104],Cl:[17,99],
  K:[19,231],Br:[35,114],Rb:[37,244],I:[53,133],Cs:[55,262],At:[85,140],
};
const RADIUS_SERIES=[
  {name:'Period 2',elements:['Li','Be','B','C','N','O','F']},
  {name:'Period 3',elements:['Na','Mg','Al','Si','P','S','Cl']},
  {name:'Group 1',elements:['Li','Na','K','Rb','Cs']},
  {name:'Group 17',elements:['F','Cl','Br','I','At']},
];

function drawRadius11(context,width,height,view,elements,focus=-1) {
  const plot=mathPlane(context,width,height,view,5.55,3.6);
  const spacing=elements.length===2?3.95:8.8/elements.length;
  const factor=Math.min(width/450,height/245);
  plot.path([[-4.9,-.85,-.35],[4.9,-.85,-.35],[4.9,-.85,.42],[-4.9,-.85,.42]],{stroke:'#81aacc',fill:'#26415d'});
  elements.forEach((element,index)=>{
    const x=(index-(elements.length-1)/2)*spacing;
    const radius=RADIUS_11[element][1]*.125*factor;
    const [y,z]=[.23,(index%2)*.23];
    const selected=focus===index;
    plot.point([x,y,z],selected?'#aeffd0':'#31516f',radius+2.1);
    plot.point([x,y,.07+z],selected?'#359981':'#4d83ad',radius);
    plot.point([x-radius/factor*.007,y+radius/factor*.006,.12+z],selected?'#63d8b1':'#68a1cc',radius*.75);
    plot.point([x-radius/factor*.009,y+radius/factor*.011,.17+z],selected?'#b4f9d3':'#a5ceeb',radius*.43);
    plot.label(element,[x,-1.5,.34]);
    plot.label(RADIUS_11[element][1]+' pm',[x,-1.98,.34],selected?'#a2ffd2':'#b9cce7');
  });
}

const RADIUS_STEPS=[
  {name:'Measure a radius',formula:'152 pm',result:'Lithium’s metallic radius',
    detail:'In the metal, the radius is half the distance between neighbouring nuclei. The gold marker follows that distance to the halfway point.',motion:true,duration:1900},
  {name:'Across Period 2',formula:'152 → 64 pm',result:'Lithium to fluorine',
    detail:'The outer electrons occupy the same principal shell. The increase in effective nuclear charge pulls the electron cloud inward.',motion:true,duration:4700},
  {name:'Down Group 1',formula:'152 → 262 pm',result:'Lithium to caesium',
    detail:'Successive elements have additional occupied shells. The outer electron is farther from the nucleus and more shielded.',motion:true,duration:4300},
];

function atomicRadiusFrame11(step,progress) {
  if(step===0)return {measure:true,left:'Li',right:'Li',progress};
  const elements=RADIUS_SERIES[step===1?0:2].elements;
  const cursor=progress*(elements.length-1);
  return {measure:false,left:elements[0],right:elements[Math.round(cursor)],elements,cursor};
}

function drawAtomicRadiusStory11(ctx,width,height,{yaw,pitch},frame) {
  ctx.clearRect(0,0,width,height);
  if(!width||!height)return;
  const compact=width<550;
  const isMeasure=frame.measure;
  const unit=Math.min(width/8.8,height/8.5);
  const leftX=isMeasure?-1.52:-2.2,rightX=-leftX;
  const centerY=height*.365;
  const co=Math.cos(yaw),si=Math.sin(yaw);
  const scale=unit*.01;
  const mint='#96f5dc',gold='#ffd199',blue='#a8d9ff';
  function project([x,y,z]){
    const depth=z*co-x*si;
    return [width*.5+unit*(x*co+z*si),centerY+unit*(depth*Math.sin(pitch)-y*Math.cos(pitch))];
  }
  function line(from,to,color,lineWidth=1.5){
    ctx.strokeStyle=color;ctx.lineWidth=lineWidth;
    ctx.beginPath();ctx.moveTo(...from);ctx.lineTo(...to);ctx.stroke();
  }
  function circle(x,y,radius,fill){
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  }
  function text(value,x,y,color='#e5f3fd',size=13){
    ctx.font='650 '+size+'px system-ui';ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(value,x,y);
  }
  const atoms=[[leftX,frame.left,blue],[rightX,frame.right,mint]];
  const [leftCenter,rightCenter]=atoms.map(([x])=>project([x,0,0]));
  for(const [x,symbol,color] of atoms.toSorted((a,b)=>(b[0]-a[0])*si)){
    const [cx,cy]=project([x,0,0]);
    const radius=RADIUS_11[symbol][1]*scale;
    const fill=ctx.createRadialGradient(cx-radius*.26,cy-radius*.29,0,cx,cy,radius);
    fill.addColorStop(0,color);
    fill.addColorStop(.45,color+'68');
    fill.addColorStop(.83,color+'30');
    fill.addColorStop(1,color+'12');
    circle(cx,cy,radius,fill);
    for(let i=0;i<72;i++){
      const vertical=1-2*(i+.5)/72;
      const ring=Math.sqrt(1-vertical*vertical);
      const angle=i*2.3999632;
      const size=radius/unit*(.72+.22*(i%3)/2);
      const position=[x+size*ring*Math.cos(angle),size*vertical,size*ring*Math.sin(angle)];
      const [px,py]=project(position);
      circle(px,py,1+(i%3)*.36,color+(i%2?'75':'43'));
    }
    ctx.strokeStyle=color+'86';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.stroke();
    circle(cx,cy,4.7,'#ffe6bd');
    const labelY=isMeasure?height*.69:height*.72;
    text(isMeasure?'Li':symbol+' · '+RADIUS_11[symbol][1]+' pm',cx,labelY,color,compact?12:15);
  }
  if(isMeasure){
    const mid=project([0,0,0]);
    ctx.setLineDash([5,5]);line(leftCenter,rightCenter,'#e8ba8f',1.8);ctx.setLineDash([]);
    const point=leftCenter.map((value,i)=>value+(mid[i]-value)*frame.progress);
    line(leftCenter,point,gold,2.7);
    circle(...point,4,gold);
    text('304 pm between nuclei',width*.5,height*.79,'#d4e2ef',compact?12:14);
    text('½ × 304 pm = 152 pm',width*.5,height*.89,gold,compact?14:16);
    return;
  }
  const {elements,cursor}=frame;
  const start=width*.1,end=width*.9;
  const tick=i=>start+i*(end-start)/(elements.length-1);
  const ruler=height*.81;
  line([start,ruler],[end,ruler],'#426a82');
  line([start,ruler],[tick(cursor),ruler],mint,2.25);
  elements.forEach((symbol,i)=>{
    circle(tick(i),ruler,4,i===Math.round(cursor)?gold:'#7396ad');
    text(symbol,tick(i),ruler+21,i===Math.round(cursor)?gold:'#b6cce0',compact?12:13);
  });
}

function AtomicRadiusGuide11() {
  return <ChemistryStory11 title="Watch atomic size change along the periodic table"
    description="Follow one element at a time on a common scale. The fuzzy spheres are schematic size markers using NCERT’s radius data."
    steps={RADIUS_STEPS} geometry={atomicRadiusFrame11} draw={drawAtomicRadiusStory11}
    showAtomKey={false} label="Rotatable atomic radius models with an animated ruler and periodic trend" />;
}
function AtomicRadius11({lab}) {
  const [series,select]=useState(0);
  const [indices,change]=useState([0,6]);
  const sequence=RADIUS_SERIES[series].elements;
  const pair=indices.map(index=>sequence[index]);
  const [a,b]=pair.map(element=>RADIUS_11[element][1]);
  return <Class11Lab lab={lab} summary={<ul>
    <li>Across a period, atomic radius generally decreases as effective nuclear charge increases.</li>
    <li>Down a group, occupied shells are added and radius generally increases.</li>
    <li>These are NCERT’s selected atomic radii in picometres. Values depend on how atomic radius is defined and measured.</li>
  </ul>} visual={<AtomicRadiusGuide11 />} experiment={<Workbench11 title="Measure the size difference between two atoms"
    inquiry="Compare neighbouring atoms and the endpoints of a period. Then switch to a group and check which direction produces larger radii."
    label="Two atomic-radius models shown at the same scale"
    draw={(ctx,w,h,view)=>drawRadius11(ctx,w,h,view,pair,b>a?1:a>b?0:-1)}
    legend="Sphere radii use one common scale. Green marks the larger member of the pair."
    controls={<>
      <div className="lens-controls-header"><h2>Element pair</h2><button type="button" onClick={()=>{select(0);change([0,6]);}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Element series">
        {RADIUS_SERIES.map(({name,elements},i)=><button type="button" key={name} aria-pressed={series===i}
          onClick={()=>{select(i);change([0,elements.length-1]);}}>{name}</button>)}
      </div>
      {indices.map((index,i)=><label key={i} className="lens-slider"><span>{i===0?'First atom':'Second atom'}</span>
        <select value={index} onChange={event=>{const value=Number(event.target.value);change(old=>old.map((previous,j)=>i===j?value:previous));}}>
          {sequence.map((element,j)=><option key={element} value={j}>{element}</option>)}</select></label>)}
    </>}>
    <dl className="lens-readouts"><div><dt>{pair[0]} radius</dt><dd>{a} pm</dd></div>
      <div><dt>{pair[1]} radius</dt><dd>{b} pm</dd></div>
      <div><dt>Second minus first</dt><dd>{b-a} pm</dd></div></dl>
  </Workbench11>} />;
}


const PERIODIC11_ROWS=[
  'H - - - - - - - - - - - - - - - - He',
  'Li Be - - - - - - - - - - B C N O F Ne',
  'Na Mg - - - - - - - - - - Al Si P S Cl Ar',
  'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
  'Cs Ba La Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
  'Fr Ra Ac Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
];
const PERIODIC11_INNER=[
  'Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
  'Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr',
];

const PERIODIC11_TILES=[
  ...PERIODIC11_ROWS.flatMap((row,y)=>row.split(' ').flatMap((symbol,x)=>{
    if(symbol==='-')return [];
    return [{symbol,x,y,block:x<2||symbol==='He'?'s':x<12?'d':'p'}];
  })),
  ...PERIODIC11_INNER.flatMap((row,y)=>row.split(' ').map((symbol,x)=>({symbol,x:x+3,y:y+8.2,block:'f'}))),
];

const BLOCK11_DETAILS={
  s:{color:'#8ce8cf',fill:'#246956',orbitals:1,rule:'ns¹–²',title:'Groups 1 and 2',
    detail:'One s orbital holds up to two electrons. Helium has 1s², so it is highlighted here by configuration even though it sits with the noble gases.'},
  p:{color:'#80c9fb',fill:'#325c96',orbitals:3,rule:'ns² np¹–⁶',title:'Groups 13 to 18, except helium',
    detail:'Three p orbitals hold up to six electrons. The p block fills the six columns on the right, starting in Period 2.'},
  d:{color:'#ffd08e',fill:'#815d38',orbitals:5,rule:'(n−1)d',title:'Groups 3 to 12',
    detail:'Five d orbitals hold up to ten electrons. The subshell involved is one principal shell below n. For example, Period 4 includes the 3d series.'},
  f:{color:'#d8adff',fill:'#674a91',orbitals:7,rule:'(n−2)f',title:'The two rows displayed below the table',
    detail:'Seven f orbitals hold up to fourteen electrons. The detached rows belong to Periods 6 and 7, where 4f and 5f fill, respectively.'},
};
const BLOCK11_KEYS=['s','p','d','f'];
const BLOCK11_STEPS=BLOCK11_KEYS.map(block=>{
  const {rule,title,detail}=BLOCK11_DETAILS[block];
  return {name:block+' block',formula:rule,result:title,detail,motion:true,duration:2250};
});
const BLOCK11_LINKS=[[6,8.2],[7,9.2]];

function blockFrame11(step,progress) {
  return {block:BLOCK11_KEYS[step],progress};
}

function blockTileLift11(tile,block,progress) {
  if(tile.block!==block)return 0;
  const sweep=block==='f'?(tile.x-3)/13:block==='p'?(tile.x-12)/5:block==='d'?(tile.x-2)/9:tile.symbol==='He'?1:tile.x;
  return Math.max(0,Math.min(1,(progress-sweep*.48)/.52));
}

function drawBlockTable11(ctx,width,height,view,{block,progress}) {
  ctx.clearRect(0,0,width,height);
  if(width<=0||height<=0)return;
  const compact=width<550;
  const unit=Math.min(width/20,height/12);
  const yaw=view.yaw*.7,pitch=view.pitch*.7;
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  const sinPitch=Math.sin(pitch),cosPitch=Math.cos(pitch);
  const size=.88;
  function project([x,y,z=0]){
    const gridX=x-8.5,gridY=y-4.66;
    const depth=z*cos-gridX*sin;
    return [width*.5+unit*(gridX*cos+z*sin),height*.5+unit*(gridY*cosPitch+depth*sinPitch)];
  }
  function polygon(points,fill,stroke){
    ctx.beginPath();
    points.forEach((point,i)=>{
      const [x,y]=project(point);
      if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    });
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    ctx.strokeStyle=stroke;ctx.lineWidth=.75;ctx.stroke();
  }
  function line(points,color){
    ctx.beginPath();
    points.forEach((point,i)=>{
      const [x,y]=project(point);
      if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    });
    ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.stroke();
  }
  function text(value,point,color,font){
    const [x,y]=project(point);
    ctx.font='650 '+font+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
    ctx.fillText(value,x,y);
  }

  const headingSize=compact?8:12;
  for(let i=0;i<18;i++)text(String(i+1),[i,-.9,0],'#a7c1d4',headingSize);
  for(let i=0;i<7;i++)text(String(i+1),[-.94,i,0],'#a7c1d4',headingSize);
  text('6',[1.53,8.2,0],'#a7c1d4',headingSize);
  text('7',[1.53,9.2,0],'#a7c1d4',headingSize);
  if(block==='f'){
    ctx.setLineDash([3,4]);
    BLOCK11_LINKS.forEach(([period,row],i)=>line([[2,period-1,0],[1.83-i*.38,period-1,0],
      [1.83-i*.38,row-.35,0],[2.63,row-.35,0]],[BLOCK11_DETAILS.f.color+'90','#b99cdf80'][i]));
    ctx.setLineDash([]);
  }
  const sorted=PERIODIC11_TILES.toSorted((a,b)=>(b.x-a.x)*sin+(b.y-a.y)*sinPitch);
  for(const tile of sorted){
    const {x,y,symbol}=tile;
    const amount=blockTileLift11(tile,block,progress);
    const selected=tile.block===block;
    const details=BLOCK11_DETAILS[tile.block];
    const z=0.08+amount*.67;
    const half=size/2;
    const corners=[[x-half,y-half],[x+half,y-half],[x+half,y+half],[x-half,y+half]];
    const top=corners.map(([a,b])=>[a,b,z]);
    const edge=selected?details.color:'#486176';
    const side=sin>=0?1:3;
    polygon([...corners.slice(0,2).map(([a,b])=>[a,b,0]),top[1],top[0]],selected?'#202f46':'#162739','#355167');
    const next=(side+1)%4;
    polygon([[...corners[side],0],[...corners[next],0],top[next],top[side]],selected?'#2b4257':'#162739','#355167');
    polygon(top,selected&&amount>.03?details.fill:'#213448',edge);
    text(symbol,[x,y,z+.01],selected?details.color:'#c1d3e6',Math.max(7,Math.min(compact?9:15,unit*.46)));
  }
}

function PeriodicBlocksGuide11() {
  return <div className="blocks11-walkthrough"><ChemistryStory11
    title="Watch the four blocks rise from the periodic table"
    description="Choose a block to see where its subshell fills. The numbers above the table mark groups, and the numbers at the left mark periods."
    steps={BLOCK11_STEPS} geometry={blockFrame11} draw={drawBlockTable11}
    showAtomKey={false} label="Rotatable periodic table with animated s, p, d and f blocks" /></div>;
}

const BLOCK11_SAMPLES=[
  {symbol:'Li',name:'Lithium',period:2,position:'Group 1',block:'s',core:'He',terms:[['2s',1]],probe:'2s'},
  {symbol:'Mg',name:'Magnesium',period:3,position:'Group 2',block:'s',core:'Ne',terms:[['3s',2]],probe:'3s'},
  {symbol:'He',name:'Helium',period:1,position:'Group 18',block:'s',core:null,terms:[['1s',2]],probe:'1s',
    note:'Helium sits with the noble gases because its first shell is complete. Its configuration contains only s electrons.'},
  {symbol:'C',name:'Carbon',period:2,position:'Group 14',block:'p',core:'He',terms:[['2s',2],['2p',2]],probe:'2p'},
  {symbol:'Cl',name:'Chlorine',period:3,position:'Group 17',block:'p',core:'Ne',terms:[['3s',2],['3p',5]],probe:'3p'},
  {symbol:'Ne',name:'Neon',period:2,position:'Group 18',block:'p',core:'He',terms:[['2s',2],['2p',6]],probe:'2p'},
  {symbol:'Sc',name:'Scandium',period:4,position:'Group 3',block:'d',core:'Ar',terms:[['3d',1],['4s',2]],probe:'3d'},
  {symbol:'Fe',name:'Iron',period:4,position:'Group 8',block:'d',core:'Ar',terms:[['3d',6],['4s',2]],probe:'3d'},
  {symbol:'Cu',name:'Copper',period:4,position:'Group 11',block:'d',core:'Ar',terms:[['3d',10],['4s',1]],probe:'3d',
    note:'Copper is in the d block. Its ground state has a filled 3d subshell and one 4s electron.'},
  {symbol:'Ce',name:'Cerium',period:6,position:'Lanthanoid row',block:'f',core:'Xe',terms:[['4f',1],['5d',1],['6s',2]],probe:'4f'},
  {symbol:'Nd',name:'Neodymium',period:6,position:'Lanthanoid row',block:'f',core:'Xe',terms:[['4f',4],['6s',2]],probe:'4f'},
  {symbol:'U',name:'Uranium',period:7,position:'Actinoid row',block:'f',core:'Rn',terms:[['5f',3],['6d',1],['7s',2]],probe:'5f'},
];

function blockOrbitalOccupancy11(boxes,electrons) {
  return Array.from({length:boxes},(_,index)=>
    Number(index<electrons)+Number(index+boxes<electrons));
}

function PeriodicBlocksExperiment11() {
  const [sampleIndex,choose]=useState(0);
  const [subshell,setSubshell]=useState(BLOCK11_SAMPLES[0].probe);
  const [electrons,fill]=useState(0);
  const sample=BLOCK11_SAMPLES[sampleIndex];
  const type=subshell.at(-1);
  const boxes=BLOCK11_DETAILS[type].orbitals;
  const target=sample.terms.find(([term])=>term===subshell)[1];
  const occupancy=blockOrbitalOccupancy11(boxes,electrons);
  function pickSample(index){
    choose(index);setSubshell(BLOCK11_SAMPLES[index].probe);fill(0);
  }

  return <section aria-label="Experiment" className="lens-workspace chem11-bench blocks11-bench">
    <div className="lens-inquiry"><h2>Build the subshell from its electron configuration</h2>
      <p>Pick an element and add electrons to the selected subshell. Then compare the 1s subshell of helium with the 2p subshell of neon.</p></div>
    <div className="chem11-bench-controls">
      <label className="lens-slider"><span>Element</span>
        <select value={sampleIndex} onChange={event=>pickSample(Number(event.target.value))}>
          {BLOCK11_SAMPLES.map(({name,symbol},i)=><option key={symbol} value={i}>{name} ({symbol})</option>)}
        </select>
      </label>
      <label className="lens-slider"><span>Subshell to build</span>
        <select value={subshell} onChange={event=>{setSubshell(event.target.value);fill(0);}}>
          {sample.terms.map(([term])=><option key={term} value={term}>{term}</option>)}
        </select>
      </label>
    </div>
    <div className="blocks11-config"><div>
      <h3>{sample.name} · ground-state configuration</h3>
      <p className="blocks11-formula">{sample.core&&<span>[{sample.core}]</span>}
        {sample.terms.map(([term,count])=><span key={term} className={subshell===term?'blocks11-selected-term':undefined}>{term}<sup>{count}</sup></span>)}</p>
    </div>
      <div className="blocks11-classification" style={{'--blocks-accent':BLOCK11_DETAILS[sample.block].color}}>
        <strong>{sample.block} block</strong><span>Period {sample.period} · {sample.position}</span>
      </div>
    </div>
    <div className="blocks11-orbitals" aria-label={subshell+' orbital boxes'}>
      {occupancy.map((count,i)=><span key={i} role="img" aria-label={'Orbital '+(i+1)+': '+count+' electrons'}>
        {count>0&&<b>↑</b>}{count>1&&<b>↓</b>}
      </span>)}
    </div>
    <div className="lens-actions blocks11-actions">
      <button type="button" disabled={electrons>=2*boxes} onClick={()=>fill(value=>value+1)}>Add electron</button>
      <button type="button" disabled={electrons===0} onClick={()=>fill(value=>value-1)}>Remove electron</button>
      <button type="button" disabled={electrons===0} onClick={()=>fill(0)}>Clear subshell</button>
    </div>
    <div className="chem11-result" role="status">
      <strong>{subshell}: {electrons} / {2*boxes} electrons · Target {target}</strong>
      <p>{electrons===target?'This matches the ground-state occupancy.':
        electrons<target?'Add electrons to match the highlighted superscript.':'Remove electrons to match the highlighted superscript.'}
        {' '}{sample.note??(subshell===sample.probe?'This subshell is the one associated with the element’s block.':
          'This subshell is present in the atom. The '+sample.probe+' subshell is the one associated with its block.')}</p>
    </div>
  </section>;
}

function PeriodicBlocks11({lab}) {
  return <Class11Lab lab={lab} summary={<ul>
    <li>Blocks are named for the subshell associated with electron filling across a series: s, p, d or f.</li>
    <li>These subshells have 1, 3, 5 and 7 orbitals respectively, with up to two electrons in each orbital.</li>
    <li>The f rows belong to Periods 6 and 7. Helium has a 1s² configuration and is placed in Group 18 with the noble gases.</li>
  </ul>} visual={<PeriodicBlocksGuide11 />} experiment={<PeriodicBlocksExperiment11 />} />;
}

const SHAPES_11=[
  {name:'Methane',formula:'CH₄',central:'C',shape:'Tetrahedral',angle:109.4712,pairs:0},
  {name:'Ammonia',formula:'NH₃',central:'N',shape:'Trigonal pyramidal',angle:107,pairs:1},
  {name:'Water',formula:'H₂O',central:'O',shape:'Bent',angle:104.5,pairs:2},
];

function vseprGeometry11(index,showPairs) {
  const model=SHAPES_11[index];
  const radians=model.angle*Math.PI/180;
  const length=1.65;
  const points=[];
  const lonePairs=[];
  if(index<2){
    const height=Math.sqrt((Math.cos(radians)+.5)/1.5);
    const horizontal=Math.sqrt(1-height*height);
    for(let n=0;n<3;n++){
      const azimuth=Math.PI*.5+n*Math.PI*2/3;
      points.push([length*horizontal*Math.cos(azimuth),-length*height,length*horizontal*Math.sin(azimuth)]);
    }
    if(index===0)points.push([0,length,0]);else lonePairs.push([0,1.3,0]);
  }else{
    for(const sign of [-1,1])points.push([sign*length*Math.sin(radians/2),-length*Math.cos(radians/2),0]);
    lonePairs.push([0,.62,-.99],[0,.62,.99]);
  }
  const atoms=[atom(model.central,0,0,0),...points.map(point=>atom('H',...point))];
  if(showPairs)atoms.push(...lonePairs.map(point=>atom('LP',...point,'#e0adf6')));
  const bonds=atoms.slice(1).map(({label},i)=>[0,i+1,label==='LP'?0:1]);
  return {atoms,bonds,points};
}


const VSEPR_STEPS_11=SHAPES_11.map(({formula,shape,angle},index)=>({
  name:formula,formula:angle.toFixed(1)+'°',result:shape,motion:true,duration:2300,
  detail:[
    'All four electron domains are bonds. The hydrogen atoms form a tetrahedron around carbon.',
    'Nitrogen has one lone pair. The three hydrogen atoms form a triangular pyramid, with a smaller H–N–H angle than in methane.',
    'Two lone pairs occupy space around oxygen. The remaining two bonds form a bent molecule with a 104.5° angle.',
  ][index],
}));

function measureVseprAngle11([first,second]) {
  const dot=first.reduce((sum,value,i)=>sum+value*second[i],0);
  const cosine=dot/(Math.hypot(...first)*Math.hypot(...second));
  return Math.acos(Math.min(1,Math.max(-1,cosine)))*180/Math.PI;
}

function vseprAngleArc11([first,second],progress) {
  const u=first.map(value=>value/Math.hypot(...first));
  const angle=measureVseprAngle11([first,second])*Math.PI/180;
  const perpendicular=Math.abs(u[0])<.9?[1,0,0]:[0,1,0];
  const projection=perpendicular.reduce((sum,value,i)=>sum+value*u[i],0);
  const normal=perpendicular.map((value,i)=>value-projection*u[i]);
  const v=Math.sin(angle)<1e-7?normal.map(value=>value/Math.hypot(...normal)):
    second.map((value,index)=>(value/Math.hypot(...second)-Math.cos(angle)*u[index])/Math.sin(angle));
  return Array.from({length:36},(_,i)=>{
    const t=angle*progress*i/35;
    return u.map((value,index)=>.85*(value*Math.cos(t)+v[index]*Math.sin(t)));
  });
}

function vseprFrame11(index,progress){
  const geometry=vseprGeometry11(index,true);
  return {index,progress,geometry};
}

function drawVseprStory11(ctx,width,height,view,{progress,geometry,probe=geometry.points.slice(0,2)}){
  ctx.clearRect(0,0,width,height);
  if(!width||!height)return;
  const {atoms,points}=geometry;
  const marked=new Set(probe);
  const shownAngle=measureVseprAngle11(probe);
  const scale=Math.min(width/5.7,height/4.9);
  const yaw=view.yaw-.38,pitch=view.pitch+.07;
  const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const gold='#ffdb9c';
  const center=[0,0,0];
  function project([x,y,z]){
    const depth=z*co-x*si;
    return {x:width*.5+scale*(x*co+z*si),y:height*.49+scale*(depth*sp-y*cp),depth:y*sp+depth*cp};
  }
  function stroke(nodes,color,weight){
    ctx.beginPath();
    nodes.forEach((node,i)=>{const {x,y}=project(node);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.lineCap='round';ctx.stroke();
  }
  const green='#96f3d0';
  const cloud=Math.max(0,Math.min(1,progress*2.4));
  for(const item of atoms.filter(item=>item.label==='LP')){
    const {x,y}=project(item.point);
    const radius=scale*.47*(.48+.52*cloud);
    const gradient=ctx.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0,'#efa7ff');
    gradient.addColorStop(.44,'#a979e899');
    gradient.addColorStop(1,'#905ddd18');
    ctx.globalAlpha=cloud;
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=gradient;ctx.fill();
    ctx.strokeStyle='#bd9aeaae';ctx.lineWidth=1;
    ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(x-radius*.18,y,2.5,0,Math.PI*2);ctx.arc(x+radius*.18,y,2.5,0,Math.PI*2);
    ctx.fillStyle='#f6deff';ctx.fill();
  }
  ctx.globalAlpha=1;
  for(const point of points)stroke([center,point],marked.has(point)?green:'#91a9c7',marked.has(point)?5:4);
  const sweep=Math.max(0,Math.min(1,(progress-.24)/.76));
  if(sweep>0)stroke(vseprAngleArc11(probe,sweep),gold,3.1);
  for(const item of atoms.filter(item=>item.label!=='LP').map(item=>({...item,...project(item.point)})).toSorted((a,b)=>a.depth-b.depth)){
    const central=item.point===atoms[0].point;
    const radius=scale*(central?.34:.224);
    const colors={C:['#afaed1','#505e7d'],N:['#94bbff','#3562b8'],O:['#ffad9b','#b64852'],H:['#f2f9ff','#7396b5'],F:['#c5f292','#4d8e55'],Cl:['#92e3ab','#357b70'],B:['#f4c0ae','#a6706e'],P:['#edca99','#aa6b4b'],S:['#ffdfa1','#b88c46']}[item.label]??['#d6d7ee','#66739a'];
    const fill=ctx.createRadialGradient(item.x-radius*.32,item.y-radius*.32,0,item.x,item.y,radius);
    fill.addColorStop(0,'#fff');fill.addColorStop(.48,colors[0]);fill.addColorStop(1,colors[1]);
    ctx.beginPath();ctx.arc(item.x,item.y,radius,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='700 '+Math.max(10,Math.round(radius*.82))+'px system-ui';
    ctx.fillStyle='#0d2535';ctx.fillText(item.label,item.x,item.y+.8);
  }
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font=(width<500?'650 11px':'650 14px')+' system-ui';
  ctx.fillStyle=gold;
  if(sweep>0)ctx.fillText('Gold arc · '+shownAngle.toFixed(1)+'°',width*.5,height*.9);
}

function VseprGuide11() {
  return <ChemistryStory11
    title="See how lone pairs affect the bond angle"
    description="Watch the gold angle arc draw between two bonds. Purple clouds mark nonbonding electron pairs, and the two mint bonds show which angle is being traced."
    steps={VSEPR_STEPS_11} geometry={vseprFrame11} draw={drawVseprStory11}
    showAtomKey={false} label="Rotatable molecular shapes with animated lone-pair regions and bond angles" />;
}

function useLabPlayback11(duration) {
  const [progress,set]=useState(1);
  const [running,setRunning]=useState(false);
  const frame=useRef(null);
  function stop(amount=1){
    cancelAnimationFrame(frame.current);
    frame.current=null;
    set(amount);
    setRunning(false);
  }
  function play(from=0,to=1){
    stop(from);
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      set(to);
      return;
    }
    let start;
    setRunning(true);
    function tick(time){
      start??=time;
      const fraction=Math.min(1,(time-start)/duration);
      set(from+(to-from)*fraction);
      if(fraction===1){frame.current=null;setRunning(false);}
      else frame.current=requestAnimationFrame(tick);
    }
    frame.current=requestAnimationFrame(tick);
  }
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  return {progress,running,play,stop};
}

const VSEPR_PLANAR=[0,1,2].map(i=>{
  const t=i*2*Math.PI/3;
  return [1.65*Math.cos(t),1.65*Math.sin(t),0];
});
const VSEPR_EXAMPLES=[
  ...SHAPES_11.map(item=>({...item,domains:4})),
  {name:'Beryllium chloride',formula:'BeCl₂',central:'Be',ligand:'Cl',shape:'Linear',pairs:0,domains:2,
    points:[[-1.65,0,0],[1.65,0,0]]},
  {name:'Boron trifluoride',formula:'BF₃',central:'B',ligand:'F',shape:'Trigonal planar',pairs:0,domains:3,
    points:VSEPR_PLANAR},
  {name:'Phosphorus pentachloride',formula:'PCl₅',central:'P',ligand:'Cl',shape:'Trigonal bipyramidal',pairs:0,domains:5,
    points:[...VSEPR_PLANAR,[0,0,1.65],[0,0,-1.65]],
    probes:[['Equatorial to equatorial',0,1],['Equatorial to axial',0,3],['Axial to axial',3,4]]},
  {name:'Sulfur hexafluoride',formula:'SF₆',central:'S',ligand:'F',shape:'Octahedral',pairs:0,domains:6,
    points:[[1.65,0,0],[0,1.65,0],[-1.65,0,0],[0,-1.65,0],[0,0,1.65],[0,0,-1.65]],
    probes:[['Adjacent bonds',0,1],['Opposite bonds',0,2]]},
];

function vseprExperimentGeometry11(index,showPairs) {
  if(index<3)return vseprGeometry11(index,showPairs);
  const {central,ligand,points}=VSEPR_EXAMPLES[index];
  return {points,atoms:[atom(central,0,0,0),...points.map(point=>atom(ligand,...point))]};
}

function MolecularShape11({lab}) {
  const [index,select]=useState(0);
  const [showPairs,show]=useState(false);
  const [probeIndex,setProbe]=useState(0);
  const [readings,record]=useState({});
  const motion=useLabPlayback11(1550);
  const model=VSEPR_EXAMPLES[index];
  const geometry=vseprExperimentGeometry11(index,showPairs);
  const probes=model.probes??[['Bond angle',0,1]];
  const [,a,b]=probes[probeIndex];
  const probe=[geometry.points[a],geometry.points[b]];
  const angle=measureVseprAngle11(probe);
  function trace(){
    record(previous=>({...previous,[model.formula+' '+probes[probeIndex][0]]:angle}));
    motion.play();
  }
  return <Class11Lab lab={lab} summary={<ul>
    <li>VSEPR predicts molecular geometry from the arrangement of electron domains around a central atom.</li>
    <li>A multiple bond still counts as one region. Nonbonding pairs affect geometry without adding an atom to the shape.</li>
    <li>In CH₄, NH₃ and H₂O, all three models have four electron domains. Their number of lone pairs differs.</li>
  </ul>} visual={<VseprGuide11 />} experiment={<Workbench11 title="Probe the angles of seven molecules"
    inquiry="Compare geometries with two to six domains. In PCl₅, test whether the angle depends on which two bonds you choose."
    label={'Rotatable angle probe on '+model.name} draw={(ctx,w,h,view)=>drawVseprStory11(ctx,w,h,view,{progress:motion.progress,geometry,probe})}
    legend="Mint marks the selected bonds. The arc is traced in their 3D plane. Reported angles are model measurements."
    controls={<>
      <div className="lens-controls-header"><h2>Angle probe</h2><button type="button" onClick={()=>{select(0);show(false);setProbe(0);record({});motion.stop(0);}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Molecule">{VSEPR_EXAMPLES.map(({formula},i)=>
        <button key={formula} type="button" aria-pressed={i===index} onClick={()=>{select(i);setProbe(0);motion.stop(0);}}>{formula}</button>)}</div>
      {probes.length>1&&<label className="lens-slider"><span>Bond pair</span>
        <select value={probeIndex} onChange={event=>{setProbe(Number(event.target.value));motion.stop(0);}}>
          {probes.map(([label],i)=><option value={i} key={label}>{label}</option>)}
        </select></label>}
      <label><input type="checkbox" checked={showPairs} onChange={event=>{show(event.target.checked);motion.stop();}} /> Show lone pairs</label>
      <div className="lens-actions photo-motion"><button type="button" onClick={trace}>Trace and record angle</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Molecular shape</dt><dd>{model.shape}</dd></div>
      <div><dt>Electron domains</dt><dd>{model.domains} · {model.pairs} lone pairs</dd></div>
      <div><dt>Selected angle</dt><dd>{readings[model.formula+' '+probes[probeIndex][0]]?.toFixed(1)??'—'}{readings[model.formula+' '+probes[probeIndex][0]]!==undefined?'°':''}</dd></div></dl>
    {Object.keys(readings).length>0&&<div className="photo-table"><table><caption>Recorded angles</caption>
      <thead><tr><th scope="col">Measurement</th><th scope="col">Angle</th></tr></thead>
      <tbody>{Object.entries(readings).map(([label,value])=><tr key={label}><th scope="row">{label}</th><td>{value.toFixed(1)}°</td></tr>)}</tbody>
    </table></div>}
  </Workbench11>} />;
}

const BOND_COLORS_11={
  H:['#ffffff','#c5dcf1','#6f94b9'],O:['#fff3da','#fa9d89','#b14752'],
  C:['#e5e9ff','#a8abc9','#526487'], 'Na⁺':['#e1dbff','#ae9af5','#6650aa'], 'Cl⁻':['#efffdc','#9ce3a0','#488977'],
};

function drawBondScene11(ctx,width,height,view,{atoms=[],lobes=[],lines=[],labels=[]}){
  if(!width||!height)return;
  const unit=Math.min(width/8,height/4.3);
  const co=Math.cos(view.yaw),si=Math.sin(view.yaw),cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);
  function project([x,y,z=0]){
    const depth=z*co-x*si;
    return {x:width*.5+unit*(x*co+z*si),y:height*.49+unit*(depth*sp-y*cp),depth};
  }
  for(const {from,to,color='#9eb4cc',dash=[],arrow=false} of lines){
    const a=project(from),b=project(to);
    ctx.strokeStyle=color;ctx.lineWidth=2.3;ctx.setLineDash(dash);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    if(arrow&&Math.hypot(b.x-a.x,b.y-a.y)>7){
      const t=Math.atan2(b.y-a.y,b.x-a.x);
      ctx.setLineDash([]);
      ctx.beginPath();ctx.moveTo(b.x-8*Math.cos(t-.5),b.y-8*Math.sin(t-.5));
      ctx.lineTo(b.x,b.y);ctx.lineTo(b.x-8*Math.cos(t+.5),b.y-8*Math.sin(t+.5));ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  for(const lobe of lobes.map(item=>({...item,...project(item.point)})).toSorted((a,b)=>a.depth-b.depth)){
    const {x,y,color,radius,axis}=lobe;
    const size=radius*unit;
    const origin=axis&&project(lobe.point.map((v,i)=>v-axis[i]));
    const length=origin?Math.hypot(x-origin.x,y-origin.y)/unit:1;
    const stretch=axis?1+.6*length:1;
    const angle=origin?Math.atan2(y-origin.y,x-origin.x):0;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(stretch,1);
    const fill=ctx.createRadialGradient(-size*.19,-size*.22,0,0,0,size);
    fill.addColorStop(0,color+'ce');fill.addColorStop(.55,color+'62');fill.addColorStop(1,color+'0d');
    ctx.globalAlpha=lobe.opacity??1;
    ctx.beginPath();ctx.arc(0,0,size,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    ctx.lineWidth=1.05;ctx.strokeStyle=color+'91';ctx.stroke();ctx.restore();
  }
  for(const atom of atoms.map(item=>({...item,...project(item.point)})).toSorted((a,b)=>a.depth-b.depth)){
    const {x,y,name}=atom;
    const radius=unit*(atom.radius??.20);
    const colors=BOND_COLORS_11[name]??['#fff','#b9cafa','#647795'];
    const glow=ctx.createRadialGradient(x-radius*.31,y-radius*.28,0,x,y,radius);
    colors.forEach((color,i)=>glow.addColorStop(i/2,color));
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=glow;ctx.fill();
    ctx.fillStyle='#0d293c';ctx.font='700 '+Math.max(9,radius*.81)+'px system-ui';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(atom.label??name,x,y+.6);
  }
  for(const item of labels){
    const {x,y}=project(item.point);
    ctx.font='650 '+(width<500?11:14)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=item.color??'#d9edf9';ctx.fillText(item.text,x,y);
  }
}

function drawBondStory11(ctx,width,height,view,scene){
  ctx.clearRect(0,0,width,height);
  drawBondScene11(ctx,width,height,view,scene);
}

function vbEnergy11(distance){
  const tail=Math.exp(-(distance-74)/41);
  return tail*tail-2*tail;
}

function h2Scene11(distance){
  const separation=distance/47;
  const first=[-separation/2,.12,0],second=[separation/2,.12,0];
  const bond=Math.max(0,1-(distance-74)/100);
  return {
    atoms:[{name:'H',point:first},{name:'H',point:second}],
    lobes:[
      {point:first,radius:1.03,color:'#74c7e9'},{point:second,radius:1.03,color:'#74c7e9'},
      {point:[0,.12,0],radius:.51,axis:[1,0,0],color:'#96f1cc',opacity:bond},
    ],
    lines:[{from:first,to:second,dash:[5,5],color:'#bfdef2'}],
    labels:[{point:[0,-1.35,0],text:Math.round(distance)+' pm between nuclei'}],
  };
}

const VB_STEPS_11=[
  {name:'Separated atoms',formula:'H + H',result:'Two singly occupied 1s orbitals',detail:'With the atoms far apart, there is little overlap. The model takes the energy of separated atoms as zero.'},
  {name:'Approach equilibrium',formula:'74 pm',result:'The energy minimum',motion:true,duration:2300,
    detail:'Overlap increases electron density between the nuclei. At the minimum, changes in attractive and repulsive contributions balance.'},
  {name:'Compress the bond',formula:'Closer than 74 pm',result:'Repulsion raises the energy',motion:true,duration:1700,
    detail:'Pushing the nuclei closer increases the energy. More overlap by itself does not mean a more stable bond.'},
];
const VB_PATHS=[[210,210],[210,74],[74,39]];
function vbGuideFrame11(index,progress){
  const [from,to]=VB_PATHS[index];
  return h2Scene11(from+(to-from)*progress);
}
function drawH2EnergyCurve11(ctx,width,height,view,distance){
  ctx.clearRect(0,0,width,height);
  drawBondScene11(ctx,width,height*.57,view,h2Scene11(distance));
  const left=35,right=width-15,top=height*.61,bottom=height-28;
  const x=value=>left+(value-38)/182*(right-left);
  const y=value=>bottom-(value+1.15)/2.7*(bottom-top);
  ctx.strokeStyle='#617e98';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.stroke();
  ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(left,y(0));ctx.lineTo(right,y(0));ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='#8feacb';ctx.lineWidth=2;
  ctx.beginPath();
  for(let d=38;d<=220;d+=2){const at=vbEnergy11(d);if(d===38)ctx.moveTo(x(d),y(at));else ctx.lineTo(x(d),y(at));}
  ctx.stroke();
  ctx.beginPath();ctx.arc(x(distance),y(vbEnergy11(distance)),4.8,0,Math.PI*2);ctx.fillStyle='#ffca8f';ctx.fill();
  ctx.font='650 10px system-ui';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#d8e4f4';
  ctx.fillText('38',x(38),height-12);ctx.fillText('74',x(74),height-12);ctx.fillText('220 pm',x(220)-10,height-12);
  ctx.fillText('0',left-10,y(0)+4);ctx.fillText('−1',left-10,y(-1)+4);ctx.fillText('E / D',left-12,top);
}

function ValenceBondHydrogen11({lab}){
  const [target,adjust]=useState(74);
  const [start,moveStart]=useState(220);
  const playback=useLabPlayback11(2300);
  const distance=start+(target-start)*playback.progress;
  const energy=vbEnergy11(distance);
  const state=distance<73.5?'Repulsion-dominated slope':distance>74.5?'Attraction-dominated slope':'At the energy minimum';
  return <Class11Lab lab={lab} summary={<ul>
    <li>The H₂ bond forms when two singly occupied 1s orbitals overlap and the electrons pair with opposite spins.</li>
    <li>At large separation the interaction is weak. At equilibrium, the energy is minimal. Further compression raises energy.</li>
    <li>NCERT gives 74 pm for the H₂ bond length and 435.8 kJ/mol to dissociate it. The experiment uses a smooth, dimensionless energy curve to show the trend.</li>
  </ul>} visual={<ChemistryStory11 title="Follow two hydrogen atoms into an energy minimum"
    description="Watch the 1s regions meet, then see what happens when the bond is compressed."
    steps={VB_STEPS_11} geometry={vbGuideFrame11} draw={drawBondStory11} showAtomKey={false} label="Animated hydrogen atom orbitals and internuclear separation" />}
    experiment={<Workbench11 title="Sweep the distance and find the stable bond"
      inquiry="Move the probe through the minimum. Compare two distances on either side of 74 pm, then run a slow approach to the one you chose."
      label="Two hydrogen atoms with a live potential-energy curve"
      draw={(ctx,w,h,view)=>drawH2EnergyCurve11(ctx,w,h,view,distance)}
      legend="The gold point tracks the model energy. E / D is energy relative to separated atoms in units of the well depth."
      controls={<>
        <div className="lens-controls-header"><h2>Separation</h2><button type="button" onClick={()=>{adjust(74);playback.stop();}}>Reset</button></div>
        <LensSlider label="Target distance" value={target} min={38} max={220} step={1} unit="pm" onChange={value=>{adjust(value);playback.stop();}} />
        <div className="lens-actions photo-motion">
          <button type="button" onClick={()=>{moveStart(220);playback.play();}}>Approach from far away</button>
          <button type="button" onClick={()=>{moveStart(38);playback.play();}}>Release from compression</button>
        </div>
      </>}>
      <dl className="lens-readouts"><div><dt>Current distance</dt><dd>{Math.round(distance)} pm</dd></div>
        <div><dt>Model E / D</dt><dd>{energy.toFixed(2)}</dd></div><div><dt>Region</dt><dd>{state}</dd></div></dl>
    </Workbench11>} />;
}


const OVERLAP_11_PHASES=['#82ead4','#f6b987'];
const OVERLAP_11_PAIRS=[
  {name:'s–s',types:['s','s']},{name:'s–p',types:['s','p']},{name:'p–p',types:['p','p']},
];
const OVERLAP_11_STEPS=[
  {name:'s with s',formula:'σ',result:'Head-on s–s',detail:'Spherical s orbitals can overlap along the line joining the nuclei.',motion:true},
  {name:'End-on p orbitals',formula:'σ',result:'Head-on p–p',detail:'Lobes facing each other merge along the bond axis. The mint regions shown here have the same sign.',motion:true},
  {name:'Side-on p orbitals',formula:'π',result:'Parallel p–p',detail:'The p axes are parallel and perpendicular to the bond axis. Overlap lies on both sides of that axis.',motion:true},
];

function orbitalLobes11(origin,axis,type,flip=false){
  if(type==='s')return [{point:origin,radius:.72,color:OVERLAP_11_PHASES[Number(flip)]}];
  return [-1,1].map(sign=>{
    const offset=axis.map(value=>sign*value*.55);
    return {point:origin.map((value,i)=>value+offset[i]),axis:offset,radius:.5,
      color:OVERLAP_11_PHASES[Number((sign<0)!==flip)]};
  });
}

function overlapMode11(pair,tilt,crossed,flip){
  if(pair===2&&crossed)return 'Zero by symmetry in the perpendicular example';
  if(pair===0)return flip?'Head-on · opposite displayed phases':'Head-on · σ symmetry';
  if(tilt===90&&pair===1)return 'Zero by symmetry: equal positive and negative lobes';
  if(tilt===0)return flip?'Head-on · opposite displayed phases':'Head-on · σ symmetry';
  if(tilt===90)return flip?'Side-on · opposite displayed phases':'Side-on · π symmetry';
  return 'Tilted · compare the lobes above and below the axis';
}

function overlapScene11({pair,tilt,gap,flip,crossed}){
  const angle=tilt*Math.PI/180;
  const first=[-gap/2,.15,0],second=[gap/2,.15,0];
  const leftAxis=crossed?[1,0,0]:[Math.cos(angle),Math.sin(angle),0];
  const rightAxis=crossed?[0,1,0]:[-Math.cos(angle),Math.sin(angle),0];
  const [a,b]=OVERLAP_11_PAIRS[pair].types;
  return {
    atoms:[{name:'A',point:first,radius:.13},{name:'B',point:second,radius:.13}],
    lobes:[...orbitalLobes11(first,leftAxis,a),...orbitalLobes11(second,rightAxis,b,flip)],
    lines:[{from:[-3.3,.15,0],to:[3.3,.15,0],color:'#6b8ca9',dash:[5,6]}],
    labels:[{point:[0,-1.64,0],text:'Mint: + phase · amber: − phase'}],
  };
}
function overlapGuideFrame11(index,progress){
  return overlapScene11({pair:index===0?0:2,tilt:index===2?90:0,gap:4.3-2.68*progress,flip:false,crossed:false});
}

function OrbitalOverlap11({lab}){
  const [pair,choose]=useState(2);
  const [tilt,rotate]=useState(0);
  const [gap,setGap]=useState(1.65);
  const [flip,invert]=useState(false);
  const [crossed,cross]=useState(false);
  const playback=useLabPlayback11(1750);
  const separation=4.3+(gap-4.3)*playback.progress;
  const mode=overlapMode11(pair,tilt,crossed,flip);

  return <Class11Lab lab={lab} summary={<ul>
    <li>Head-on overlap has σ symmetry. Side-on overlap of parallel p orbitals has π symmetry.</li>
    <li>Orbital lobes have signs. Their colors show the phase of the wavefunction.</li>
    <li>Lobes of opposite phase can cancel by symmetry. This diagram shows orientation and phase qualitatively.</li>
  </ul>} visual={<ChemistryStory11 title="See where orbitals meet"
    description="Replay a head-on or side-on approach. Follow the shaded lobes relative to the dotted internuclear axis."
    steps={OVERLAP_11_STEPS} geometry={overlapGuideFrame11} draw={drawBondStory11}
    showAtomKey={false} label="Rotatable s and p orbital lobes with animated overlap" />}
  experiment={<Workbench11 title="Change the orientation and phase"
    inquiry="Start with p–p at 0°. Rotate toward 90°, then cross the axes to see how symmetry can cancel overlap."
    label="Interactive orbital pairs and internuclear axis"
    draw={(ctx,w,h,view)=>drawBondStory11(ctx,w,h,view,overlapScene11({pair,tilt,gap:separation,flip,crossed}))}
    legend="The outlines are schematic. The colors represent signs of the orbital phase."
    controls={<>
      <div className="lens-controls-header"><h2>Orbital alignment</h2><button type="button" onClick={()=>{choose(2);rotate(0);setGap(1.65);invert(false);cross(false);playback.stop();}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Orbital types">{OVERLAP_11_PAIRS.map(({name},i)=>
        <button type="button" key={name} aria-pressed={pair===i} onClick={()=>{choose(i);cross(false);}}>{name}</button>)}</div>
      {pair!==0&&!crossed&&<LensSlider label="p-axis tilt" value={tilt} min={0} max={90} step={5} unit="°" onChange={rotate} />}
      <LensSlider label="Target separation" value={gap} min={1.05} max={3.75} step={.05} unit="" onChange={value=>{setGap(value);playback.stop();}} />
      {pair===2&&<label><input type="checkbox" checked={crossed} onChange={event=>cross(event.target.checked)} /> Cross the p axes</label>}
      <label><input type="checkbox" checked={flip} onChange={event=>invert(event.target.checked)} /> Reverse the displayed phase of B</label>
      <div className="lens-actions photo-motion"><button type="button" onClick={()=>playback.play()}>Animate overlap</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Alignment</dt><dd>{mode}</dd></div><div><dt>Current separation</dt><dd>{separation.toFixed(2)} diagram units</dd></div></dl>
  </Workbench11>} />;
}


const HYBRID_11_AXES=[[1,0,0],[0,1,0],[0,0,1]];
const HYBRID_11_CASES=[
  {name:'sp',p:1,d:0,directions:[[-1,0,0],[1,0,0]],angles:['180.0°'],shape:'Linear',example:'BeCl₂'},
  {name:'sp²',p:2,d:0,directions:[0,1,2].map(i=>[Math.cos(i*2*Math.PI/3),Math.sin(i*2*Math.PI/3),0]),
    angles:['120.0°'],shape:'Trigonal planar',example:'BCl₃'},
  {name:'sp³',p:3,d:0,directions:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(point=>point.map(v=>v/Math.sqrt(3))),
    angles:['109.5°'],shape:'Tetrahedral',example:'CH₄'},
  {name:'sp³d',p:3,d:1,directions:[...VSEPR_PLANAR.map(point=>point.map(value=>value/1.65)),[0,0,1],[0,0,-1]],
    angles:['90°','120°','180°'],shape:'Trigonal bipyramidal',example:'PCl₅',
    detail:'Three equatorial directions are 120° apart. Each axial direction makes 90° with the equatorial plane, and the two axial directions are 180° apart.'},
  {name:'sp³d²',p:3,d:2,directions:HYBRID_11_AXES.flatMap(axis=>[axis,axis.map(value=>-value)]),
    angles:['90°','180°'],shape:'Octahedral',example:'SF₆',
    detail:'The six directions lie along three perpendicular axes. Adjacent directions are 90° apart and opposite directions are 180° apart.'},
];
const HYBRID_11_STEPS=HYBRID_11_CASES.map(({name,shape,example,p,directions,detail})=>({
  name,formula:name,result:example+' · '+shape,motion:true,duration:2200,
  detail:detail??('One s and '+p+' p '+(p===1?'orbital':'orbitals')+' combine into '+directions.length+' equivalent hybrid orbitals, as used to describe '+example+'.'),
}));

function hybridDOrbitals11(center,count,opacity){
  if(count===0)return [];
  const locate=(axis,scale)=>axis.map((value,i)=>center[i]+value*scale);
  const lobes=[-1,1].map(sign=>({
    point:locate([0,0,sign],.67),axis:[0,0,sign*.5],radius:.34,color:'#8fb9ef',opacity,
  }));
  for(let i=0;i<10;i++){
    const t=i*2*Math.PI/10;
    lobes.push({point:locate([Math.cos(t),Math.sin(t),0],.31),radius:.135,color:'#e9ad84',opacity:opacity*.54});
  }
  if(count===2){
    HYBRID_11_AXES.slice(0,2).forEach((axis,i)=>{
      for(const sign of [-1,1])lobes.push({
        point:locate(axis,.64*sign),axis:axis.map(value=>value*.56*sign),radius:.30,
        color:i===0?'#8fb9ef':'#e9ad84',opacity,
      });
    });
  }
  return lobes;
}
function hybridDirections11(index){return HYBRID_11_CASES[index].directions;}

function hybridScene11(index,progress,remaining){
  const center=[0,.05,0];
  const {p,d,name}=HYBRID_11_CASES[index];
  const move=(axis,scale)=>axis.map((v,i)=>center[i]+v*scale);
  const parents=[{point:center,radius:.64,color:'#9abbea',opacity:1-progress},
    ...HYBRID_11_AXES.slice(0,p).flatMap(axis=>orbitalLobes11(center,axis,'p').map(item=>({...item,opacity:1-progress}))),
    ...hybridDOrbitals11(center,d,1-progress)];
  const hybrids=hybridDirections11(index).flatMap(axis=>{
    const major=move(axis,.47+.60*progress);
    const minor=move(axis,-.36);
    return [
      {point:major,axis:axis.map(v=>v*.85),radius:.48,color:'#8cebd4',opacity:progress},
      {point:minor,axis:axis.map(v=>-v*.24),radius:.24,color:'#e8a788',opacity:progress*.55},
    ];
  });
  const unmixed=remaining?HYBRID_11_AXES.slice(p).flatMap(axis=>
    orbitalLobes11(center,axis,'p').map(item=>({...item,color:'#bba4f7',opacity:.6}))):[];
  return {
    lobes:[...parents,...unmixed,...hybrids],
    atoms:[{name:'X',point:center,radius:.14}],
    lines:progress>.5?hybridDirections11(index).map(axis=>({from:center,to:move(axis,1.55),dash:[4,4],color:'#89b9c5'})):[],
    labels:[{point:[0,-1.69,0],text:progress<.48?'Atomic orbitals on one center':name+' directions'}],
  };
}
const hybridGuideFrame11=(index,progress)=>hybridScene11(index,progress,false);

function Hybridization11({lab}){
  const [index,choose]=useState(0);
  const [showRemaining,show]=useState(false);
  const playback=useLabPlayback11(2050);
  const current=HYBRID_11_CASES[index];

  return <Class11Lab lab={lab} summary={<ul>
    <li>Hybridization combines atomic orbitals on the same atom into a new set of orbitals.</li>
    <li>One s orbital combined with one, two or three p orbitals gives two sp, three sp² or four sp³ hybrid orbitals.</li>
    <li>In NCERT’s model, adding one or two d orbitals to one s and three p orbitals gives sp³d or sp³d², with five or six directions.</li>
    <li>The orientations shown are ideal. Unhybridized p orbitals can participate in π bonding when appropriately aligned.</li>
  </ul>} visual={<div className="hybrid11-walkthrough"><ChemistryStory11 title="Watch s, p and d orbitals give new directions"
    description="Follow a schematic transition from the original atomic orbitals to the resulting directional hybrids."
    steps={HYBRID_11_STEPS} geometry={hybridGuideFrame11} draw={drawBondStory11}
    showAtomKey={false} label="Five animated hybrid orbital arrangements on a rotatable atom" /></div>}
  experiment={<Workbench11 title="Change which orbitals take part"
    inquiry="Run a combination and rotate the result. Compare the three equatorial directions of sp³d with the six directions of sp³d²."
    label="Live directional orbital model with a controllable animation"
    draw={(ctx,w,h,view)=>drawBondStory11(ctx,w,h,view,hybridScene11(index,playback.progress,showRemaining))}
    legend="The animation compares representations of orbitals. Purple lobes are the p orbitals left out of the combination."
    controls={<>
      <div className="lens-controls-header"><h2>Atomic orbitals</h2><button type="button" onClick={()=>{choose(0);show(false);playback.stop(0);}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Orbitals combined">
        {HYBRID_11_CASES.map(({name,p,d},i)=><button type="button" key={name} aria-pressed={i===index}
          onClick={()=>{choose(i);playback.stop(0);}}>s + {p}p{d>0?' + '+d+'d':null}</button>)}
      </div>
      {current.p<3&&<label><input type="checkbox" checked={showRemaining} onChange={event=>show(event.target.checked)} /> Show unhybridized p orbitals</label>}
      <LensSlider label="Animation position" min={0} max={100} step={1} unit="%" value={Math.round(100*playback.progress)}
        onChange={value=>playback.stop(value/100)} />
      <div className="lens-actions photo-motion"><button type="button" onClick={()=>playback.play()}>Animate hybridization</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Hybrid orbitals</dt><dd>{current.directions.length} × {current.name}</dd></div>
      <div><dt>Unhybridized p</dt><dd>{3-current.p}</dd></div><div><dt>Ideal angles</dt><dd>{current.angles.join(' · ')}</dd></div>
      <div><dt>Example</dt><dd>{current.example} · {current.shape}</dd></div></dl>
  </Workbench11>} />;
}


const MO_11_SAMPLES=[
  {name:'B₂',valence:6,light:true},{name:'C₂',valence:8,light:true},{name:'N₂',valence:10,light:true},
  {name:'O₂⁺',valence:11,light:false},{name:'O₂',valence:12,light:false},{name:'O₂⁻',valence:13,light:false},
  {name:'F₂',valence:14,light:false},{name:'Ne₂',valence:16,light:false},
];

function molecularOrbitals11(light,electrons){
  const sigmaP={label:'σ 2p',boxes:1,bonding:true};
  const piP={label:'π 2p',boxes:2,bonding:true};
  const structure=[
    {label:'σ 2s',boxes:1,bonding:true},{label:'σ* 2s',boxes:1,bonding:false},
    ...(light?[piP,sigmaP]:[sigmaP,piP]),
    {label:'π* 2p',boxes:2,bonding:false},{label:'σ* 2p',boxes:1,bonding:false},
  ];
  let remaining=electrons,bonding=0,antibonding=0,unpaired=0;
  const levels=structure.map(level=>{
    const count=Math.min(remaining,2*level.boxes);
    remaining-=count;
    const occ=blockOrbitalOccupancy11(level.boxes,count);
    if(level.bonding)bonding+=count;else antibonding+=count;
    unpaired+=occ.filter(n=>n===1).length;
    return {...level,occ};
  });
  return {levels,bonding,antibonding,unpaired,order:(bonding-antibonding)/2};
}

function drawMOLevels11(ctx,width,height,{levels}){
  ctx.clearRect(0,0,width,height);
  if(!width||!height)return;
  const left=width*.15,right=width*.86,top=height*.14,space=height*.123;
  const unit=height*.081;
  const legendY=height*.91;
  ctx.strokeStyle='#718ba8';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.moveTo(left,height*.83);ctx.lineTo(left,top);ctx.lineTo(left-4,top+6);
  ctx.moveTo(left,top);ctx.lineTo(left+4,top+6);ctx.stroke();
  ctx.font='650 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#ccdceb';
  ctx.fillText('Energy',left,top-12);
  const start=width*.49,box=Math.min(47,width*.12);
  levels.forEach(({label,occ,bonding},i)=>{
    const row=top+(5-i)*space;
    ctx.fillStyle='#d5e3f5';ctx.textAlign='right';
    ctx.font='650 13px system-ui';ctx.fillText(label,start-18,row+4);
    occ.forEach((n,j)=>{
      const x=start+j*(box+8),y=row-unit*.5;
      ctx.fillStyle=bonding?'#22475b':'#4b365b';ctx.fillRect(x,y,box,unit);
      ctx.strokeStyle=bonding?'#87d9c7':'#c2a3ef';ctx.strokeRect(x,y,box,unit);
      const arrowSize=Math.max(13,Math.min(24,unit*.8));
      ctx.font='700 '+arrowSize+'px system-ui';ctx.textAlign='center';ctx.fillStyle='#f5f2ff';
      if(n>=1)ctx.fillText('↑',x+box*.31,y+unit*.77);
      if(n===2)ctx.fillText('↓',x+box*.69,y+unit*.77);
    });
  });
  ctx.font='650 11px system-ui';ctx.fillStyle='#c2d7e8';ctx.textAlign='center';
  ctx.fillText('σ and π: bonding · *: antibonding',width*.5,legendY);
  ctx.strokeStyle='#4b647f';ctx.beginPath();ctx.moveTo(right,top);ctx.lineTo(right,height*.81);ctx.stroke();
}

const MO_11_STEPS=[
  {name:'Bonding combination',formula:'σ',result:'Density between nuclei',motion:true,
    detail:'Combining two 1s orbitals in phase increases density between the nuclei and gives a bonding molecular orbital.'},
  {name:'Antibonding combination',formula:'σ*',result:'A node between nuclei',motion:true,
    detail:'Combining opposite phases produces a node, where the wavefunction is zero, between the nuclei.'},
  {name:'Fill oxygen orbitals',formula:'O₂',result:'Two unpaired electrons',motion:true,duration:3500,
    detail:'After the lower levels fill, the last two valence electrons occupy separate π* orbitals. This is why O₂ is paramagnetic.'},
];

function moGuideFrame11(step,progress){return {step,progress};}
function drawMOStory11(ctx,width,height,view,{step,progress}){
  ctx.clearRect(0,0,width,height);
  if(step===2){
    drawMOLevels11(ctx,width,height,molecularOrbitals11(false,Math.floor(progress*12+1e-7)));
    return;
  }
  const first=[-1.05,.15,0],second=[1.05,.15,0],other=step===1?'#f6b987':'#82ead4';
  const lobes=[
    {point:first,radius:.66,color:'#82ead4',opacity:1-progress},{point:second,radius:.66,color:other,opacity:1-progress},
    ...(step===0?[{point:[0,.15,0],axis:[1,0,0],radius:.91,color:'#82ead4',opacity:progress}]:
      [{point:first,axis:[1,0,0],radius:.61,color:'#82ead4',opacity:progress},{point:second,axis:[1,0,0],radius:.61,color:other,opacity:progress}]),
  ];
  const lines=step===1&&progress>.65?[{from:[0,1.18,0],to:[0,-.91,0],dash:[4,4],color:'#ffd598'}]:[];
  drawBondScene11(ctx,width,height,view,{lobes,lines,atoms:[{name:'H',point:first},{name:'H',point:second}],
    labels:[{text:step===1?'Node at the midpoint':'Density shared between nuclei',point:[0,-1.46,0]}]});
}

function MolecularOrbitalTheory11({lab}){
  const [index,choose]=useState(4);
  const playback=useLabPlayback11(2800);
  const sample=MO_11_SAMPLES[index];
  const filled=Math.floor(playback.progress*sample.valence+1e-7);
  const result=molecularOrbitals11(sample.light,filled);
  function fill(count){playback.stop(count/sample.valence);}
  const complete=filled===sample.valence;
  return <Class11Lab lab={lab} summary={<ul>
    <li>Molecular orbitals extend across the molecule. In-phase and out-of-phase combinations can give bonding and antibonding orbitals.</li>
    <li>Bond order is half the difference between bonding and antibonding electron counts. The 1s core contributions cancel in the second-period examples shown here.</li>
    <li>Unpaired electrons account for paramagnetism. Equal-energy orbitals receive one electron each before pairing.</li>
  </ul>} visual={<ChemistryStory11 title="See where electrons go in a molecular orbital"
    description="Build σ and σ* from 1s orbitals, then follow the valence electrons into the oxygen diagram."
    steps={MO_11_STEPS} geometry={moGuideFrame11} draw={drawMOStory11} showAtomKey={false} label="Animated bonding and antibonding orbitals with oxygen energy levels" />}
  experiment={<Workbench11 title="Fill the levels and compare whole molecules"
    inquiry="Compare N₂ and O₂, then add or remove an electron from O₂ by choosing an ion. Watch which level changes and how bond order responds."
    label="Energy level diagram with live electron occupancy"
    draw={(ctx,w,h)=>drawMOLevels11(ctx,w,h,result)}
    legend="The two colors distinguish bonding and antibonding levels. In a partial fill, the numbers report the current diagram."
    controls={<>
      <div className="lens-controls-header"><h2>Valence electrons</h2><button type="button" onClick={()=>{choose(4);playback.stop(0);}}>Reset</button></div>
      <label className="lens-slider"><span>Molecule or ion</span><select value={index} onChange={event=>{choose(Number(event.target.value));playback.stop(0);}}>
        {MO_11_SAMPLES.map(({name},i)=><option value={i} key={name}>{name}</option>)}</select></label>
      <div className="lens-actions photo-motion">
        <button type="button" onClick={()=>playback.play()}>Animate electron filling</button>
        <button type="button" onClick={()=>fill(filled+1)} disabled={complete}>Add next electron</button>
        <button type="button" onClick={()=>fill(filled-1)} disabled={filled===0}>Remove last electron</button>
        <button type="button" onClick={()=>fill(0)} disabled={filled===0}>Clear diagram</button>
      </div>
    </>}>
    <dl className="lens-readouts"><div><dt>Valence electrons shown</dt><dd>{filled} / {sample.valence}</dd></div>
      <div><dt>Bonding / antibonding</dt><dd>{result.bonding} / {result.antibonding}</dd></div>
      <div><dt>Bond order</dt><dd>{result.order.toFixed(1)}</dd></div>
      <div><dt>Unpaired electrons</dt><dd>{result.unpaired}</dd></div>
      <div><dt>Magnetism</dt><dd>{complete?result.unpaired?'Paramagnetic':'Diamagnetic':'Fill all electrons'}</dd></div></dl>
  </Workbench11>} />;
}


const WATER_BOND_ANGLE_11=104.5*Math.PI/180;
function waterPair11(distance,rotation) {
  const gap=distance/87;
  const donor=[-gap/2,0,0],acceptor=[gap/2,0,0];
  const radians=rotation*Math.PI/180;
  const direction=(angle)=>[Math.cos(angle),Math.sin(angle),0];
  const locate=(origin,axis)=>axis.map((value,index)=>origin[index]+value*96/87);
  const first=locate(donor,direction(radians));
  const other=locate(donor,direction(radians+WATER_BOND_ANGLE_11));
  const second=[-1,1].map(sign=>locate(acceptor,[
    Math.cos(WATER_BOND_ANGLE_11/2),sign*Math.sin(WATER_BOND_ANGLE_11/2)*Math.cos(.43),
    sign*Math.sin(WATER_BOND_ANGLE_11/2)*Math.sin(.43),
  ]));
  const donorVector=donor.map((value,index)=>value-first[index]);
  const acceptorVector=acceptor.map((value,index)=>value-first[index]);
  const angle=measureVseprAngle11([donorVector,acceptorVector]);
  const contact=Math.hypot(...acceptorVector)*87;
  return {donor,acceptor,first,other,second,angle,contact,aligned:angle>=150&&contact<=240};
}

function hydrogenBondScene11(distance,rotation,charges=true){
  const {donor,acceptor,first,other,second,aligned}=waterPair11(distance,rotation);
  const atoms=[{name:'O',point:donor},{name:'O',point:acceptor},
    ...[first,other,...second].map(point=>({name:'H',point,radius:.15}))];
  const lines=[
    ...[first,other].map(point=>({from:donor,to:point})),...second.map(point=>({from:acceptor,to:point})),
    ...(aligned?[{from:first,to:acceptor,dash:[4,4],color:'#ffd095'}]:[]),
  ];
  const labels=[{text:aligned?'Hydrogen bond shown':'Adjust distance and direction',point:[0,-1.63,0],color:aligned?'#fdce95':'#c1d7eb'}];
  if(charges)labels.push(
    {text:'δ+',point:first.map((value,i)=>value+(i===1?.42:0)),color:'#ffe1aa'},
    {text:'δ−',point:acceptor.map((value,i)=>value+(i===1?-.46:0)),color:'#c2eaff'},
  );
  return {atoms,lines,labels};
}

function nitrophenolStory11(progress){
  const ring=Array.from({length:6},(_,i)=>[-.48+.87*Math.cos(i*Math.PI/3),-.22+.87*Math.sin(i*Math.PI/3),0]);
  const hydroxyl=[1.10,-.23,0],hydrogen=[1.22,.19,.09];
  const nitrogen=[.23,1.10,0],acceptor=[1.00,1.02,0],otherO=[.03,1.77,0];
  const lines=ring.map((from,i)=>({from,to:ring[(i+1)%ring.length]}));
  for(const i of [0,2,4]){
    const scale=([x,y,z])=>[-.48+(x+.48)*.79,-.22+(y+.22)*.79,z];
    lines.push({from:scale(ring[i]),to:scale(ring[(i+1)%6])});
  }
  const ends=[[ring[0],hydroxyl],[hydroxyl,hydrogen],[ring[1],nitrogen],[nitrogen,acceptor],[nitrogen,otherO]];
  lines.push(...ends.map(([from,to])=>({from,to})));
  if(progress>0)lines.push({from:hydrogen,to:acceptor.map((value,i)=>hydrogen[i]+(value-hydrogen[i])*progress),dash:[4,4],color:'#ffd095'});
  return {
    lines,atoms:[
      ...ring.map(point=>({name:'C',point,radius:.103})),{name:'N',point:nitrogen},
      {name:'O',point:hydroxyl},{name:'H',point:hydrogen,radius:.13},
      {name:'O',point:acceptor},{name:'O',point:otherO},
    ],
    labels:[{point:[0,-1.63,0],text:'o-nitrophenol · contact within one molecule'}],
  };
}

const HB_STEPS_11=[
  {name:'Polar O–H bond',formula:'Oδ−–Hδ+',result:'Donor and acceptor',detail:'Oxygen attracts the shared electrons more strongly. The hydrogen in the O–H bond carries a partial positive charge.'},
  {name:'Between molecules',formula:'O–H···O',result:'Intermolecular hydrogen bonding',motion:true,duration:2300,
    detail:'A hydrogen already bonded to one oxygen can be attracted to an oxygen on another molecule. The dashed line marks the weaker interaction.'},
  {name:'Within one molecule',formula:'O–H···O',result:'Intramolecular hydrogen bonding',motion:true,
    detail:'In o-nitrophenol a phenolic hydrogen can point toward a nearby oxygen of the nitro group on the same molecule.'},
];
function hydrogenBondGuideFrame11(step,progress){
  if(step===2)return nitrophenolStory11(progress);
  return hydrogenBondScene11(step===0?415:415-133*progress,step===0?65:55*(1-progress));
}

function HydrogenBonding11({lab}){
  const [distance,space]=useState(282);
  const [orientation,rotate]=useState(0);
  const playback=useLabPlayback11(1900);
  const angleTarget=orientation+(1-playback.progress)*(82-orientation);
  const current=waterPair11(distance,angleTarget);
  return <Class11Lab lab={lab} summary={<ul>
    <li>A donor has hydrogen bonded to an electronegative atom. A nearby acceptor with available electron density can attract that hydrogen.</li>
    <li>Intermolecular hydrogen bonds connect molecules. Intramolecular hydrogen bonding occurs within one molecule, as in o-nitrophenol.</li>
    <li>Distance and alignment both matter. The water model highlights close, near-linear contacts to make this comparison visible.</li>
  </ul>} visual={<ChemistryStory11 title="Follow the dashed link from donor to acceptor"
    description="Compare two water molecules with a hydrogen bond inside one molecule."
    steps={HB_STEPS_11} geometry={hydrogenBondGuideFrame11} draw={drawBondStory11}
    showAtomKey={false} label="Animated 3D views of intermolecular and intramolecular hydrogen bonding" />}
  experiment={<Workbench11 title="Try to form a water–water hydrogen bond"
    inquiry="Keep the distance fixed while you turn the donor. Then point the O–H bond toward the acceptor and move the molecules apart."
    label="Water pair with live distance and donor direction"
    draw={(ctx,w,h,view)=>drawBondStory11(ctx,w,h,view,hydrogenBondScene11(distance,angleTarget))}
    legend="Solid lines show each molecule’s covalent bonds. A dashed line marks a favorable contact in this simplified geometry model."
    controls={<>
      <div className="lens-controls-header"><h2>Water pair</h2><button type="button" onClick={()=>{space(282);rotate(0);playback.stop();}}>Reset</button></div>
      <LensSlider label="Oxygen separation" value={distance} min={250} max={430} step={1} unit="pm" onChange={value=>{space(value);playback.stop();}} />
      <LensSlider label="Donor rotation" value={orientation} min={0} max={85} step={1} unit="°" onChange={value=>{rotate(value);playback.stop();}} />
      <div className="lens-actions photo-motion"><button type="button" onClick={()=>playback.play()}>Sweep donor into position</button></div>
    </>}>
      <dl className="lens-readouts"><div><dt>H···O distance</dt><dd>{current.contact.toFixed(0)} pm</dd></div>
        <div><dt>O–H···O angle</dt><dd>{current.angle.toFixed(1)}°</dd></div>
        <div><dt>Contact</dt><dd>{current.aligned?'Close and aligned':'Outside the model contact range'}</dd></div></dl>
    </Workbench11>} />;
}


const CARBONATE_ARMS_11=[90,210,330].map(angle=>{
  const t=angle*Math.PI/180;return [Math.cos(t),Math.sin(t),0];
});
function carbonateCharges11(doubleBond){
  return CARBONATE_ARMS_11.map((_,index)=>{
    const order=index===doubleBond?2:1;
    const nonbonding=8-2*order;
    return {order,nonbonding,charge:6-nonbonding-order};
  });
}
const CARBONATE_STEPS_11=[
  {name:'Count valence electrons',formula:'24 e⁻',result:'Carbonate ion · CO₃²⁻',
    detail:'Count 4 from carbon, 18 from three oxygen atoms, and 2 from the −2 charge.'},
  {name:'Assign formal charges',formula:'0, −1, −1',result:'One valid Lewis contributor',motion:true,
    detail:'The oxygen with the double bond has formal charge zero. Each singly bonded oxygen has formal charge −1.'},
  {name:'Reveal the resonance hybrid',formula:'3 equivalent C–O bonds',result:'Electrons are delocalized',motion:true,
    detail:'Each contributor places the double bond at a different oxygen. The real ion has three equivalent bonds, with an average bond order of 4/3.'},
];

function carbonateModel11(doubleBond,hybrid,highlight){
  const center=[0,0,0],atoms=[{name:'C',point:center,radius:.24}],lines=[],labels=[];
  const charges=carbonateCharges11(doubleBond);
  const armLength=1.48;
  CARBONATE_ARMS_11.forEach(([x,y],i)=>{
    const endpoint=[armLength*x,armLength*y,0];
    const {order,nonbonding,charge}=charges[i];
    atoms.push({name:'O',point:endpoint,radius:.24});
    lines.push({from:center,to:endpoint,color:'#9cc5d8'});
    if(order===2&&hybrid<.7){
      const side=[-.085*y,.085*x,0];
      lines.push({from:side,to:endpoint.map((value,j)=>value+side[j]),color:'#ffd19b'});
    }
    if(hybrid>0){
      const side=[.115*y,-.115*x,.015];
      const finish=endpoint.map((value,j)=>value+side[j]*hybrid);
      lines.push({from:side,to:finish,dash:[4,5],color:'#a5ebcf'});
    }
    if(highlight&&hybrid<.7){
      labels.push({point:[x*1.89,y*1.88,0],text:charge===0?'0':'−1',color:'#ffcf96'});
      for(let pair=0;pair<nonbonding/2;pair++){
        const degrees=(Math.atan2(y,x)+(pair-(nonbonding/2-1)/2)*1.14);
        const cos=Math.cos(degrees),sin=Math.sin(degrees);
        for(const sign of [-1,1])atoms.push({name:'',point:[endpoint[0]+cos*.33+sign*sin*.066,endpoint[1]+sin*.33-sign*cos*.066,.03],radius:.039});
      }
    }
  });
  return {atoms,lines,labels};
}

function carbonateGuideFrame11(step,progress){
  return carbonateModel11(0,step===2?progress:0,step===1&&progress>.35);
}

function LewisResonance11({lab}){
  const [doubleBond,choose]=useState(0);
  const [showHybrid,show]=useState(false);
  const playback=useLabPlayback11(1450);
  const hybrid=showHybrid?playback.progress:0;
  const charges=carbonateCharges11(doubleBond);
  return <Class11Lab lab={lab} summary={<ul>
    <li>A Lewis structure tracks shared electron pairs, lone pairs and formal charges. Carbonate has 24 valence electrons.</li>
    <li>Formal charge equals valence electrons minus nonbonding electrons minus half the bonding electrons.</li>
    <li>The three carbonate contributors describe one resonance hybrid with equivalent C–O bonds.</li>
  </ul>} visual={<ChemistryStory11 title="From Lewis contributors to the carbonate hybrid"
    description="Follow the valence electrons, then compare localized double-bond drawings with the delocalized model."
    steps={CARBONATE_STEPS_11} geometry={carbonateGuideFrame11} draw={drawBondStory11}
    showAtomKey={false} label="Rotatable carbonate contributors and animated resonance hybrid" />}
  experiment={<Workbench11 title="Move the double bond on paper, then reveal the hybrid"
    inquiry="Place the double bond at each oxygen. Compare the formal charges and confirm that the total charge stays at −2."
    label="Carbonate diagram with a selectable Lewis contributor"
    draw={(ctx,w,h,view)=>drawBondStory11(ctx,w,h,view,carbonateModel11(doubleBond,hybrid,true))}
    legend="Gold shows the chosen double bond in a contributor. Dashed mint lines show the shared delocalized contribution in the hybrid."
    controls={<>
      <div className="lens-controls-header"><h2>Double bond position</h2><button type="button" onClick={()=>{choose(0);show(false);playback.stop();}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Double bond location">
        {['Top oxygen','Lower left oxygen','Lower right oxygen'].map((name,i)=><button type="button" key={name}
          aria-pressed={!showHybrid&&doubleBond===i} onClick={()=>{choose(i);show(false);playback.stop();}}>{name}</button>)}
      </div>
      <div className="lens-actions photo-motion"><button type="button" onClick={()=>{show(true);playback.play();}}>Animate the resonance hybrid</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Total ion charge</dt><dd>−2</dd></div>
      <div><dt>{showHybrid?'Equivalent C–O bonds':'Oxygen formal charges'}</dt><dd>{showHybrid?'Three · bond order 4/3':charges.map(row=>row.charge===0?'0':'−1').join(' / ')}</dd></div></dl>
  </Workbench11>} />;
}


function dipoleVectors11(angle,first,second,reverse=false){
  const half=angle*Math.PI/360;
  const multiplier=reverse?-1:1;
  const u=[-Math.sin(half)*first*multiplier,Math.cos(half)*first*multiplier,0];
  const v=[Math.sin(half)*second*multiplier,Math.cos(half)*second*multiplier,0];
  const sum=u.map((value,i)=>value+v[i]);
  return {u,v,sum,length:Math.hypot(...sum)};
}

function dipoleScene11(angle,first,second,progress,example=''){
  const reverse=example==='H₂O';
  const half=angle*Math.PI/360;
  const center=[0,0,0];
  const a=[-1.57*Math.sin(half),1.57*Math.cos(half),0];
  const b=[1.57*Math.sin(half),1.57*Math.cos(half),0];
  const add=(x,y)=>x.map((value,i)=>value+y[i]);
  const mul=(x,factor)=>x.map(value=>value*factor);
  const {u,v,sum,length}=dipoleVectors11(angle,first,second,reverse);
  const origin=[0,0,.37];
  const uDraw=mul(u,.73),vDraw=mul(v,.73);
  const start1=reverse?add(origin,mul(uDraw,-1)):origin;
  const start2=reverse?add(origin,mul(vDraw,-1)):origin;
  const reveal=Math.max(0,Math.min(1,progress*2-1));
  const lines=[{from:center,to:a},{from:center,to:b},
    {from:start1,to:add(start1,uDraw),color:'#75d6f5',arrow:true},
    {from:start2,to:add(start2,vDraw),color:'#c1aaff',arrow:true}];
  if(reveal>0&&length>1e-8)lines.push({from:origin,to:add(origin,mul(sum,.73*reveal)),color:'#ffd49c',arrow:true});
  if(reveal>0&&second>0&&first>0){
    const tail=add(origin,uDraw);
    lines.push({from:tail,to:add(tail,mul(vDraw,reveal)),dash:[3,5],color:'#c1aaff'});
  }
  const labels=[{point:[0,-1.7,0],text:progress<.51?'Blue and purple: individual bond dipoles':
    length<1e-8?'The two dipoles cancel':'Gold: vector sum',color:progress<.51?'#c3d8ef':'#ffd49c'}];
  return {
    labels,lines,atoms:[
      {name:reverse?'O':example?'C':'X',point:center,radius:.21},
      {name:reverse?'H':example?'O':'A',point:a},{name:reverse?'H':example?'O':'B',point:b},
    ],
  };
}

const DIPOLE_STEPS_11=[
  {name:'Linear CO₂',formula:'Net dipole = 0',result:'Equal and opposite',motion:true,
    detail:'The two C=O bonds are polar, but their dipoles point in opposite directions and cancel.'},
  {name:'Bent H₂O',formula:'Net dipole ≠ 0',result:'Bond dipoles add',motion:true,
    detail:'The two O–H bond dipoles point toward oxygen. Because the molecule is bent, their components along the angle bisector add.'},
];
function dipoleGuideFrame11(step,progress){
  return dipoleScene11(step===0?180:104.5,1,1,progress,step===0?'CO₂':'H₂O');
}

function MolecularPolarity11({lab}){
  const [angle,rotate]=useState(120);
  const [left,setLeft]=useState(1);
  const [right,setRight]=useState(1);
  const playback=useLabPlayback11(1700);
  const {length}=dipoleVectors11(angle,left,right);
  return <Class11Lab lab={lab} summary={<ul>
    <li>A polar bond has a dipole. A molecular dipole depends on the vector sum of its contributions.</li>
    <li>The equal bond dipoles of linear CO₂ cancel. The bond dipoles of bent H₂O do not cancel.</li>
    <li>The experiment adds two idealized vectors in relative units to isolate the role of angle and magnitude.</li>
  </ul>} visual={<ChemistryStory11 title="See how shape changes molecular polarity"
    description="Follow the vector sum for a linear molecule and a bent one."
    steps={DIPOLE_STEPS_11} geometry={dipoleGuideFrame11} draw={drawBondStory11}
    showAtomKey={false} label="Rotatable models of carbon dioxide and water with animated bond dipoles" />}
  experiment={<Workbench11 title="Find the conditions for cancellation"
    inquiry="Make the strengths equal and set the angle to 180°. Change one strength without changing the angle and run the vector sum again."
    label="Two adjustable bond dipoles and their live resultant"
    draw={(ctx,w,h,view)=>drawBondStory11(ctx,w,h,view,dipoleScene11(angle,left,right,playback.progress))}
    legend="The arrows use the chemistry convention, pointing toward the negative end of each dipole."
    controls={<>
      <div className="lens-controls-header"><h2>Dipole controls</h2><button type="button" onClick={()=>{rotate(120);setLeft(1);setRight(1);playback.stop();}}>Reset</button></div>
      <LensSlider label="Angle between bonds" value={angle} min={65} max={180} step={1} unit="°" onChange={value=>{rotate(value);playback.stop();}} />
      <LensSlider label="Left dipole strength" value={left} min={0} max={1.5} step={.1} unit="" onChange={value=>{setLeft(value);playback.stop();}} />
      <LensSlider label="Right dipole strength" value={right} min={0} max={1.5} step={.1} unit="" onChange={value=>{setRight(value);playback.stop();}} />
      <div className="lens-actions photo-motion"><button type="button" onClick={()=>playback.play()}>Animate vector addition</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Resultant magnitude</dt><dd>{length.toFixed(2)} relative units</dd></div>
      <div><dt>Vector sum</dt><dd>{length<1e-8?'Cancels':'Nonzero'}</dd></div></dl>
  </Workbench11>} />;
}


const LATTICE_11_STEPS=[
  {name:'Opposite ions',formula:'Na⁺ and Cl⁻',result:'Electrostatic attraction',
    detail:'Sodium and chloride ions attract because they have opposite charges.'},
  {name:'Build one layer',formula:'Alternating charges',result:'An ion has several neighbors',motion:true,
    detail:'In one layer, an ion can attract several neighbors. Ionic bonding extends through the lattice.'},
  {name:'Build the crystal',formula:'6 nearest neighbors',result:'Inside the NaCl lattice',motion:true,duration:2200,
    detail:'An interior ion has six nearest neighbors of opposite charge. Two are in the layers directly above and below it.'},
];

function latticeSites11(layers){
  return Array.from({length:layers},(_,i)=>i-1).flatMap(y=>
    [-1,0,1].flatMap(z=>[-1,0,1].map(x=>({point:[x,y,z],name:(x+y+z)%2===0?'Na⁺':'Cl⁻'}))));
}

function latticeNeighbors11(sites,probe){
  return sites.filter(({point})=>point.reduce((total,value,i)=>total+Math.abs(value-probe[i]),0)===1);
}

function latticeScene11(layers,which,progress=1){
  const visibleLayers=Math.max(1,Math.ceil(layers*progress));
  const sites=latticeSites11(visibleLayers);
  const probe=which==='corner'?[-1,-1,-1]:which==='surface'?[0,visibleLayers-2,0]:[0,visibleLayers===1?-1:0,0];
  const selected=sites.find(item=>item.point.every((value,i)=>value===probe[i]));
  const neighbors=latticeNeighbors11(sites,probe);
  function projectSite(point){
    const topLayer=point[1]===visibleLayers-2;
    const fraction=progress*layers-(visibleLayers-1);
    return [point[0]*1.06,point[1]*1.02+(topLayer?Math.max(0,1-fraction)*.63:0),point[2]*1.06];
  }
  return {
    atoms:sites.map(item=>({
      name:item.name,point:projectSite(item.point),label:item===selected?item.name:'',
      radius:item===selected?.245:neighbors.includes(item)?.176:item.name==='Cl⁻'?.145:.115,
    })),
    lines:neighbors.map(({point})=>({from:projectSite(probe),to:projectSite(point),dash:[5,4],color:'#ffdc9f'})),
    labels:[{point:[0,-1.67,0],text:'Nearest neighbors of the marked ion: '+neighbors.length}],
  };
}

function latticeGuideFrame11(step,progress){
  if(step===0)return {
    atoms:[{name:'Na⁺',point:[-1.1,.04,0],radius:.31},{name:'Cl⁻',point:[1.1,.04,0],radius:.39}],
    lines:[{from:[-1.1,.04,0],to:[1.1,.04,0],color:'#ffdc9f',dash:[5,5]}],
  };
  return latticeScene11(step===1?1:3,step===1?'surface':'middle',progress);
}

function IonicLattice11({lab}){
  const [layers,setLayers]=useState(3);
  const [probe,choose]=useState('middle');
  const playback=useLabPlayback11(1950);
  const visible=Math.max(1,Math.ceil(layers*playback.progress));
  const location=probe==='corner'?[-1,-1,-1]:probe==='surface'?[0,visible-2,0]:[0,visible===1?-1:0,0];
  const sites=latticeSites11(visible);
  const count=latticeNeighbors11(sites,location).length;

  return <Class11Lab lab={lab} summary={<ul>
    <li>Oppositely charged ions attract. Each ion in an ionic solid interacts with many ions around it.</li>
    <li>An interior ion in a NaCl lattice has six nearest neighbors of opposite charge.</li>
    <li>Building a crystal lattice releases energy. The model uses a small fragment to show why an interior ion has more nearest neighbors than an exposed one.</li>
  </ul>} visual={<ChemistryStory11 title="See how ionic bonding extends through a lattice"
    description="Start with a pair of ions, then build layers and trace the neighbors around an interior ion."
    steps={LATTICE_11_STEPS} geometry={latticeGuideFrame11} draw={drawBondStory11}
    showAtomKey={false} label="Rotatable model of sodium and chloride ions assembling into layers" />}
  experiment={<Workbench11 title="Compare a corner, a surface and the interior"
    inquiry="Grow the fragment one layer at a time. Rotate it and choose a probe site to see where all six nearest neighbors appear."
    label="3D rock-salt lattice fragment with a selectable coordination probe"
    draw={(ctx,w,h,view)=>drawBondStory11(ctx,w,h,view,latticeScene11(layers,probe,playback.progress))}
    legend="Purple represents Na⁺ and green represents Cl⁻. Dashed gold lines join the marked ion to its nearest neighbors."
    controls={<>
      <div className="lens-controls-header"><h2>Lattice probe</h2><button type="button" onClick={()=>{setLayers(3);choose('middle');playback.stop();}}>Reset</button></div>
      <LensSlider label="Target layers" value={layers} min={1} max={3} step={1} unit="" onChange={value=>{setLayers(value);playback.stop();}} />
      <div className="lens-actions photo-motion" role="group" aria-label="Probe location">
        {[['middle','Middle site'],['surface','Top surface'],['corner','Bottom corner']].map(([key,label])=><button type="button"
          key={key} aria-pressed={key===probe} onClick={()=>choose(key)}>{label}</button>)}
      </div>
      <div className="lens-actions photo-motion"><button type="button" onClick={()=>playback.play()}>Animate layer assembly</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Layers present</dt><dd>{visible} / {layers}</dd></div>
      <div><dt>Nearest opposite ions</dt><dd>{count}</dd></div>
      <div><dt>Coordination</dt><dd>{count===6?'Bulk-like interior':'Truncated at an edge or surface'}</dd></div></dl>
  </Workbench11>} />;
}


const PISTON_R_11=.008314;
const PISTON_T0_11=300;
const PISTON_V0_11=PISTON_R_11*PISTON_T0_11*10;

function pistonState11(mode,heat) {
  const mobile=mode==='pressure';
  const deltaT=heat/((mobile?2.5:1.5)*PISTON_R_11);
  const temperature=PISTON_T0_11+deltaT;
  const ratio=temperature/PISTON_T0_11;
  const work=mobile&&heat!==0?-PISTON_R_11*deltaT:0;
  return {
    heat,work,internal:heat+work,temperature,
    pressure:mobile?1:ratio,volume:mobile?PISTON_V0_11*ratio:PISTON_V0_11,
  };
}

const PISTON_STEPS_11=[
  {name:'Starting state',formula:'300 K · 1 bar',result:'Same starting gas',
    detail:'One mole of monatomic ideal gas starts at the same temperature, pressure and volume for both paths.'},
  {name:'Heat at fixed volume',formula:'ΔU = qᵥ',result:'The piston is locked',motion:true,duration:2200,
    detail:'Heat raises the temperature. The piston cannot move, so the gas does no pressure–volume work.'},
  {name:'Heat at fixed pressure',formula:'ΔU = qₚ + w',result:'The piston can rise',motion:true,duration:2200,
    detail:'The gas expands against a constant pressure. Work on the gas is negative, so the internal-energy increase is smaller for the same heat input.'},
];

function pistonGuideFrame11(step,progress) {
  const mode=step===2?'pressure':'volume';
  return {mode,state:pistonState11(mode,step===0?0:2.5*progress),clock:progress,flow:step===0?0:1};
}

function pistonBounce11(value) {
  const phase=((value%2)+2)%2;
  return phase<1?phase:2-phase;
}

function drawPiston11(ctx,width,height,view,{mode,state,clock,flow}) {
  ctx.clearRect(0,0,width,height);
  if(!width||!height)return;
  const unit=Math.min(width/7.2,height/5.85);
  const yaw=view.yaw,pitch=.34+view.pitch*.46;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const ground=-1.94;
  const cap=ground+1.66*(state.volume/PISTON_V0_11);
  const rim=1.22, top=1.44;
  const origin=width*.5;
  const heatColor=flow<0?'#89d9ff':'#ffb78c';
  const particleColor=state.temperature>=300?'#ffe0ab':'#b8e6ff';

  function project([x,y,z]){
    const depth=z*c-x*s;
    return [origin+unit*(x*c+z*s),height*.48-unit*(y*Math.cos(pitch)-depth*Math.sin(pitch))];
  }
  function circle(y,radius,count=56){
    return Array.from({length:count+1},(_,index)=>{
      const angle=2*Math.PI*index/count;
      return [Math.cos(angle)*radius,y,Math.sin(angle)*radius];
    });
  }
  function poly(points,stroke,fill=null,weight=1.3){
    ctx.beginPath();
    points.forEach((point,index)=>{
      const [x,y]=project(point);
      if(index===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    });
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();
  }
  function text(label,point,color='#dceffe'){
    const [x,y]=project(point);
    ctx.font='650 '+(width<500?11:14)+'px system-ui';
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y);
  }
  function dot(point,radius,color,opacity=1){
    const [x,y]=project(point);
    ctx.globalAlpha=opacity;
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    ctx.globalAlpha=1;
  }

  const side=[[-rim,ground,0],[rim,ground,0],[rim,top,0],[-rim,top,0]];
  const gasFill=ctx.createLinearGradient(origin-unit,0,origin+unit,0);
  gasFill.addColorStop(0,'#234567bb');gasFill.addColorStop(.48,'#122e4e80');gasFill.addColorStop(1,'#3079a389');
  poly(side,'#527890',gasFill);
  poly(circle(ground,rim),'#65a2c6','#163550');
  const travel=Math.sqrt(state.temperature/PISTON_T0_11)*clock*3.15;
  for(let n=0;n<37;n++){
    const theta=(n*2.3999632+travel*(.22+(n%5)*.11));
    const radius=.18+.91*Math.sqrt((n+.4)/37);
    const level=.08+.84*pistonBounce11(n*.281+travel*(n%2===0?1:-1)*(.20+(n%7)*.044));
    const point=[radius*Math.cos(theta),ground+(cap-ground)*level,radius*Math.sin(theta)];
    dot(point,Math.max(1.3,unit*(.032+(n%3)*.009)),particleColor,.47+(n%5)*.09);
  }

  poly(circle(cap+.11,1.16),'#1d4765','#446e8d',1.7);
  poly(circle(cap+.19,1.16),'#bfdbe9','#668ba6',1.8);
  const rodEnd=mode==='pressure'?cap+.6:top+.54;
  poly([[0,cap+.19,0],[0,rodEnd,0]],'#b7d2e3',null,Math.max(4,unit*.14));
  poly(circle(top,rim),'#78b0ca',null,1.5);
  if(mode==='volume'){
    for(const edge of [-1,1]){
      const x=edge*1.22;
      poly([[x,cap+.06,0],[x*1.24,cap+.06,0],[x*1.24,cap+.36,0],[x,cap+.36,0]],'#f4d49c','#8b6f4b');
    }
    text('Piston locked',[0,top+.82,0],'#ffdcaa');
  }else{
    for(const offset of [.56,.71])poly(circle(cap+offset,.53),'#9ab8cc','#3b617d',1.45);
    text('Constant load',[0,top+.89,0]);
  }
  const heater=flow===0?'#385b72':flow>0?'#a45945':'#38789f';
  poly(circle(ground-.19,1.02),'#6c91a6',heater,1.6);
  if(flow!==0){
    const x=-2.31;
    const start=[x,ground+.31,0],end=[x+1.04,ground+.31,0];
    const [a,b]=flow>0?[start,end]:[end,start];
    const sign=flow>0?1:-1;
    poly([a,b],heatColor,null,2.8);
    poly([[b[0]-.16*sign,b[1]-.10,0],b,[b[0]-.16*sign,b[1]+.10,0]],heatColor,null,2.4);
    text(flow>0?'Heat in':'Heat out',[x+.51,ground+.67,0],heatColor);
  }
}

function pistonEnergyText11(value) {
  return (value>0?'+':'')+value.toFixed(2)+' kJ';
}

function FirstLawPiston11({lab}) {
  const [mode,select]=useState('volume');
  const [heat,adjust]=useState(2.5);
  const [started,start]=useState(false);
  const [trials,record]=useState([]);
  const motion=useLabPlayback11(2400);
  const progress=started?motion.progress:0;
  const live=pistonState11(mode,heat*progress);
  function prepare(){
    start(false);
    motion.stop(0);
  }
  function run(){
    start(true);
    motion.play();
  }
  function save(){
    const entry={mode,...pistonState11(mode,heat)};
    record(previous=>[...previous.filter(item=>item.mode!==mode||item.heat!==heat),entry]);
  }
  return <Class11Lab lab={lab} summary={<ul>
    <li>In the chemistry sign convention, ΔU = q + w. Heat entering the system is positive. During expansion the gas does work on the surroundings, so w is negative.</li>
    <li>At fixed volume there is no pressure–volume work, so qᵥ = ΔU. At fixed pressure with only pressure–volume work, qₚ = ΔH.</li>
    <li>This model starts with one mole of monatomic ideal gas at 300 K and 1 bar. It uses Cᵥ = 3R/2 and Cₚ = 5R/2.</li>
  </ul>} visual={<ChemistryStory11 title="Follow the energy into a gas"
    description="Replay the same heat transfer with a locked piston and a freely moving piston under constant pressure."
    steps={PISTON_STEPS_11} geometry={pistonGuideFrame11} draw={drawPiston11} showAtomKey={false}
    label="Animated 3D piston showing heat input, particle motion and expansion" />}
  experiment={<Workbench11 title="Run the same heat transfer under two constraints"
    inquiry="Keep heat transfer fixed. Run and record a trial with the piston locked, then switch to constant pressure and run it again. Try removing heat to see the sign of work reverse."
    label="Rotatable gas cylinder responding to the chosen heat transfer"
    draw={(ctx,w,h,view)=>drawPiston11(ctx,w,h,view,{mode,state:live,clock:progress,flow:started?Math.sign(heat):0})}
    legend="The particles illustrate the change in temperature. The piston position follows the calculated volume."
    controls={<>
      <div className="lens-controls-header"><h2>Piston settings</h2><button type="button" onClick={()=>{select('volume');adjust(2.5);record([]);prepare();}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Constraint">
        <button type="button" aria-pressed={mode==='volume'} onClick={()=>{select('volume');prepare();}}>Fixed volume</button>
        <button type="button" aria-pressed={mode==='pressure'} onClick={()=>{select('pressure');prepare();}}>Fixed pressure</button>
      </div>
      <LensSlider label="Heat transfer" value={heat} min={-2.5} max={5} step={.25} unit="kJ"
        onChange={value=>{adjust(value);prepare();}} />
      <div className="lens-actions photo-motion"><button type="button" onClick={run}>Run heat transfer</button>
        <button type="button" disabled={!started||motion.running} onClick={save}>Record result</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Heat q</dt><dd>{pistonEnergyText11(live.heat)}</dd></div>
      <div><dt>Work on gas w</dt><dd>{pistonEnergyText11(live.work)}</dd></div>
      <div><dt>Internal-energy change ΔU</dt><dd>{pistonEnergyText11(live.internal)}</dd></div>
      <div><dt>Temperature</dt><dd>{live.temperature.toFixed(1)} K</dd></div>
      <div><dt>Gas volume</dt><dd>{live.volume.toFixed(2)} L</dd></div>
      <div><dt>Gas pressure</dt><dd>{live.pressure.toFixed(2)} bar</dd></div></dl>
    {trials.length>0&&<div className="photo-table"><table><caption>Recorded trials</caption>
      <thead><tr><th scope="col">Constraint</th><th scope="col">q</th><th scope="col">w</th><th scope="col">ΔU</th><th scope="col">Final volume</th></tr></thead>
      <tbody>{trials.map(entry=><tr key={entry.mode+entry.heat}><th scope="row">Fixed {entry.mode}</th>
        <td>{pistonEnergyText11(entry.heat)}</td><td>{pistonEnergyText11(entry.work)}</td><td>{pistonEnergyText11(entry.internal)}</td><td>{entry.volume.toFixed(2)} L</td>
      </tr>)}</tbody></table></div>}
  </Workbench11>} />;
}

const CALORIMETRY_WATER_11=4.184;
const CALORIMETRY_START_11={hot:75,cold:25,hotMass:100,coldMass:100,cup:0};

function calorimetryState11({hot,cold,hotMass,coldMass,cup},progress=1){
  const hotC=hotMass*progress*CALORIMETRY_WATER_11;
  const coldC=coldMass*CALORIMETRY_WATER_11;
  const temperature=cold+(hot-cold)*hotC/(hotC+coldC+cup);
  return {temperature,hotQ:hotC*(temperature-hot),coldQ:coldC*(temperature-cold),cupQ:cup*(temperature-cold)};
}

function thermoViewport11(ctx,width,height,{yaw,pitch}) {
  ctx.clearRect(0,0,width,height);
  const scale=Math.min(width/8.10,height/5.4);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const tilt=.34+pitch*.48;
  function project([x,y,z=0]){
    const depth=z*c-x*s;
    return [width*.5+scale*(x*c+z*s),height*.49+scale*(depth*Math.sin(tilt)-y*Math.cos(tilt))];
  }
  function poly(points,stroke,fill=null,weight=1.2){
    ctx.beginPath();
    points.forEach((point,i)=>{const [x,y]=project(point);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
  }
  function dot(point,radius,color){
    const [x,y]=project(point);
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  function text(label,point,color='#dceffe'){
    const [x,y]=project(point);
    ctx.font='650 '+(width<500?11:14)+'px system-ui';
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y);
  }
  return {poly,dot,text,scale};
}

const CALORIMETRY_STEPS_11=[
  {name:'Compare the starting cups',formula:'75 °C and 25 °C',result:'Two equal masses of water',
    detail:'Equal masses of the same substance have the same heat capacity. The receiver starts at the cold-water temperature.'},
  {name:'Mix with an ideal cup',formula:'50.0 °C',result:'Heat lost equals heat gained',motion:true,duration:2100,
    detail:'With an ideal insulated cup, the two water samples account for all the energy transfer.'},
  {name:'Let the cup absorb heat',formula:'Below 50 °C',result:'The cup also warms',motion:true,duration:2100,
    detail:'With a cup heat capacity of 120 J/K, some energy warms the cup. The equilibrium temperature is lower.'},
];
function calorimetryGuide11(step,progress){
  return {settings:{...CALORIMETRY_START_11,cup:step===2?120:0},progress:step===0?0:progress};
}

function drawCalorimetry11(ctx,width,height,view,{settings,progress}){
  const {poly,dot,text,scale}=thermoViewport11(ctx,width,height,view);
  if(!scale)return;
  const {hot,hotMass,coldMass,cup}=settings;
  const result=calorimetryState11(settings,progress);
  function ring(cx,y,r){
    return Array.from({length:49},(_,index)=>{
      const t=index*Math.PI/24;
      return [cx+r*Math.cos(t),y,r*Math.sin(t)];
    });
  }
  function vessel(cx,base,top,r,mass,temperature,hotSource){
    const level=base+Math.min(top-base-.18,(top-base)*mass/410);
    const warm=Math.max(0,Math.min(1,(temperature-15)/75));
    const water='hsl('+Math.round(204-182*warm)+' 78% 62% / 0.64)';
    const wall=[[cx-r,base,0],[cx+r,base,0],[cx+r,top,0],[cx-r,top,0]];
    poly(wall,'#6697b5',hotSource?'#203d54a6':'#1b405ac1');
    poly(ring(cx,base,r),'#5b90ac','#15384f');
    if(mass>0.1){
      poly([[cx-r,base,0],[cx+r,base,0],[cx+r,level,0],[cx-r,level,0]],null,water);
      poly(ring(cx,level,r),'#c0daf0',water);
    }
    poly(ring(cx,top,r),'#a0d1e6',null,1.6);
    return level;
  }
  vessel(-1.82,-.61,1.15,.68,hotMass*(1-progress),hot,true);
  const level=vessel(1.04,-1.49,.62,1.01,coldMass+hotMass*progress,result.temperature,false);
  if(cup>0){
    poly(ring(1.04,-1.5,1.14),'#dea371',null,2.6);
    poly([[.04,-1.49,0],[.04,.52,0]],'#d7a47e',null,2.4);
  }
  if(progress>0&&progress<1){
    const path=Array.from({length:21},(_,i)=>{
      const u=i/20;return [-1.12+1.81*u,1.15-.22*u-1.39*u*u,.17];
    });
    poly(path,'#f5c19a',null,3.1);
    for(let i=0;i<5;i++)dot(path[Math.floor(((progress*3+i*.19)%1)*20)],Math.max(1.3,scale*.035),'#ffdfb7');
  }
  const columnTop=-1.18+(result.temperature/95)*2.25;
  poly([[1.8,level-.25,.34],[1.8,.90,.34]],'#abc9d8',null,5.2);
  poly([[1.8,level-.25,.34],[1.8,Math.min(.86,columnTop),.34]],'#fbaf91',null,2.3);
  dot([1.8,level-.23,.34],Math.max(2.5,scale*.055),'#fb9d84');
  text('Hot water',[-1.82,1.54,0],'#ffc19e');
  text('Mixing cup',[1.04,1.53,0],'#a4e5ff');
  text(result.temperature.toFixed(1)+' °C',[1.04,-2.03,0],'#e8f5ff');
}

function Calorimetry11({lab}){
  const [settings,update]=useState(CALORIMETRY_START_11);
  const motion=useLabPlayback11(2400);
  const [started,start]=useState(false);
  const fraction=started?motion.progress:0;
  const result=calorimetryState11(settings,fraction);
  function change(key,value){update(previous=>({...previous,[key]:value}));start(false);motion.stop(0);}
  const number=value=>Math.abs(value)<.0001?'0':Math.round(value).toLocaleString('en-IN');
  return <Class11Lab lab={lab} summary={<ul>
    <li>Heat capacity determines the heat needed for a change in temperature. For a water sample, q = mcΔT.</li>
    <li>In an insulated mixing model, q for the hot water, cold water and cup adds to zero.</li>
    <li>The cup starts at the cold water temperature. The simulation uses a constant water heat capacity of 4.184 J g⁻¹ K⁻¹.</li>
  </ul>} visual={<ChemistryStory11 title="Watch heat move in an insulated cup"
    description="Compare two equal water samples, then replay the transfer with a cup that also absorbs heat."
    steps={CALORIMETRY_STEPS_11} geometry={calorimetryGuide11} draw={drawCalorimetry11}
    showAtomKey={false} label="Animated hot water transfer and a thermometer in a rotatable calorimeter" />}
  experiment={<Workbench11 title="Design a mixing trial"
    inquiry="Run equal masses first. Then double the cold water or increase the heat capacity of the cup. See how the final thermometer reading changes."
    label="Live hot-water transfer and calorimeter readings"
    draw={(ctx,w,h,view)=>drawCalorimetry11(ctx,w,h,view,{settings,progress:fraction})}
    legend="The balance is calculated with q = mcΔT for each water sample and q = CΔT for the cup."
    controls={<>
      <div className="lens-controls-header"><h2>Starting conditions</h2><button type="button"
        onClick={()=>{update(CALORIMETRY_START_11);start(false);motion.stop(0);}}>Reset</button></div>
      {[['Hot water temperature','hot',45,95,5,'°C'],['Cold water temperature','cold',5,40,5,'°C'],
        ['Hot water mass','hotMass',25,200,25,'g'],['Cold water mass','coldMass',25,200,25,'g'],
        ['Cup heat capacity','cup',0,200,20,'J/K']].map(([label,key,min,max,step,unit])=>
        <LensSlider key={key} label={label} value={settings[key]} min={min} max={max} step={step} unit={unit} onChange={value=>change(key,value)}/>)}
      <div className="lens-actions photo-motion"><button type="button" onClick={()=>{start(true);motion.play();}}>Mix samples</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Mixing cup temperature</dt><dd>{result.temperature.toFixed(1)} °C</dd></div>
      <div><dt>Hot water q</dt><dd>{number(result.hotQ)} J</dd></div>
      <div><dt>Cold water q</dt><dd>{number(result.coldQ)} J</dd></div>
      <div><dt>Cup q</dt><dd>{number(result.cupQ)} J</dd></div></dl>
  </Workbench11>} />;
}


const HESS_LEVELS_11=[
  {label:'C(s) + O₂(g)',value:0,point:[-2.72,1.32,0]},
  {label:'CO(g) + ½O₂(g)',value:-110.5,point:[0,.57,0]},
  {label:'CO₂(g)',value:-393.5,point:[2.72,-1.36,0]},
];
const HESS_STEPS_11=[
  {name:'Start from graphite',formula:'ΔH depends on endpoints',result:'Reference state',
    detail:'Set carbon in graphite and oxygen gas as the starting state. Both paths finish at carbon dioxide.'},
  {name:'Follow the direct path',formula:'−393.5 kJ',result:'For one mole of carbon reacted',motion:true,duration:2250,
    detail:'The direct thermochemical equation combines graphite and oxygen to form carbon dioxide.'},
  {name:'Follow two steps',formula:'−110.5 − 283.0 = −393.5 kJ',result:'Same total via carbon monoxide',motion:true,duration:2450,
    detail:'The intermediate contains carbon monoxide plus unused oxygen. Adding both steps gives the same initial and final states.'},
];
function hessTrial11(route,reverse,amount,progress){
  const path=route==='direct'?[0,2]:[0,1,2];
  if(reverse)path.reverse();
  const energies=path.map(index=>HESS_LEVELS_11[index].value*amount);
  const along=progress*(path.length-1);
  const step=Math.min(path.length-2,Math.floor(along));
  const fraction=along-step;
  return {path,step,fraction,parts:energies.slice(1).map((value,i)=>value-energies[i]),
    current:energies[step]+fraction*(energies[step+1]-energies[step])-energies[0],
    total:energies.at(-1)-energies[0]};
}
function hessFrame11(step,progress){
  return {route:step===2?'via':'direct',reverse:false,amount:1,progress:step===0?0:progress};
}
function drawHess11(ctx,width,height,view,{route,reverse,amount,progress}){
  const {poly,dot,text,scale}=thermoViewport11(ctx,width,height,view);
  if(!scale)return;
  const trial=hessTrial11(route,reverse,amount,progress);
  const left=-3.61;
  poly([[left,-1.75,0],[left,1.85,0]],'#678fa9',null,1.7);
  poly([[left-.1,1.66,0],[left,1.85,0],[left+.1,1.66,0]],'#678fa9');
  text('Enthalpy',[left,2.12,0],'#b2d2e8');
  for(const item of HESS_LEVELS_11){
    const [x,y]=item.point;
    poly([[x-.51,y,-.30],[x+.51,y,-.30],[x+.51,y,.33],[x-.51,y,.33]],'#76b0c9','#244959',1.6);
    text(item.label,[x,y+.39,0]);
    text((item.value*amount).toFixed(1)+' kJ',[x,y-.34,0],'#bbd6e7');
  }
  const point=index=>HESS_LEVELS_11[index].point;
  ctx.setLineDash([6,5]);
  poly([point(0),point(2)],route==='direct'?'#8ae6c9':'#648398',null,1.35);
  poly([point(0),point(1),point(2)],route==='via'?'#8ae6c9':'#648398',null,1.35);
  ctx.setLineDash([]);
  const traversed=trial.path.slice(0,trial.step+1).map(point);
  const from=point(trial.path[trial.step]),to=point(trial.path[trial.step+1]);
  const current=from.map((v,i)=>v+(to[i]-v)*trial.fraction);
  poly([...traversed,current],'#91f0d0',null,3.2);
  dot(current,Math.max(4,scale*.078),'#ffcb91');
}
function hessSigned11(value){
  return (value>0?'+':'')+value.toFixed(1)+' kJ';
}
function HessLaw11({lab}){
  const [route,choose]=useState('direct');
  const [amount,change]=useState(1);
  const [reverse,turn]=useState(false);
  const motion=useLabPlayback11(2350);
  const trial=hessTrial11(route,reverse,amount,motion.progress);
  return <Class11Lab lab={lab} summary={<ul>
    <li>Enthalpy is a state function. The total change depends on the initial and final states.</li>
    <li>When you add reactions, add their enthalpy changes. Reversing a reaction reverses the sign. Scaling its stoichiometry scales the enthalpy change.</li>
    <li>In the carbon example, −110.5 kJ and −283.0 kJ add to −393.5 kJ for one mole of carbon reacted.</li>
  </ul>} visual={<ChemistryStory11 title="Two reaction paths, one enthalpy change"
    description="Trace graphite and oxygen to carbon dioxide directly or through carbon monoxide."
    steps={HESS_STEPS_11} geometry={hessFrame11} draw={drawHess11} showAtomKey={false}
    label="Rotatable enthalpy diagram with a moving probe on both reaction paths" />}
  experiment={<Workbench11 title="Reverse or scale the reaction"
    inquiry="Run both paths with the same amount. Then reverse the thermochemical equations or change the amount. Check which signs and totals change."
    label="Live direct and two-step thermochemical paths"
    draw={(ctx,w,h,view)=>drawHess11(ctx,w,h,view,{route,reverse,amount,progress:motion.progress})}
    legend="Platform heights represent the three enthalpy levels. The connecting lines track the selected calculation path."
    controls={<>
      <div className="lens-controls-header"><h2>Thermochemical equation</h2><button type="button"
        onClick={()=>{choose('direct');change(1);turn(false);motion.stop(0);}}>Reset</button></div>
      <div className="lens-actions photo-motion" role="group" aria-label="Reaction path">
        <button type="button" aria-pressed={route==='direct'} onClick={()=>{choose('direct');motion.stop(0);}}>Direct</button>
        <button type="button" aria-pressed={route==='via'} onClick={()=>{choose('via');motion.stop(0);}}>Via carbon monoxide</button>
      </div>
      <LensSlider label="Amount of reaction" value={amount} min={.5} max={2} step={.25} unit="mol"
        onChange={value=>{change(value);motion.stop(0);}} />
      <label><input type="checkbox" checked={reverse} onChange={event=>{turn(event.target.checked);motion.stop(0);}} /> Reverse the equations</label>
      <div className="lens-actions photo-motion"><button type="button" onClick={()=>motion.play()}>Animate selected path</button></div>
    </>}>
    <dl className="lens-readouts"><div><dt>Step changes</dt><dd>{trial.parts.map(hessSigned11).join(' / ')}</dd></div>
      <div><dt>Change so far</dt><dd>{hessSigned11(trial.current)}</dd></div>
      <div><dt>Same endpoints, total ΔH</dt><dd>{hessSigned11(trial.total)}</dd></div></dl>
  </Workbench11>} />;
}


function entropyExpansion11(ratio,particles){
  return {entropy:8.314*Math.log(ratio),allLeft:Math.pow(1/ratio,particles),meanLeft:particles/ratio};
}

function entropyRandom11(seed,index,channel){
  const key=Math.imul(seed+1,374761393)+Math.imul(index+1,668265263)+Math.imul(channel+1,1442695041);
  return ((Math.imul(key^(key>>>13),1274126177)>>>0)/4294967296);
}

function entropyPositions11(ratio,count,seed,progress){
  const travel=Math.max(0,(progress-.25)/.75);
  const width=1.48*ratio;
  return Array.from({length:count},(_,index)=>{
    const x0=1.48*entropyRandom11(seed,index,0);
    const finalX=width*entropyRandom11(seed,index,1);
    const y0=entropyRandom11(seed,index,2),y1=entropyRandom11(seed,index,3);
    const z0=entropyRandom11(seed,index,4),z1=entropyRandom11(seed,index,5);
    const blend=(from,to)=>from+(to-from)*travel;
    const wiggle=Math.sin(travel*Math.PI)*Math.sin(index*1.28+travel*11)*.075;
    return [blend(x0,finalX)-width/2,blend(y0,y1)*1.72-.86+wiggle,blend(z0,z1)*1.18-.59];
  });
}

const ENTROPY_STEPS_11=[
  {name:'Keep the partition closed',formula:'Vᵢ',result:'One accessible compartment',
    detail:'The gas starts entirely on one side. The partition limits the positions available to each particle.'},
  {name:'Remove the partition',formula:'Vf = 2 Vᵢ',result:'More possible arrangements',motion:true,duration:2200,
    detail:'The particles spread into the available volume. Each one now has twice as much space available.'},
  {name:'Compare with four times the space',formula:'ΔS = R ln 4',result:'Greater entropy gain for one mole',motion:true,duration:2400,
    detail:'Access to a larger volume increases the entropy of the ideal gas. The expansion can be spontaneous even in an insulated vessel.'},
];
function entropyGuideFrame11(step,progress){
  return {ratio:step===2?4:2,count:18,seed:1,progress:step===0?0:progress};
}
function drawEntropyBox11(ctx,width,height,view,{ratio,count,seed,progress}){
  const {poly,dot,text,scale}=thermoViewport11(ctx,width,height,view);
  if(!scale)return;
  const size=1.48*ratio;
  const left=-size/2,right=size/2,wall=left+1.48;
  const bottom=-1,top=1,depth=.68;
  poly([[left,bottom,-depth],[right,bottom,-depth],[right,bottom,depth],[left,bottom,depth]],'#5587a3','#193649');
  poly([[left,bottom,-depth],[right,bottom,-depth],[right,top,-depth],[left,top,-depth]],'#54738b','#152b41a6');
  poly([[right,bottom,-depth],[right,bottom,depth],[right,top,depth],[right,top,-depth]],'#79a6bb','#1f41555c');
  if(ratio>1&&progress<.25){
    const lift=progress/.25*1.05;
    poly([[wall,bottom+lift,-depth],[wall,bottom+lift,depth],[wall,top+lift,depth],[wall,top+lift,-depth]],
      '#eacf94','#7f633b9c',1.7);
  }
  const points=entropyPositions11(ratio,count,seed,progress);
  for(const point of points){
    const isLeft=point[0]<=wall;
    dot(point,Math.max(2.15,scale*.043),isLeft?'#8ce6d2':'#ffcc8d');
  }
  if(ratio>1){
    ctx.setLineDash([5,5]);
    poly([[wall,bottom,depth],[wall,top,depth]],'#b5c899',null,1.2);
    ctx.setLineDash([]);
  }
  poly([[left,bottom,depth],[right,bottom,depth],[right,top,depth],[left,top,depth],[left,bottom,depth]],'#94b9cd');
  text('Initial region',[left+.74,-1.54,.31],'#94e4d3');
  if(ratio>1)text('Additional volume',[(wall+right)/2,-1.54,.31],'#ffcf95');
}
function EntropyExpansion11({lab}){
  const [ratio,change]=useState(2);
  const [count,setCount]=useState(18);
  const [seed,nextSeed]=useState(1);
  const [started,start]=useState(false);
  const playback=useLabPlayback11(2400);
  const progress=started?playback.progress:0;
  const result=entropyExpansion11(ratio,count);
  const positions=entropyPositions11(ratio,count,seed,progress);
  const inLeft=positions.filter(point=>point[0]<=-1.48*ratio/2+1.48).length;
  const complete=started&&progress===1;
  function clear(){start(false);playback.stop(0);}
  const percent=100*result.allLeft;
  const chance=(percent<.1?percent.toExponential(2):percent.toFixed(3))+'%';
  return <Class11Lab lab={lab} summary={<ul>
    <li>Opening more volume gives an ideal gas more accessible arrangements. For one mole in free expansion, the entropy change is R ln(Vf/Vi).</li>
    <li>In this position-sampling model, each particle has probability Vi/Vf of being in the initial region at equilibrium.</li>
    <li>Spontaneity for an isolated system is associated with increasing total entropy.</li>
  </ul>} visual={<ChemistryStory11 title="Watch a gas spread into available space"
    description="Remove a partition and compare expansion to twice or four times the original volume."
    steps={ENTROPY_STEPS_11} geometry={entropyGuideFrame11} draw={drawEntropyBox11} showAtomKey={false}
    label="Animated gas particles expanding into more volume inside a rotatable chamber" />}
  experiment={<Workbench11 title="Change the accessible volume and sample where particles land"
    inquiry="Compare the odds of finding every particle back on the original side with 4 particles and with 20. Take a new equilibrium sample to see the count vary."
    label="Particle chamber and adjustable expansion ratio"
    draw={(ctx,w,h,view)=>drawEntropyBox11(ctx,w,h,view,{ratio,count,seed,progress})}
    legend="Dots show sampled positions. The entropy reading is for one mole of gas; the displayed particle count controls the probability example."
    controls={<>
      <div className="lens-controls-header"><h2>Expansion settings</h2><button type="button" onClick={()=>{change(2);setCount(18);nextSeed(1);clear();}}>Reset</button></div>
      <LensSlider label="Final-to-initial volume ratio" value={ratio} min={1} max={4} step={1} unit="×"
        onChange={value=>{change(value);clear();}} />
      <LensSlider label="Particles drawn" value={count} min={4} max={32} step={2} unit=""
        onChange={value=>{setCount(value);clear();}} />
      <div className="lens-actions photo-motion">
        <button type="button" onClick={()=>{start(true);playback.play();}}>Run expansion</button>
        <button type="button" disabled={!complete} onClick={()=>nextSeed(value=>value+1)}>Sample equilibrium again</button>
      </div>
    </>}>
    <dl className="lens-readouts"><div><dt>In the initial region</dt><dd>{inLeft} / {count}</dd></div>
      <div><dt>Mean there at equilibrium</dt><dd>{result.meanLeft.toFixed(2)}</dd></div>
      <div><dt>Chance all are in that region</dt><dd>{chance}</dd></div>
      <div><dt>Final ΔS per mole</dt><dd>{result.entropy.toFixed(2)} J mol⁻¹ K⁻¹</dd></div></dl>
  </Workbench11>} />;
}


const GIBBS_START_11={temperature:250,enthalpy:-40,entropy:-100};

function gibbsTrial11({temperature,enthalpy,entropy},composition='standard'){
  const entropyTerm=-temperature*entropy/1000;
  const standard=enthalpy+entropyTerm;
  const rt=.008314*temperature;
  const logK=-standard/rt;
  const logQ=composition==='equilibrium'?logK:0;
  const actual=standard+rt*logQ;
  return {entropyTerm,standard,actual:Math.abs(actual)<1e-9?0:actual,k:Math.exp(logK)};
}

function gibbsEnergy11(value){
  const precision=value!==0&&Math.abs(value)<1?2:1;
  return (value>0?'+':'')+value.toFixed(precision)+' kJ mol⁻¹';
}

const GIBBS_STEPS_11=[
  {name:'Start at 250 K',formula:'ΔG° = −40 + 25',result:'ΔG° = −15 kJ mol⁻¹',
    detail:'The enthalpy decrease outweighs the entropy cost. From Q = 1, the forward reaction is favored.'},
  {name:'Warm to 650 K',formula:'ΔG° = −40 + 65',result:'ΔG° = +25 kJ mol⁻¹',
    detail:'The entropy cost grows with temperature. The Gibbs energy change crosses zero at 400 K and the favored direction from Q = 1 reverses.',motion:true,duration:2450},
  {name:'Change composition at 250 K',formula:'ΔG = ΔG° + RT ln Q',result:'At Q = K, ΔG = 0',
    detail:'Adding the composition term brings the actual reaction Gibbs energy change to zero. The standard change stays at −15 kJ mol⁻¹.',motion:true,duration:2100},
];

function gibbsGuide11(step,progress){
  const temperature=step===1?250+400*progress:250;
  const settings={...GIBBS_START_11,temperature};
  const trial=gibbsTrial11(settings);
  return {temperature,enthalpy:settings.enthalpy,entropyTerm:trial.entropyTerm,
    standard:trial.standard,compositionTerm:step===2?-trial.standard*progress:0,showComposition:step===2};
}

function drawGibbsColumns11(ctx,width,height,view,{temperature,enthalpy,entropyTerm,standard,compositionTerm,showComposition}){
  const {poly,text}=thermoViewport11(ctx,width,height,view);
  const plane=[[-3.5,0,-.70],[3.5,0,-.70],[3.5,0,.70],[-3.5,0,.70]];
  poly(plane,'#516d84','#172e41');
  poly([[-3.5,0,.7],[3.5,0,.7]],'#83a8bc',null,1.5);
  const columns=[
    {x:-2.7,label:'ΔH°',value:enthalpy,face:'#4f93ce',side:'#27577f',light:'#99cef7'},
    {x:-.9,label:'−TΔS°',value:entropyTerm,face:'#d49157',side:'#92552a',light:'#ffd196'},
    {x:.9,label:'ΔG°',value:standard,face:'#5ea590',side:'#316d64',light:'#9aedd1'},
    {x:2.7,label:'ΔG',value:standard+compositionTerm,face:'#a289d9',side:'#604a94',light:'#dfcfff'},
  ];
  for(const {x,label,value,face,side,light} of columns.slice(0,showComposition?4:3)){
    const left=x-.44,right=x+.44,z=.42,tip=value/39;
    poly([[right,0,-z],[right,tip,-z],[right,tip,z],[right,0,z]],light,side);
    poly([[left,0,z],[right,0,z],[right,tip,z],[left,tip,z]],light,face);
    poly([[left,tip,-z],[right,tip,-z],[right,tip,z],[left,tip,z]],light,side);
    text(label,[x,-1.72,.54],light);
    const number=Math.round(value);
    text((number>0?'+':'')+number,[x,tip+(tip<0?-.29:.27),.60],light);
  }
  text('0',[3.63,0,.68],'#dceffe');
  text(Math.round(temperature)+' K · kJ mol⁻¹',[0,2.15,0]);
}

function drawGibbsSweep11(ctx,width,height,view,{settings,trial}){
  const {poly,dot,text}=thermoViewport11(ctx,width,height,view);
  const min=200,max=800,left=-2.85,right=2.85;
  const start=gibbsTrial11({...settings,temperature:min}).standard;
  const end=gibbsTrial11({...settings,temperature:max}).standard;
  const range=Math.max(10,Math.ceil(Math.max(Math.abs(start),Math.abs(end))/10)*10);
  const xAt=t=>left+(right-left)*(t-min)/(max-min);
  const yAt=g=>1.48*g/range;
  poly([[left,-1.48,0],[right,-1.48,0],[right,1.48,0],[left,1.48,0]],'#37566f','#12293d');
  poly([[left,0,0],[right,0,0]],'#91a9bc',null,1.4);
  poly([[left,yAt(start),.02],[right,yAt(end),.02]],'#91e6d2',null,2.7);
  for(const temperature of [min,400,600,max])text(temperature+' K',[xAt(temperature),-1.76,0]);
  for(const energy of [-range,0,range])text(String(energy),[left-.34,yAt(energy),0]);
  const x=xAt(settings.temperature),y=yAt(trial.standard);
  poly([[x,-1.48,.04],[x,y,.04]],'#72abaf');
  dot([x,y,.08],5,'#91e6d2');
  if(trial.actual!==trial.standard){
    poly([[x,y,.09],[x,0,.09]],'#cbb2ff',null,2);
    dot([x,0,.10],4.5,'#cbb2ff');
  }
  text('Gibbs energy change (kJ mol⁻¹)',[0,1.91,0]);
}

function GibbsEnergy11({lab}){
  const [settings,setSettings]=useState(GIBBS_START_11);
  const [composition,setComposition]=useState('standard');
  const [sweeping,setSweeping]=useState(false);
  const playback=useLabPlayback11(2400);
  const current=sweeping?{...settings,temperature:Math.round(200+600*playback.progress)}:settings;
  const trial=gibbsTrial11(current,composition);
  const direction=trial.actual<0?'Forward favored':trial.actual>0?'Reverse favored':'At equilibrium';
  function update(key,value){
    setSweeping(false);
    playback.stop();
    setSettings({...current,[key]:value});
  }
  function reset(){
    setSweeping(false);
    playback.stop();
    setSettings(GIBBS_START_11);
    setComposition('standard');
  }
  return <Class11Lab lab={lab} summary={<ul>
    <li>At constant temperature and pressure, the sign of the reaction Gibbs energy change ΔG tells which direction is thermodynamically favored.</li>
    <li>Standard Gibbs energy combines enthalpy and entropy through ΔG° = ΔH° − TΔS°. Convert ΔS° to kJ mol⁻¹ K⁻¹ before combining the terms.</li>
    <li>At equilibrium ΔG = 0 and Q = K, so ΔG° = −RT ln K. ΔG° is zero when K = 1.</li>
  </ul>} visual={<ChemistryStory11 title="See how enthalpy and entropy set the direction"
    description="Follow the energy columns as temperature changes, then see why the actual change reaches zero at equilibrium."
    steps={GIBBS_STEPS_11} geometry={gibbsGuide11} draw={drawGibbsColumns11} showAtomKey={false}
    label="Rotatable energy columns showing enthalpy, entropy contribution and Gibbs energy change" />}
  experiment={<Workbench11 title="Find the temperature where the favored direction reverses"
    inquiry="Sweep the temperature, then change ΔH° or ΔS° to shift the zero crossing. Compare Q = 1 with Q = K at the same temperature."
    label="Interactive graph of standard Gibbs energy against temperature"
    draw={(ctx,w,h,view)=>drawGibbsSweep11(ctx,w,h,view,{settings:current,trial})}
    legend="The green line shows ΔG°. The violet marker shows ΔG at Q = K when it differs from ΔG°. The model holds ΔH° and ΔS° constant over the temperature range."
    controls={<>
      <div className="lens-controls-header"><h2>Reaction settings</h2><button type="button" onClick={reset}>Reset</button></div>
      <LensSlider label="Temperature" value={current.temperature} min={200} max={800} step={1} unit="K"
        onChange={value=>update('temperature',value)} />
      <LensSlider label="Standard enthalpy ΔH°" value={current.enthalpy} min={-100} max={100} step={5} unit="kJ/mol"
        onChange={value=>update('enthalpy',value)} />
      <LensSlider label="Standard entropy ΔS°" value={current.entropy} min={-200} max={200} step={10} unit="J/(mol K)"
        onChange={value=>update('entropy',value)} />
      <label className="lens-slider">Reaction quotient
        <select value={composition} onChange={event=>setComposition(event.target.value)}>
          <option value="standard">Q = 1</option>
          <option value="equilibrium">Q = K</option>
        </select>
      </label>
      <div className="lens-actions photo-motion">
        <button type="button" onClick={()=>{setSweeping(true);playback.play();}}>Sweep temperature</button>
        <button type="button" disabled={!playback.running} onClick={()=>update('temperature',current.temperature)}>Pause sweep</button>
      </div>
    </>}>
    <dl className="lens-readouts">
      <div><dt>Entropy contribution −TΔS°</dt><dd>{gibbsEnergy11(trial.entropyTerm)}</dd></div>
      <div><dt>Standard ΔG°</dt><dd>{gibbsEnergy11(trial.standard)}</dd></div>
      <div><dt>Equilibrium constant K</dt><dd>{trial.k>=.01&&trial.k<1000?Number(trial.k.toPrecision(4)):trial.k.toExponential(2)}</dd></div>
      <div><dt>Actual ΔG</dt><dd>{gibbsEnergy11(trial.actual)}</dd></div>
      <div><dt>Reaction direction</dt><dd>{direction}</dd></div>
    </dl>
  </Workbench11>} />;
}


function arrow11(plot,from,to,color,weight=2.65) {
  plot.path([from,to],{stroke:color,weight});
  const dx=to[0]-from[0],dy=to[1]-from[1],norm=Math.hypot(dx,dy);
  if(norm<.035){plot.point(to,color,3.2);return;}
  const [x,y,z=0]=to;
  const ux=dx/norm,uy=dy/norm,stem=Math.min(.36,norm*.55),wing=stem*.48;
  plot.path([[x-ux*stem-uy*wing,y-uy*stem+ux*wing,z],to,[x-ux*stem+uy*wing,y-uy*stem-ux*wing,z]],{stroke:color,weight});
}

function vectorTotal11(distanceA,distanceB,angle) {
  const rad=angle*Math.PI/180;
  const dx=distanceB*Math.cos(rad),dy=distanceB*Math.sin(rad);
  const x=distanceA+dx,y=dy;
  return {dx,dy,x,y,length:Math.hypot(x,y)};
}

function drawVectorRoute11(context,width,height,view,{distanceA,distanceB,angle,stage=2}) {
  const plot=mathPlane(context,width,height,view,7.45,5.45);
  const {dx,dy,x,y}=vectorTotal11(distanceA,distanceB,angle);
  const start=[-2.28,-1.22,.13];
  const bending=[start[0]+distanceA,start[1],.13];
  const end=[start[0]+x,start[1]+y,.13];
  plot.axes();
  plot.label('Start',[start[0],start[1]-.38,.2]);
  plot.label('A ends',[bending[0],bending[1]-.38,.2]);
  arrow11(plot,start,bending,'#8fd7ff');
  if(stage>=1){
    const copy=[start[0]+dx,start[1]+dy,0];
    plot.path([start,copy,end],{stroke:'#778db7',dash:[4,5]});
    arrow11(plot,bending,end,'#ffcd96');
    plot.point(end,'#fff2d2',4);
    plot.label('Finish',[end[0]+.26,end[1]+.37,.2]);
  }
  if(stage>=2)arrow11(plot,start,end,'#a2ffd3');
}

function VectorRouteGuide11() {
  const [stage,choose]=useState(0);
  const names=['Walk 3 m east','Continue 4 m north','Read the resultant'];
  const notes=['The blue arrow shows the first leg of the walk.',
    'Start the second arrow at the end of the first. Its direction stays north.',
    'The mint arrow joins the starting point to the finish. Its length is 5 m, while the path length is 7 m.'];
  return <Guide11 title="Build the route head to tail"
    description="Place the second displacement at the end of the first, then draw one arrow for their sum."
    controls={names.map((name,i)=><button type="button" key={name} aria-pressed={i===stage} onClick={()=>choose(i)}>{name}</button>)}
    label="Worked 3–4–5 displacement triangle"
    draw={(ctx,w,h,view)=>drawVectorRoute11(ctx,w,h,view,{distanceA:3,distanceB:4,angle:90,stage})}>
    <strong>{names[stage]}</strong><p>{notes[stage]}</p>
  </Guide11>;
}

function VectorRoute11({lab}) {
  const start={distanceA:2.5,distanceB:2,angle:60};
  const [state,update]=useState(start);
  const {x,y,length}=vectorTotal11(state.distanceA,state.distanceB,state.angle);
  const tidy=value=>Number(value.toFixed(2))+' m';
  return <Class11Lab lab={lab} summary={<ul>
    <li>Vector addition can be drawn head to tail. The resultant points from the start of the first vector to the end of the second.</li>
    <li>Add horizontal components together and vertical components together.</li>
    <li>Distance adds the lengths of both legs. Displacement depends on their directions too.</li>
  </ul>} visual={<VectorRouteGuide11 />} experiment={<Workbench11 title="Turn the second leg until the arrows cancel"
    inquiry="Make both lengths equal, then set the angle to 180°. Compare the resultant with the total distance walked."
    label="Rotatable vector route and parallelogram"
    draw={(ctx,w,h,view)=>drawVectorRoute11(ctx,w,h,view,state)}
    legend="Blue is the first leg, gold the second, and mint the resultant."
    controls={<>
      <div className="lens-controls-header"><h2>Route controls</h2><button type="button" onClick={()=>update(start)}>Reset</button></div>
      {[['First length','distanceA',.5,4,.25,'m'],['Second length','distanceB',.5,4,.25,'m'],['Direction of second leg','angle',-180,180,5,'°']].map(([label,key,min,max,step,unit])=>
        <LensSlider key={key} label={label} value={state[key]} min={min} max={max} step={step} unit={unit} onChange={value=>update(old=>({...old,[key]:value}))} />)}
    </>}>
    <dl className="lens-readouts"><div><dt>Horizontal component</dt><dd>{tidy(x)}</dd></div>
      <div><dt>Vertical component</dt><dd>{tidy(y)}</dd></div>
      <div><dt>Resultant magnitude</dt><dd>{tidy(length)}</dd></div>
      <div><dt>Distance travelled</dt><dd>{tidy(state.distanceA+state.distanceB)}</dd></div></dl>
  </Workbench11>} />;
}


const COMPLEX_OPS_11={identity:'Original',conjugate:'Conjugate',rotate:'Multiply by i'};

function changeComplex11(x,y,op) {
  if(op==='conjugate')return [x,-y];
  if(op==='rotate')return [-y,x];
  return [x,y];
}

function drawArgand11(context,width,height,view,{x,y,op}) {
  const plot=mathPlane(context,width,height,view,5,4.65);
  plot.axes();
  plot.label('Re',[4.5,.48]);plot.label('Im',[.49,4.05]);
  const original=[x,y,.12],changed=[...changeComplex11(x,y,op),.24];
  arrow11(plot,[0,0,.12],original,'#93d9ff');
  if(op!=='identity'){
    arrow11(plot,[0,0,.24],changed,'#9ffbd1');
    if(op==='conjugate')plot.path([original,changed],{stroke:'#ffcc96',dash:[5,4],weight:1.5});
    if(op==='rotate'){
      const angle=Math.atan2(y,x),radius=Math.min(Math.hypot(x,y)*.65,2.1);
      const arc=Array.from({length:17},(_,i)=>{
        const t=angle+Math.PI/2*i/16;
        return [radius*Math.cos(t),radius*Math.sin(t),.2];
      });
      plot.path(arc,{stroke:'#ffcc96',dash:[5,4],weight:2});
    }
  }
  plot.label('z',[x+.27,y+.37,.35],'#93d9ff');
  if(op!=='identity')plot.label(op==='rotate'?'iz':'z̄',[changed[0]-.19,changed[1]-.42,.35],'#a2ffd4');
}

const ARGAND_OBLIQUE = { yaw: -.17, tilt: .72 };
const ARGAND_FACE_ON = { yaw: 0, tilt: 0 };
const ARGAND_GUIDE = [
  { name: 'Plot 2 + i', result: '(2, 1)', detail: 'Move 2 units along the real axis, then 1 unit along the imaginary axis.', label: 'Plotting a complex number' },
  { name: 'Reflect across the real axis', result: '2 − i', detail: 'The fold keeps the real part at 2 and changes +1 to −1. The arc rises above the plane to show the fold.', label: 'Finding the conjugate' },
  { name: 'Turn 90° with i', result: '−1 + 2i', detail: 'Multiplying by i turns the arrow 90° anticlockwise in the plane. Its length stays √5.', label: 'Multiplying by the imaginary unit' },
];

function guidedArgandPosition(step, progress) {
  if (step === 0) return [2 * Math.min(1, 2 * progress), Math.max(0, 2 * progress - 1), 0];
  const angle = Math.PI * progress;
  if (step === 1) return [2, Math.cos(angle), Math.sin(angle)];
  return [2 * Math.cos(angle / 2) - Math.sin(angle / 2), 2 * Math.sin(angle / 2) + Math.cos(angle / 2), 0];
}

function drawArgandGuide(ctx, width, height, camera, step, progress) {
  ctx.clearRect(0, 0, width, height);
  if (width <= 0 || height <= 0) return;
  const { yaw, tilt } = camera;
  const scale = Math.min(width / 8.8, height / 6.8);
  const focal = 15;
  const project = ([x, y, z = 0]) => {
    const u = x * Math.cos(yaw) - y * Math.sin(yaw);
    const v = x * Math.sin(yaw) + y * Math.cos(yaw);
    const depth = v * Math.sin(tilt) - z * Math.cos(tilt);
    const zoom = focal / (focal + depth);
    return [width * .5 + u * scale * zoom, height * .52 - (v * Math.cos(tilt) + z * Math.sin(tilt)) * scale * zoom];
  };
  function path(points, { stroke, fill, line = 1, dash = [] }) {
    ctx.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = line;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  function marker(point, color, radius) {
    const [x, y] = project(point);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function label(text, point, color, align = 'center') {
    const [x, y] = project(point);
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font = (width < 470 ? '600 11px' : '600 14px') + ' system-ui';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  function vector(to, color) {
    const origin = [0, 0, .07];
    path([origin, to], { stroke: color, line: 3 });
    const [x, y] = project(to);
    const [ox, oy] = project(origin);
    const angle = Math.atan2(y - oy, x - ox);
    if (Math.hypot(x - ox, y - oy) < 11) return;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (const side of [-1, 1]) ctx.lineTo(x - 12 * Math.cos(angle) - side * 5 * Math.sin(angle), y - 12 * Math.sin(angle) + side * 5 * Math.cos(angle));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  const face = [[-3.38,-2.74], [3.38,-2.74], [3.38,2.74], [-3.38,2.74]];
  const bottom = face.map(([x,y]) => [x,y,-.29]);
  path(bottom, { fill: '#0d2239', stroke: '#23445f' });
  for (let i = 0; i < face.length; i++) {
    const j = (i + 1) % face.length;
    path([bottom[i],bottom[j],face[j],face[i]], { fill: i % 2 ? '#16344b' : '#204862', stroke: '#244d68' });
  }
  const surface = ctx.createLinearGradient(0, height * .15, width, height * .85);
  surface.addColorStop(0, '#193646');
  surface.addColorStop(.6, '#112e43');
  surface.addColorStop(1, '#143951');
  path(face, { fill: surface, stroke: '#456b84', line: 1.3 });
  for (let x = -3; x <= 3; x++) {
    path([[x,-2.7],[x,2.7]], { stroke: x === 0 ? '#8798ef' : '#31566a', line: x === 0 ? 1.8 : .8 });
    if (x && Math.abs(x) < 3) label(String(x), [x,-.22,.03], '#b5c3d5');
  }
  for (let y = -2; y <= 2; y++) {
    path([[-3.34,y],[3.34,y]], { stroke: y === 0 ? '#dea779' : '#31566a', line: y === 0 ? 1.9 : .8 });
    if (y) label(String(y), [-.2,y,.04], '#b5c3d5');
  }
  label(width < 480 ? 'Re' : 'Real axis', [3.18,.25,.06], '#ffce9c', 'right');
  label(width < 480 ? 'Im' : 'Imaginary axis', [.14,2.49,.06], '#c7c7ff', 'left');
  marker([0,0,.08], '#dbe8f7', 3);

  const [x, y, lift] = guidedArgandPosition(step, progress);
  const tip = [x,y,lift+.07];
  if (step === 0) {
    path([[0,0,.08],[x,0,.08],tip], { stroke: '#ffd291', line: 2, dash: [6,4] });
    if (progress === 1) {
      label('2 real', [1,-.52,.07], '#ffd291');
      label('1 imaginary', [2.18,.51,.07], '#ffd291', 'left');
    }
  } else {
    vector([2,1,.07], '#79b6eb');
    marker([2,1,.07], '#79b6eb', 5);
    label('2 + i', [2.08,1.38,.07], '#a5cff0', 'left');
    const track = Array.from({ length: 49 }, (_, index) => {
      const [px,py,pz] = guidedArgandPosition(step, index / 48);
      return [px,py,pz+.07];
    });
    path(track, { stroke: '#dcb480', line: 1.8, dash: [5,5] });
    if (step === 1 && lift > .01) path([[x,y,.06],tip], { stroke: '#abd5eb', dash: [3,4] });
    if (step === 2) label('90°', [.61,1.05,.07], '#ffd291');
  }
  vector(tip, '#9ef4d7');
  marker(tip, '#4dbca8', 8);
  marker(tip, '#d0ffef', 4);
  if (progress === 1) label(step === 0 ? '2 + i' : ARGAND_GUIDE[step].result,
    [x + .14,y + (step === 1 ? -.36 : .37),.07], '#d0ffef', step === 2 ? 'right' : 'left');
}

function ArgandGuide11() {
  const [step, select] = useState(0);
  const [replay, restart] = useState(0);
  const [camera, setCamera] = useState(ARGAND_OBLIQUE);
  const canvas = useRef(null);
  const pointer = useRef(null);
  const progress = useRef(1);
  const paint = useRef(null);
  const active = ARGAND_GUIDE[step];

  useEffect(() => {
    const element = canvas.current;
    const ctx = element.getContext('2d');
    if (!ctx) return undefined;
    function render() {
      const { width, height } = element.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(width * ratio), h = Math.round(height * ratio);
      if (element.width !== w) element.width = w;
      if (element.height !== h) element.height = h;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      drawArgandGuide(ctx, width, height, camera, step, progress.current);
    }
    paint.current = render;
    render();
    const observer = new ResizeObserver(render);
    observer.observe(element);
    return () => { observer.disconnect(); paint.current = null; };
  }, [camera, step]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      progress.current = 1;
      paint.current?.();
      return undefined;
    }
    let frame;
    let start;
    function tick(now) {
      start ??= now;
      const elapsed = Math.min(1, (now - start) / 1050);
      progress.current = elapsed * elapsed * (3 - 2 * elapsed);
      paint.current?.();
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    }
    progress.current = 0;
    paint.current?.();
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [step, replay]);

  function orbit(dx, dy) {
    setCamera(view => ({
      yaw: Math.max(-.58, Math.min(.58, view.yaw + dx)),
      tilt: Math.max(0, Math.min(1.15, view.tilt + dy)),
    }));
  }

  return <section className="argand-theatre" aria-label="Visualize">
    <header className="argand-theatre-heading">
      <h2>See how a complex number moves</h2>
      <p>Follow one point through a plot, a reflection and a quarter turn.</p>
    </header>
    <figure className="argand-theatre-scene">
      <div className="argand-theatre-tools">
        <span>Drag or use arrow keys to orbit</span>
        <button type="button" onClick={() => setCamera(camera.tilt === 0 ? ARGAND_OBLIQUE : ARGAND_FACE_ON)}>
          {camera.tilt === 0 ? 'Perspective view' : 'Face-on view'}
        </button>
      </div>
      <canvas ref={canvas} tabIndex={0} aria-label="Interactive 3D Argand plane" onKeyDown={event => {
        const movement = { ArrowLeft:[-.08,0], ArrowRight:[.08,0], ArrowUp:[0,.08], ArrowDown:[0,-.08] }[event.key];
        if (movement) { event.preventDefault(); orbit(...movement); }
      }} onPointerDown={event => {
        if (event.button !== 0) return;
        pointer.current = [event.clientX,event.clientY];
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerMove={event => {
        if (!pointer.current) return;
        const [x,y] = pointer.current;
        pointer.current = [event.clientX,event.clientY];
        orbit((event.clientX - x) * .007, (event.clientY - y) * .008);
      }} onLostPointerCapture={() => { pointer.current = null; }} />
      <figcaption className="argand-theatre-caption" aria-live="polite">
        <div><strong>{active.result}</strong><span>{active.label}</span></div>
        <p>{active.detail}</p>
        <button type="button" onClick={() => restart(attempt => attempt + 1)}>Replay motion</button>
      </figcaption>
    </figure>
    <div className="argand-theatre-steps" role="group" aria-label="Visual walkthrough">
      {ARGAND_GUIDE.map(({ name }, index) => <button type="button" key={name}
        aria-pressed={step === index} onClick={() => select(index)}>{name}</button>)}
    </div>
  </section>;
}

function ArgandPlane11({lab}) {
  const start={x:2,y:1,op:'rotate'};
  const [setup,update]=useState(start);
  const {x,y,op}=setup;
  const changed=changeComplex11(x,y,op);
  return <Class11Lab lab={lab} summary={<ul>
    <li>Plot x + iy at (x, y) on the Argand plane. Its modulus is the distance √(x² + y²) from the origin.</li>
    <li>The conjugate x − iy reflects the point in the real axis.</li>
    <li>Multiplying by i gives −y + ix. A nonzero vector turns anticlockwise by 90°.</li>
  </ul>} visual={<ArgandGuide11 />} experiment={<Workbench11 title="Test which operation preserves the length"
    inquiry="Move z through different quadrants, including onto an axis. Compare the transformed coordinates and the two moduli."
    label="Rotatable Argand grid with original and transformed vectors"
    draw={(ctx,w,h,view)=>drawArgand11(ctx,w,h,view,setup)}
    legend="Blue shows the input. Mint shows the result. Gold marks the reflection path or the right-angle turn."
    controls={<>
      <div className="lens-controls-header"><h2>Complex point</h2><button type="button" onClick={()=>update(start)}>Reset</button></div>
      {[['Real part x','x'],['Imaginary coefficient y','y']].map(([label,key])=><LensSlider key={key} label={label}
        min={-3.5} max={3.5} step={.25} value={setup[key]} unit="" onChange={v=>update(old=>({...old,[key]:v}))} />)}
      <div className="lens-actions photo-motion" role="group" aria-label="Complex operation">
        {Object.entries(COMPLEX_OPS_11).map(([key,name])=><button type="button" key={key} aria-pressed={op===key} onClick={()=>update(old=>({...old,op:key}))}>{name}</button>)}
      </div>
    </>}>
    <dl className="lens-readouts"><div><dt>Input (Re, Im)</dt><dd>({x}, {y})</dd></div>
      <div><dt>Output (Re, Im)</dt><dd>({changed.join(', ')})</dd></div>
      <div><dt>Input modulus</dt><dd>{Math.hypot(x,y).toFixed(2)}</dd></div>
      <div><dt>Output modulus</dt><dd>{Math.hypot(...changed).toFixed(2)}</dd></div></dl>
  </Workbench11>} />;
}


export default function NcertLab({ lab }) {
  if (lab.id === 'class-11-complex-numbers-on-the-argand-plane') return <ArgandPlane11 lab={lab} />;
  if (lab.id === 'class-11-head-to-tail-vector-addition') return <VectorRoute11 lab={lab} />;
  if (lab.id === 'class-11-valence-bond-theory') return <ValenceBondHydrogen11 lab={lab} />;
  if (lab.id === 'class-11-orbital-overlap') return <OrbitalOverlap11 lab={lab} />;
  if (lab.id === 'class-11-orbital-hybridization') return <Hybridization11 lab={lab} />;
  if (lab.id === 'class-11-molecular-orbital-theory') return <MolecularOrbitalTheory11 lab={lab} />;
  if (lab.id === 'class-11-hydrogen-bonding') return <HydrogenBonding11 lab={lab} />;
  if (lab.id === 'class-11-lewis-structures-and-resonance') return <LewisResonance11 lab={lab} />;
  if (lab.id === 'class-11-bond-and-molecular-polarity') return <MolecularPolarity11 lab={lab} />;
  if (lab.id === 'class-11-ionic-bonding-and-lattice') return <IonicLattice11 lab={lab} />;
  if (lab.id === 'class-11-calorimetry-heat-capacity') return <Calorimetry11 lab={lab} />;
  if (lab.id === 'class-11-hess-law-reaction-paths') return <HessLaw11 lab={lab} />;
  if (lab.id === 'class-11-entropy-gas-expansion') return <EntropyExpansion11 lab={lab} />;
  if (lab.id === 'class-11-gibbs-energy-equilibrium') return <GibbsEnergy11 lab={lab} />;
  if (lab.id === 'class-11-first-law-piston') return <FirstLawPiston11 lab={lab} />;
  if (lab.id === 'class-11-molecular-shapes-and-lone-pairs') return <MolecularShape11 lab={lab} />;
  if (lab.id === 'class-11-periodic-table-blocks') return <PeriodicBlocks11 lab={lab} />;
  if (lab.id === 'class-11-periodic-trends-in-atomic-radius') return <AtomicRadius11 lab={lab} />;
  if (lab.id === 'class-11-ram-and-secondary-storage') return <ComputerMemory11 lab={lab} />;
  if (lab.id === 'class-11-evidence-for-five-kingdoms') return <KingdomClassification11 lab={lab} />;
  if (lab.id === 'class-11-ordered-pairs-and-functions') return <CartesianRelation11 lab={lab} />;
  if (lab.id === 'class-11-motion-on-a-straight-track') return <StraightMotion11 lab={lab} />;
  if (lab.id === 'class-11-taxonomic-hierarchy') return <Taxonomy11 lab={lab} />;
  if (lab.id === 'class-11-empirical-and-molecular-formula') return <EmpiricalMolecular11 lab={lab} />;
  if (lab.id === 'class-11-limiting-reactant') return <LimitingReactant11 lab={lab} />;
  if (lab.id === 'class-11-length-area-and-volume') return <Measurement11 lab={lab} />;
  if (lab.id === 'class-11-sets-and-venn-regions') return <Sets11 lab={lab} />;
  if (lab.id === 'class-11-logic-gates-and-truth-tables') return <LogicGates11 lab={lab} />;
  if (lab.id === 'class-12-leip1-from-question-to-data-project') return <DataProjectLab lab={lab} />;
  if (lab.id === 'class-12-leip1-digital-footprints') return <FootprintsLab lab={lab} />;
  if (lab.id === 'class-12-leip1-browser-and-web-server') return <BrowserServerLab lab={lab} />;
  if (lab.id === 'class-12-leip1-choose-a-matplotlib-plot') return <PlotChoiceLab lab={lab} />;
  if (lab.id === 'class-12-leip1-group-and-aggregate-data') return <GroupAggregateLab lab={lab} />;
  if (lab.id === 'class-12-leip1-pandas-selection') return <SeriesSelectionLab lab={lab} />;
  if (lab.id === 'class-12-leip1-sql-aggregate-functions') return <AggregateFunctionsLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-project-test-cases') return <ProjectTestsLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-confidentiality-and-integrity') return <SafeguardsLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-transmission-modes') return <TransmissionLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-network-topologies') return <NetworkTopologyLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-filter-rows-and-select-columns') return <QueryFilterLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-primary-and-foreign-keys') return <DatabaseKeysLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-categorical-and-numerical-data') return <DataTypesLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-binary-search-decisions') return <BinarySearchLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-one-pass-of-bubble-sort') return <BubbleSortLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-queue-operations') return <QueueLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-stack-operations') return <StackLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-text-file-modes') return <FileModesLab lab={lab} />;
  if (lab.id === 'class-12-lecs1-trace-try-except-and-finally') return <ExceptionTraceLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-conditional-probability') return <ConditionalProbabilityLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-optimisation-at-feasible-corners') return <CornersLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-parametric-lines-in-space') return <SpatialLineLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-dot-product-and-perpendicular-vectors') return <DotProductLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-initial-conditions') return <InitialValueLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-area-under-a-straight-line') return <LineAreaLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-definite-integrals-and-signed-area') return <SignedIntegralLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-derivative-signs-at-a-turning-point') return <TurningPointLab lab={lab} />;
  if (lab.id === 'class-12-lemh1-one-sided-gradients') return <GradientsLab lab={lab} />;
  if (lab.id === LENS_LAB) return <ConvexLensLab lab={lab} />;
  if (lab.id === DOUBLE_SLIT_LAB) return <DoubleSlitLab lab={lab} />;
  if (lab.id === PHOTOELECTRIC_LAB) return <PhotoelectricLab lab={lab} />;
  if (lab.id === HYDROGEN_LAB) return <HydrogenLab lab={lab} />;
  if (lab.id === BINDING_LAB) return <BindingLab lab={lab} />;
  if (lab.id === DIODE_LAB) return <DiodeLab lab={lab} />;
  if (lab.id === COULOMB_LAB) return <CoulombLab lab={lab} />;
  if (lab.id === GAUSS_LAB) return <GaussLab lab={lab} />;
  if (lab.id === CAPACITOR_LAB) return <CapacitorLab lab={lab} />;
  if (lab.id === CURRENT_LAB) return <CurrentLab lab={lab} />;
  if (lab.id === MAGNETIC_LAB) return <MagneticLab lab={lab} />;
  if (lab.id === MATERIAL_LAB) return <MaterialLab lab={lab} />;
  if (lab.id === INDUCTION_LAB) return <InductionLab lab={lab} />;
  if (lab.id === RESONANCE_LAB) return <ResonanceLab lab={lab} />;
  if (lab.id === EM_WAVE_LAB) return <EmWaveLab lab={lab} />;
  if (lab.id === MOLARITY_LAB) return <MolarityLab lab={lab} />;
  if (lab.id === FREEZING_LAB) return <FreezingLab lab={lab} />;
  if (lab.id === GALVANIC_LAB) return <GalvanicLab lab={lab} />;
  if (lab.id === KINETICS_LAB) return <KineticsLab lab={lab} />;
  if (lab.id === D_ELECTRONS_LAB) return <DLab lab={lab} />;
  if (lab.id === COORD_LAB) return <CoordinationLab lab={lab} />;
  if (lab.id === SUBSTITUTION_LAB) return <SubstitutionLab lab={lab} />;
  if (lab.id === OXYGEN_GROUP_LAB) return <OxygenGroupLab lab={lab} />;
  if (lab.id === CARBONYL_LAB) return <CarbonylLab lab={lab} />;
  if (lab.id === AMINE_LAB) return <AmineLab lab={lab} />;
  if (lab.id === SUGAR_LAB) return <SugarLab lab={lab} />;
  if (lab.id === POLLINATION_LAB) return <PollinationLab lab={lab} />;
  if (lab.id === FERTILISATION_LAB) return <FertilisationLab lab={lab} />;
  if (lab.id === IMPLANTATION_LAB) return <DevelopmentLab lab={lab} />;
  if (lab.id === CONTRACEPTION_LAB) return <ContraceptionLab lab={lab} />;
  if (lab.id === INHERITANCE_LAB) return <InheritanceLab lab={lab} />;
  if (lab.id === DNA_LAB) return <DnaLab lab={lab} />;
  if (lab.id === HARDY_LAB) return <HardyLab lab={lab} />;
  if (lab.id === IMMUNITY_LAB) return <ImmunityLab lab={lab} />;
  if (lab.id === MICROBES_LAB) return <MicrobesLab lab={lab} />;
  if (lab.id === GEL_LAB) return <GelLab lab={lab} />;
  if (lab.id === BIOTECH_APPLICATION_LAB) return <BiotechApplicationLab lab={lab} />;
  if (lab.id === INTERACTIONS_LAB) return <InteractionLab lab={lab} />;
  if (lab.id === TROPHIC_LAB) return <TrophicLab lab={lab} />;
  if (lab.id === CONSERVATION_LAB) return <ConservationLab lab={lab} />;
  if (lab.id === EQUIVALENCE_LAB) return <RelationLab lab={lab} />;
  if (lab.id === MAPPING_LAB) return <MappingLab lab={lab} />;
  if (lab.id === ARCSIN_LAB) return <ArcsinLab lab={lab} />;
  if (lab.id === MATRIX_LAB) return <MatrixLab lab={lab} />;
  if (lab.id === DET_LAB) return <DeterminantLab lab={lab} />;
  return <CaseLab lab={lab} />;
}
