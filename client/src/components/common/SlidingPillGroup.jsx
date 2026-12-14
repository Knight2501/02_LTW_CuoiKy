import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const ACTIVE_VARIANTS = {
  brand: 'rounded-full bg-[#e66012] border border-[#d4540c] shadow-sm',
  nav: 'rounded-full bg-brand-500/12 ring-1 ring-brand-500/25 dark:bg-[#3a2617] dark:ring-brand-500/35',
  sidebar: 'rounded-xl bg-white shadow-xs ring-1 ring-stone-900/[0.08] dark:bg-[#3a2617] dark:ring-brand-500/30',
};

const HOVER_VARIANTS = {
  brand: 'rounded-full bg-stone-900/[0.06] dark:bg-white/[0.08]',
  nav: 'rounded-full bg-stone-900/[0.05] dark:bg-white/[0.07]',
  sidebar: 'rounded-xl bg-stone-900/[0.045] dark:bg-white/[0.06]',
};

const ACTIVE_SELECTOR = '[data-glide-active="true"], [aria-current="page"], [aria-selected="true"]';

const SlidingPillGroup = ({
  as: Tag = 'div',
  activeKey,
  variant = 'brand',
  indicatorClassName = '',
  hoverClassName = '',
  enableHover = true,
  className = '',
  children,
  ...rest
}) => {
  const containerRef = useRef(null);
  const lastHoveredItemRef = useRef(null);
  const syncRafRef = useRef(0);
  const [activeRect, setActiveRect] = useState({ x: 0, y: 0, w: 0, h: 0, visible: false });
  const [hoverRect, setHoverRect] = useState({ x: 0, y: 0, w: 0, h: 0, visible: false });
  const [animateActive, setAnimateActive] = useState(false);
  const [animateHover, setAnimateHover] = useState(false);

  const measureElement = useCallback((el) => {
    const container = containerRef.current;
    if (!container || !el) return null;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    if (eRect.width === 0 || eRect.height === 0) return null;
    return {
      x: eRect.left - cRect.left + container.scrollLeft,
      y: eRect.top - cRect.top + container.scrollTop,
      w: eRect.width,
      h: eRect.height,
    };
  }, []);

  const syncActive = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const activeEl = container.querySelector(ACTIVE_SELECTOR);
    const rect = measureElement(activeEl);
    if (!rect) {
      setActiveRect((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    setActiveRect((prev) => {
      const changed =
        !prev.visible ||
        Math.abs(prev.x - rect.x) > 0.5 ||
        Math.abs(prev.y - rect.y) > 0.5 ||
        Math.abs(prev.w - rect.w) > 0.5 ||
        Math.abs(prev.h - rect.h) > 0.5;
      return changed ? { ...rect, visible: true } : prev;
    });
  }, [measureElement]);

  useEffect(() => {
    if (!activeRect.visible) {
      setAnimateActive(false);
      return undefined;
    }
    if (animateActive) return undefined;
    const raf = requestAnimationFrame(() => setAnimateActive(true));
    return () => cancelAnimationFrame(raf);
  }, [activeRect.visible, animateActive]);

  useLayoutEffect(() => {
    syncActive();
    const raf = requestAnimationFrame(syncActive);
    return () => cancelAnimationFrame(raf);
  }, [syncActive, activeKey, children]);

  const scheduleSyncActive = useCallback(() => {
    if (syncRafRef.current) return;
    syncRafRef.current = requestAnimationFrame(() => {
      syncRafRef.current = 0;
      syncActive();
    });
  }, [syncActive]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const ro = new ResizeObserver(scheduleSyncActive);
    ro.observe(container);

    const mo = new MutationObserver(scheduleSyncActive);
    mo.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-current', 'aria-selected', 'data-glide-active'],
    });

    window.addEventListener('resize', scheduleSyncActive, { passive: true });
    document.fonts?.ready?.then(scheduleSyncActive).catch(() => {});

    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', scheduleSyncActive);
      if (syncRafRef.current) {
        cancelAnimationFrame(syncRafRef.current);
        syncRafRef.current = 0;
      }
    };
  }, [scheduleSyncActive]);

  const handlePointerMove = (e) => {
    if (!enableHover) return;
    const container = containerRef.current;
    if (!container) return;
    const item = e.target.closest('[data-glide-item="true"], a, button');
    if (!item || !container.contains(item) || item.dataset.glideIgnore === 'true') {
      if (lastHoveredItemRef.current !== null) {
        lastHoveredItemRef.current = null;
        setHoverRect((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }
      return;
    }
    if (lastHoveredItemRef.current === item) return;
    lastHoveredItemRef.current = item;

    if (variant === 'brand' && item.matches(ACTIVE_SELECTOR)) {
      setHoverRect((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const rect = measureElement(item);
    if (!rect) return;
    setHoverRect((prev) => {
      if (!prev.visible) {
        setAnimateHover(false);
        requestAnimationFrame(() => setAnimateHover(true));
      }
      const changed =
        !prev.visible ||
        Math.abs(prev.x - rect.x) > 0.5 ||
        Math.abs(prev.y - rect.y) > 0.5 ||
        Math.abs(prev.w - rect.w) > 0.5 ||
        Math.abs(prev.h - rect.h) > 0.5;
      return changed ? { ...rect, visible: true } : prev;
    });
  };

  const handlePointerLeave = () => {
    if (!enableHover) return;
    lastHoveredItemRef.current = null;
    setHoverRect((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    setAnimateHover(false);
  };

  const activeCls = indicatorClassName || ACTIVE_VARIANTS[variant] || ACTIVE_VARIANTS.brand;
  const hoverCls = hoverClassName || HOVER_VARIANTS[variant] || HOVER_VARIANTS.brand;

  return (
    <Tag
      ref={containerRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className={`relative ${className}`}
      {...rest}
    >
      {/* Nền kính lướt theo con trỏ chuột */}
      {enableHover && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-0 z-0 !m-0 will-change-transform ${hoverCls} ${
            animateHover
              ? 'transition-[transform,width,height,opacity] duration-[320ms] ease-ios'
              : 'transition-opacity duration-200 ease-out'
          }`}
          style={{
            width: `${hoverRect.w}px`,
            height: `${hoverRect.h}px`,
            transform: `translate3d(${hoverRect.x}px, ${hoverRect.y}px, 0)`,
            opacity: hoverRect.visible ? 1 : 0,
          }}
        />
      )}

      {/* Nền active lướt mượt từ nút cũ sang nút mới */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 z-0 !m-0 will-change-transform ${activeCls} ${
          animateActive
            ? 'transition-[transform,width,height,opacity] duration-[420ms] ease-ios'
            : 'transition-opacity duration-200 ease-out'
        }`}
        style={{
          width: `${activeRect.w}px`,
          height: `${activeRect.h}px`,
          transform: `translate3d(${activeRect.x}px, ${activeRect.y}px, 0)`,
          opacity: activeRect.visible ? 1 : 0,
        }}
      />

      {children}
    </Tag>
  );
};

export default SlidingPillGroup;
