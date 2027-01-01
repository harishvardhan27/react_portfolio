import { useEffect, useRef, useState } from 'react';
import { CloseIcon } from './ui';

/*
  In-page resume preview. Anything can open it with openResume(event).
  Phones don't render PDFs inside a page, so there it opens the PDF in a new tab.
*/

const PDF = '/resume.pdf';
const FILE = 'Harish_Vardhan_Resume.pdf';

const inlinePdfWorks = () =>
  window.matchMedia('(min-width: 768px) and (hover: hover)').matches;

export function openResume(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (!inlinePdfWorks()) {
    window.open(PDF, '_blank', 'noopener');
    return;
  }
  window.dispatchEvent(new Event('open-resume'));
}

export default function ResumeViewer() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('open-resume', onOpen);
    return () => window.removeEventListener('open-resume', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    lastFocus.current = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => closeRef.current && closeRef.current.focus());
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      setLoaded(false);
      if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="resume" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="resume__panel" role="dialog" aria-modal="true" aria-labelledby="resume-title">
        <div className="resume__bar">
          <h2 id="resume-title" className="resume__title">Resume</h2>
          <div className="resume__actions">
            <a className="btn btn--sm btn--outline" href={PDF} target="_blank" rel="noopener noreferrer">Open in new tab</a>
            <a className="btn btn--sm btn--ink" href={PDF} download={FILE}>Download</a>
            <button ref={closeRef} type="button" className="resume__close" onClick={() => setOpen(false)} aria-label="Close resume">
              <CloseIcon />
            </button>
          </div>
        </div>
        <div className={`resume__doc ${loaded ? 'is-loaded' : ''}`}>
          {!loaded && <p className="resume__loading">Loading resume</p>}
          <iframe title="Harish Vardhan's resume" src={`${PDF}#view=FitH`} onLoad={() => setLoaded(true)} />
        </div>
      </div>
    </div>
  );
}
