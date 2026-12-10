import { weddingConfig as config } from '../../config/weddingConfig';
import { useInvitation } from '../../hooks/useInvitation';
export function CoupleNames({
  english = false,
  className = '',
}: {
  english?: boolean;
  className?: string;
}) {
  const { language } = useInvitation();
  const lang = english ? 'en' : language;
  const people = config.brideFirst ? [config.bride, config.groom] : [config.groom, config.bride];
  return (
    <div className={`couple-names ${className}`} lang={lang}>
      <span>{people[0].name[lang]}</span>
      <i>&</i>
      <span>{people[1].name[lang]}</span>
    </div>
  );
}
export function Monogram() {
  const people = config.brideFirst ? [config.bride, config.groom] : [config.groom, config.bride];
  return (
    <span className="monogram">
      {people[0].initial}
      <i>&</i>
      {people[1].initial}
    </span>
  );
}
