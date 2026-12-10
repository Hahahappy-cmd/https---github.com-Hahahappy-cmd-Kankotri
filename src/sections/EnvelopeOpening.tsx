import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { Ganesh, Mandala, Divider } from '../components/decorations/Ornaments';
import { CoupleNames, Monogram } from '../components/shared/CoupleNames';
import { Petals } from '../components/decorations/Petals';
export function EnvelopeOpening({ onOpen, onStart }: { onOpen: () => void; onStart: () => void }) {
  const { t, text, language, setLanguage } = useInvitation();
  const [opening, setOpening] = useState(false);
  const reduce = useReducedMotion();
  const button = useRef<HTMLButtonElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Modern browsers use dvh directly. Keep older in-app browsers in sync too.
    if (CSS.supports('height', '100dvh')) return;
    const viewport = window.visualViewport;
    const resize = () => {
      const height = viewport?.scale === 1 ? viewport.height : window.innerHeight;
      cover.current?.style.setProperty('--opening-height', `${height}px`);
      cover.current?.style.setProperty('--opening-vh', `${height * 0.01}px`);
    };
    resize();
    window.addEventListener('resize', resize);
    viewport?.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      viewport?.removeEventListener('resize', resize);
    };
  }, []);
  useEffect(() => {
    button.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!opening) return;
    const timeout = setTimeout(onOpen, reduce ? 150 : 2200);
    return () => clearTimeout(timeout);
  }, [opening, onOpen, reduce]);
  const open = () => {
    if (opening) return;
    onStart();
    setOpening(true);
  };
  return (
    <motion.div
      ref={cover}
      className={`opening ${opening ? 'is-opening' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="opening-title"
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.1 : 0.65 }}
    >
      <div className="opening-grain" />
      <Mandala className="opening-mandala left" />
      <Mandala className="opening-mandala right" />
      <div className="opening-language">
        <button
          onClick={() => setLanguage(language === 'gu' ? 'en' : 'gu')}
          aria-label={t.language}
        >
          {language === 'gu' ? 'English' : 'ગુજરાતી'}
        </button>
      </div>
      <div className="opening-heading">
        <Ganesh />
        <p>{config.blessings[0] && text(config.blessings[0])}</p>
        <span className="eyebrow">{t.weddingInvitation}</span>
      </div>
      <div className="envelope-stage">
        <div className="envelope-letter">
          <p>{t.welcome}</p>
          <CoupleNames />
          <Divider />
        </div>
        <div className="envelope">
          <button
            className="envelope-open-target"
            aria-label={t.open}
            disabled={opening}
            onClick={open}
            tabIndex={-1}
          />
          <div className="envelope-decoration" />
          <div className="envelope-flap" />
          <div className="envelope-face">
            <p className="envelope-kicker">{t.together}</p>
            <h1 id="opening-title">{t.wedding}</h1>
            <CoupleNames />
          </div>
          <button
            ref={button}
            className="wax-seal"
            aria-label={t.open}
            disabled={opening}
            onClick={open}
          >
            <span>
              <Monogram />
            </span>
          </button>
        </div>
      </div>
      <button className="open-invitation" onClick={open} disabled={opening}>
        <span className="open-line" />
        {t.open}
        <span className="open-line" />
      </button>
      <p className="opening-footnote">{t.tapOpen}</p>
      <span className="opening-bottom">{t.sealed}</span>
      {opening && <Petals celebrate />}
    </motion.div>
  );
}
