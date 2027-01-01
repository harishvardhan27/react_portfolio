import React, { useState, useEffect, useRef } from 'react';
import { scrollToId } from './ui';
import { openResume } from './ResumeViewer';

/* Arc reactor scroll meter: ten coils fill as you read down the page; click to go back up */
const SEGMENTS = Array.from({ length: 10 }, (_, i) => {
  const a0 = (i / 10) * Math.PI * 2 - Math.PI / 2 + 0.07;
  const a1 = ((i + 1) / 10) * Math.PI * 2 - Math.PI / 2 - 0.07;
  const ro = 15, ri = 10;
  const p = (r, a) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  return `M${p(ro, a0)} A${ro} ${ro} 0 0 1 ${p(ro, a1)} L${p(ri, a1)} A${ri} ${ri} 0 0 0 ${p(ri, a0)} Z`;
});

function ReactorMeter() {
  const [lit, setLit] = useState(0);
  useEffect(() => {
    let raf = null;
    const update = () => {
      raf = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setLit(Math.round(pct * 10));
    };
    const onScroll = () => { if (raf === null) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <button type="button" className={`reactor ${lit === 10 ? 'is-full' : ''}`} onClick={() => scrollToId('home')} aria-label={`Back to top. ${lit * 10}% of the page read`}>
      <svg viewBox="-18 -18 36 36" aria-hidden="true">
        <circle r="17" className="reactor__rim" />
        {SEGMENTS.map((d, i) => <path key={i} d={d} className={i < lit ? 'reactor__seg is-on' : 'reactor__seg'} />)}
        <circle r="6" className="reactor__core" />
      </svg>
    </button>
  );
}

const links = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'coding', label: 'Coding' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'education', label: 'Education' },
  { id: 'internships', label: 'Internships' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'contact', label: 'Contact' },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [active, setActive] = useState('home');
  const [onDark, setOnDark] = useState(false);
  const menuBtnRef = useRef(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let raf = null;
    const update = () => {
      raf = null;
      const y = window.scrollY;
      setIsScrolled(y > 24);
      if (Math.abs(y - lastY) > 6) {
        setIsHidden(y > lastY && y > window.innerHeight * 0.9);
        lastY = y;
      }
      // which surface sits under the bar?
      const probe = document.elementsFromPoint(window.innerWidth / 2, 36).find((el) => el.closest && el.closest('[data-surface]'));
      const surface = probe && probe.closest('[data-surface]');
      setOnDark(!!surface && surface.getAttribute('data-surface') === 'ink');
    };
    const onScroll = () => { if (raf === null) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const els = links.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-45% 0px -54% 0px', threshold: 0 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setIsMobileMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    const btn = menuBtnRef.current;
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      btn && btn.focus();
    };
  }, [isMobileMenuOpen]);

  const go = (e, id) => {
    e.preventDefault();
    const wasOpen = isMobileMenuOpen;
    setIsMobileMenuOpen(false);
    setTimeout(() => scrollToId(id), wasOpen ? 120 : 0);
  };

  const cls = [
    'nav',
    isScrolled ? 'is-scrolled' : '',
    isHidden && !isMobileMenuOpen ? 'is-hidden' : '',
    onDark && !isMobileMenuOpen ? 'is-dark' : '',
    isMobileMenuOpen ? 'is-open' : '',
  ].join(' ');

  return (
    <>
      <header className={cls}>
        <nav className="container nav__inner" aria-label="Primary">
          <a href="#home" className="brand" onClick={(e) => go(e, 'home')}>
            Harish<span aria-hidden="true">.</span>
          </a>

          <ul className="nav__links">
            {links.slice(1).map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  className={`nav__link ${active === l.id ? 'is-active' : ''}`}
                  aria-current={active === l.id ? 'true' : undefined}
                  onClick={(e) => go(e, l.id)}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav__right">
            <button type="button" className="nav__search" onClick={() => window.dispatchEvent(new Event('open-command-bar'))} aria-label="Search the portfolio (Ctrl K)">
              <i className="fas fa-magnifying-glass" aria-hidden="true" />
              <kbd className="nav__kbd" aria-hidden="true">Ctrl K</kbd>
            </button>
            <ReactorMeter />
            <a href="/resume.pdf" className="btn btn--outline btn--sm nav__resume" onClick={openResume}>
              Resume
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              className="menu-btn"
              aria-expanded={isMobileMenuOpen}
              aria-controls="site-menu"
              onClick={() => setIsMobileMenuOpen((o) => !o)}
            >
              <span className="menu-btn__bars" aria-hidden="true" />
              <span className="sr-only">{isMobileMenuOpen ? 'Close menu' : 'Open menu'}</span>
            </button>
          </div>
        </nav>
      </header>

      <div id="site-menu" className={`menu ${isMobileMenuOpen ? 'is-open' : ''}`} aria-hidden={!isMobileMenuOpen}>
        <ul className="menu__list">
          {links.map((l, i) => (
            <li key={l.id} style={{ '--i': i }}>
              <a
                href={`#${l.id}`}
                tabIndex={isMobileMenuOpen ? 0 : -1}
                className={`menu__link display ${active === l.id ? 'is-active' : ''}`}
                onClick={(e) => go(e, l.id)}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot">
          <a href="mailto:harishvardhanwd@gmail.com" tabIndex={isMobileMenuOpen ? 0 : -1}>harishvardhanwd@gmail.com</a>
          <a href="/resume.pdf" tabIndex={isMobileMenuOpen ? 0 : -1} onClick={(e) => { setIsMobileMenuOpen(false); openResume(e); }}>View resume</a>
        </div>
      </div>
    </>
  );
};

export default Navbar;
