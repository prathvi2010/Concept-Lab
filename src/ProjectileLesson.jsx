import { useCallback, useId, useState } from 'react';
import ProjectileExperiment from './ProjectileExperiment';
import ProjectileTrial from './ProjectileTrial';
import ProjectileVisualization from './ProjectileVisualization';
import { readProjectileTrial, saveProjectileTrial } from './lessonProgress';

function Practice({ questions }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const question = questions[questionIndex];
  const selected = answers[questionIndex];
  const correct = selected === question.correct;
  const score = answers.filter((answer, index) => answer === questions[index].correct).length;
  const lastQuestion = questionIndex === questions.length - 1;

  function advance() {
    if (lastQuestion) {
      setFinished(true);
    } else {
      setQuestionIndex(questionIndex + 1);
    }
  }

  return (
    <section className="notebook-note notebook-practice" aria-label="Practice questions">
      <div className="practice-title"><h2>Practice questions</h2><span>{score} correct</span></div>
      {finished ? <>
        <p role="status">You answered {score} of {questions.length} questions correctly.</p>
        <button type="button" className="notebook-button notebook-outline" onClick={() => {
          setAnswers([]);
          setQuestionIndex(0);
          setFinished(false);
        }}>Try again</button>
      </> : <>
        <p className="notebook-question-progress">Question {questionIndex + 1} of {questions.length}</p>
        <h3>{question.question}</h3>
        <div className="notebook-answers">
          {question.options.map((option, index) => (
            <button key={option} type="button"
              aria-disabled={selected !== undefined}
              aria-pressed={selected === index}
              className={selected !== undefined && question.correct === index ? 'right-answer' : selected === index ? 'wrong-answer' : ''}
              onClick={() => {
                if (selected !== undefined) return;
                const nextAnswers = answers.slice();
                nextAnswers[questionIndex] = index;
                setAnswers(nextAnswers);
              }}>{option}</button>
          ))}
        </div>
        {selected !== undefined && (
          <div className="notebook-feedback" role="status">
            <strong>{correct ? 'Correct.' : `Correct answer: ${question.options[question.correct]}.`}</strong>
            <p>{question.explanation}</p>
          </div>
        )}
        <button type="button" className="notebook-button notebook-outline" onClick={advance}>
          {lastQuestion ? 'See results' : selected === undefined ? 'Skip question' : 'Next question'}
        </button>
      </>}
    </section>
  );
}

export default function ProjectileLesson({ lab, questions, userId, backToCatalog }) {
  const panelId = useId();
  const predictionName = useId();
  const [completed, setCompleted] = useState(() => readProjectileTrial(userId));
  const [explain, setExplain] = useState(false);
  const [doubtOpen, setDoubtOpen] = useState(false);

  const completeTrial = useCallback(trial => {
    setCompleted(trial);
    saveProjectileTrial(userId, trial);
  }, [userId]);

  return (
    <main className="notebook-width notebook-lesson" id="main-content">
      {backToCatalog}
      <header className="notebook-lesson-head">
        <div>
          <p className="notebook-kicker"><span /> Physics · Class 11 · {lab.class11Chapter}</p>
          <h1>{lab.name}</h1>
          <p>Predict where the ball will land, test your idea, and explain what changed.</p>
        </div>
        <button className="notebook-button notebook-outline" type="button" aria-expanded={doubtOpen}
          aria-controls={panelId} onClick={() => setDoubtOpen(!doubtOpen)}>
          {doubtOpen ? 'Close doubt panel' : 'Ask a doubt'}
        </button>
      </header>
      <div className={`notebook-workspace${doubtOpen ? ' with-doubt' : ''}`}>
        <div className="notebook-lesson-flow">
          <section className="notebook-note notebook-prediction">
            <p className="notebook-kicker">Predict</p>
            <fieldset>
              <legend>Which launch angle will send the ball farthest?</legend>
              <div className="notebook-predictions">
                {[25, 45, 65].map(angle => (
                  <label key={angle}><input type="radio" name={predictionName} value={angle} /> {angle}°</label>
                ))}
              </div>
            </fieldset>
          </section>
          <ProjectileTrial full initialTrial={completed} onComplete={completeTrial} />
          <section className="notebook-note notebook-observation">
            <p className="notebook-kicker">Explain</p>
            <h2>How did the landing distance change when you changed the angle?</h2>
            <p>{completed ? 'Compare the current and previous distances, then check your reasoning.' : 'Launch the ball to collect a measurement, then try a second angle.'}</p>
            {completed && (
              <button type="button" className="notebook-button notebook-outline" aria-expanded={explain}
                onClick={() => setExplain(!explain)}>
                {explain ? 'Hide explanation' : 'Reveal explanation'}
              </button>
            )}
            {explain && (
              <div className="notebook-explanation">
                <p><strong>At 45°, the ball goes farthest.</strong> Increasing the angle gives the ball more time in the air, but reduces its horizontal speed. At 45°, the product of those two quantities is greatest when the ball launches and lands at the same height.</p>
                <p>Try 30° and 60°. Their ranges match at the same speed, but the 60° launch reaches a greater height.</p>
                <a href={lab.source}>NCERT Physics Part I · Motion in a Plane, §3.9</a>
              </div>
            )}
          </section>
          <Practice questions={questions} />
          <details className="notebook-note notebook-extra">
            <summary>Visual guide to projectile motion</summary>
            <div className="legacy-projectile"><ProjectileVisualization /></div>
          </details>
          <details className="notebook-note notebook-extra">
            <summary>Advanced experiment</summary>
            <div className="legacy-projectile"><ProjectileExperiment /></div>
          </details>
        </div>
        <aside className="notebook-note notebook-doubt" id={panelId} aria-label="Ask a doubt" hidden={!doubtOpen}>
          <h2>Ask a doubt</h2>
          <p role="status">AI doubt explanations and generated practice are currently unavailable. You can still use the experiment and the lesson’s practice questions.</p>
        </aside>
      </div>
    </main>
  );
}
