import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Sparkles } from 'lucide-react';
import { useInvitation } from '../../hooks/useInvitation';
import { Petals } from '../decorations/Petals';
export function ScratchCard({ children }: { children: React.ReactNode }) {
  const { t } = useInvitation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const down = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [started, setStarted] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const reveal = useCallback(() => {
    setRevealed(true);
    setCelebrate(true);
  }, []);
  useEffect(() => {
    if (!celebrate) return;
    const timeout = setTimeout(() => setCelebrate(false), 3000);
    return () => clearTimeout(timeout);
  }, [celebrate]);
  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el || revealed) return;
    const paint = () => {
      const ctx = el.getContext('2d', { willReadFrequently: true });
      // Canvas support must never reveal the date without a guest's action.
      // The existing tap alternative remains available if drawing is unavailable.
      if (!ctx) return;
      const { width, height } = el.getBoundingClientRect();
      if (!width) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      ctx.scale(dpr, dpr);
      const gold = ctx.createLinearGradient(0, 0, width, height);
      gold.addColorStop(0, '#a17b3b');
      gold.addColorStop(0.25, '#d4b677');
      gold.addColorStop(0.5, '#ead39f');
      gold.addColorStop(0.75, '#c4a05d');
      gold.addColorStop(1, '#a38347');
      ctx.fillStyle = gold;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < (width * height) / 120; i++) {
        const x = (i * 73.31) % width,
          y = (i * 51.77) % height;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.17)' : 'rgba(82,55,17,.09)';
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.strokeStyle = 'rgba(97,65,24,.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(9, 9, width - 18, height - 18);
      ctx.strokeStyle = 'rgba(255,247,224,.55)';
      ctx.strokeRect(13, 13, width - 26, height - 26);
      ctx.fillStyle = '#5b3b19';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '30px Georgia';
      ctx.fillText('✧', width / 2, height / 2 - 22);
      ctx.font = '16px "Noto Serif Gujarati", Georgia';
      ctx.fillText(t.scratch, width / 2, height / 2 + 24);
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(el);
    let active = true;
    document.fonts.ready.then(() => {
      if (active) paint();
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [revealed, t.scratch]);
  const check = () => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    let clear = 0,
      total = 0;
    for (let i = 3; i < data.length; i += 64) {
      total++;
      if (data[i] < 128) clear++;
    }
    if (clear / total >= 0.6) reveal();
  };
  const scratch = (e: PointerEvent<HTMLCanvasElement>) => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx || !down.current || revealed) return;
    setStarted(true);
    const rect = el.getBoundingClientRect();
    const p = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 44;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.current?.x ?? p.x, last.current?.y ?? p.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 22, 0, 2 * Math.PI);
    ctx.fill();
    last.current = p;
  };
  const end = () => {
    down.current = false;
    last.current = null;
    check();
  };
  return (
    <div className="scratch-wrapper">
      <div className={`scratch-card ${revealed ? 'is-revealed' : ''}`}>
        <div
          className="scratch-content"
          aria-hidden={!revealed}
          style={{ visibility: revealed || started ? 'visible' : 'hidden' }}
        >
          {children}
        </div>
        {!revealed && (
          <canvas
            ref={canvas}
            aria-label={t.scratch}
            role="img"
            onPointerDown={(e) => {
              e.preventDefault();
              down.current = true;
              last.current = null;
              e.currentTarget.setPointerCapture(e.pointerId);
              scratch(e);
            }}
            onPointerMove={scratch}
            onPointerUp={end}
            onPointerCancel={end}
          />
        )}
        <div className="scratch-corners" />
        {celebrate && <Petals celebrate />}
      </div>
      <div className="scratch-action" aria-live="polite">
        {revealed ? (
          <p>
            <Sparkles size={15} />
            {t.revealed}
          </p>
        ) : (
          <button className="text-button" onClick={reveal}>
            {t.reveal}
            <Sparkles size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
