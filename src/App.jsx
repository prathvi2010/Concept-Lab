
import { useEffect, useRef, useState } from 'react';
import './App.css';
import ProjectileExperiment from "./ProjectileExperiment";
import ProjectileVisualization from "./ProjectileVisualization";
import ChemistryLab from "./ChemistryLab";
import StructureAtomLab from "./StructureAtomLab";
import StudyTutor from './StudyTutor';
import Account, { AccountPanel } from './Account';
import { saveLabReturn, takeLabReturn } from './labReturn';
import ClassPicker from './ClassPicker';
import InterfaceIcon from './InterfaceIcon';
import { classes, labs, orderClass11Labs } from './labCatalog';
import TrigonometryLab from './TrigonometryLab';
import BinaryLab from './BinaryLab';
import NcertLab from './NcertLab';
import { useAuthSession } from './useAuthSession';
import './Interface.css';

const subjectIcons = {
  Biology: 'leaf',
  Chemistry: 'flask',
  'Computer Science': 'chip',
  'Informatics Practices': 'chip',
  Mathematics: 'math',
  Physics: 'pulse',
  Technology: 'chip',
};

function readRoute() {
  const query = new URLSearchParams(window.location.search);
  const grade = classes.find(item => String(item.grade) === query.get('class'))?.grade;
  if (query.has('account')) return { page: 'account', grade };
  if (query.has('about')) return { page: 'about', grade };
  const search = query.get('q') ?? '';
  if (!grade || query.has('choose')) return { page: 'home', grade, search, browse: !search.trim() && window.location.hash === '#classes' };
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

function LabSignIn({ lab, onDismiss }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return <dialog className="lab-sign-in-dialog" ref={dialog} aria-labelledby="lab-sign-in-heading"
    onCancel={event => { event.preventDefault(); onDismiss(); }}>
    <button type="button" className="lab-sign-in-close" aria-label="Close sign-in prompt" onClick={onDismiss}>×</button>
    <AccountPanel lab={lab} titleId="lab-sign-in-heading" />
  </dialog>;
}

function App() {
  const [{ page, grade, search = '', subject, browse }, setRoute] = useState(readRoute);
  const { user, recovering, finishRecovery } = useAuthSession();
  const routeView = useRef(null);
  const routeKey = [page, grade, subject].join('/');
  const previousRoute = useRef(routeKey);

  useEffect(() => {
    if (browse) {
      const directory = document.getElementById('classes');
      directory.focus({ preventScroll: true });
      directory.scrollIntoView();
    } else if (previousRoute.current !== routeKey) {
      routeView.current.focus({ preventScroll: true });
    }
    previousRoute.current = routeKey;
  }, [routeKey, browse]);

  useEffect(() => {
    const restore = () => setRoute(readRoute());
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  useEffect(() => {
    if (recovering) {
      saveLabReturn(null);
      return;
    }
    if (page !== 'account' || !user) return;
    const pending = takeLabReturn();
    const lab = labs.find(item => item.id === pending?.id && item.grades.includes(pending.grade));
    if (!lab) return;
    const url = new URL('/', window.location.origin);
    url.searchParams.set('class', pending.grade);
    url.searchParams.set('lab', lab.id);
    url.searchParams.set('subject', lab.subject);
    window.history.replaceState(null, '', url);
    window.dispatchEvent(new Event('popstate'));
  }, [page, user, recovering]);

  function navigate(nextPage, nextGrade = grade, nextSubject, anchor = '') {
    const url = new URL(window.location.href);
    for (const key of ['class', 'lab', 'account', 'about', 'choose', 'q', 'subject']) url.searchParams.delete(key);
    if (nextGrade) url.searchParams.set('class', nextGrade);
    if (nextPage === 'home' && nextGrade) url.searchParams.set('choose', '1');
    if (nextPage === 'account') saveLabReturn(null);
    if (nextPage === 'account' || nextPage === 'about') url.searchParams.set(nextPage, '1');
    const lab = labs.find(item => item.id === nextPage && item.grades.includes(nextGrade));
    if (lab) url.searchParams.set('lab', lab.id);
    if (nextSubject || lab) url.searchParams.set('subject', nextSubject ?? lab.subject);
    url.hash = anchor;
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    setRoute(readRoute());
    if (!anchor) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const [tool, setTool] = useState('visualize');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);

  function updateSearch(value) {
    const url = new URL(window.location.href);
    url.hash = '';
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



  const currentQuestion = questions[questionIndex];
  const labsForGrade = labs.filter(lab => lab.grades.includes(grade));
  const availableLabs = grade === 11 ? orderClass11Labs(labsForGrade) : labsForGrade;
  const chapterOf = lab => grade === 11 ? lab.class11Chapter ?? lab.chapter : lab.chapter;
  const currentLab = availableLabs.find(lab => lab.id === page);
  const NumberLab = { 'trigonometric-ratios': TrigonometryLab, 'binary-switchboard': BinaryLab }[page];
  const subjects = new Map();
  for (const lab of availableLabs) subjects.set(lab.subject, (subjects.get(lab.subject) ?? 0) + 1);
  const subjectLabs = availableLabs.filter(lab => lab.subject === (subject ?? currentLab?.subject));
  const topicGroups = new Map();
  for (const lab of subjectLabs) {
    const chapter = chapterOf(lab);
    if (!topicGroups.has(chapter)) topicGroups.set(chapter, []);
    topicGroups.get(chapter).push(lab);
  }
  const nextLab = subjectLabs[subjectLabs.indexOf(currentLab) + 1];
  const backToCatalog = (
    <button className="back-button route-back" onClick={() => navigate('topics', grade, currentLab?.subject)}>
      <InterfaceIcon name="back" size={17} /> Back to topics
    </button>
  );

  const exploring = page !== 'about' && page !== 'account' && (page !== 'home' || browse);

  function explore() {
    if (grade && !browse) {
      navigate('catalog');
    } else if (browse) {
      document.getElementById('classes').scrollIntoView();
    } else {
      navigate('home', grade, undefined, 'classes');
    }
  }

  return (
    <div className="app">
      <header className="site-header">
        <nav className="navbar" aria-label="Main navigation">
          <button className="logo" onClick={() => navigate('home')}>
            <span className="logo-icon" aria-hidden="true">✦</span> ConceptLab
          </button>
          <div className="nav-links">
            <button aria-current={page === 'home' && !browse ? 'page' : undefined} onClick={() => navigate('home')}>Home</button>
            <button aria-current={exploring ? (page === 'catalog' ? 'page' : 'location') : undefined} onClick={explore}>Explore labs</button>
            <button aria-current={page === 'about' ? 'page' : undefined} onClick={() => navigate('about')}>About</button>
          </div>
          <button className="nav-account" aria-current={page === 'account' ? 'page' : undefined} onClick={() => navigate('account')}>
            <InterfaceIcon name="user" size={17} /> {user ? 'Account' : 'Sign in'}
          </button>
        </nav>
      </header>

      <div className="route-view" key={routeKey} ref={routeView} tabIndex={-1}>
        {page === 'account' && (
          <Account user={user} recovering={recovering} onRecoveryComplete={finishRecovery} onExplore={explore} />
        )}

        {page === 'home' && (
          <ClassPicker classes={classes} selectedClass={grade} onChoose={choice => navigate('catalog', choice)}
            search={search} onSearch={updateSearch} onOpen={openLab} />
        )}

        {page === 'catalog' && (
          <main className="dashboard">
            <button className="back-button route-back" onClick={() => navigate('home')}>
              <InterfaceIcon name="back" size={17} /> Change class
            </button>
            <header className="dashboard-heading">
              <span className="tag">Class {grade}</span>
              <h1>Choose a subject</h1>
              <p>Browse topics and open a lab to start experimenting.</p>
            </header>
            <div className="topic-grid subject-cards">
              {[...subjects].map(([name, count], index) => (
                <button type="button" className="topic-card topic-active" key={name}
                  data-subject={name} style={{ '--entry-index': index }} onClick={() => navigate('topics', grade, name)}>
                  <span className="topic-badge"><InterfaceIcon name={subjectIcons[name] ?? 'book'} size={22} /></span>
                  <span className="topic-title">{name}</span>
                  <span className="topic-card-end">
                    {count} {count === 1 ? 'lab' : 'labs'} <InterfaceIcon name="arrow" size={19} />
                  </span>
                </button>
              ))}
            </div>
          </main>
        )}

        {page === 'topics' && (
          <main className="dashboard">
            <button className="back-button route-back" onClick={() => navigate('catalog')}>
              <InterfaceIcon name="back" size={17} /> Class {grade} subjects
            </button>
            <header className="dashboard-heading" data-subject={subject}>
              <span className="tag">Class {grade}</span>
              <h1>{subject}</h1>
              <p>{subjectLabs.length} {subjectLabs.length === 1 ? 'lab' : 'labs'} to explore</p>
            </header>
            {[...topicGroups].map(([chapter, topics]) => (
              <section className="ncert-chapter" key={chapter ?? subject}>
                {chapter && <h2>{grade === 11 && topics[0].chapterNumber ? "Chapter " + topics[0].chapterNumber + " · " : ""}{chapter}</h2>}
                <div className="topic-grid">
                  {topics.map((lab, index) => (
                    <button type="button" className="topic-card topic-active" key={lab.id}
                      data-subject={lab.subject} style={{ '--entry-index': Math.min(index, 5) }} onClick={() => openLab(lab)}>
                      <span className="topic-badge"><InterfaceIcon name={subjectIcons[lab.subject] ?? 'book'} size={20} /></span>
                      <span className="topic-title">{lab.name}</span>
                      <span className="topic-description">{lab.classDescriptions?.[grade] ?? lab.description}</span>
                      <span className="topic-card-end">Open lab <InterfaceIcon name="arrow" size={19} /></span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </main>
        )}

        {currentLab && (!user || recovering) && (
          <main className="lab-page lab-locked">
            {backToCatalog}
            <h1>{currentLab.name}</h1>
            <p>Sign in to use this lab.</p>
            {user === undefined ? <p role="status">Checking your sign-in…</p> : !recovering && (
              <LabSignIn lab={{ id: currentLab.id, name: currentLab.name, grade }}
                onDismiss={() => navigate('topics', grade, currentLab.subject)} />
            )}
            {recovering && <button className="hero-button" onClick={() => navigate('account')}>Finish password reset</button>}
          </main>
        )}

        {currentLab && user && !recovering && (
        <StudyTutor key={user.id + ':' + grade + ':' + currentLab.id} lab={currentLab} grade={grade}>
        {currentLab.model && (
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
                <span className="tag">PHYSICS / MECHANICS</span>
                <h1>Projectile Motion</h1>
                <p>Explore how launch angle and velocity change the motion of a projectile.</p>
              </div>
            </div>

            <div className="lab-tabs">
              {[
                ['visualize', '◉', 'Visualize'],
                ['experiment', '⌁', 'Experiment'],
                ['practice', '✧', 'Practice']
              ].map(([id, icon, label]) => (
                <button
                  key={id}
                  className={`lab-tab ${tool === id ? 'active' : ''}`}
                  aria-pressed={tool === id}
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

          </main>
        )}

        </StudyTutor>
        )}

        {page === 'about' && (
          <main className="about-page">
            <span className="tag">OUR PHILOSOPHY</span>
            <h1>Learning by experiencing.</h1>
            <p>ConceptLab is an interactive space built to help students visualize concepts, experiment with ideas, practice problem-solving and ask questions.</p>
            <button className="hero-button" onClick={() => navigate('home')}>Back to Home →</button>
          </main>
        )}
      </div>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <button className="logo" onClick={() => navigate('home')}>
            <span className="logo-icon" aria-hidden="true">✦</span> ConceptLab
          </button>
          <button className="footer-link" onClick={() => navigate('about')}>About ConceptLab</button>
        </div>
      </footer>
    </div>
  );
}

export default App;
