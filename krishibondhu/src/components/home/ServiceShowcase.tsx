import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Leaf, Sprout, WalletCards } from 'lucide-react';
import type { Language, TabKey } from '../../types';
import { t } from '../../lib/i18n';

type ServiceTab = 'doctor' | 'credit' | 'market';
const SERVICE_TABS: readonly ServiceTab[] = ['doctor', 'credit', 'market'];
const SERVICE_AUTOPLAY_MS = 3_000;
const SERVICE_TRANSITION_MS = 600;
const SERVICE_IMAGES: Record<ServiceTab, string> = {
  doctor: `${import.meta.env.BASE_URL}images/crop-card-vegetables.jpg`,
  credit: `${import.meta.env.BASE_URL}images/crop-card-boro.jpg`,
  market: `${import.meta.env.BASE_URL}images/crop-card-potato.jpg`,
};

function wrapServiceIndex(index: number): number {
  return ((index % SERVICE_TABS.length) + SERVICE_TABS.length) % SERVICE_TABS.length;
}

function circularOffset(index: number, activeIndex: number, count: number): number {
  return ((index - activeIndex + count + Math.floor(count / 2)) % count) - Math.floor(count / 2);
}

function shortestDirection(targetIndex: number, activeIndex: number, count: number): -1 | 0 | 1 {
  const forwardDistance = wrapServiceIndex(targetIndex - activeIndex);
  if (forwardDistance === 0) return 0;
  const backwardDistance = forwardDistance - count;
  return forwardDistance <= Math.abs(backwardDistance) ? 1 : -1;
}

type ShowcaseStyle = CSSProperties & Record<'--card-h' | '--side-scale' | '--duration' | '--ease', string>;

interface ServiceShowcaseProps {
  lang: Language;
  onNavigate: (tab: TabKey) => void;
}

interface ServiceCardContentProps {
  lang: Language;
  tab: ServiceTab;
  isCentered: boolean;
  onNavigate: (tab: TabKey) => void;
  onInteraction: () => void;
}

