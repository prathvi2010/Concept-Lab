import ClassPicker from './ClassPicker';
import ProjectileTrial from './ProjectileTrial';
import { classes, labs } from './labCatalog';
import { readProjectileTrial } from './lessonProgress';

const featuredSubjects = [
  { name: 'Physics', key: 'physics', description: 'Experiment with motion, forces and light.', lessons: ['projectile-motion', 'class-11-head-to-tail-vector-addition'] },
  { name: 'Mathematics', key: 'maths', description: 'Explore patterns, graphs and relationships.', lessons: ['trigonometric-ratios', 'class-11-sets-and-venn-regions'] },
  { name: 'Chemistry', key: 'chemistry', description: 'Investigate matter, atoms and bonds.', lessons: ['states-of-matter', 'structure-of-the-atom'] },
];

function SubjectDiagram({ subject }) {
  return (
    <svg className="subject-diagram" viewBox="0 0 120 68" aria-hidden="true">
      {subject === 'physics' && <>
        <path className="subject-guide" d="M8 34H112M30 9V59M60 9V59M90 9V59" />
        <path d="M8 34C17 34 20 13 34 13S50 55 65 55 81 13 95 13c9 0 14 14 17 21" />
        <circle cx="34" cy="13" r="3" /><circle cx="65" cy="55" r="3" />
      </>}
      {subject === 'maths' && <>
        <path className="subject-guide" d="M10 42H110M60 6V63M22 10V60M98 10V60M10 56H110" />
        <path d="M20 10Q60 102 100 10" />
        <circle cx="60" cy="56" r="3" /><circle cx="38.5" cy="42" r="3" /><circle cx="81.5" cy="42" r="3" />
      </>}
      {subject === 'chemistry' && <>
        <path className="subject-guide" d="M18 17H102M18 51H102M28 9V61M92 9V61" />
        <path d="m35 18 25 26 25-26" />
        <circle cx="34" cy="17" r="9" /><circle cx="86" cy="17" r="9" /><circle cx="60" cy="46" r="14" />
        <g className="subject-symbols"><text x="34" y="20">H</text><text x="86" y="20">H</text><text x="60" y="50">O</text></g>
      </>}
    </svg>
  );
}

export function RouteLink({ onFollow, ...props }) {
  return <a {...props} onClick={event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onFollow();
  }} />;
}

export default function NotebookHome({ grade, search, searchBar, userId, openLab, navigate }) {
  const projectile = labs.find(lab => lab.id === 'projectile-motion');
  const savedTrial = readProjectileTrial(userId);

  return (
    <main className="notebook-home notebook-width" id="main-content">
      <section className="notebook-hero" aria-labelledby="home-question">
        <div className="notebook-intro">
          <p className="notebook-kicker"><span /> Mini experiment</p>
          <h1 id="home-question">Which angle sends the ball <em>farthest?</em></h1>
          <p className="notebook-lead">Make a prediction, change the angle, and launch. Then try another angle and compare the two paths.</p>
          <p className="notebook-conditions">Level ground <span aria-hidden="true">·</span> No air resistance</p>
        </div>
        <ProjectileTrial />
        <RouteLink className="notebook-button notebook-outline" href="?class=11&lab=projectile-motion" onFollow={() => openLab(projectile, 11)}>Open full lesson</RouteLink>
      </section>

      {savedTrial && <section className="notebook-resume" aria-labelledby="continue-title">
        <div><h2 id="continue-title">Continue learning</h2><p>Projectile Motion · Class 11</p></div>
        <RouteLink className="notebook-button notebook-outline" href="?class=11&lab=projectile-motion" onFollow={() => openLab(projectile, 11)}>Resume lesson</RouteLink>
      </section>}

      <section className="notebook-explore" id="explore-lessons" aria-labelledby="explore-title">
        <div className="notebook-section-head">
          <div><h2 id="explore-title" tabIndex="-1">Explore lessons</h2><p>Interactive lessons for Classes 9–12.</p></div>
          <a href="#browse-by-class">Browse by class</a>
        </div>
        <div className="notebook-subjects">
          {featuredSubjects.map(({ name, key, description, lessons }) => {
            const catalog = labs.filter(lab => lab.subject === name && lab.grades.some(item => item >= 9 && item <= 12));
            const availableGrades = classes.filter(({ grade }) => grade >= 9 && grade <= 12 && catalog.some(lab => lab.grades.includes(grade)));
            return (
              <article className={`notebook-subject subject-${key}`} key={key}>
                <div className="subject-card-head">
                  <div><h3>{name === 'Mathematics' ? 'Maths' : name}</h3><p>{catalog.length} {catalog.length === 1 ? 'lesson' : 'lessons'}</p></div>
                  <SubjectDiagram subject={key} />
                </div>
                <p>{description}</p>
                <ul className="subject-lessons">
                  {lessons.map(id => {
                    const lab = catalog.find(item => item.id === id);
                    if (!lab) return null;
                    const lessonGrade = lab.grades.includes(grade) && grade >= 9 ? grade : lab.grades.find(item => item >= 9);
                    return <li key={id}>
                      <RouteLink href={`?class=${lessonGrade}&lab=${id}`} onFollow={() => openLab(lab, lessonGrade)}>
                        <span>{lab.name}</span><small>Class {lessonGrade}</small>
                      </RouteLink>
                    </li>;
                  })}
                </ul>
                <div className="subject-grades" aria-label={`Browse ${name} by class`}>
                  {availableGrades.map(({ grade }) => (
                    <RouteLink key={grade} href={`?class=${grade}&subject=${name}`}
                      aria-label={`Browse Class ${grade} ${name}`} onFollow={() => navigate('topics', grade, name)}>Class {grade}</RouteLink>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <ClassPicker classes={classes} selectedClass={grade}
        onChoose={choice => navigate('catalog', choice)} searching={Boolean(search.trim())}>
        {searchBar}
      </ClassPicker>
    </main>
  );
}
