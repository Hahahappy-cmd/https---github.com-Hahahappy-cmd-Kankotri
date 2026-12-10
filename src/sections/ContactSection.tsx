import { useState } from 'react';
import type { FormEvent } from 'react';
import { Phone, MessageCircle, Heart } from 'lucide-react';
import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { Reveal } from '../components/shared/Reveal';
import { SectionHeading } from '../components/shared/SectionHeading';
export function ContactSection() {
  const { t, text } = useInvitation();
  const [name, setName] = useState('');
  const [count, setCount] = useState(1);
  const rsvp = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !config.rsvp.whatsapp) return;
    const message = text(config.rsvp.message)
      .replace('{name}', name.trim())
      .replace('{count}', String(count));
    window.open(
      `https://wa.me/${config.rsvp.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };
  return (
    <section className="section contact-section">
      <SectionHeading
        eyebrow={t.contactEyebrow}
        title={t.contactTitle}
        description={t.contactDescription}
      />
      <Reveal className="contact-content container-narrow">
        <Heart className="contact-heart" size={26} />
        <p className="eyebrow">{t.familyTitle}</p>
        {config.contacts.map((contact, i) => (
          <div className="contact-person" key={i}>
            <h3>{text(contact.name)}</h3>
            <div className="contact-links">
              {contact.phone && (
                <a className="text-button" href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>
                  <Phone size={15} />
                  {contact.phone}
                </a>
              )}
              {contact.whatsapp && (
                <a
                  className="text-button"
                  href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={16} />
                  {t.whatsapp}
                </a>
              )}
            </div>
          </div>
        ))}
        <p>{text(config.familyAddress)}</p>
        {!config.contacts.some((c) => c.phone || c.whatsapp) && (
          <p className="contact-note">{t.contactPending}</p>
        )}
        {config.rsvp.enabled && config.rsvp.whatsapp && (
          <form className="rsvp-form" onSubmit={rsvp}>
            <h3>{t.rsvp}</h3>
            <label>
              {t.guestName}
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={100}
                autoComplete="name"
              />
            </label>
            <label>
              {t.attendees}
              <input
                type="number"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                min="1"
                max="100"
                required
              />
            </label>
            <button className="button button-primary" type="submit">
              <MessageCircle size={16} />
              {t.rsvpSubmit}
            </button>
          </form>
        )}
      </Reveal>
    </section>
  );
}
