import { useEffect, useRef } from 'react';

export default function GuidedScene({ label, draw, readings, children }) {
  const canvas = useRef(null);
  useEffect(() => {
    const surface = canvas.current;
    const context = surface.getContext('2d');
    if (context) draw(context, surface.width, surface.height);
  }, [draw]);

  return <>
    <canvas className="guided-scene-canvas" ref={canvas} width={720} height={350} role="img" aria-label={label} />
    {readings.length > 0 && <dl className="gauss-guide-values">
      {readings.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
    </dl>}
    {children}
  </>;
}
