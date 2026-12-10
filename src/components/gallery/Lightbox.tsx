import { assetUrl } from '../../utils/assets';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useInvitation } from '../../hooks/useInvitation';
import type { GalleryPhoto } from '../../config/weddingConfig';
export function Lightbox({
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: GalleryPhoto[];
  index: number;
  onChange: (n: number) => void;
  onClose: () => void;
}) {
  const { t, text } = useInvitation();
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = photos[index];
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.showModal();
    return () => {
      document.body.style.overflow = oldOverflow;
      previous?.focus();
    };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onChange((index + 1) % photos.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + photos.length) % photos.length);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [index, photos.length, onChange]);
  return createPortal(
    <dialog
      ref={dialog}
      className="lightbox"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-label={text(photo.caption)}
    >
      <button className="lightbox-close icon-button" onClick={onClose} aria-label={t.close}>
        <X />
      </button>
      {photos.length > 1 && (
        <button
          className="lightbox-prev icon-button"
          onClick={() => onChange((index - 1 + photos.length) % photos.length)}
          aria-label={t.previous}
        >
          <ChevronLeft />
        </button>
      )}
      <figure>
        <img src={assetUrl(photo.src!)} alt={text(photo.alt)} />
        <figcaption>{text(photo.caption)}</figcaption>
      </figure>
      {photos.length > 1 && (
        <button
          className="lightbox-next icon-button"
          onClick={() => onChange((index + 1) % photos.length)}
          aria-label={t.next}
        >
          <ChevronRight />
        </button>
      )}
    </dialog>,
    document.body,
  );
}
