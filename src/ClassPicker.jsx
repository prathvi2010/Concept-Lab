import InterfaceIcon from './InterfaceIcon';
import TopicSearch from './TopicSearch';
import orbitalArt from './assets/orbital-hero.webp';
import './ClassPicker.css';

export default function ClassPicker({ classes, onChoose, selectedClass, search, onSearch, onOpen }) {
  const searching = Boolean(search.trim());
  const intro = (
    <>
      <div className="class-picker-copy">
        <p className="class-picker-kicker"><InterfaceIcon name="flask" size={16} /> Interactive labs for Classes {classes[0].grade}–{classes.at(-1).grade}</p>
        <h1 id="class-picker-title">See how<br /><em>ideas work.</em></h1>
        <p className="class-picker-description">Explore a concept, change the variables, and see what happens in your own virtual lab.</p>
      </div>
      <div className="class-picker-art" aria-hidden="true">
        <img src={orbitalArt} alt="" width="1200" height="900" fetchPriority="high" />
      </div>
    </>
  );

  return (
    <main className="class-picker" aria-labelledby="class-picker-title">
      <TopicSearch query={search} onChange={onSearch} onOpen={onOpen} intro={intro} />
      {!searching && (
        <section className="class-picker-directory" id="classes" tabIndex={-1} aria-labelledby="class-directory-title">
          <header className="class-picker-directory-heading">
            <span className="directory-icon"><InterfaceIcon name="grid" size={21} /></span>
            <div>
              <h2 id="class-directory-title">Choose your class</h2>
              <p>Browse experiments and simulations by subject.</p>
            </div>
          </header>
          <ul className="class-picker-grid">
            {classes.map(({ grade, summary, labCount }, index) => (
              <li key={grade} style={{ '--entry-index': index }}>
                <button type="button" className="class-picker-choice"
                  aria-current={selectedClass === grade ? 'true' : undefined}
                  onClick={() => onChoose(grade)}>
                  <span className="class-picker-number" aria-hidden="true">{grade}</span>
                  <span className="class-picker-name">Class {grade}</span>
                  <span className="class-picker-summary">{summary}</span>
                  <span className="class-picker-meta">
                    <span>{labCount} {labCount === 1 ? 'lab' : 'labs'}{selectedClass === grade ? ' · Selected' : ''}</span>
                    <span className="class-picker-arrow"><InterfaceIcon name="arrow" size={17} /></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
