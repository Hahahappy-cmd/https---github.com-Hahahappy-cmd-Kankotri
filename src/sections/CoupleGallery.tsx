import { assetUrl } from '../utils/assets';
import { useState } from 'react';
import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { SectionHeading } from '../components/shared/SectionHeading';
import { Reveal } from '../components/shared/Reveal';
import { Lightbox } from '../components/gallery/Lightbox';
import { Lotus, Botanical } from '../components/decorations/Ornaments';
import { Monogram } from '../components/shared/CoupleNames';
export function CoupleGallery() {
  const { t, text } = useInvitation();
  const [selected, setSelected] = useState<number | null>(null);
  const actual = config.photos.filter((p) => p.src);
  return (
    <section id="moments" className="section gallery-section">
      <SectionHeading
        eyebrow={t.galleryEyebrow}
        title={t.galleryTitle}
        description={t.galleryDescription}
      />
      {config.sections.story && (
        <Reveal className="couple-story container-narrow">
          <p className="eyebrow">{t.storyEyebrow}</p>
          <h3>{t.storyTitle}</h3>
          <p>{text(config.story)}</p>
          {config.relationshipTimeline.map((item, i) => (
            <div key={i} className="story-event">
              <small>{text(item.date)}</small>
              <h4>{text(item.title)}</h4>
              <p>{text(item.description)}</p>
            </div>
          ))}
        </Reveal>
      )}
      <div className="gallery-grid container">
        {config.photos.map((photo, i) => (
          <Reveal key={photo.id} className={`gallery-frame frame-${i % 3}`} delay={i * 0.1}>
            {photo.src ? (
              <button
                className="gallery-photo"
                onClick={() => setSelected(actual.findIndex((p) => p.id === photo.id))}
                aria-label={text(photo.caption)}
              >
                <img
                  src={assetUrl(photo.src)}
                  alt={text(photo.alt)}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: photo.objectPosition }}
                />
              </button>
            ) : (
              <div className="photo-placeholder" role="img" aria-label={text(photo.alt)}>
                <Botanical />
                <Lotus />
                <Monogram />
                <span>{t.photoSoon}</span>
                <small>{t.photoPlaceholder}</small>
              </div>
            )}
            <p>{text(photo.caption)}</p>
          </Reveal>
        ))}
      </div>
      {selected !== null && (
        <Lightbox
          photos={actual}
          index={selected}
          onChange={setSelected}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}
