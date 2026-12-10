import { assetUrl } from '../utils/assets';
import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { SectionHeading } from '../components/shared/SectionHeading';
import { Reveal } from '../components/shared/Reveal';
import { Botanical, Lotus } from '../components/decorations/Ornaments';
export function FamilySection() {
  const { t, text } = useInvitation();
  const families = config.families.filter((f) => f.enabled);
  if (!families.length) return null;
  return (
    <section className="section family-section">
      <Botanical className="family-botanical" />
      <SectionHeading eyebrow={t.familyEyebrow} title={t.familyTitle} />
      <div className="family-grid container-narrow">
        {families.map((family, i) => (
          <Reveal className="family-group" key={family.id} delay={i * 0.08}>
            <Lotus />
            {family.photo && (
              <img
                className="family-photo"
                src={assetUrl(family.photo)}
                loading="lazy"
                alt={text(family.title)}
              />
            )}
            <h3>{text(family.title)}</h3>
            {family.message && <p className="family-message">{text(family.message)}</p>}
            {family.names.map((name, j) => (
              <p key={j}>{text(name)}</p>
            ))}
          </Reveal>
        ))}
      </div>
    </section>
  );
}
