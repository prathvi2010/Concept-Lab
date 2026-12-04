import { useContext } from 'react';
import { StudyTutorContext } from './studyTutorContext';

export default function StudyTutorButton({ mode, children }) {
  const openTutor = useContext(StudyTutorContext);
  return <button type="button" className="hero-button" onClick={() => openTutor(mode)}>{children}</button>;
}
