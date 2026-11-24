
import { useEffect, useState } from 'react';
import './App.css';
import ProjectileExperiment from "./ProjectileExperiment";
import ProjectileVisualization from "./ProjectileVisualization";
import ChemistryLab from "./ChemistryLab";
import StructureAtomLab from "./StructureAtomLab";
import Account from './Account';
import ClassPicker from './ClassPicker';
import TopicSearch from './TopicSearch';
import { classes, labs, orderClass11Labs } from './labCatalog';
import TrigonometryLab from './TrigonometryLab';
import BinaryLab from './BinaryLab';
import NcertLab from './NcertLab';
import { useAuthSession } from './useAuthSession';

function readRoute() {
  const query = new URLSearchParams(window.location.search);
  const grade = classes.find(item => String(item.grade) === query.get('class'))?.grade;
  if (query.has('account')) return { page: 'account', grade };
  if (query.has('about')) return { page: 'about', grade };
  const search = query.get('q') ?? '';
  if (!grade || query.has('choose')) return { page: 'home', grade, search };
  const lab = labs.find(item => item.id === query.get('lab') && item.grades.includes(grade));
  const subject = labs.find(item => item.subject === query.get('subject') && item.grades.includes(grade))?.subject;
  return { page: lab?.id ?? (subject ? 'topics' : 'catalog'), grade, search, subject: lab?.subject ?? subject };
}

const questions = [
  {
    question: 'A projectile is launched at 45° with a fixed initial speed. What happens to its horizontal range if air resistance is ignored?',
    options: ['It is maximum', 'It is minimum', 'It becomes zero', 'It depends only on mass'],
    correct: 0,
    explanation: 'For equal launch and landing heights, R = u² sin(2θ)/g. At 45°, sin(90°) = 1, giving maximum range.'
  },
  {
    question: 'At the highest point of projectile motion, what is the vertical component of velocity?',
    options: ['Maximum', 'Zero', 'Equal to horizontal velocity', 'Equal to gravitational acceleration'],
    correct: 1,
    explanation: 'At the highest point, the projectile momentarily stops moving vertically. Its horizontal velocity remains unchanged in the ideal model.'
  },
  {
    question: 'Ignoring air resistance, which force acts on a projectile after it has been launched?',
    options: ['Horizontal force', 'Centripetal force', 'Gravitational force', 'No force'],
    correct: 2,
    explanation: 'After launch, gravity is the only force acting on the projectile in the ideal model.'
  },
  {
    question: 'Two projectiles are launched with the same speed at 30° and 60°. They land at the same height. What is true about their horizontal ranges?',
    options: ['The 30° range is greater', 'The 60° range is greater', 'Their ranges are equal', 'Both ranges are zero'],
    correct: 2,
    explanation: 'The complementary angles have the same value of sin(2θ), so their horizontal ranges are equal.'
  },
  {
    question: 'What is the approximate value of gravitational acceleration near Earth’s surface?',
    options: ['4.9 m/s²', '9.81 m/s²', '15 m/s²', '98.1 m/s²'],
    correct: 1,
    explanation: 'Near Earth’s surface, gravitational acceleration is approximately 9.81 m/s².'
  }
];

