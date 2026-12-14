import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FAVORITE_FLY_EVENT } from '../../utils/favoriteFly.js';
import { resolveImageUrl } from '../../utils/format.js';

let flySeq = 0;

const resolveTargetElement = () => {
  const header = document.querySelector('header[data-compact]');
  const isCompact = header?.getAttribute('data-compact') === 'true';

  if (isCompact) {
    const orb = document.querySelector('[data-fav-target="orb"]');
    if (orb) return { el: orb, kind: 'orb' };
  }

  const navFav = document.querySelector('[data-fav-target="nav"]');
  if (navFav) {
    const rect = navFav.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { el: navFav, kind: 'nav' };
    }
  }

  const mobileMenu = document.querySelector('[data-fav-target="mobile-menu"]');
  if (mobileMenu) {
    const rect = mobileMenu.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { el: mobileMenu, kind: 'mobile' };
    }
  }

  const fallbackOrb = document.querySelector('[data-fav-target="orb"]');
  if (fallbackOrb) return { el: fallbackOrb, kind: 'orb' };
  return { el: null, kind: 'fallback' };
};

const pulseTarget = (el) => {
  if (!el) return;
  el.classList.remove('fav-target-catch');
  void el.offsetWidth;
  el.classList.add('fav-target-catch');
  window.setTimeout(() => {
    el.classList.remove('fav-target-catch');
  }, 560);
};

const FlyingParticle = ({ flight, onDone }) => {
  const [node, setNode] = useState(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!node) return undefined;

    const { startX, startY, endX, endY, targetEl } = flight;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      pulseTarget(targetEl);
      const t = window.setTimeout(() => onDoneRef.current?.(flight), 220);
      return () => clearTimeout(t);
    }

    const dx = endX - startX;
    const dy = endY - startY;
    const dist = Math.hypot(dx, dy);
    const arcLift = Math.min(130, Math.max(48, dist * 0.22));
    const ctrlX = startX + dx * 0.42 + (dx >= 0 ? -36 : 36);
    const ctrlY = Math.min(startY, endY) - arcLift;

    const duration = Math.min(720, Math.max(520, 420 + dist * 0.25));
    const startDelay = 90;
    let rafId = 0;
    let startTs = 0;
    let finished = false;

    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const frame = (ts) => {
      if (!startTs) startTs = ts;
      const elapsed = ts - startTs;

      if (elapsed < startDelay) {
        const pre = elapsed / startDelay;
        const popScale = 0.65 + 0.45 * pre;
        node.style.transform = `translate3d(${startX}px, ${startY}px, 0) translate(-50%, -50%) scale(${popScale.toFixed(3)})`;
        node.style.opacity = String(Math.min(1, pre * 1.4));
        rafId = requestAnimationFrame(frame);
        return;
      }

      const rawT = Math.min(1, (elapsed - startDelay) / duration);
      const t = ease(rawT);
      const inv = 1 - t;

      const curX = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
      const curY = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
      const scale = rawT < 0.25 ? 1.1 - rawT * 0.2 : 1.05 - ((rawT - 0.25) / 0.75) * 0.74;
      const rotate = (dx >= 0 ? 1 : -1) * Math.sin(rawT * Math.PI) * 14;
      const opacity = rawT > 0.8 ? Math.max(0, 1 - (rawT - 0.8) / 0.2) : 1;

      node.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(1)}deg)`;
      node.style.opacity = opacity.toFixed(3);

      if (rawT < 1) {
        rafId = requestAnimationFrame(frame);
      } else if (!finished) {
        finished = true;
        pulseTarget(targetEl);
        onDoneRef.current?.(flight);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [node, flight]);

  const imgSrc = flight.imageUrl ? resolveImageUrl(flight.imageUrl) : '';

  return (
    <div
      ref={setNode}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] will-change-transform"
      style={{
        transform: `translate3d(${flight.startX}px, ${flight.startY}px, 0) translate(-50%, -50%) scale(0.65)`,
        opacity: 0,
      }}
    >
      {imgSrc ? (
        <div className="relative h-12 w-12 rounded-full border-2 border-rose-500 bg-white p-0.5 shadow-[0_8px_24px_rgba(244,63,94,0.45)]">
          <img src={imgSrc} alt="" className="h-full w-full rounded-full object-cover" />
          <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white shadow-sm ring-2 ring-white">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21s-7.2-4.6-9.5-9.2C.9 8.5 2.7 5 6.3 5c2 0 3.6 1 4.7 2.5C12.1 6 13.7 5 15.7 5c3.6 0 5.4 3.5 3.8 6.8C19.2 16.4 12 21 12 21z" />
            </svg>
          </span>
        </div>
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_8px_22px_rgba(244,63,94,0.5)] ring-2 ring-white">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21s-7.2-4.6-9.5-9.2C.9 8.5 2.7 5 6.3 5c2 0 3.6 1 4.7 2.5C12.1 6 13.7 5 15.7 5c3.6 0 5.4 3.5 3.8 6.8C19.2 16.4 12 21 12 21z" />
          </svg>
        </div>
      )}
    </div>
  );
};

const OriginBurst = ({ x, y, action }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed left-0 top-0 z-[94]"
    style={{ transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)` }}
  >
    {action === 'remove' ? (
      <span className="animate-dbltap-unheart flex h-14 w-14 items-center justify-center text-stone-200 drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21s-7.2-4.6-9.5-9.2C.9 8.5 2.7 5 6.3 5c2 0 3.6 1 4.7 2.5C12.1 6 13.7 5 15.7 5c3.6 0 5.4 3.5 3.8 6.8C19.2 16.4 12 21 12 21z" />
          <path d="M4 4l16 16" />
        </svg>
      </span>
    ) : (
      <>
        <span className="animate-heart-ring absolute inset-0 -m-3 rounded-full border-2 border-rose-400/90" />
        <span className="animate-dbltap-heart flex h-14 w-14 items-center justify-center text-rose-500 drop-shadow-[0_6px_16px_rgba(244,63,94,0.55)]">
          <svg width="52" height="52" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21s-7.2-4.6-9.5-9.2C.9 8.5 2.7 5 6.3 5c2 0 3.6 1 4.7 2.5C12.1 6 13.7 5 15.7 5c3.6 0 5.4 3.5 3.8 6.8C19.2 16.4 12 21 12 21z" />
          </svg>
        </span>
      </>
    )}
  </div>
);

