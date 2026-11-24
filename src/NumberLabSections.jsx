import { useState } from 'react';
import './NumberLabs.css';

const modes = ['Visualize', 'Experiment', 'Practice', 'Ask a doubt'];

function Practice({ questions }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  if (index === questions.length) {
    const correct = questions.filter((q, i) => answers[i] === q.correct).length;
    return <section className="nl-panel"><h2>{correct} of {questions.length} correct</h2>
      <button onClick={() => { setAnswers([]); setIndex(0); }}>Try again</button></section>;
  }
  const q = questions[index];
  const answered = index < answers.length;
  return <section className="nl-panel"><p className="nl-label">Question {index + 1} of {questions.length}</p>
    <h2>{q.prompt}</h2><div className="nl-options">{q.options.map((option, i) =>
      <button key={option} disabled={answered} aria-pressed={answers[index] === i}
        onClick={() => setAnswers([...answers, i])}>{option}</button>)}</div>
    {answered && <div role="status"><p><b>{answers[index] === q.correct ? 'Correct.' : 'Take another look.'}</b> {q.reason}</p>
      <button onClick={() => setIndex(index + 1)}>{index + 1 === questions.length ? 'See result' : 'Next question'} →</button></div>}
  </section>;
}

function Doubts({ guide }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  function search(e) {
    e.preventDefault();
    const words = query.trim().toLowerCase().match(/[a-z0-9]+/g) || [];
    const ranked = guide.map(entry => ({ entry, hits: words.filter(w => entry.terms.includes(w)).length }))
      .sort((a, b) => b.hits - a.hits);
    setResult(ranked[0].hits ? ranked[0].entry : false);
  }
  return <section className="nl-panel"><h2>What would you like to understand?</h2>
    <p>Search the lab’s explanations or choose a question below.</p>
    <form onSubmit={search}><label>Your question<input value={query} onChange={e => setQuery(e.target.value)} placeholder={guide[0].q} /></label>
      <button disabled={!query.trim()}>Find explanation</button></form>
    <div className="nl-options">{guide.map(item => <button key={item.q} onClick={() => { setQuery(item.q); setResult(item); }}>{item.q}</button>)}</div>
    <div aria-live="polite">{result && <><h3>{result.q}</h3><p>{result.a}</p></>}
    {result === false && <p>No matching explanation yet. Choose one of the questions above to explore it.</p>}</div>
  </section>;
}

export default function NumberLabSections({ visual, experiment, questions, guide, theme }) {
  const [mode, setMode] = useState(0);
  return <div className={'number-studio ' + theme}>
    <div className="lab-tabs" role="group" aria-label="Lab sections">{modes.map((name, i) =>
      <button className={'lab-tab ' + (mode === i ? 'active' : '')} key={name}
        aria-pressed={mode === i} onClick={() => setMode(i)}>{name}</button>)}</div>
    {[visual, experiment, <Practice questions={questions} />, <Doubts guide={guide} />].map((panel, i) =>
      <div key={modes[i]} hidden={mode !== i}>{panel}</div>)}
  </div>;
}
