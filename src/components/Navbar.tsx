import React, { useEffect, useRef, useState } from 'react';
import { I18nDict } from '../data/i18n';
import { BRAND_LOGO_URL } from '../data/products';
import { Lang, PageView, ProductCategory } from '../types';

interface NavbarProps {
  t: I18nDict;
  lang: Lang;
  currentView: PageView;
  isSticky: boolean;
  cartTotalQty: number;
  wishlistCount: number;
  onToggleLang: () => void;
  onNavigateView: (view: PageView) => void;
  onJumpMerchFilter: (filter: 'all' | ProductCategory) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  t,
  lang,
  currentView,
  isSticky,
  cartTotalQty,
  wishlistCount,
  onToggleLang,
  onNavigateView,
  onJumpMerchFilter,
  onOpenCart,
  onOpenWishlist,
}) => {
  const [openMenu, setOpenMenu] = useState<'merch' | 'about' | 'help' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const cartBtnRef = useRef<HTMLButtonElement | null>(null);

  const clearTimers = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
  };

  const handleEnter = (menu: 'merch' | 'about' | 'help') => {
    clearTimers();
    openTimerRef.current = window.setTimeout(() => {
      setOpenMenu(menu);
    }, 120);
  };

  const handleLeave = () => {
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 300);
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  // Magnetic button effect for Order List CTA (80px radius, 30% offset, max 12px)
  useEffect(() => {
    const btn = cartBtnRef.current;
    if (!btn) return;
    const handleMove = (e: MouseEvent) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const triggerRadius = Math.max(rect.width, rect.height) / 2 + 80;
      if (dist < triggerRadius) {
        const tx = Math.max(-12, Math.min(12, dx * 0.3));
        const ty = Math.max(-12, Math.min(12, dy * 0.3));
        btn.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      } else {
        btn.style.transform = 'translate3d(0, 0, 0)';
      }
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  const isHomeActive = currentView === 'home';
  const isMerchActive = currentView === 'merch' || currentView === 'catalog' || currentView === 'product-detail';
  const isAboutActive = currentView === 'about' || currentView === 'collaborators';
  const isHelpActive = currentView === 'policies' || currentView === 'faq' || currentView === 'socials';

  const navBtnClass = (active: boolean) =>
    `page-nav-btn inline-flex items-center gap-0.5 px-2.5 py-2 rounded-full font-label text-label-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
      active
        ? 'text-light-primary bg-light-surface-container-low'
        : 'text-light-on-surface hover:bg-light-surface-container-low'
    }`;

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-light-primary text-light-on-primary py-2 px-gutter-lg text-center">
        <p className="font-label text-label-sm tracking-wide">{t.announcement}</p>
      </div>

      {/* Sticky Navbar */}
      <header
        id="site-header"
        ref={navRef}
        className={`site-navbar sticky top-0 z-40 w-full border-b border-light-outline-variant/30 ${
          isSticky ? 'is-sticky' : ''
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-gutter-lg h-full flex items-center justify-between gap-gutter-sm">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateView('home');
            }}
            className="group flex items-center gap-gutter-sm shrink-0 text-left cursor-pointer"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="LUMAA LIFE Logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-DEFAULT object-cover border border-light-outline-variant/40 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105 bg-brand-cream"
            />
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-on-surface tracking-tight leading-tight">
                LUMAA LIFE
              </span>
              <span className="font-label text-label-sm text-light-secondary leading-tight">by LUMAA GROUP</span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label={lang === 'zh' ? '主导航' : 'Primary navigation'} className="hidden lg:flex items-center gap-0.5">
            <button type="button" onClick={() => onNavigateView('home')} className={navBtnClass(isHomeActive)}>
              <span>{t.nav_home}</span>
            </button>

            {/* Merch Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => handleEnter('merch')}
              onMouseLeave={handleLeave}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={openMenu === 'merch'}
                onClick={() => {
                  setOpenMenu(null);
                  onNavigateView('merch');
                }}
                className={navBtnClass(isMerchActive)}
              >
                <span>{t.nav_merch}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  expand_more
                </span>
              </button>

              <ul
                role="menu"
                className={`lumaa-dropdown-panel absolute left-0 top-full w-64 rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 shadow-xl py-2 z-50 ${
                  openMenu === 'merch' ? 'is-open' : ''
                }`}
              >
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigateView('catalog');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 font-label text-label-sm text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                      tune
                    </span>
                    <span>{t.dd_catalog}</span>
                  </button>
                </li>
                <li className="my-1 border-t border-light-outline-variant/30" role="separator" />
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onJumpMerchFilter('all');
                    }}
                    className="w-full text-left block px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    {t.dd_all}
                  </button>
                </li>
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onJumpMerchFilter('饰品挂件');
                    }}
                    className="w-full text-left block px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    {t.dd_acc}
                  </button>
                </li>
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onJumpMerchFilter('包袋收纳');
                    }}
                    className="w-full text-left block px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    {t.dd_bag}
                  </button>
                </li>
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onJumpMerchFilter('桌面文具');
                    }}
                    className="w-full text-left block px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    {t.dd_stat}
                  </button>
                </li>
              </ul>
            </div>

            {/* About & Collab Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => handleEnter('about')}
              onMouseLeave={handleLeave}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={openMenu === 'about'}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenu((prev) => (prev === 'about' ? null : 'about'));
                }}
                className={navBtnClass(isAboutActive)}
              >
                <span>{t.nav_about_group}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  expand_more
                </span>
              </button>

              <ul
                role="menu"
                className={`lumaa-dropdown-panel absolute left-0 top-full w-56 rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 shadow-xl py-2 z-50 ${
                  openMenu === 'about' ? 'is-open' : ''
                }`}
              >
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigateView('about');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px] text-light-primary" aria-hidden="true">
                      auto_awesome
                    </span>
                    <span>{t.nav_about}</span>
                  </button>
                </li>
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigateView('collaborators');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px] text-light-primary" aria-hidden="true">
                      verified
                    </span>
                    <span>{t.nav_creators}</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Help & T&C Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => handleEnter('help')}
              onMouseLeave={handleLeave}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={openMenu === 'help'}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenu((prev) => (prev === 'help' ? null : 'help'));
                }}
                className={navBtnClass(isHelpActive)}
              >
                <span>{t.nav_help}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  expand_more
                </span>
              </button>

              <ul
                role="menu"
                className={`lumaa-dropdown-panel absolute right-0 top-full w-60 rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 shadow-xl py-2 z-50 ${
                  openMenu === 'help' ? 'is-open' : ''
                }`}
              >
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigateView('socials');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px] text-light-primary" aria-hidden="true">
                      forum
                    </span>
                    <span>{t.nav_socials}</span>
                  </button>
                </li>
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigateView('policies');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px] text-light-primary" aria-hidden="true">
                      policy
                    </span>
                    <span>{t.entry_tc_btn}</span>
                  </button>
                </li>
                <li role="menuitem">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigateView('faq');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px] text-light-primary" aria-hidden="true">
                      help
                    </span>
                    <span>{t.entry_faq_btn}</span>
                  </button>
                </li>
              </ul>
            </div>
          </nav>

          {/* Header Actions: Language + Wishlist + Cart + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="lang-toggle-btn"
              onClick={onToggleLang}
              aria-label="切换语言 Switch Language"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/50 hover:bg-light-surface-container cursor-pointer transition-colors shrink-0 font-label text-label-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[17px] text-light-primary" aria-hidden="true">
                translate
              </span>
              <span id="lang-toggle-label">{lang === 'en' ? '中文' : 'EN'}</span>
            </button>

            <button
              type="button"
              id="open-wishlist-btn"
              onClick={onOpenWishlist}
              aria-label={t.btn_wishlist}
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/50 hover:bg-light-surface-container cursor-pointer transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
                favorite
              </span>
              <span className="hidden sm:inline font-label text-label-sm whitespace-nowrap">{t.btn_wishlist}</span>
              <span
                id="wishlist-count"
                className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-butter text-light-on-tertiary-container font-mono text-mono-md tabular-nums"
              >
                {wishlistCount}
              </span>
            </button>

            <button
              ref={cartBtnRef}
              type="button"
              id="open-cart-btn"
              onClick={onOpenCart}
              aria-label={t.btn_cart}
              className="lumaa-magnetic inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full lumaa-ribbon-gradient text-light-on-primary shadow-sm cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                shopping_bag
              </span>
              <span className="hidden sm:inline font-label text-label-lg whitespace-nowrap">{t.btn_cart}</span>
              <span
                id="cart-count"
                className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-butter text-light-on-tertiary-container font-mono text-mono-md tabular-nums"
              >
                {cartTotalQty}
              </span>
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low border border-light-outline-variant/50 text-light-on-surface hover:bg-light-surface-container cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute left-0 right-0 top-full bg-light-surface-container-lowest/98 backdrop-blur-lg border-b border-light-outline-variant/50 shadow-xl px-gutter-lg py-4 flex flex-col gap-1 z-50">
            {(
              [
                { view: 'home', label: t.nav_home, icon: 'home' },
                { view: 'merch', label: t.nav_merch, icon: 'storefront' },
                { view: 'catalog', label: t.nav_catalog, icon: 'tune' },
                { view: 'about', label: t.nav_about, icon: 'auto_awesome' },
                { view: 'collaborators', label: t.nav_creators, icon: 'verified' },
                { view: 'socials', label: t.nav_socials, icon: 'forum' },
                { view: 'policies', label: t.entry_tc_btn, icon: 'policy' },
                { view: 'faq', label: t.entry_faq_btn, icon: 'help' },
              ] as { view: PageView; label: string; icon: string }[]
            ).map((item) => (
              <button
                key={item.view}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateView(item.view);
                }}
                className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-DEFAULT font-label text-label-lg cursor-pointer transition-colors ${
                  currentView === item.view
                    ? 'bg-light-surface-container-low text-light-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>
    </>
  );
};
