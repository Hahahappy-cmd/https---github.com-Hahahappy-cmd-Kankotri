import { Share2, RotateCcw, MessageCircle } from 'lucide-react';
import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { CoupleNames, Monogram } from '../components/shared/CoupleNames';
import { Reveal } from '../components/shared/Reveal';
import { Botanical, Flower, Divider, Lotus } from '../components/decorations/Ornaments';
import { Petals } from '../components/decorations/Petals';
import { formatDate } from '../utils/date';
export function ClosingSection({ onReplay }: { onReplay: () => void }) {
  const { t, text, language, toast } = useInvitation();
  const url = config.sharing.url || window.location.href.split('#')[0];
  const title = text(config.sharing.title),
    description = text(config.sharing.description);
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: description, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(t.copied);
    } catch {
      window.prompt(t.copyError, url);
    }
  };
  return (
    <footer className="closing-section section">
      <Petals />
      <div className="closing-florals">
        <Botanical />
        <Flower />
        <Flower className="small" />
      </div>
      <div className="closing-florals right">
        <Botanical />
        <Flower />
        <Flower className="small" />
      </div>
      <Reveal className="closing-content">
        <Lotus />
        <p className="eyebrow">{t.closingEyebrow}</p>
        <h2>{text(config.closing.title)}</h2>
        <p className="closing-message">{text(config.closing.message)}</p>
        <p className="closing-anticipation">{text(config.closing.anticipation)}</p>
        <CoupleNames />
        <p className="closing-date">
          {formatDate(config.dateTime, config.timezone, language) || t.dateSoon}
        </p>
        <Divider />
        {config.blessings[0] && <p className="closing-blessing">{text(config.blessings[0])}</p>}
        <div className="closing-actions">
          <button className="button button-primary" onClick={share}>
            <Share2 size={16} />
            {t.share}
          </button>
          <a
            className="button button-outline"
            href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${description}\n${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={16} />
            {t.shareWhatsapp}
          </a>
        </div>
        {config.sharing.replay && (
          <button className="text-button replay-button" onClick={onReplay}>
            <RotateCcw size={14} />
            {t.replay}
          </button>
        )}
      </Reveal>
      <div className="footer-bottom">
        <Monogram />
        <p>{t.madeWith}</p>
      </div>
    </footer>
  );
}
