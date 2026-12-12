import React, { useEffect, useRef, useState } from 'react';
import { I18nDict } from '../data/i18n';
import { BESTSELLER_IDS, BRAND_LOGO_URL, PRODUCTS, WHATSAPP_BASE_URL } from '../data/products';
import { Lang, PageView } from '../types';
import { smoothScrollToY, spawnSparkles, triggerJellyPop } from '../utils/animations';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  t: I18nDict;
  lang: Lang;
  wishlist: string[];
  onNavigateView: (view: PageView) => void;
  onJumpIpCatalog: (ip: string) => void;
  onOpenDetail: (productId: string, imgEl: HTMLImageElement | null) => void;
  onAddToCart: (productId: string, sourceEl: HTMLElement | null) => void;
  onToggleWishlist: (productId: string, sourceEl: HTMLElement | null) => void;
}

const SLIDE_TARGETS = [
  { id: 'hero', label: '01 Hero' },
  { id: 'home-ip-series', label: '02 IP' },
  { id: 'home-bestsellers', label: '03 Picks' },
  { id: 'home-reviews', label: '04 Reviews' },
  { id: 'home-about', label: '05 Brand' },
  { id: 'home-socials', label: '06 Socials' },
] as const;

const MOTTOS = [
  'CARRY A SMILE ♡',
  'MOCHI BEAR SAYS HI ♡',
  '100% ORIGINAL IP ♡',
  'FREE MY SHIPPING RM50+ ♡',
];

