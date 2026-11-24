import NumberLabSections from './NumberLabSections';
import TrigReference from './TrigReference';
import TrigExperiment from './TrigExperiment';

const triangleQuestions = [
  { prompt: 'The side opposite θ is 3 cm and the hypotenuse is 5 cm. What is sin θ?', options: ['3/5', '5/3', '4/5'], correct: 0, reason: 'Sine is opposite ÷ hypotenuse, so sin θ = 3/5.' },
  { prompt: 'Which ratio uses the opposite and adjacent sides?', options: ['Sine', 'Cosine', 'Tangent'], correct: 2, reason: 'Tangent is opposite ÷ adjacent.' },
  { prompt: 'You double every side of a right triangle. What happens to sin θ?', options: ['It doubles', 'It stays the same', 'It halves'], correct: 1, reason: 'Both lengths in the ratio double, so their quotient stays the same.' },
];

const triangleGuide = [
  { q: 'How do I find the opposite and adjacent sides?', terms: ['opposite','adjacent','side','sides'], a: 'Find θ first. The opposite side is across from θ. The adjacent leg touches θ. The side across from the right angle is the hypotenuse.' },
  { q: 'How do I choose a ratio?', terms: ['ratio','choose','sine','cosine','tangent','sin','cos','tan'], a: 'Look at the two sides you need. Use sine for opposite/hypotenuse, cosine for adjacent/hypotenuse, or tangent for opposite/adjacent.' },
  { q: 'Why does the size of the triangle not matter?', terms: ['size','similar','double','same','scale'], a: 'At the same angle, enlarging the triangle multiplies both side lengths by the same number. Their ratio stays the same.' },
];

const circleQuestions = [
  { prompt: 'A half turn is 180°. How many radians is that?', options: ['π/2', 'π', '2π'], correct: 1, reason: 'A full turn is 2π radians, so half a turn is π radians.' },
  { prompt: 'At 150°, what are the signs of sine and cosine?', options: ['Both positive', 'Sine negative, cosine positive', 'Sine positive, cosine negative'], correct: 2, reason: 'The point is above and to the left of the origin. Its y-coordinate is positive and its x-coordinate is negative.' },
  { prompt: 'Why is tan 90° undefined?', options: ['Cosine is zero', 'Sine is zero', 'Sine is negative'], correct: 0, reason: 'Tangent is sine divided by cosine. At 90°, its denominator is zero.' },
];

const circleGuide = [
  { q: 'How do I convert degrees to radians?', terms: ['radian','radians','convert','degree','degrees'], a: 'Multiply the angle in degrees by π/180. For example, 60° × π/180 = π/3 radians.' },
  { q: 'Why do the signs change?', terms: ['sign','signs','negative','quadrant','circle','cosine','sine'], a: 'Cosine is the horizontal coordinate and sine is the vertical coordinate. In the second quadrant the point lies left of the origin and above it, so cosine is negative and sine is positive.' },
  { q: 'Why are there gaps in the tangent graph?', terms: ['gap','gaps','tangent','tan','undefined','asymptote'], a: 'Tangent is sin θ / cos θ. At 90° and 270°, cosine is zero, so there is no tangent value to plot.' },
];

export default function TrigonometryLab({ grade }) {
  const triangle = grade === 10;
  return <NumberLabSections theme="trig-studio" visual={<TrigReference />} experiment={<TrigExperiment grade={grade} />}
    questions={triangle ? triangleQuestions : circleQuestions} guide={triangle ? triangleGuide : circleGuide} />;
}