const ServiceCardContent = memo(function ServiceCardContent({
  lang,
  tab,
  isCentered,
  onNavigate,
  onInteraction,
}: ServiceCardContentProps) {
  const titleKey = tab === 'doctor' ? 'doctorAction' : tab === 'credit' ? 'creditAction' : 'marketAction';
  const descriptionKey = tab === 'doctor' ? 'doctorDesc' : tab === 'credit' ? 'creditDesc' : 'marketDesc';
  const action = tab === 'doctor'
    ? (lang === 'bn' ? 'ছবি দিয়ে শুরু করুন' : 'Start with a photo')
    : tab === 'credit'
      ? (lang === 'bn' ? 'যোগ্যতা দেখুন' : 'View eligibility')
      : (lang === 'bn' ? 'বাজার খুলুন' : 'Open marketplace');
  const badge = tab === 'doctor' ? (lang === 'bn' ? 'স্থানীয় ডেমো' : 'LOCAL DEMO') : tab === 'credit' ? '৳5,000' : 'B2B';
  const icon = tab === 'doctor' ? <Leaf size={24} /> : tab === 'credit' ? <WalletCards size={24} /> : <Sprout size={24} />;
  const background = tab === 'market' ? 'bg-sky-50 text-sky-800' : tab === 'credit' ? 'bg-lime-50 text-lime-800' : 'bg-emerald-50 text-emerald-800';

  return (
    <>
      <img
        src={SERVICE_IMAGES[tab]}
        alt=""
        aria-hidden="true"
        loading={isCentered ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <span aria-hidden="true" className="service-carousel-image-wash absolute inset-0" />
      <span className="service-carousel-copy relative z-10 flex h-full w-[68%] min-w-0 flex-col items-start justify-end gap-1.5 pb-3 pl-2.5 pr-1 sm:w-[62%] sm:gap-2.5 sm:pb-5 sm:pl-5 sm:pr-3 md:gap-3 md:pb-6 md:pl-6">
        <span className="flex min-w-0 items-center gap-2">
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl sm:h-10 sm:w-10 sm:rounded-2xl ${background}`}>{icon}</span>
          <span className="min-w-0">
              <span className="service-carousel-title block truncate text-[11px] font-extrabold text-emerald-950 sm:text-sm md:text-base">{t(lang, titleKey)}</span>
              <span className="service-carousel-badge mt-0.5 inline-flex rounded-full bg-white/80 px-2 py-0.5 text-[8px] font-extrabold text-emerald-800 ring-1 ring-emerald-100 sm:text-[9px]">{badge}</span>
          </span>
        </span>
        <span className="service-carousel-description relative block min-h-[2.2em] w-full text-[9px] leading-3.5 text-slate-600 sm:text-[11px] sm:leading-4 md:text-xs md:leading-5">
          <span aria-hidden={!isCentered} className={`absolute inset-x-0 top-0 line-clamp-2 transition-opacity duration-200 ${isCentered ? 'opacity-100' : 'opacity-0'}`}>{t(lang, descriptionKey)}</span>
          <span aria-hidden={isCentered} className={`absolute inset-x-0 top-0 line-clamp-1 transition-opacity duration-200 ${isCentered ? 'opacity-0' : 'opacity-100'}`}>{t(lang, descriptionKey)}</span>
        </span>
        <button
          type="button"
          disabled={!isCentered}
          tabIndex={isCentered ? 0 : -1}
          aria-hidden={!isCentered}
          onClick={(event) => {
            event.stopPropagation();
            onInteraction();
            onNavigate(tab);
          }}
          className={`inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1.5 text-[9px] font-extrabold text-white shadow-sm transition-[opacity,background-color] duration-200 hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:pointer-events-none sm:rounded-xl sm:px-3 sm:py-2 sm:text-[10px] md:text-xs ${isCentered ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        >
          {action}<ArrowUpRight size={14} />
        </button>
      </span>
    </>
  );
});

interface PointerDrag {
  pointerId: number;
  startX: number;
  startY: number;
  card: ServiceTab | null;
  captureTarget: Element;
}

export default function ServiceShowcase({ lang, onNavigate }: ServiceShowcaseProps) {
  const dragRef = useRef<PointerDrag | null>(null);
  const suppressClickRef = useRef<ServiceTab | null>(null);
  const preloadRef = useRef<HTMLLinkElement | null>(null);
  const cardElementsRef = useRef(new Map<ServiceTab, HTMLElement>());
  const navigationLockedRef = useRef(false);
  const navigationTimerRef = useRef<number | null>(null);
  const queuedTargetRef = useRef<number | null>(null);
  const navigateRef = useRef<(direction: -1 | 1, queuedTarget?: number) => void>(() => {});
  const [activeIndex, setActiveIndex] = useState(0);
  const [teleportedTab, setTeleportedTab] = useState<ServiceTab | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [interactionId, setInteractionId] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const markInteraction = useCallback(() => setInteractionId((current) => current + 1), []);
  const preloadImage = useCallback((image: string) => {
    const url = new URL(image, document.baseURI).href;
    if (preloadRef.current?.href === url) return;
    preloadRef.current?.remove();
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = image;
    document.head.appendChild(link);
    preloadRef.current = link;
  }, []);

  const navigate = useCallback((direction: -1 | 1, queuedTarget?: number) => {
    const count = SERVICE_TABS.length;
    if (count <= 1 || navigationLockedRef.current) return;

    const currentIndex = activeIndexRef.current;
    const nextIndex = wrapServiceIndex(currentIndex + direction);
    queuedTargetRef.current = queuedTarget === undefined ? null : wrapServiceIndex(queuedTarget);

    const teleport = count === 3
      ? SERVICE_TABS.find((_, index) => {
        const previousOffset = circularOffset(index, currentIndex, count);
        const nextOffset = circularOffset(index, nextIndex, count);
        return (previousOffset === -1 && nextOffset === 1) || (previousOffset === 1 && nextOffset === -1);
      }) ?? null
      : null;

    navigationLockedRef.current = true;
    setTeleportedTab(teleport);
    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);
    preloadImage(SERVICE_IMAGES[SERVICE_TABS[nextIndex]]);
    markInteraction();
    navigationTimerRef.current = window.setTimeout(() => {
      navigationLockedRef.current = false;
      navigationTimerRef.current = null;
      const target = queuedTargetRef.current;
      if (target === null) return;
      if (target === activeIndexRef.current) {
        queuedTargetRef.current = null;
        return;
      }
      const nextDirection = shortestDirection(target, activeIndexRef.current, count);
      if (nextDirection !== 0) navigateRef.current(nextDirection, target);
    }, reducedMotion ? 0 : SERVICE_TRANSITION_MS);
  }, [markInteraction, preloadImage, reducedMotion]);
  navigateRef.current = navigate;

  const selectService = useCallback((index: number) => {
    if (navigationLockedRef.current) return;
    const target = wrapServiceIndex(index);
    const direction = shortestDirection(target, activeIndexRef.current, SERVICE_TABS.length);
    if (direction === 0) {
      queuedTargetRef.current = null;
      markInteraction();
      return;
    }
    navigate(direction, target);
  }, [markInteraction, navigate]);

  const navigateToService = useCallback((tab: TabKey) => {
    markInteraction();
    onNavigate(tab);
  }, [markInteraction, onNavigate]);
  const step = useCallback((direction: -1 | 1) => navigate(direction), [navigate]);
  const nextImage = SERVICE_IMAGES[SERVICE_TABS[wrapServiceIndex(activeIndex + 1)]];
  const showcaseStyle: ShowcaseStyle = {
    '--card-h': '1.6',
    '--side-scale': '0.8',
    '--duration': `${SERVICE_TRANSITION_MS}ms`,
    '--ease': 'cubic-bezier(0.22, 1, 0.36, 1)',
  };

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(motionPreference.matches);
    updatePreference();
    motionPreference.addEventListener('change', updatePreference);
    return () => {
      motionPreference.removeEventListener('change', updatePreference);
    };
  }, []);

  useLayoutEffect(() => {
    if (teleportedTab === null) return;
    const card = cardElementsRef.current.get(teleportedTab);
    if (card) void card.offsetWidth;
    const frame = window.requestAnimationFrame(() => setTeleportedTab(null));
    return () => window.cancelAnimationFrame(frame);
  }, [activeIndex, teleportedTab]);

  useEffect(() => {
    if (SERVICE_TABS.length <= 1 || hovered || focused || touching) return;
    const preloadTimer = window.setTimeout(() => preloadImage(nextImage), SERVICE_AUTOPLAY_MS - 700);
    const timer = window.setTimeout(() => {
      navigate(1);
    }, SERVICE_AUTOPLAY_MS);
    return () => {
      window.clearTimeout(preloadTimer);
      window.clearTimeout(timer);
    };
  }, [activeIndex, focused, hovered, interactionId, navigate, nextImage, preloadImage, reducedMotion, touching]);

  useEffect(() => () => {
    if (navigationTimerRef.current !== null) window.clearTimeout(navigationTimerRef.current);
    preloadRef.current?.remove();
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : event.currentTarget;
    if (target.closest('button')) return;
    suppressClickRef.current = null;
    const cardElement = target.closest<HTMLElement>('[data-service-card]');
    const card = cardElement?.dataset.serviceCard;
    const serviceTab = SERVICE_TABS.find((tab) => tab === card) ?? null;
    const captureTarget = cardElement ?? event.currentTarget;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      card: serviceTab,
      captureTarget,
    };
    captureTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    setTouching(false);
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.captureTarget.hasPointerCapture(event.pointerId)) drag.captureTarget.releasePointerCapture(event.pointerId);

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (Math.abs(deltaX) < 36 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    if (drag.card) suppressClickRef.current = drag.card;
    step(deltaX < 0 ? 1 : -1);
  };

  const handlePointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    setTouching(false);
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.captureTarget.hasPointerCapture(event.pointerId)) drag.captureTarget.releasePointerCapture(event.pointerId);
  };

  const handleStageKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  };

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden">
      <header className="flex min-h-[22svh] shrink-0 flex-col items-center justify-center px-3 text-center">
        <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[.24em] text-emerald-700">THREE SERVICES · ONE ACCOUNT</p>
        <h2 className={`text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl ${lang === 'bn' ? 'font-bangla' : ''}`}>
          <span>{lang === 'bn' ? 'একসাথে সব ' : 'One connected '}</span>
          <span className="text-emerald-700">{lang === 'bn' ? 'কৃষিসেবা' : 'journey'}</span>
        </h2>
        <span aria-hidden="true" className="mx-auto mt-3 block h-1 w-12 rounded-full bg-gradient-to-r from-lime-400 to-emerald-700" />
      </header>

      <div
        className="flex min-h-0 flex-1 flex-col justify-center"
        onKeyDown={handleStageKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onPointerDownCapture={(event) => {
          if (event.pointerType === 'touch') setTouching(true);
        }}
        onPointerUpCapture={() => setTouching(false)}
        onPointerCancelCapture={() => setTouching(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
        }}
      >
        <div
          className="service-carousel-stage relative isolate flex min-h-[67svh] flex-1 touch-pan-y items-center overflow-hidden [--peek:32px] max-[639px]:[--peek:18px]"
          style={showcaseStyle}
          role="region"
          tabIndex={0}
          aria-label={lang === 'bn' ? 'কৃষিসেবা ক্যারোসেল' : 'Agricultural services carousel'}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          {SERVICE_TABS.flatMap((tab, index) => {
            const offset = circularOffset(index, activeIndex, SERVICE_TABS.length);
            if (SERVICE_TABS.length === 2 && offset !== 0) {
              return [
                { tab, offset: -1, key: tab },
                { tab, offset: 1, key: `${tab}-right` },
              ];
            }
            return [{ tab, offset, key: tab }];
          }).map(({ tab, offset, key }) => {
            const isCentered = offset === 0;
            const isVisible = Math.abs(offset) <= 1;
            const isTeleported = teleportedTab === tab;
            const titleKey = tab === 'doctor' ? 'doctorAction' : tab === 'credit' ? 'creditAction' : 'marketAction';
            const descriptionKey = tab === 'doctor' ? 'doctorDesc' : tab === 'credit' ? 'creditDesc' : 'marketDesc';
            const sideDirection = offset < 0 ? '-' : '+';
            const hiddenTransform = 'translate3d(-50%, -50%, 0) scale(var(--side-scale))';
            const style: CSSProperties = {
              left: '50%',
              top: '50%',
              aspectRatio: 'var(--card-h)',
              opacity: isTeleported ? 0 : isCentered ? 1 : isVisible ? 0.55 : 0,
              zIndex: isCentered ? 30 : isVisible ? 10 : 0,
              pointerEvents: isVisible ? 'auto' : 'none',
              transform: isCentered
                ? 'translate3d(-50%, -50%, 0) scale(1)'
                : isVisible
                  ? `translate3d(calc(-50% ${sideDirection} ((50% * (1 - var(--side-scale))) + var(--peek))), -50%, 0) scale(var(--side-scale))`
                  : hiddenTransform,
              transformOrigin: 'center center',
              transitionProperty: isTeleported ? 'none' : 'transform, opacity',
              transitionDuration: reducedMotion ? '0ms' : 'var(--duration)',
              transitionTimingFunction: 'var(--ease)',
            };

            return (
              <article
                key={key}
                ref={(element) => {
                  if (element) cardElementsRef.current.set(tab, element);
                  else cardElementsRef.current.delete(tab);
                }}
                data-center={isCentered}
                data-service-card={tab}
                role="group"
                aria-roledescription={lang === 'bn' ? 'স্লাইড' : 'slide'}
                tabIndex={isCentered ? 0 : -1}
                aria-hidden={!isCentered}
                aria-label={`${t(lang, titleKey)}: ${t(lang, descriptionKey)}`}
                aria-current={isCentered ? 'true' : undefined}
                className={`service-carousel-card absolute left-1/2 top-1/2 w-[62%] max-[639px]:w-[84%] cursor-pointer overflow-hidden rounded-3xl border-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${isCentered ? 'bg-white shadow-[0_14px_36px_rgba(15,73,50,.12)]' : 'bg-white/90 shadow-[0_8px_24px_rgba(15,73,50,.08)]'}`}
                style={style}
                onClick={() => {
                  if (suppressClickRef.current === tab) {
                    suppressClickRef.current = null;
                    return;
                  }
                  if (isCentered) markInteraction();
                  else navigate(offset < 0 ? -1 : 1);
                }}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
                  suppressClickRef.current = null;
                  event.preventDefault();
                  if (isCentered) markInteraction();
                  else navigate(offset < 0 ? -1 : 1);
                }}
              >
                <ServiceCardContent
                  lang={lang}
                  tab={tab}
                  isCentered={isCentered}
                  onNavigate={navigateToService}
                  onInteraction={markInteraction}
                />
              </article>
            );
          })}

          {SERVICE_TABS.length > 1 && (
            <>
              <button
                type="button"
                aria-label={lang === 'bn' ? 'আগের কৃষিসেবা' : 'Previous farm service'}
                className="absolute left-0 top-[40%] z-40 grid h-7 w-7 place-items-center rounded-full bg-[#355B45] text-white shadow-sm transition hover:bg-[#294735] hover:text-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#355B45] sm:h-9 sm:w-9"
                onClick={() => step(-1)}
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={lang === 'bn' ? 'পরের কৃষিসেবা' : 'Next farm service'}
                className="absolute right-0 top-[40%] z-40 grid h-7 w-7 place-items-center rounded-full bg-[#355B45] text-white shadow-sm transition hover:bg-[#294735] hover:text-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#355B45] sm:h-9 sm:w-9"
                onClick={() => step(1)}
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <div className="flex min-h-[11svh] shrink-0 items-center justify-center gap-2.5" role="group" aria-label={lang === 'bn' ? 'কৃষিসেবা বাছুন' : 'Choose a service'}>
          {SERVICE_TABS.map((tab, index) => {
            const titleKey = tab === 'doctor' ? 'doctorAction' : tab === 'credit' ? 'creditAction' : 'marketAction';
            const isActive = activeIndex === index;
            return (
              <button
                key={tab}
                type="button"
                aria-label={`${lang === 'bn' ? 'সেবা দেখুন' : 'Show'}: ${t(lang, titleKey)}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => selectService(index)}
                className={`h-2.5 rounded-full transition-all duration-300 ${isActive ? 'w-7 bg-[#355B45]' : 'w-2.5 bg-[#B7DDB0] hover:bg-[#8FBF9F]'}`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
