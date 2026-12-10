import { assetUrl } from '../utils/assets';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import {
  Ganesh,
  PalaceScene,
  Garland,
  Divider,
  Botanical,
  Flower,
} from '../components/decorations/Ornaments';
import { CoupleNames } from '../components/shared/CoupleNames';
import { Petals } from '../components/decorations/Petals';
export function HeroSection({ active = true }: { active?: boolean }) {
  const { t, text } = useInvitation();
  const reduce = useReducedMotion();
  const invitation = config.sections.invitation;
  const people = config.brideFirst ? (['bride', 'groom'] as const) : (['groom', 'bride'] as const);
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const palaceY = useTransform(scrollYProgress, [0, 1], [0, 65]);
  const entrance = {
    closed: { opacity: 0, y: reduce ? 0 : 12 },
    open: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.85 } },
  };
  return (
    <section ref={section} id="home" className="hero" aria-labelledby="hero-title">
      <Garland />
      <motion.div className="palace-layer" style={{ y: reduce ? 0 : palaceY }}>
        <PalaceScene />
      </motion.div>
      <Petals />
      <div className="hero-inner">
        <motion.div
          initial="closed"
          animate={active ? 'open' : 'closed'}
          variants={{ open: { transition: { staggerChildren: reduce ? 0 : 0.12 } } }}
        >
          <motion.div variants={entrance}>
            <Ganesh />
            <div className="hero-blessings">
              {config.blessings.map((b, i) => (
                <p key={i}>{text(b)}</p>
              ))}
              {config.familyDeity && <p>{text(config.familyDeity)}</p>}
            </div>
          </motion.div>
          <motion.p variants={entrance} className="eyebrow hero-eyebrow">
            {invitation ? t.inviteEyebrow : t.together}
          </motion.p>
          <motion.h1 variants={entrance} id="hero-title" className="hero-title">
            {invitation ? t.inviteTitle : t.wedding}
          </motion.h1>
          {invitation && (
            <>
              <motion.p variants={entrance} className="hero-salutation">
                {text(config.invitation.salutation)}
              </motion.p>
              <motion.p variants={entrance} className="hero-invite hero-intro">
                {text(config.invitation.intro)}
              </motion.p>
            </>
          )}
          {config.portrait && (
            <img
              className="hero-portrait"
              src={assetUrl(config.portrait)}
              alt={`${text(config.bride.name)} & ${text(config.groom.name)}`}
            />
          )}
          <motion.div variants={entrance}>
            <CoupleNames />
          </motion.div>
          <motion.p variants={entrance} className="hero-invite hero-main-message">
            {invitation ? text(config.invitation.message) : t.gettingMarried}
          </motion.p>
          {invitation && (config.invitation.brideFamily || config.invitation.groomFamily) && (
            <motion.div variants={entrance} className="invitation-families">
              {people
                .filter((person) =>
                  person === 'bride'
                    ? config.invitation.brideFamily
                    : config.invitation.groomFamily,
                )
                .map((person, i) => (
                  <div key={person} className="invitation-person">
                    {i === 1 && <span className="family-ampersand">&</span>}
                    <span>{person === 'bride' ? t.brideFamily : t.groomFamily}</span>
                    <h3>{text(config[person].name)}</h3>
                    <p>
                      {text(
                        (person === 'bride'
                          ? config.invitation.brideFamily
                          : config.invitation.groomFamily)!,
                      )}
                    </p>
                  </div>
                ))}
            </motion.div>
          )}
          <motion.div variants={entrance}>
            <Divider />
          </motion.div>
          <motion.p variants={entrance} className="hero-subtitle">
            {invitation ? text(config.invitation.closing) : t.auspicious}
          </motion.p>
        </motion.div>
      </div>
      <div className="hero-flowers">
        <Botanical />
        <Flower />
        <Flower className="small" />
        <Flower className="tiny" />
      </div>
      <div className="hero-flowers right">
        <Botanical />
        <Flower />
        <Flower className="small" />
        <Flower className="tiny" />
      </div>
      <a
        className="scroll-invitation"
        href={config.sections.saveTheDate ? '#save-the-date' : '#home'}
      >
        <span>{t.scroll}</span>
        <ChevronDown size={18} />
      </a>
    </section>
  );
}