export const HomeView: React.FC<HomeViewProps> = ({
  t,
  lang,
  wishlist,
  onNavigateView,
  onJumpIpCatalog,
  onOpenDetail,
  onAddToCart,
  onToggleWishlist,
}) => {
  const [activeSlide, setActiveSlide] = useState<string>('hero');
  const [scrollPct, setScrollPct] = useState(0);
  const [mottoIdx, setMottoIdx] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const logoCardRef = useRef<HTMLDivElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const logoPillRef = useRef<HTMLSpanElement | null>(null);
  const groupPillRef = useRef<HTMLSpanElement | null>(null);
  const ipGridRef = useRef<HTMLDivElement | null>(null);

  const bestsellers = BESTSELLER_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );

  // Scroll progress bar & Hero 3-layer parallax
  useEffect(() => {
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
      setScrollPct(pct);

      const layers = rootRef.current?.querySelectorAll<HTMLElement>('#hero [data-parallax-speed]');
      if (!layers) return;
      const reduceMotion = reducedMotionQuery.matches;
      const sy = window.scrollY;
      layers.forEach((layer) => {
        if (reduceMotion) {
          layer.style.transform = '';
          return;
        }
        const speed = Number(layer.getAttribute('data-parallax-speed')) || 1;
        const clampedScroll = Math.min(sy, 720);
        const offset = (1 - speed) * clampedScroll * 0.35;
        layer.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Slide IntersectionObserver & Reveal Items
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const slides = Array.from(root.querySelectorAll<HTMLElement>('.ppt-slide'));
    const revealEls = Array.from(root.querySelectorAll<HTMLElement>('.reveal-item'));

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        let batchIdx = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.style.transitionDelay = `${batchIdx * 90}ms`;
            target.classList.add('is-visible');
            batchIdx++;
            obs.unobserve(target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const slideObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const slideEl = entry.target as HTMLElement;
            slideEl.classList.add('is-slide-active');
            slideEl.querySelectorAll<HTMLElement>('.reveal-item').forEach((el, idx) => {
              el.style.transitionDelay = `${idx * 90}ms`;
              el.classList.add('is-visible');
            });
            setActiveSlide(slideEl.id);
          }
        });
      },
      { threshold: 0.22, rootMargin: '-8% 0px -12% 0px' }
    );
    slides.forEach((slide) => slideObserver.observe(slide));

    return () => {
      revealObserver.disconnect();
      slideObserver.disconnect();
    };
  }, []);

  // Draggable IP cards with parabolic spring return + cursor spotlight
  useEffect(() => {
    const grid = ipGridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.ip-drag-card'));
    const cleanups: (() => void)[] = [];

    const handleGridMove = (e: MouseEvent) => {
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--card-mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--card-mouse-y', `${e.clientY - rect.top}px`);
      });
    };
    const handleGridLeave = () => {
      cards.forEach((card) => {
        card.style.setProperty('--card-mouse-x', '-500px');
        card.style.setProperty('--card-mouse-y', '-500px');
      });
    };
    grid.addEventListener('mousemove', handleGridMove);
    grid.addEventListener('mouseleave', handleGridLeave);
    cleanups.push(() => {
      grid.removeEventListener('mousemove', handleGridMove);
      grid.removeEventListener('mouseleave', handleGridLeave);
    });

    cards.forEach((card) => {
      let dragging = false;
      let activePointerId: number | null = null;
      let startPointerX = 0;
      let startPointerY = 0;
      let curX = 0;
      let curY = 0;
      let vx = 0;
      let vy = 0;
      let lastMoveTime = 0;
      let lastMoveX = 0;
      let lastMoveY = 0;
      let springRafId: number | null = null;

      const applyCardTransform = (x: number, y: number, rot: number, scale: number) => {
        card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      };

      const onWindowMove = (e: PointerEvent) => {
        if (!dragging || e.pointerId !== activePointerId) return;
        const now = performance.now();
        const dt = Math.max(8, now - lastMoveTime) / 1000;
        const nextX = e.clientX - startPointerX;
        const nextY = e.clientY - startPointerY;
        vx = (nextX - lastMoveX) / dt;
        vy = (nextY - lastMoveY) / dt;
        lastMoveX = nextX;
        lastMoveY = nextY;
        lastMoveTime = now;
        curX = nextX;
        curY = nextY;
        const rot = Math.max(-10, Math.min(10, curX * 0.045));
        applyCardTransform(curX, curY, rot, 1.025);
      };

      const onWindowUp = (e: PointerEvent) => {
        if (!dragging || (e.pointerId !== undefined && e.pointerId !== activePointerId)) return;
        dragging = false;
        activePointerId = null;
        window.removeEventListener('pointermove', onWindowMove);
        window.removeEventListener('pointerup', onWindowUp);
        window.removeEventListener('pointercancel', onWindowUp);
        card.classList.remove('is-dragging');

        if (Math.hypot(curX, curY) < 2) {
          curX = 0;
          curY = 0;
          card.style.transform = '';
          return;
        }

        card.classList.add('is-returning');
        vx = Math.max(-900, Math.min(900, vx * 0.25));
        vy = Math.max(-900, Math.min(900, vy * 0.25)) - Math.min(360, Math.abs(curX) * 1.6);

        const stiffness = 175;
        const damping = 18;
        let prevTime = performance.now();

        const springStep = (now: number) => {
          const dt = Math.min(0.032, Math.max(0.004, (now - prevTime) / 1000));
          prevTime = now;

          const ax = -stiffness * curX - damping * vx;
          const ay = -stiffness * curY - damping * vy;
          vx += ax * dt;
          vy += ay * dt;
          curX += vx * dt;
          curY += vy * dt;

          const dist = Math.hypot(curX, curY);
          const speed = Math.hypot(vx, vy);
          const rot = Math.max(-10, Math.min(10, curX * 0.045));
          const sc = 1 + Math.min(0.025, dist * 0.00018);

          if (dist < 0.35 && speed < 3) {
            springRafId = null;
            curX = 0;
            curY = 0;
            vx = 0;
            vy = 0;
            card.style.transform = '';
            card.classList.remove('is-returning');
            return;
          }

          applyCardTransform(curX, curY, rot, sc);
          springRafId = requestAnimationFrame(springStep);
        };

        springRafId = requestAnimationFrame(springStep);
      };

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        const target = e.target as HTMLElement;
        if (target.closest('button, a')) return;
        e.preventDefault();
        if (springRafId) {
          cancelAnimationFrame(springRafId);
          springRafId = null;
        }
        card.classList.remove('is-returning');
        dragging = true;
        activePointerId = e.pointerId;
        startPointerX = e.clientX - curX;
        startPointerY = e.clientY - curY;
        lastMoveX = curX;
        lastMoveY = curY;
        lastMoveTime = performance.now();
        vx = 0;
        vy = 0;
        card.classList.add('is-dragging');
        window.addEventListener('pointermove', onWindowMove);
        window.addEventListener('pointerup', onWindowUp);
        window.addEventListener('pointercancel', onWindowUp);
      };

      card.addEventListener('pointerdown', onPointerDown);
      cleanups.push(() => {
        card.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onWindowMove);
        window.removeEventListener('pointerup', onWindowUp);
        window.removeEventListener('pointercancel', onWindowUp);
        if (springRafId) cancelAnimationFrame(springRafId);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  const handleLogoMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = logoCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1000px) rotateX(${(-py * 12).toFixed(2)}deg) rotateY(${(px * 12).toFixed(2)}deg) scale(1.015)`;
  };

  const handleLogoLeave = () => {
    if (logoCardRef.current) {
      logoCardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
    }
  };

  const triggerLogoReaction = (clientX?: number, clientY?: number) => {
    setMottoIdx((prev) => (prev + 1) % MOTTOS.length);

    if (logoPillRef.current) {
      logoPillRef.current.classList.remove('lumaa-pill-pop');
      void logoPillRef.current.offsetWidth;
      logoPillRef.current.classList.add('lumaa-pill-pop');
    }
    if (groupPillRef.current) {
      groupPillRef.current.classList.remove('lumaa-neighbor-recoil');
      void groupPillRef.current.offsetWidth;
      groupPillRef.current.classList.add('lumaa-neighbor-recoil');
    }
    if (logoImgRef.current) {
      triggerJellyPop(logoImgRef.current);
    }

    const rect = logoCardRef.current?.getBoundingClientRect();
    const originX = clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
    const originY = clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);
    spawnSparkles(originX, originY);
  };

  return (
    <div ref={rootRef} id="home-view" className="view-stage">
      {/* Top Progress Bar */}
      <div id="ppt-progress-bar" aria-hidden="true" style={{ width: `${scrollPct.toFixed(1)}%` }} />

      {/* Right Slide Rail */}
      <nav
        id="ppt-slide-rail"
        aria-label="Slide Navigation"
        className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2.5 px-2.5 py-3 rounded-full bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant/40 shadow-sm"
      >
        {SLIDE_TARGETS.map((slide) => (
          <button
            key={slide.id}
            type="button"
            aria-current={activeSlide === slide.id ? 'true' : 'false'}
            aria-label={slide.label}
            onClick={() => {
              const target = document.getElementById(slide.id);
              if (!target) return;
              const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 68);
              smoothScrollToY(y, 560);
            }}
            className="ppt-rail-btn group flex items-center gap-2 cursor-pointer"
          >
            <span className="opacity-0 group-hover:opacity-100 transition-opacity font-mono text-[11px] text-light-on-surface bg-light-surface-container-lowest px-2 py-0.5 rounded-full border border-light-outline-variant/40 shadow-sm whitespace-nowrap">
              {slide.label}
            </span>
            <span className="ppt-rail-dot w-2.5 h-2 rounded-full bg-light-outline-variant/80" />
          </button>
        ))}
      </nav>

      {/* SECTION 1: HERO BRAND SHOWCASE */}
      <section
        id="hero"
        className="ppt-slide is-slide-active relative overflow-hidden lumaa-hero-gradient border-b border-light-outline-variant/30 py-14 lg:py-20"
      >
        <div data-parallax-speed="0.3" aria-hidden="true" className="lumaa-parallax-layer pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="absolute -top-24 -left-20 w-[420px] h-[420px] rounded-full opacity-45"
            style={{ background: 'radial-gradient(circle, rgba(255, 223, 153, 0.65) 0%, transparent 70%)' }}
          />
          <div
            className="absolute -bottom-28 right-[10%] w-[520px] h-[520px] rounded-full opacity-40"
            style={{ background: 'radial-gradient(circle, rgba(243, 185, 170, 0.6) 0%, transparent 70%)' }}
          />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Left Copy */}
          <div data-parallax-speed="0.7" className="lumaa-parallax-layer lg:col-span-7 flex flex-col gap-gutter-lg reveal-item is-visible">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant/60 shadow-sm">
              <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-label text-label-sm text-light-secondary">{t.hero_badge}</span>
            </div>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface tracking-tight text-balance">
              {t.hero_title_pre}
              <br className="hidden sm:inline" />
              <span className="text-light-primary">{t.hero_title_brand}</span>
              {t.hero_title_post}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              {t.hero_desc_pre}
              <strong>{t.hero_desc_strong}</strong>
              {t.hero_desc_post}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-2">
              <button
                type="button"
                onClick={() => onNavigateView('merch')}
                className="lumaa-magnetic lumaa-hover-btn lumaa-primary-breath inline-flex items-center gap-2 px-7 py-3.5 rounded-full lumaa-ribbon-gradient text-light-on-primary shadow-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  storefront
                </span>
                <span className="font-label text-label-lg whitespace-nowrap">{t.hero_cta_merch}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateView('socials')}
                className="lumaa-hover-btn lumaa-secondary-muted inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px] text-light-secondary" aria-hidden="true">
                  local_shipping
                </span>
                <span className="font-label text-label-lg whitespace-nowrap">{t.hero_cta_track}</span>
              </button>
            </div>

            {/* Key Brand Promises */}
            <div className="grid grid-cols-3 gap-gutter-md pt-4 border-t border-light-outline-variant/40 max-w-xl">
              <div>
                <p className="font-title text-title-lg text-light-primary tabular-nums">{t.promise_1_title}</p>
                <p className="font-body text-body-md text-light-on-surface-variant">{t.promise_1_desc}</p>
              </div>
              <div>
                <p className="font-title text-title-lg text-light-primary tabular-nums">{t.promise_2_title}</p>
                <p className="font-body text-body-md text-light-on-surface-variant">{t.promise_2_desc}</p>
              </div>
              <div>
                <p className="font-title text-title-lg text-light-primary tabular-nums">{t.promise_3_title}</p>
                <p className="font-body text-body-md text-light-on-surface-variant">{t.promise_3_desc}</p>
              </div>
            </div>
          </div>

          {/* Right Brand Showcase Card */}
          <div data-parallax-speed="1.5" className="lumaa-parallax-layer lg:col-span-5 reveal-item is-visible">
            <div
              ref={logoCardRef}
              role="button"
              tabIndex={0}
              aria-label="LUMAA LIFE Interactive Logo"
              onMouseMove={handleLogoMove}
              onMouseLeave={handleLogoLeave}
              onClick={(e) => triggerLogoReaction(e.clientX, e.clientY)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerLogoReaction();
                }
              }}
              className="lumaa-logo-card relative rounded-xl lumaa-butter-gradient p-gutter-lg shadow-lg border border-light-outline-variant/50"
            >
              <div className="rounded-lg bg-brand-cream p-gutter-lg flex flex-col items-center text-center gap-gutter-md border border-light-outline-variant/30">
                <img
                  ref={logoImgRef}
                  src={BRAND_LOGO_URL}
                  alt="LUMAA LIFE 品牌官方标志"
                  referrerPolicy="no-referrer"
                  className="lumaa-logo-img w-full max-w-[320px] rounded-md object-contain shadow-sm"
                />
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <span
                    ref={logoPillRef}
                    className="px-3.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm whitespace-nowrap"
                  >
                    {MOTTOS[mottoIdx]}
                  </span>
                  <span
                    ref={groupPillRef}
                    className="px-3.5 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/40 text-light-secondary font-mono text-mono-md whitespace-nowrap"
                  >
                    LUMAA GROUP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOME SECTION 1: FLAGSHIP IP SERIES */}
      <section id="home-ip-series" className="ppt-slide py-16 lg:py-20 lumaa-dark-gradient text-dark-on-surface">
        <div className="max-w-[1200px] mx-auto px-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-10 reveal-item">
            <div>
              <p className="font-label text-label-lg text-dark-tertiary mb-1">{t.home_ip_eyebrow}</p>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface">
                {t.home_ip_title}
              </h2>
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">{t.home_ip_desc}</p>
          </div>

          <div ref={ipGridRef} className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <article className="spotlight-card ip-drag-card rounded-xl p-gutter-lg border border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-md reveal-item">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-dark-surface-container-high font-mono text-mono-md text-dark-tertiary">
                    SERIES 01
                  </span>
                  <span className="material-symbols-outlined text-[24px] text-dark-tertiary" aria-hidden="true">
                    palette
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-dark-on-surface mb-2">{t.home_ip1_title}</h3>
                <p className="font-body text-body-md text-dark-on-surface-variant">{t.home_ip1_desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onJumpIpCatalog('Mochi Bear IP')}
                className="self-start inline-flex items-center gap-1.5 font-label text-label-lg text-dark-tertiary hover:underline cursor-pointer"
              >
                <span>{t.home_ip_cta}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </article>

            <article className="spotlight-card ip-drag-card rounded-xl p-gutter-lg border border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-md reveal-item">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-dark-surface-container-high font-mono text-mono-md text-dark-primary">
                    SERIES 02
                  </span>
                  <span className="material-symbols-outlined text-[24px] text-dark-primary" aria-hidden="true">
                    auto_stories
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-dark-on-surface mb-2">{t.home_ip2_title}</h3>
                <p className="font-body text-body-md text-dark-on-surface-variant">{t.home_ip2_desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onJumpIpCatalog('Studio Butter')}
                className="self-start inline-flex items-center gap-1.5 font-label text-label-lg text-dark-primary hover:underline cursor-pointer"
              >
                <span>{t.home_ip_cta}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </article>

            <article className="spotlight-card ip-drag-card rounded-xl p-gutter-lg border border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-md reveal-item">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-dark-surface-container-high font-mono text-mono-md text-dark-secondary">
                    SERIES 03
                  </span>
                  <span className="material-symbols-outlined text-[24px] text-dark-secondary" aria-hidden="true">
                    local_mall
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-dark-on-surface mb-2">{t.home_ip3_title}</h3>
                <p className="font-body text-body-md text-dark-on-surface-variant">{t.home_ip3_desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onJumpIpCatalog('LUMAA Studio')}
                className="self-start inline-flex items-center gap-1.5 font-label text-label-lg text-dark-secondary hover:underline cursor-pointer"
              >
                <span>{t.home_ip_cta}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* HOME SECTION 2: BEST SELLERS */}
      <section id="home-bestsellers" className="ppt-slide py-16 lg:py-20 lumaa-merch-gradient border-b border-light-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-10 reveal-item">
            <div>
              <p className="font-label text-label-lg text-light-primary mb-1">{t.home_best_eyebrow}</p>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                {t.home_best_title}
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">{t.home_best_desc}</p>
          </div>

          <div id="bestseller-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {bestsellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                lang={lang}
                t={t}
                wished={wishlist.includes(product.id)}
                onOpenDetail={onOpenDetail}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-gutter-md reveal-item">
            <button
              type="button"
              onClick={() => onNavigateView('merch')}
              className="lumaa-hover-btn inline-flex items-center gap-2 px-7 py-3 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-lg shadow-sm cursor-pointer"
            >
              <span>{t.home_best_cta}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('catalog')}
              className="lumaa-hover-btn inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg shadow-sm cursor-pointer"
            >
              <span>{t.home_best_catalog_cta}</span>
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                tune
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* HOME SECTION 3: CUSTOMER REVIEWS */}
      <section id="home-reviews" className="ppt-slide py-16 lg:py-20 lumaa-social-gradient border-b border-light-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-10 reveal-item">
            <div>
              <p className="font-label text-label-lg text-light-primary mb-1">{t.home_rev_eyebrow}</p>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                {t.home_rev_title}
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">{t.home_rev_desc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg mb-12">
            {[
              { stars: 5, score: '5.0', quote: t.rev1_quote, author: 'Jia Yi · Kuala Lumpur', item: t.rev1_item },
              { stars: 4, score: '4.0', quote: t.rev2_quote, author: 'Priya · Subang Jaya', item: t.rev2_item },
              { stars: 3, score: '3.0', quote: t.rev3_quote, author: 'Aiman · Shah Alam', item: t.rev3_item },
              { stars: 5, score: '5.0', quote: t.rev4_quote, author: 'Rachel · Kuching', item: t.rev4_item },
            ].map((rev) => (
              <article
                key={rev.author}
                className="lumaa-hover-card rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/50 p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md reveal-item"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="inline-flex items-center gap-0.5 text-light-primary" aria-label={`${rev.stars} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((idx) => (
                        <span
                          key={idx}
                          className={`material-symbols-outlined text-[18px] ${
                            idx <= rev.stars ? '' : 'text-light-outline-variant'
                          }`}
                          style={idx <= rev.stars ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          star
                        </span>
                      ))}
                      <span className="ml-1.5 font-mono text-mono-md text-light-primary tabular-nums">{rev.score}</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-butter/70 font-mono text-mono-md text-light-on-tertiary-container">
                      Verified
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface leading-relaxed">{rev.quote}</p>
                </div>
                <div className="pt-3 border-t border-light-outline-variant/30 flex items-center justify-between gap-2">
                  <span className="font-label text-label-lg text-light-on-surface">{rev.author}</span>
                  <span className="font-label text-label-sm text-light-secondary">{rev.item}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOME SECTION 4: ABOUT US (STANDALONE) */}
      <section id="home-about" className="ppt-slide py-14 lg:py-16 bg-light-surface border-b border-light-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-gutter-lg">
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/50 p-gutter-lg lg:p-10 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg reveal-item">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-label text-label-sm text-light-primary tracking-wider">{t.home_about_eyebrow}</span>
                <span className="font-mono text-mono-md text-light-secondary">LUMAA GROUP</span>
              </div>
              <h2 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface mb-3">{t.about_title}</h2>
              <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant leading-relaxed">
                {t.home_about_desc}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
              <span className="px-3 py-1 rounded-full bg-brand-cream border border-light-outline-variant/40 font-mono text-mono-md text-light-secondary">
                SSM REGISTERED · MY
              </span>
              <button
                type="button"
                onClick={() => onNavigateView('about')}
                className="lumaa-hover-btn px-6 py-3 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-lg inline-flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>{t.home_about_cta}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* HOME SECTION 5: OFFICIAL SOCIALS (STANDALONE) */}
      <section id="home-socials" className="ppt-slide py-14 lg:py-16 lumaa-merch-gradient border-b border-light-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-8 reveal-item">
            <div>
              <p className="font-label text-label-lg text-light-primary mb-1">{t.home_soc_eyebrow}</p>
              <h2 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">{t.home_soc_title}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('socials')}
              className="self-start md:self-auto inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer"
            >
              <span>{t.home_soc_cta}</span>
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md mb-8 reveal-item">
            <a
              href="https://www.instagram.com/lumaalife?igsh=MXVydGF4aHMwc3N3ZA=="
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md border border-light-outline-variant/50 bg-light-surface-container-lowest p-4 flex items-center gap-3 shadow-sm"
            >
              <span
                className="lumaa-social-logo w-9 h-9 rounded-DEFAULT flex items-center justify-center shrink-0"
                style={{ background: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 52%, #8134AF 100%)' }}
              >
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
                </svg>
              </span>
              <span className="font-label text-label-sm text-light-on-surface truncate">Instagram</span>
            </a>

            <a
              href="https://www.facebook.com/share/1Dte1ddjKg/"
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md border border-light-outline-variant/50 bg-light-surface-container-lowest p-4 flex items-center gap-3 shadow-sm"
            >
              <span
                className="lumaa-social-logo w-9 h-9 rounded-DEFAULT flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#1877F2' }}
              >
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 21v-7.6h2.55l.38-2.96H13.5V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46c-.27-.04-1.2-.12-2.29-.12-2.27 0-3.82 1.38-3.82 3.92v2.18H7.86v2.96h2.57V21h3.07Z" />
                </svg>
              </span>
              <span className="font-label text-label-sm text-light-on-surface truncate">Facebook</span>
            </a>

            <a
              href="https://xhslink.com/m/3S6djVTHWs7"
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md border border-light-outline-variant/50 bg-light-surface-container-lowest p-4 flex items-center gap-3 shadow-sm"
            >
              <span
                className="lumaa-social-logo w-9 h-9 rounded-DEFAULT flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#FF2442' }}
              >
                <svg className="w-6 h-6 text-white" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                  <text x="16" y="20" textAnchor="middle" fontSize="10.5" fontWeight="800" fontFamily="system-ui, sans-serif" letterSpacing="-0.4">
                    小红书
                  </text>
                </svg>
              </span>
              <span className="font-label text-label-sm text-light-on-surface truncate">{t.soc_xhs_title}</span>
            </a>

            <a
              href="https://www.tiktok.com/@lumaa.life?_r=1&_t=ZS-97w75Xfuvdx"
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md border border-light-outline-variant/50 bg-light-surface-container-lowest p-4 flex items-center gap-3 shadow-sm"
            >
              <span
                className="lumaa-social-logo w-9 h-9 rounded-DEFAULT flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#111111' }}
              >
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
                </svg>
              </span>
              <span className="font-label text-label-sm text-light-on-surface truncate">TikTok</span>
            </a>

            <a
              href="https://t.me/LUMAALIFE"
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md border border-light-outline-variant/50 bg-light-surface-container-lowest p-4 flex items-center gap-3 shadow-sm"
            >
              <span
                className="lumaa-social-logo w-9 h-9 rounded-DEFAULT flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#229ED9' }}
              >
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.2 4.4 3.4 10.5c-1.08.43-1.07 1.04-.2 1.31l4.05 1.26 9.38-5.92c.44-.27.85-.12.52.17l-7.6 6.86-.28 4.18c.41 0 .59-.19.82-.41l1.97-1.91 4.1 3.03c.75.42 1.3.2 1.48-.7l2.69-12.67c.27-1.1-.42-1.6-1.13-1.2Z" />
                </svg>
              </span>
              <span className="font-label text-label-sm text-light-on-surface truncate">Telegram</span>
            </a>

            <a
              href={WHATSAPP_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md border border-light-outline-variant/50 bg-light-surface-container-lowest p-4 flex items-center gap-3 shadow-sm"
            >
              <span
                className="lumaa-social-logo w-9 h-9 rounded-DEFAULT flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#25D366' }}
              >
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.12c-.24.69-1.41 1.31-1.95 1.39-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.96-1.28-4.89-4.27-5.04-4.47-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.78-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.32 2.38 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.08.13.08.73-.16 1.42Z" />
                </svg>
              </span>
              <span className="font-label text-label-sm text-light-on-surface truncate">WhatsApp</span>
            </a>
          </div>

          {/* Clean Entry Bar for T&C & FAQ */}
          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-md reveal-item">
            <p className="font-body text-body-md text-light-on-surface-variant">{t.entry_bar_desc}</p>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => onNavigateView('policies')}
                className="px-5 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary">policy</span>
                <span>{t.entry_tc_btn}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('faq')}
                className="px-5 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary">help</span>
                <span>{t.entry_faq_btn}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
