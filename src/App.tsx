import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Music2, VolumeX, Volume2 } from 'lucide-react';
import { weddingConfig as config } from './config/weddingConfig';
import { useInvitation } from './hooks/useInvitation';
import { useMusic } from './hooks/useMusic';
import { useInvitationCover } from './hooks/useInvitationCover';
import { Header } from './components/shared/Header';
import { EnvelopeOpening } from './sections/EnvelopeOpening';
import { HeroSection } from './sections/HeroSection';
import { SaveTheDate } from './sections/SaveTheDate';
import { WeddingTimeline } from './sections/WeddingTimeline';
import { FamilySection } from './sections/FamilySection';
import { Countdown } from './sections/Countdown';
import { CoupleGallery } from './sections/CoupleGallery';
import { VenueSection } from './sections/VenueSection';
import { ContactSection } from './sections/ContactSection';
import { ClosingSection } from './sections/ClosingSection';
export default function App() {
  const [stage, setStage] = useState<'closed' | 'revealing' | 'open'>('closed');
  const revealed = stage !== 'closed';
  const opened = stage === 'open';
  const { t, toast } = useInvitation();
  const main = useRef<HTMLElement>(null);
  const music = useMusic(() => toast(t.musicError));
  useInvitationCover(!opened);
  useLayoutEffect(() => {
    const root = document.documentElement;
    Object.entries(config.palette).forEach(([key, value]) =>
      root.style.setProperty(`--${key}`, value),
    );
    Object.entries(config.fonts).forEach(([key, value]) =>
      root.style.setProperty(`--font-${key}`, value),
    );
  }, []);
  useEffect(() => {
    if (opened) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      main.current?.focus({ preventScroll: true });
    }
  }, [opened]);
  const reveal = useCallback(() => setStage('revealing'), []);
  const finishOpening = useCallback(() => {
    setStage((current) => (current === 'revealing' ? 'open' : current));
  }, []);
  const replay = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setStage('closed');
  };
  return (
    <MotionConfig reducedMotion="user">
      {createPortal(
        <>
          <div className="browser-bottom-edge" aria-hidden="true" />
          {!opened && (
            <AnimatePresence onExitComplete={finishOpening}>
              {stage === 'closed' && (
                <EnvelopeOpening key="envelope" onOpen={reveal} onStart={music.start} />
              )}
            </AnimatePresence>
          )}
        </>,
        document.body,
      )}
      <div className="invitation-app">
        <div
          className="invitation-content"
          hidden={!revealed}
          inert={!opened}
          aria-hidden={!opened}
        >
          <a href="#main" className="skip-link">
            {t.skip}
          </a>
          <Header />
          <main id="main" tabIndex={-1} ref={main}>
            <HeroSection active={revealed} />
            {config.sections.saveTheDate && <SaveTheDate />}
            {config.sections.timeline && <WeddingTimeline />}
            {config.sections.family && <FamilySection />}
            {config.sections.countdown && <Countdown />}
            {config.sections.gallery && <CoupleGallery />}
            {config.sections.venues && <VenueSection />}
            {config.sections.contact && <ContactSection />}
          </main>
          <ClosingSection onReplay={replay} />
          {config.music.enabled && (
            <button
              className={`music-toggle ${music.playing ? 'playing' : ''}`}
              aria-label={
                music.available ? (music.playing ? t.musicOn : t.musicOff) : t.musicUnavailable
              }
              aria-pressed={music.playing}
              onClick={() => (music.available ? music.toggle() : toast(t.musicUnavailable))}
            >
              {music.available ? (
                music.playing ? (
                  <Volume2 size={19} />
                ) : (
                  <VolumeX size={19} />
                )
              ) : (
                <Music2 size={19} />
              )}
            </button>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
