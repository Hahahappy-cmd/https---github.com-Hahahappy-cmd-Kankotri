import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useInvitation } from '../../hooks/useInvitation';
import { weddingConfig as config } from '../../config/weddingConfig';
import { Monogram } from './CoupleNames';
export function Header() {
  const { language, setLanguage, t } = useInvitation();
  const [menu, setMenu] = useState(false);
  const links = [
    { href: '#home', text: t.invitation, visible: config.sections.invitation },
    { href: '#celebrations', text: t.celebrations, visible: config.sections.timeline },
    { href: '#moments', text: t.moments, visible: config.sections.gallery },
    { href: '#venues', text: t.venue, visible: config.sections.venues },
  ].filter((l) => l.visible);
  return (
    <header className="site-header">
      <a className="header-monogram" href="#home" aria-label={t.top}>
        <Monogram />
      </a>
      <nav className={menu ? 'is-open' : ''} aria-label={t.menu}>
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setMenu(false)}>
            {l.text}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <div className="language-switch" aria-label={t.language}>
          <button lang="gu" aria-pressed={language === 'gu'} onClick={() => setLanguage('gu')}>
            ગુજરાતી
          </button>
          <span />
          <button lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>
            English
          </button>
        </div>
        <button
          className="icon-button menu-button"
          aria-label={menu ? t.closeMenu : t.menu}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
