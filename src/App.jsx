
import { useState } from 'react';
import './App.css';
import ProjectileExperiment from "./ProjectileExperiment";
import ProjectileVisualization from "./ProjectileVisualization";
import ChemistryLab from "./ChemistryLab";
import StructureAtomLab from "./StructureAtomLab";

const subjects = [
  { name: 'Physics', icon: '⚛', description: 'Explore the laws of motion, energy, electricity and the universe.', topics: 4 },
  { name: 'Chemistry', icon: '🧪', description: 'Explore atoms, molecules, reactions and materials.', topics: 4 },
  { name: 'Mathematics', icon: '∑', description: 'Visualize mathematical ideas and solve challenging problems.', topics: 4 },
  { name: 'Technology', icon: '⌘', description: 'Explore computing, electronics and emerging technology.', topics: 4 }
];

const physicsTopics = [
  { name: 'Mechanics', description: 'Motion, forces, energy and momentum.', icon: '◉', active: true },
  { name: 'Waves & Sound', description: 'Vibrations, wave motion and sound.', icon: '〰' },
  { name: 'Optics', description: 'Light, mirrors, lenses and refraction.', icon: '✧' },
  { name: 'Electricity', description: 'Electric charges, circuits and magnetism.', icon: 'ϟ' }
];

const chemistryTopics = [
  { name: 'Structure of the Atom', description: 'Build the foundations: subatomic particles, atomic models, isotopes and ions.', icon: 'Z', active: true },
  { name: 'States of Matter', description: 'Heat water and observe how particle motion changes between solid, liquid and gas.', icon: 'H2O', active: true },
  { name: 'Chemical Reactions', description: 'See how substances change into new substances.', icon: 'Rx', active: false },
  { name: 'Acids & Bases', description: 'Explore the properties of acids, bases and indicators.', icon: 'pH', active: false }
];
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
  const [page, setPage] = useState('home');
  const [subject, setSubject] = useState('Physics');
  const [tool, setTool] = useState('visualize');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [doubt, setDoubt] = useState('');
  const [messages, setMessages] = useState([]);

  function openSubject(name) {
    setSubject(name);
    setPage('subject');
  }

  function openLab() {
    setPage('lab');
    setTool('visualize');
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setScore(0);
  }
  function openChemistryLab() {
    setPage('chemistry-lab');
  }
  function openStructureAtomLab() {
    setPage('structure-atom-lab');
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

  return (
    <div className="app">
      <nav className="navbar">
        <button className="logo" onClick={() => setPage('home')}>
          <span className="logo-icon">✦</span>
          ConceptLab
        </button>

        <div className="nav-links">
          <button onClick={() => setPage('home')}>Home</button>
          <button onClick={() => setPage('subject')}>Explore</button>
          <button onClick={() => setPage('about')}>About</button>
        </div>

        <button className="nav-button" onClick={() => openSubject('Physics')}>
          Explore Labs ↗
        </button>
      </nav>

      {page === 'home' && (
        <main>
          <section className="hero">
            <div className="hero-content">
              <span className="tag">A NEW WAY TO EXPLORE SCIENCE</span>
              <h1>
                Don't just learn.
                <br />
                <span>Experiment.</span>
              </h1>
              <p>
                Turn complex concepts into interactive experiences.
                Visualize ideas, run experiments, solve problems and
                explore the science behind everything.
              </p>
              <button className="hero-button" onClick={() => openSubject('Physics')}>
                Explore ConceptLab <span>→</span>
              </button>
              <div className="hero-note">✦ Curiosity meets experimentation.</div>
            </div>

            <div className="hero-visual">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="planet">✦</div>
              <div className="floating-card card-one">⚛ Physics</div>
              <div className="floating-card card-two">∑ Mathematics</div>
              <div className="floating-card card-three">⌘ Technology</div>
              <div className="floating-card card-four">🧪 Chemistry</div>
            </div>
          </section>

          <section className="explore">
            <div className="section-heading">
              <span className="tag">START EXPLORING</span>
              <h2>Choose your playground.</h2>
              <p>Pick a subject and discover its interactive labs.</p>
            </div>
            <div className="subject-grid">
              {subjects.map((item, index) => (
                <button className="subject-card" key={item.name} onClick={() => openSubject(item.name)}>
                  <span className="subject-icon">{item.icon}</span>
                  <span className="subject-label">
                    0{index + 1} / {item.name.toUpperCase()}
                  </span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <span className="card-arrow">Explore labs →</span>
                </button>
              ))}
            </div>
          </section>
        </main>
      )}

      {page === 'subject' && (
        <main className="dashboard">
          <button className="back-button" onClick={() => setPage('home')}>← Back home</button>

          <div className="dashboard-heading">
            <span className="tag">INTERACTIVE PLAYGROUND</span>
            <h1>{subject}</h1>
            <p>Choose an area to explore through visualizations, experiments and challenges.</p>
          </div>

          {subject === 'Physics' ? (
            <>
              <div className="dashboard-subheading">
                <h2>Physics labs</h2>
                <span>Explore a topic</span>
              </div>

              <div className="topic-grid">
                {physicsTopics.map((topic, index) => (
                  <button
                    className={`topic-card ${topic.active ? 'topic-active' : ''}`}
                    key={topic.name}
                    onClick={() => topic.active && openLab()}
                    disabled={!topic.active}
                  >
                    <span className="topic-icon">{topic.icon}</span>
                    <span className="topic-number">0{index + 1} / PHYSICS</span>
                    <h3>{topic.name}</h3>
                    <p>{topic.description}</p>
                    <div className="topic-footer">
                      <span>{topic.active ? 'Interactive lab' : 'Coming soon'}</span>
                      <span>{topic.active ? 'Open lab →' : 'In development'}</span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : subject === 'Chemistry' ? (
            <>
              <div className="dashboard-subheading">
                <h2>Chemistry labs</h2>
                <span>Start with the fundamentals</span>
              </div>

              <div className="topic-grid">
                {chemistryTopics.map((topic, index) => (
                  <button
                    className={`topic-card ${topic.active ? 'topic-active' : ''}`}
                    key={topic.name}
                    onClick={() => { if (!topic.active) return; topic.name === 'Structure of the Atom' ? openStructureAtomLab() : openChemistryLab(); }}
                    disabled={!topic.active}
                  >
                    <span className="topic-icon">{topic.icon}</span>
                    <span className="topic-number">0{index + 1} / CHEMISTRY</span>
                    <h3>{topic.name}</h3>
                    <p>{topic.description}</p>
                    <div className="topic-footer">
                      <span>{topic.active ? 'Interactive lab' : 'Coming soon'}</span>
                      <span>{topic.active ? 'Open lab' : 'In development'}</span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="coming-soon">
              <span className="coming-icon">{subjects.find(s => s.name === subject)?.icon}</span>
              <h2>{subject} labs are coming soon.</h2>
              <p>Physics and Chemistry are available now. Mathematics and Technology labs will be added as we build their experiences.</p>
              <button className="hero-button" onClick={() => openSubject('Physics')}>Explore Physics →</button>
            </div>
          )}
        </main>
      )}

      {page === 'structure-atom-lab' && (
        <main className="lab-page chemistry-lab-page">
          <button className="back-button" onClick={() => setPage('subject')}>Back to Chemistry labs</button>
          <StructureAtomLab />
        </main>
      )}
      {page === 'chemistry-lab' && (
        <main className="lab-page chemistry-lab-page">
          <button className="back-button" onClick={() => setPage('subject')}>Back to Chemistry labs</button>
          <ChemistryLab />
        </main>
      )}
      {page === 'lab' && (
        <main className="lab-page">
          <button className="back-button" onClick={() => setPage('subject')}>← Back to Physics labs</button>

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
          <button className="hero-button" onClick={() => setPage('home')}>Back to Home →</button>
        </main>
      )}

      <footer>
        <button className="logo" onClick={() => setPage('home')}>
          <span className="logo-icon">✦</span>ConceptLab
        </button>
        <p>Visualize. Experiment. Practice. Understand.</p>
      </footer>
    </div>
  );
}

export default App;
