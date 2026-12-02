import { lazy, Suspense, useEffect, useState } from 'react';
import './App.css';
import ProjectileLesson from './ProjectileLesson';
import NotebookHome, { RouteLink } from './NotebookHome';
import ChemistryLab from "./ChemistryLab";
import StructureAtomLab from "./StructureAtomLab";
import Account from './Account';
import TopicSearch from './TopicSearch';
import { classes, labs, orderClass11Labs } from './labCatalog';
import TrigonometryLab from './TrigonometryLab';
import BinaryLab from './BinaryLab';
import { useAuthSession } from './useAuthSession';
import './Notebook.css';

const NcertLab = lazy(() => import('./NcertLab'));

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

  function navigate(nextPage, nextGrade = grade, nextSubject, section = '') {
    const url = new URL(window.location.href);
    for (const key of ['class', 'lab', 'account', 'about', 'choose', 'q', 'subject']) url.searchParams.delete(key);
    if (nextGrade) url.searchParams.set('class', nextGrade);
    if (nextPage === 'home' && nextGrade) url.searchParams.set('choose', '1');
    if (nextPage === 'account' || nextPage === 'about') url.searchParams.set(nextPage, '1');
    const lab = labs.find(item => item.id === nextPage && item.grades.includes(nextGrade));
    if (lab) url.searchParams.set('lab', lab.id);
    if (nextSubject || lab) url.searchParams.set('subject', nextSubject ?? lab.subject);
    url.hash = section;
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    setRoute(readRoute());
    requestAnimationFrame(() => {
      const target = section ? document.getElementById(section) : document.querySelector('main');
      if (section) target?.scrollIntoView({ behavior: 'instant' });
      else window.scrollTo({ top: 0, behavior: 'instant' });
      const heading = target?.querySelector('h1, h2');
      heading?.setAttribute('tabindex', '-1');
      heading?.focus({ preventScroll: true });
    });
  }

  function updateSearch(value) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    window.history.replaceState(window.history.state, '', url);
    setRoute(readRoute());
  }

  function openLab(lab, labGrade = grade) {
    navigate(lab.id, labGrade);
  }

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
    <button className="back-button" onClick={() => navigate('topics', grade, currentLab?.subject)}>Back to topics</button>
  );

  return (
    <div className={`app notebook-app${currentLab && page !== 'projectile-motion' ? ' classic-lab' : ''}`}>
      <header className="notebook-header">
        <nav className="notebook-nav notebook-width" aria-label="Main navigation">
          <RouteLink className="notebook-wordmark" href="/" onFollow={() => navigate('home', null)}>
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path d="M8 22c4.3-9.6 8.7-10.7 16-5.5M8 24h16M11 9v15" fill="none" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="18" cy="14.8" r="2.4" fill="#fff" />
            </svg>
            <span>ConceptLab</span>
          </RouteLink>
          <RouteLink className="notebook-nav-link" href="/#explore-lessons"
            onFollow={() => navigate('home', grade, undefined, 'explore-lessons')}>Explore Lessons</RouteLink>
          <RouteLink className="notebook-button notebook-outline notebook-sign-in" href="?account"
            onFollow={() => navigate('account')}>
            {session ? 'Account' : 'Sign in'}
          </RouteLink>
        </nav>
      </header>

      {page === 'account' && (
        <Account session={session} recoveryMode={recoveryMode}
          onRecoveryComplete={() => setRecoveryMode(false)} />
      )}

      {page === 'home' && (
        <NotebookHome grade={grade} search={search} searchBar={searchBar} userId={session?.user.id}
          openLab={openLab} navigate={navigate} />
      )}

      {page === 'catalog' && (
        <main className="dashboard">
          <button className="back-button" onClick={() => navigate('home', grade, undefined, 'browse-by-class')}>Change class</button>
          <header className="dashboard-heading">
            <h1>Class {grade} subjects</h1>
            <p>Choose a subject to browse its topics.</p>
          </header>
          <div className="topic-grid">
            {subjects.map(name => (
              <button type="button" className="topic-card topic-active" key={name}
                onClick={() => navigate('topics', grade, name)}>
                <h3>{name}</h3>
                <span className="card-arrow">View topics</span>
              </button>
            ))}
          </div>
        </main>
      )}

      {page === 'topics' && (
        <main className="dashboard">
          <button className="back-button" onClick={() => navigate('catalog')}>Class {grade} subjects</button>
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
                    <span className="card-arrow">Open lab</span>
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
          <Suspense fallback={<p role="status">Loading lesson…</p>}>
            <NcertLab key={currentLab.id} lab={currentLab} />
          </Suspense>
          {nextLab && (
            <button type="button" className="back-button ncert-next" onClick={() => openLab(nextLab)}>
              {chapterOf(nextLab) === chapterOf(currentLab) ? 'Next topic' : 'Next chapter'} · {nextLab.name}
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
        <ProjectileLesson key={session?.user.id ?? 'guest'} lab={currentLab} questions={questions}
          backToCatalog={backToCatalog} userId={session?.user.id} />
      )}

      {page === 'about' && (
        <main className="about-page">
          <span className="tag">OUR PHILOSOPHY</span>
          <h1>Learning by experiencing.</h1>
          <p>ConceptLab is an interactive space built to help students visualize concepts, experiment with ideas, practice problem-solving and ask questions.</p>
          <button className="hero-button" onClick={() => navigate('home')}>Back to home</button>
        </main>
      )}

      <footer className="notebook-footer">
        <div className="notebook-width">
          <RouteLink className="notebook-footer-brand" href="/" onFollow={() => navigate('home', null)}>ConceptLab</RouteLink>
          <RouteLink href="?about=1" onFollow={() => navigate('about')}>About</RouteLink>
        </div>
      </footer>
    </div>
  );
}

export default App;