function App() {
  const [{ page, grade, search = '', subject }, setRoute] = useState(readRoute);
  const session = useAuthSession();
  const [recoveryMode, setRecoveryMode] = useState(false);

  useEffect(() => {
    const restore = () => setRoute(readRoute());
    const handleRecovery = () => {
      setRecoveryMode(true);
      restore();
    };
    window.addEventListener('popstate', restore);
    window.addEventListener('conceptlab-password-recovery', handleRecovery);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('conceptlab-password-recovery', handleRecovery);
    };
  }, []);

  function navigate(nextPage, nextGrade = grade, nextSubject) {
    const url = new URL(window.location.href);
    for (const key of ['class', 'lab', 'account', 'about', 'choose', 'q', 'subject']) url.searchParams.delete(key);
    if (nextGrade) url.searchParams.set('class', nextGrade);
    if (nextPage === 'home' && nextGrade) url.searchParams.set('choose', '1');
    if (nextPage === 'account' || nextPage === 'about') url.searchParams.set(nextPage, '1');
    const lab = labs.find(item => item.id === nextPage && item.grades.includes(nextGrade));
    if (lab) url.searchParams.set('lab', lab.id);
    if (nextSubject || lab) url.searchParams.set('subject', nextSubject ?? lab.subject);
    url.hash = '';
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    setRoute(readRoute());
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const [tool, setTool] = useState('visualize');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [doubt, setDoubt] = useState('');
  const [messages, setMessages] = useState([]);

  function updateSearch(value) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    window.history.replaceState(window.history.state, '', url);
    setRoute(readRoute());
  }

  function openLab(lab, labGrade = grade) {
    if (lab.id === 'projectile-motion') {
      setTool('visualize');
      setQuestionIndex(0);
      setSelectedAnswer(null);
      setAnswered(false);
      setScore(0);
    }
    navigate(lab.id, labGrade);
  }

  function submitAnswer(index) {
    if (answered) return;
    setSelectedAnswer(index);
    setAnswered(true);
    if (index === questions[questionIndex].correct) {
      setScore(s => s + 1);
    }
  }

  function nextQuestion() {
    setQuestionIndex(i => (i + 1) % questions.length);
    setSelectedAnswer(null);
    setAnswered(false);
  }

  function sendDoubt(e) {
    e.preventDefault();
    if (!doubt.trim()) return;

    setMessages(m => [...m, { text: doubt.trim(), role: 'user' }]);
    setDoubt('');
    setMessages(m => [
      ...m,
      { text: 'Your question has been recorded in this interface. The AI doubt-solving service is not connected yet. We will connect it through a secure backend in a later development stage.', role: 'assistant' }
    ]);
  }

  const currentQuestion = questions[questionIndex];
  const searchBar = <TopicSearch query={search} onChange={updateSearch} onOpen={openLab} />;
  const labsForGrade = labs.filter(lab => lab.grades.includes(grade));
  const availableLabs = grade === 11 ? orderClass11Labs(labsForGrade) : labsForGrade;
  const chapterOf = lab => grade === 11 ? lab.class11Chapter ?? lab.chapter : lab.chapter;
  const currentLab = availableLabs.find(lab => lab.id === page);
  const NumberLab = { 'trigonometric-ratios': TrigonometryLab, 'binary-switchboard': BinaryLab }[page];
  const subjects = [...new Set(availableLabs.map(lab => lab.subject))];
  const subjectLabs = availableLabs.filter(lab => lab.subject === (subject ?? currentLab?.subject));
  const topicGroups = new Map();
  for (const lab of subjectLabs) {
    const chapter = chapterOf(lab);
    if (!topicGroups.has(chapter)) topicGroups.set(chapter, []);
    topicGroups.get(chapter).push(lab);
  }
  const nextLab = subjectLabs[subjectLabs.indexOf(currentLab) + 1];
  const backToCatalog = (
    <button className="back-button" onClick={() => navigate('topics', grade, currentLab?.subject)}>← Back to topics</button>
  );

  return (
    <div className="app">
      <nav className="navbar">
        <button className="logo" onClick={() => navigate('home')}>
          <span className="logo-icon">✦</span>
          ConceptLab
        </button>

        <div className="nav-links">
          <button onClick={() => navigate('home')}>Home</button>
          <button onClick={() => navigate(grade ? 'catalog' : 'home')}>Explore</button>
          <button onClick={() => navigate('about')}>About</button>
        </div>

        <div className="nav-actions">
          <button className="back-button" onClick={() => navigate('account')}>
            {session ? 'Account' : 'Sign in'}
          </button>
          <button className="nav-button" onClick={() => navigate(grade ? 'catalog' : 'home')}>
            Explore Labs ↗
          </button>
        </div>
      </nav>

      {page === 'account' && (
  <Account
    session={session}
    recoveryMode={recoveryMode}
    onRecoveryComplete={() => setRecoveryMode(false)}
  />
)}

      {page === 'home' && (
        <ClassPicker classes={classes} selectedClass={grade} onChoose={choice => navigate('catalog', choice)} searching={Boolean(search.trim())}>
          {searchBar}
        </ClassPicker>
      )}

      {page === 'catalog' && (
        <main className="dashboard">
          <button className="back-button" onClick={() => navigate('home')}>← Change class</button>
          <header className="dashboard-heading">
            <h1>Class {grade} subjects</h1>
            <p>Choose a subject to browse its topics.</p>
          </header>
          <div className="topic-grid">
            {subjects.map(name => (
              <button type="button" className="topic-card topic-active" key={name}
                onClick={() => navigate('topics', grade, name)}>
                <h3>{name}</h3>
                <span className="card-arrow">View topics →</span>
              </button>
            ))}
          </div>
        </main>
      )}

      {page === 'topics' && (
        <main className="dashboard">
          <button className="back-button" onClick={() => navigate('catalog')}>← Class {grade} subjects</button>
          <header className="dashboard-heading">
            <span className="tag">CLASS {grade}</span>
            <h1>{subject}</h1>
          </header>
          {[...topicGroups].map(([chapter, topics]) => (
            <section className="ncert-chapter" key={chapter ?? subject}>
              {chapter && <h2>{grade === 11 && topics[0].chapterNumber ? "Chapter " + topics[0].chapterNumber + " · " : ""}{chapter}</h2>}
              <div className="topic-grid">
                {topics.map(lab => (
                  <button type="button" className="topic-card topic-active" key={lab.id} onClick={() => openLab(lab)}>
                    <h3>{lab.name}</h3>
                    <p>{lab.classDescriptions?.[grade] ?? lab.description}</p>
                    <span className="card-arrow">Open lab →</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </main>
      )}

      {currentLab?.model && (
        <main className="lab-page">
          {backToCatalog}
          <NcertLab key={currentLab.id} lab={currentLab} />
          {nextLab && (
            <button type="button" className="back-button ncert-next" onClick={() => openLab(nextLab)}>
              {chapterOf(nextLab) === chapterOf(currentLab) ? 'Next topic' : 'Next chapter'} · {nextLab.name} →
            </button>
          )}
        </main>
      )}

      {NumberLab && (
        <main className="lab-page">
          {backToCatalog}
          <div className="lab-heading"><div>
            <span className="tag">{currentLab.subject.toUpperCase()} / CLASS {grade}</span>
            <h1>{currentLab.name}</h1>
            <p>{currentLab.classDescriptions[grade]}</p>
          </div></div>
          <NumberLab key={grade} grade={grade} />
        </main>
      )}
      {page === 'structure-of-the-atom' && (
        <main className="lab-page chemistry-lab-page">
          {backToCatalog}
          <StructureAtomLab />
        </main>
      )}
      {page === 'states-of-matter' && (
        <main className="lab-page chemistry-lab-page">
          {backToCatalog}
          <ChemistryLab key={grade} grade={grade} />
        </main>
      )}
      {page === 'projectile-motion' && (
        <main className="lab-page">
          {backToCatalog}

          <div className="lab-heading">
            <div>
              <span className="tag">PHYSICS / MECHANICS / INTERACTIVE LAB</span>
              <h1>Projectile Motion</h1>
              <p>Explore how launch angle and velocity change the motion of a projectile.</p>
            </div>
            <span className="live-pill">● INTERACTIVE LAB</span>
          </div>

          <div className="lab-tabs">
            {[
              ['visualize', '◉', 'Visualize'],
              ['experiment', '⌁', 'Experiment'],
              ['practice', '✧', 'Practice'],
              ['doubts', '?', 'Ask a doubt']
            ].map(([id, icon, label]) => (
              <button
                key={id}
                className={`lab-tab ${tool === id ? 'active' : ''}`}
                onClick={() => setTool(id)}
              >
                <span>{icon}</span>{label}
              </button>
            ))}
          </div>

          {tool === 'visualize' && <ProjectileVisualization />}

          {tool === 'experiment' && <ProjectileExperiment />}

          {tool === 'practice' && (
            <section className="practice-panel">
              <div className="practice-header">
                <div>
                  <span className="panel-label">TEST YOUR UNDERSTANDING</span>
                  <h2>Practice arena</h2>
                  <p>Think through each question. Read the explanation after answering.</p>
                </div>
                <div className="score-box"><strong>{score}</strong><span>Correct</span></div>
              </div>

              <div className="question-progress">
                <span>Question {questionIndex + 1} of {questions.length}</span>
                <div><span style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>
              </div>

              <h3 className="question-text">{currentQuestion.question}</h3>
              <div className="answer-grid">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={option}
                    disabled={answered}
                    className={`answer-option ${answered && index === currentQuestion.correct ? 'correct' : ''} ${answered && selectedAnswer === index && index !== currentQuestion.correct ? 'incorrect' : ''}`}
                    onClick={() => submitAnswer(index)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    {option}
                  </button>
                ))}
              </div>

              {answered && (
                <div className={`answer-feedback ${selectedAnswer === currentQuestion.correct ? 'success' : 'error'}`}>
                  <strong>{selectedAnswer === currentQuestion.correct ? 'Correct!' : 'Not quite. Keep learning.'}</strong>
                  <p>{currentQuestion.explanation}</p>
                </div>
              )}

              <button className="hero-button next-button" onClick={nextQuestion}>
                {answered ? 'Next question →' : 'Skip question →'}
              </button>
            </section>
          )}

          {tool === 'doubts' && (
            <section className="doubt-panel">
              <span className="panel-label">YOUR PERSONAL STUDY ASSISTANT</span>
              <h2>What are you stuck on?</h2>
              <p>Ask about a concept, formula, experiment or problem. You can describe exactly where you got confused.</p>

              <div className="doubt-suggestions">
                {['Why is the trajectory parabolic?', 'Explain maximum height', 'Why do 30° and 60° give equal range?'].map(item => (
                  <button key={item} onClick={() => setDoubt(item)}>{item} ↗</button>
                ))}
              </div>

              <div className="chat-window">
                {messages.length === 0 ? (
                  <div className="chat-empty">
                    <span>✧</span>
                    <h3>Your doubt-solving space</h3>
                    <p>Type a question below to get started. The AI service will be connected in a later development stage.</p>
                  </div>
                ) : messages.map((message, index) => (
                  <div key={index} className={`chat-message ${message.role}`}>
                    <span>{message.role === 'user' ? 'You' : 'ConceptLab'}</span>
                    <p>{message.text}</p>
                  </div>
                ))}
              </div>

              <form className="doubt-form" onSubmit={sendDoubt}>
                <textarea value={doubt} onChange={e => setDoubt(e.target.value)} placeholder="Type your doubt here..." rows="3" />
                <button type="submit" disabled={!doubt.trim()}>Send question ↑</button>
              </form>
              <p className="connection-note">AI connection: Not configured yet · Your questions are not sent to an external service.</p>
            </section>
          )}
        </main>
      )}

      {page === 'about' && (
        <main className="about-page">
          <span className="tag">OUR PHILOSOPHY</span>
          <h1>Learning by experiencing.</h1>
          <p>ConceptLab is an interactive space built to help students visualize concepts, experiment with ideas, practice problem-solving and ask questions.</p>
          <button className="hero-button" onClick={() => navigate('home')}>Back to Home →</button>
        </main>
      )}

      <footer>
        <button className="logo" onClick={() => navigate('home')}>
          <span className="logo-icon">✦</span>ConceptLab
        </button>
        <p>Visualize. Experiment. Practice. Understand.</p>
      </footer>
    </div>
  );
}

export default App;
