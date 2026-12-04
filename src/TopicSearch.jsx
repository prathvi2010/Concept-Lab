import { useRef } from 'react';
import { labs } from './labCatalog';
import InterfaceIcon from './InterfaceIcon';
import './TopicSearch.css';

function words(text) {
  return text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

function findLabs(query) {
  const terms = words(query);
  if (!terms.length) return [];
  return labs.flatMap(lab => {
    const common = [lab.name, lab.subject, lab.description, lab.topics, lab.icon].join(' ');
    const grades = lab.grades.filter(grade => {
      const vocabulary = words(common + ' ' + (lab.classDescriptions?.[grade] ?? ''));
      return terms.every(term => vocabulary.some(word => word.startsWith(term)));
    });
    return grades.length ? [{ ...lab, grades }] : [];
  });
}

export default function TopicSearch({ query, onChange, onOpen, intro }) {
  const input = useRef(null);
  const searching = Boolean(query.trim());
  const matches = searching ? findLabs(query) : [];

  function clear() {
    onChange('');
    input.current.focus();
  }

  return (
    <section className="topic-search" role="search" aria-label="Search all labs">
      <header className="class-picker-intro">
        {intro}
        <div className="topic-search-box">
          <label className="topic-search-label" htmlFor="topic-query">Search topics</label>
          <div className="topic-search-field">
            <InterfaceIcon name="search" />
            <input ref={input} id="topic-query" type="search" value={query}
              placeholder="Try orbitals, sine, or states of matter" onChange={e => onChange(e.target.value)} />
            {query && <button type="button" className="topic-search-clear" onClick={clear}>Clear</button>}
          </div>
        </div>
      </header>
      <p className="topic-search-feedback" role="status">
        {searching && (matches.length ? `${matches.length} matching ${matches.length === 1 ? 'lab' : 'labs'}. Choose a class to open a lab.` : 'No matching labs. Try a broader topic or a subject like Chemistry.')}
      </p>
      {matches.length > 0 && <ul className="topic-search-results">
        {matches.map(lab => <li key={lab.id} className="topic-search-result" data-subject={lab.subject}>
          <small className="topic-search-subject">{lab.subject}</small>
          <h2>{lab.name}</h2>
          <p className="topic-search-description">{lab.description}</p>
          <div className="topic-search-classes">
            {lab.grades.map(grade => <a key={grade} href={`?class=${grade}&lab=${lab.id}`}
              aria-label={`Open ${lab.name} for Class ${grade}`}
              onClick={event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onOpen(lab, grade);
              }}>Class {grade} <InterfaceIcon name="arrow" size={15} /></a>)}
          </div>
        </li>)}
      </ul>}
    </section>
  );
}
