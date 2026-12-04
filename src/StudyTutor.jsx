import { useEffect, useRef, useState } from 'react';
import { studyCompletion } from './studyEngine';
import { StudyTutorContext } from './studyTutorContext';
import './StudyTutor.css';

export default function StudyTutor({ lab, grade, children }) {
  const dialog = useRef(null);
  const speech = useRef(null);
  const pending = useRef(null);
  const [mode, setMode] = useState('ask');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([]);
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const question = quiz[answers.length];

  useEffect(() => () => {
    pending.current?.abort();
    speech.current?.abort();
    window.speechSynthesis?.cancel();
  }, []);

  function stopVoice() {
    speech.current?.abort();
    window.speechSynthesis?.cancel();
  }

  function openTutor(nextMode = 'ask') {
    setMode(nextMode);
    dialog.current.showModal();
  }

  function closeTutor() {
    stopVoice();
    pending.current?.abort();
  }

  function dictate() {
    if (listening) { speech.current?.stop(); return; }
    const input = new recognition();
    input.lang = 'en-IN';
    input.onresult = event => setDraft(value => [value, event.results[0][0].transcript].filter(Boolean).join(' ').slice(0, 1500));
    input.onerror = event => {
      if (event.error !== 'aborted') setError('Voice input is unavailable. Check microphone permissions or type your question.');
    };
    input.onend = () => { setListening(false); speech.current = null; };
    try {
      window.speechSynthesis?.cancel();
      setError('');
      input.start();
      speech.current = input;
      setListening(true);
    } catch {
      setError('The microphone could not start. You can still type your question.');
    }
  }

  function read(text) {
    const synthesis = window.speechSynthesis;
    synthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    const voices = synthesis.getVoices();
    const localVoice = voices.find(voice => voice.localService && voice.lang === 'en-IN')
      ?? voices.find(voice => voice.localService && voice.lang.startsWith('en'));
    if (localVoice) utterance.voice = localVoice;
    synthesis.speak(utterance);
  }

  async function generate(isQuiz) {
    if (pending.current || (!isQuiz && !draft.trim())) return;
    stopVoice();
    setBusy(true);
    setError('');
    const request = new AbortController();
    pending.current = request;
    const next = isQuiz ? [] : [...messages, { role: 'user', content: draft.trim() }];
    try {
      setStatus(isQuiz ? 'Writing your practice test…' : 'Preparing an explanation…');
      const result = await studyCompletion(lab.id, grade, next.slice(-5).map(message => ({
        ...message, content: message.content.slice(0, 1500),
      })), isQuiz, request.signal);
      if (request.signal.aborted) return;
      if (isQuiz) {
        setQuiz(result.questions);
        setAnswers([]);
      } else {
        setMessages([...next, { role: 'assistant', content: result.text }]);
        setDraft('');
      }
    } catch (failure) {
      if (!request.signal.aborted) setError(failure.message || 'The tutor could not connect. Try again shortly.');
    } finally {
      pending.current = null;
      setBusy(false);
      setStatus('');
    }
  }

  return <StudyTutorContext.Provider value={openTutor}>
    <div className="study-tutor">
      <button type="button" className="hero-button" onClick={() => openTutor()}>AI tutor &amp; practice tests</button>
      <dialog ref={dialog} className="study-dialog" aria-labelledby="study-heading" onClose={closeTutor}>
        <header><div><h2 id="study-heading">Study with ConceptLab</h2><p>{lab.name} · Class {grade}</p></div>
          <button type="button" aria-label="Close tutor" onClick={() => dialog.current.close()}>×</button></header>
        <div className="study-actions" role="group" aria-label="Study mode">
          <button type="button" aria-pressed={mode === 'ask'} disabled={busy} onClick={() => setMode('ask')}>Ask the tutor</button>
          <button type="button" aria-pressed={mode === 'quiz'} disabled={busy} onClick={() => setMode('quiz')}>Practice test</button>
        </div>
        <p className="study-note">Question text is sent to the cloud tutor. AI answers can contain mistakes. Leave out personal information.</p>
        {mode === 'ask' ? <>
          <div className="study-messages" aria-live="polite">
            {messages.map(({ role, content }, index) => <article key={index} data-role={role}>
              <strong>{role === 'user' ? 'You' : 'Tutor'}</strong><p>{content}</p>
              {role === 'assistant' && window.speechSynthesis && <button type="button" onClick={() => read(content)}>Read aloud</button>}
            </article>)}
          </div>
          <form onSubmit={event => { event.preventDefault(); void generate(false); }}>
            <label htmlFor="study-question">Your question</label>
            <textarea id="study-question" rows="3" maxLength="1500" value={draft} disabled={busy}
              onChange={event => setDraft(event.target.value)} placeholder="What would you like explained?" />
            <div className="study-actions">
              <button type="submit" disabled={busy || listening || !draft.trim()}>Ask</button>
              {recognition && <button type="button" disabled={busy} onClick={dictate}>{listening ? 'Stop microphone' : 'Use microphone'}</button>}
              {window.speechSynthesis && messages.length > 0 && <button type="button" onClick={() => window.speechSynthesis.cancel()}>Stop reading</button>}
            </div>
            <p className="study-note">{recognition ? 'Your browser may send microphone audio to its speech service. Review the transcript before submitting.' : 'Voice input is unavailable in this browser. You can type your question.'}</p>
          </form>
        </> : <>
          <button type="button" disabled={busy} onClick={() => void generate(true)}>{quiz.length ? 'Generate a new test' : 'Generate a 3-question test'}</button>
          {question && <fieldset disabled={busy}>
            <legend>Question {answers.length + 1} of {quiz.length}</legend>
            <p>{question.prompt}</p>
            {window.speechSynthesis && <button type="button" onClick={() => read([question.prompt, ...question.options].join('. '))}>Read question aloud</button>}
            {question.options.map((option, index) => <button type="button" key={index}
              onClick={() => { window.speechSynthesis?.cancel(); setAnswers([...answers, index]); }}>{option}</button>)}
          </fieldset>}
          {quiz.length > 0 && answers.length === quiz.length && <h3 role="status">Score {answers.filter((answer, index) => answer === quiz[index].correct).length} of {quiz.length}</h3>}
          {answers.map((answer, index) => <article key={index} className="study-feedback">
            <strong>Question {index + 1} · {answer === quiz[index].correct ? 'Correct' : 'Review'}</strong>
            <p>{quiz[index].prompt}</p><p>Your answer: {quiz[index].options[answer]}</p>
            <p>Correct answer: {quiz[index].options[quiz[index].correct]}</p><p>{quiz[index].explanation}</p>
          </article>)}
        </>}
        {status && <p role="status" className="study-progress">{status}</p>}
        {error && <p role="alert">{error}</p>}
      </dialog>
    </div>
    {children}
  </StudyTutorContext.Provider>;
}