const ArrivalSpark = ({ x, y }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed left-0 top-0 z-[96]"
    style={{ transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)` }}
  >
    <span className="animate-fav-arrival-ring absolute -inset-4 rounded-full border-2 border-rose-400" />
    <span className="animate-fav-plus-one inline-flex items-center gap-0.5 rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-md">
      <span>♥</span>
    </span>
  </div>
);

const FavoriteFlyOverlay = () => {
  const [flights, setFlights] = useState([]);
  const [bursts, setBursts] = useState([]);
  const [sparks, setSparks] = useState([]);

  useEffect(() => {
    const onFly = (e) => {
      const { x, y, imageUrl, showOriginHeart = true, action = 'add' } = e.detail ?? {};
      const id = ++flySeq;

      if (showOriginHeart || action === 'remove') {
        setBursts((prev) => [...prev, { id, x, y, action }]);
        window.setTimeout(() => {
          setBursts((prev) => prev.filter((b) => b.id !== id));
        }, 560);
      }

      if (action === 'remove') return;

      const { el } = resolveTargetElement();
      const targetRect = el?.getBoundingClientRect?.();
      const endX = targetRect ? targetRect.left + targetRect.width / 2 : window.innerWidth * 0.5;
      const endY = targetRect ? targetRect.top + targetRect.height / 2 : 34;

      setFlights((prev) => [
        ...prev,
        { id, startX: x, startY: y, endX, endY, imageUrl, targetEl: el },
      ]);
    };

    window.addEventListener(FAVORITE_FLY_EVENT, onFly);
    return () => window.removeEventListener(FAVORITE_FLY_EVENT, onFly);
  }, []);

  const handleFlightDone = useCallback((flight) => {
    setFlights((prev) => prev.filter((f) => f.id !== flight.id));
    const sparkId = ++flySeq;
    setSparks((prev) => [...prev, { id: sparkId, x: flight.endX, y: flight.endY }]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== sparkId));
    }, 520);
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {bursts.map((b) => (
        <OriginBurst key={`b-${b.id}`} x={b.x} y={b.y} action={b.action} />
      ))}
      {flights.map((f) => (
        <FlyingParticle key={`f-${f.id}`} flight={f} onDone={handleFlightDone} />
      ))}
      {sparks.map((s) => (
        <ArrivalSpark key={`s-${s.id}`} x={s.x} y={s.y} />
      ))}
    </>,
    document.body
  );
};

export default FavoriteFlyOverlay;
