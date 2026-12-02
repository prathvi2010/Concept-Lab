import './ClassPicker.css';

export default function ClassPicker({ classes, onChoose, selectedClass, children, searching }) {
  return (
    <section className="class-picker" id="browse-by-class" aria-labelledby="class-picker-title">
      <header className="class-picker-intro">
        <div>
          <h2 id="class-picker-title" tabIndex="-1">Browse by class</h2>
          <p>Pick a class to browse its labs, or search for a topic across all classes.</p>
        </div>
      </header>
      {children}
      {!searching && <ul className="class-picker-grid" aria-label="Available classes">
        {classes.map(({ grade, summary, labCount }) => (
          <li key={grade}>
            <button
              type="button"
              className="class-picker-choice"
              aria-current={selectedClass === grade ? 'true' : undefined}
              onClick={() => onChoose(grade)}
            >
              <span className="class-picker-name">Class {grade}</span>
              <span className="class-picker-summary">{summary}</span>
              <span className="class-picker-meta">
                <span>{labCount} {labCount === 1 ? 'lab' : 'labs'}{selectedClass === grade ? ' · Selected' : ''}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>}
    </section>
  );
}
