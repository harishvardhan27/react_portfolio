import { useEffect, useMemo, useRef, useState } from 'react';
import { projectsData } from './Projects';
import { scrollToId } from './ui';
import { openResume } from './ResumeViewer';

/*
  "Jarvis" command bar. Press / or Ctrl+K (or the search button in the nav)
  to jump anywhere: sections, projects, profiles, resume, email.
*/

const EMAIL = 'harishvardhanwd@gmail.com';

const SECTIONS = [
  ['home', 'Home', 'top start intro hero'],
  ['about', 'About', 'who bio'],
  ['skills', 'Skills', 'stack tech languages'],
  ['projects', 'Projects', 'work portfolio built'],
  ['coding', 'Coding', 'competitive programming stats dsa'],
  ['achievements', 'Achievements', 'awards hackathons wins'],
  ['education', 'Education', 'college degree cit iit madras'],
  ['internships', 'Internships', 'experience work jobs'],
  ['leadership', 'Leadership', 'roles certifications'],
  ['contact', 'Contact', 'hire email reach message'],
];

const LINKS = [
  ['GitHub', 'https://github.com/harishvardhan27', 'code repos'],
  ['LinkedIn', 'https://linkedin.com/in/harishvardhan27', 'profile network'],
  ['LeetCode', 'https://leetcode.com/u/HarishVardhan27/', 'dsa knight'],
  ['Codeforces', 'https://codeforces.com/profile/HarishVardhan27', 'cp'],
  ['CodeChef', 'https://www.codechef.com/users/harish_vardhan', 'cp'],
  ['AtCoder', 'https://atcoder.jp/users/HarishVardhan27', 'cp'],
  ['GeeksforGeeks', 'https://www.geeksforgeeks.org/profile/harishvawvad', 'gfg dsa'],
];

function buildCommands() {
  return [
    ...SECTIONS.map(([id, label, kw]) => ({ id: `go-${id}`, group: 'Go to', label, kw, run: () => scrollToId(id) })),
    ...projectsData.map((p, i) => ({
      id: `project-${i}`, group: 'Projects', label: p.title, hint: p.subtitle,
      kw: `${p.subtitle} ${(p.technologies || []).join(' ')}`,
      run: () => window.dispatchEvent(new CustomEvent('open-project', { detail: i })),
    })),
    { id: 'view-resume', group: 'Actions', label: 'View resume', kw: 'cv pdf preview', run: () => openResume() },
    { id: 'resume', group: 'Actions', label: 'Download resume', kw: 'cv pdf', run: () => { const a = document.createElement('a'); a.href = '/resume.pdf'; a.download = 'Harish_Vardhan_Resume.pdf'; a.click(); } },
    { id: 'copy-email', group: 'Actions', label: 'Copy email address', hint: EMAIL, kw: 'mail contact', run: () => navigator.clipboard && navigator.clipboard.writeText(EMAIL), note: 'Email copied' },
    { id: 'mail', group: 'Actions', label: 'Write an email', hint: EMAIL, kw: 'mail contact message', run: () => { window.location.href = `mailto:${EMAIL}`; } },
    ...LINKS.map(([label, url, kw]) => ({ id: `link-${label}`, group: 'Profiles', label, hint: url.replace(/^https:\/\/(www\.)?/, ''), kw, external: true, run: () => window.open(url, '_blank', 'noopener,noreferrer') })),
  ];
}

function score(cmd, q) {
  if (!q) return 1;
  const label = cmd.label.toLowerCase();
  const hay = `${label} ${(cmd.hint || '').toLowerCase()} ${cmd.kw || ''} ${cmd.group.toLowerCase()}`;
  if (label.startsWith(q)) return 4;
  if (label.split(/[\s/-]+/).some((w) => w.startsWith(q))) return 3;
  if (hay.includes(q)) return 2;
  // loose subsequence match, so "fflw" still finds FundFlow
  let k = 0;
  for (const ch of label) if (ch === q[k]) k += 1;
  return k === q.length ? 1 : 0;
}

export default function CommandBar() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState('');
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const lastFocus = useRef(null);
  const commands = useMemo(buildCommands, []);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return commands
      .map((c, i) => ({ c, s: score(c, term), i }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .slice(0, term ? 12 : 30)
      .map((r) => r.c);
  }, [q, commands]);

  // global shortcuts + the nav button's event
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); setOpen((o) => !o); }
      else if (e.key === '/' && !typing && !open) { e.preventDefault(); setOpen(true); }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-command-bar', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('open-command-bar', onOpen); };
  }, [open]);

  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement;
      setQ(''); setSel(0);
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => inputRef.current && inputRef.current.focus());
      return () => { document.body.style.overflow = prev; };
    }
    if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
    return undefined;
  }, [open]);

  useEffect(() => { setSel(0); }, [q]);
  useEffect(() => {
    const el = listRef.current && listRef.current.querySelector('[aria-selected="true"]');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const run = (cmd) => {
    setOpen(false);
    setTimeout(() => {
      cmd.run();
      if (cmd.note) { setToast(cmd.note); setTimeout(() => setToast(''), 2000); }
    }, 60);
  };

  const onInputKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (results[sel]) run(results[sel]); }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
  };

  let lastGroup = null;

  return (
    <>
      {open && (
        <div className="cmd" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="cmd__panel" role="dialog" aria-modal="true" aria-label="Jump to anything">
            <div className="cmd__head">
              <span className="cmd__core" aria-hidden="true" />
              <input
                ref={inputRef}
                className="cmd__input"
                type="text"
                placeholder="Where to? Try “projects”, “resume” or “leetcode”"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onInputKey}
                role="combobox"
                aria-expanded="true"
                aria-controls="cmd-list"
                aria-activedescendant={results[sel] ? `cmd-${results[sel].id}` : undefined}
                autoComplete="off"
                spellCheck="false"
              />
              <kbd className="cmd__esc">Esc</kbd>
            </div>
            <ul ref={listRef} id="cmd-list" className="cmd__list" role="listbox" aria-label="Results">
              {results.length === 0 && <li className="cmd__empty">Nothing matches “{q}”. Try a section, project or profile name.</li>}
              {results.map((c, i) => {
                const head = c.group !== lastGroup ? c.group : null;
                lastGroup = c.group;
                return [
                  head && <li key={`h-${head}`} className="cmd__group" role="presentation">{head}</li>,
                  <li
                    key={c.id}
                    id={`cmd-${c.id}`}
                    role="option"
                    aria-selected={i === sel}
                    className="cmd__item"
                    onMouseMove={() => setSel(i)}
                    onClick={() => run(c)}
                  >
                    <span className="cmd__label">{c.label}</span>
                    {c.hint && <span className="cmd__hint">{c.hint}</span>}
                    {c.external && <i className="fas fa-arrow-up-right-from-square cmd__ext" aria-hidden="true" />}
                  </li>,
                ];
              })}
            </ul>
            <p className="cmd__foot" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> to move <kbd>Enter</kbd> to open <span>Jarvis online</span></p>
          </div>
        </div>
      )}
      <p className="cmd-toast" role="status" aria-live="polite">{toast && <span>{toast}</span>}</p>
    </>
  );
}
