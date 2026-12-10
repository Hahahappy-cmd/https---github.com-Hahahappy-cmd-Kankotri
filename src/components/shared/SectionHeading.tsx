import { Divider } from '../decorations/Ornaments';
import { Reveal } from './Reveal';
export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <Reveal className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <Divider />
      {description && <p className="section-description">{description}</p>}
    </Reveal>
  );
}
