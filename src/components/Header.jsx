import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/context';
import Icon from './Icon';

export default function Header() {
  const { t, lang, setLang } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    ['#features', t.nav.features],
    ['#how', t.nav.how],
    ['#demo', t.nav.demo],
    ['#industries', t.nav.industries],
    ['#pricing', t.nav.pricing],
  ];

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className={`hdr ${scrolled ? 'scrolled' : ''}`}>
      <div className="container hdr-inner">
        <a className="brand" href="#top" onClick={(e) => go(e, '#top')}>
          <span className="brand-mark">
            <Icon name="flask" size={18} stroke={2} />
          </span>
          PhotonMix
        </a>

        <nav className="nav">
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={(e) => go(e, href)}>{label}</a>
          ))}
        </nav>

        <div className="hdr-actions">
          <button
            className="lang-toggle"
            onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')}
            aria-label="Switch language"
          >
            <Icon name="globe" size={15} stroke={2} />
            <span className={lang === 'ru' ? 'on' : ''}>RU</span>
            <span style={{ opacity: .4 }}>/</span>
            <span className={lang === 'en' ? 'on' : ''}>EN</span>
          </button>
          <a className="login-link" href="#cta" onClick={(e) => go(e, '#cta')}>{t.nav.login}</a>
          <a className="btn btn-primary" href="#cta" onClick={(e) => go(e, '#cta')} style={{ padding: '9px 18px' }}>
            {t.nav.cta}
          </a>
          <button className="burger" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <Icon name={open ? 'target' : 'sliders'} size={18} />
          </button>
        </div>
      </div>

      {open && (
        <div className="container mobile-nav">
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={(e) => go(e, href)}>{label}</a>
          ))}
          <a href="#cta" onClick={(e) => go(e, '#cta')}>{t.nav.login}</a>
        </div>
      )}
    </header>
  );
}
