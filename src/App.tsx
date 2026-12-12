import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AboutView } from './components/AboutView';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CollaboratorsView } from './components/CollaboratorsView';
import { FaqView } from './components/FaqView';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { MerchView } from './components/MerchView';
import { Navbar } from './components/Navbar';
import { PoliciesView } from './components/PoliciesView';
import { ProductDetailView } from './components/ProductDetailView';
import { SocialsView } from './components/SocialsView';
import { TermsModal } from './components/TermsModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { detectDefaultLang, I18N, LANG_KEY } from './data/i18n';
import { getCartKey, PRODUCTS } from './data/products';
import { CartItem, CatalogFilterState, Lang, PageView, ProductCategory } from './types';
import { flyProductToTarget, smoothScrollToY, triggerJellyPop } from './utils/animations';

const DEFAULT_CART: CartItem[] = [
  { key: 'ak-01::strawberry', id: 'ak-01', variantId: 'strawberry', qty: 1 },
  { key: 'tb-03::natural', id: 'tb-03', variantId: 'natural', qty: 1 },
];

const DEFAULT_WISHLIST: string[] = ['ak-01', 'nb-10'];

const DEFAULT_CATALOG_FILTER: CatalogFilterState = {
  ip: 'all',
  category: 'all',
  minPrice: null,
  maxPrice: null,
  sort: 'default',
};

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem('lumaa_cart');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is CartItem =>
            item &&
            typeof item.id === 'string' &&
            typeof item.variantId === 'string' &&
            typeof item.qty === 'number' &&
            item.qty > 0
        );
      }
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_CART;
}

function loadInitialWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem('lumaa_wishlist');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((id): id is string => typeof id === 'string');
      }
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_WISHLIST;
}

function hasAcceptedTerms(): boolean {
  try {
    if (window.localStorage.getItem('lumaa_terms_accepted') === '1') return true;
  } catch {
    // Ignore
  }
  try {
    if (window.sessionStorage.getItem('lumaa_terms_accepted') === '1') return true;
  } catch {
    // Ignore
  }
  return typeof window.name === 'string' && window.name.includes('lumaa_terms_accepted=1');
}

function persistTermsAccepted(): void {
  try {
    window.localStorage.setItem('lumaa_terms_accepted', '1');
  } catch {
    // Ignore
  }
  try {
    window.sessionStorage.setItem('lumaa_terms_accepted', '1');
  } catch {
    // Ignore
  }
  if (typeof window.name === 'string' && !window.name.includes('lumaa_terms_accepted=1')) {
    window.name = `${window.name} lumaa_terms_accepted=1`.trim();
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectDefaultLang());
  const t = I18N[lang];

  const [currentView, setCurrentView] = useState<PageView>('home');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [merchFilter, setMerchFilter] = useState<'all' | ProductCategory>('all');
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilterState>(DEFAULT_CATALOG_FILTER);
  const [detailProductId, setDetailProductId] = useState<string>('ak-01');

  const [cart, setCart] = useState<CartItem[]>(() => loadInitialCart());
  const [cartSelected, setCartSelected] = useState<Set<string>>(() => new Set(loadInitialCart().map((c) => c.key)));
  const [wishlist, setWishlist] = useState<string[]>(() => loadInitialWishlist());
  const [wishSelected, setWishSelected] = useState<Set<string>>(() => new Set(loadInitialWishlist()));

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [isSticky, setIsSticky] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const historyRef = useRef<{ view: PageView; scrollY: number }[]>([]);
  const navTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hans';
    document.title = t.page_title;
  }, [lang, t.page_title]);

  useEffect(() => {
    try {
      window.localStorage.setItem('lumaa_cart', JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem('lumaa_wishlist', JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist]);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsSticky(y > 80);
      setShowBackToTop(y > window.innerHeight * 0.9);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!hasAcceptedTerms()) {
      const timer = window.setTimeout(() => setShowTermsModal(true), 260);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    };
  }, []);

  const clearTransitionTimers = () => {
    if (navTimerRef.current) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (finishTimerRef.current) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  };

  const navigateView = useCallback(
    (nextView: PageView, opts?: { pushHistory?: boolean; scrollY?: number; skipLoader?: boolean }) => {
      const pushHistory = opts?.pushHistory !== false;
      const targetScroll = opts?.scrollY ?? 0;

      if (nextView === currentView && !opts?.skipLoader) {
        smoothScrollToY(targetScroll, 420);
        return;
      }

      if (pushHistory && currentView !== nextView) {
        historyRef.current.push({ view: currentView, scrollY: window.scrollY });
        if (historyRef.current.length > 20) historyRef.current.shift();
      }

      clearTransitionTimers();

      if (opts?.skipLoader) {
        setCurrentView(nextView);
        window.scrollTo({ top: targetScroll, behavior: 'auto' });
        return;
      }

      setIsTransitioning(true);
      navTimerRef.current = window.setTimeout(() => {
        setCurrentView(nextView);
        window.scrollTo({ top: targetScroll, behavior: 'auto' });
        finishTimerRef.current = window.setTimeout(() => {
          setIsTransitioning(false);
        }, 160);
      }, 170);
    },
    [currentView]
  );

  const handleBack = useCallback(() => {
    const prev = historyRef.current.pop();
    if (prev) {
      navigateView(prev.view, { pushHistory: false, scrollY: prev.scrollY });
    } else {
      navigateView('home', { pushHistory: false, scrollY: 0 });
    }
  }, [navigateView]);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === 'zh' ? 'en' : 'zh';
      try {
        window.localStorage.setItem(LANG_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleJumpMerchFilter = useCallback(
    (filter: 'all' | ProductCategory) => {
      setMerchFilter(filter);
      navigateView('merch');
    },
    [navigateView]
  );

  const handleJumpIpCatalog = useCallback(
    (ip: string) => {
      setCatalogFilter({ ...DEFAULT_CATALOG_FILTER, ip });
      navigateView('catalog');
    },
    [navigateView]
  );

  const handleOpenDetail = useCallback(
    (productId: string, imgEl: HTMLImageElement | null) => {
      const startRect = imgEl ? imgEl.getBoundingClientRect() : null;
      const startSrc = imgEl ? imgEl.src : '';

      setDetailProductId(productId);
      navigateView('product-detail', { skipLoader: Boolean(startRect) });

      if (startRect && startRect.width > 0 && startRect.height > 0 && startSrc) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const targetViewport = document.getElementById('detail-carousel-viewport');
            if (!targetViewport) return;
            const endRect = targetViewport.getBoundingClientRect();
            if (endRect.width <= 0 || endRect.height <= 0) return;

            const clone = document.createElement('img');
            clone.src = startSrc;
            clone.alt = '';
            clone.referrerPolicy = 'no-referrer';
            clone.style.position = 'fixed';
            clone.style.left = `${startRect.left}px`;
            clone.style.top = `${startRect.top}px`;
            clone.style.width = `${startRect.width}px`;
            clone.style.height = `${startRect.height}px`;
            clone.style.objectFit = 'cover';
            clone.style.borderRadius = '16px';
            clone.style.zIndex = '85';
            clone.style.pointerEvents = 'none';
            clone.style.boxShadow = '0 22px 44px -10px rgba(150, 9, 40, 0.25)';
            clone.style.transition =
              'left 400ms cubic-bezier(0.22, 1, 0.36, 1), top 400ms cubic-bezier(0.22, 1, 0.36, 1), width 400ms cubic-bezier(0.22, 1, 0.36, 1), height 400ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out 240ms';
            document.body.appendChild(clone);

            void clone.offsetWidth;
            clone.style.left = `${endRect.left}px`;
            clone.style.top = `${endRect.top}px`;
            clone.style.width = `${endRect.width}px`;
            clone.style.height = `${endRect.height}px`;
            clone.style.opacity = '0';

            window.setTimeout(() => clone.remove(), 480);
          });
        });
      }
    },
    [navigateView]
  );

  const upsertCartItem = useCallback((productId: string, variantId: string, deltaQty: number) => {
    const key = getCartKey(productId, variantId);
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) => (item.key === key ? { ...item, qty: item.qty + deltaQty } : item));
      }
      return [...prev, { key, id: productId, variantId, qty: deltaQty }];
    });
    setCartSelected((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }, []);

  const handleAddToCartQuick = useCallback(
    (productId: string, sourceEl: HTMLElement | null) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      const defaultVariantId = product?.variants[0]?.id || 'default';
      flyProductToTarget(sourceEl, 'open-cart-btn', 'cart-count', () => {
        upsertCartItem(productId, defaultVariantId, 1);
      });
    },
    [upsertCartItem]
  );

  const handleAddToCartWithVariant = useCallback(
    (productId: string, variantId: string, qty: number) => {
      upsertCartItem(productId, variantId, qty);
      triggerJellyPop(document.getElementById('cart-count'));
      triggerJellyPop(document.getElementById('open-cart-btn'));
    },
    [upsertCartItem]
  );

  const handleToggleWishlist = useCallback(
    (productId: string, sourceEl: HTMLElement | null) => {
      const exists = wishlist.includes(productId);
      if (exists) {
        setWishlist((prev) => prev.filter((id) => id !== productId));
        setWishSelected((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
        triggerJellyPop(document.getElementById('wishlist-count'));
      } else {
        flyProductToTarget(sourceEl, 'open-wishlist-btn', 'wishlist-count', () => {
          setWishlist((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
          setWishSelected((prev) => {
            const next = new Set(prev);
            next.add(productId);
            return next;
          });
        });
      }
    },
    [wishlist]
  );

  const handleIncrementCartQty = useCallback((key: string) => {
    setCart((prev) => prev.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item)));
  }, []);

  const handleDecrementCartQty = useCallback((key: string) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleRemoveCartItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    setCartSelected((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  }, []);

  const handleToggleCartSelect = useCallback((key: string) => {
    setCartSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const handleToggleCartSelectAll = useCallback(
    (selectAll: boolean) => {
      setCartSelected(selectAll ? new Set(cart.map((c) => c.key)) : new Set());
    },
    [cart]
  );

  const handleToggleWishSelect = useCallback((id: string) => {
    setWishSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleToggleWishSelectAll = useCallback(
    (selectAll: boolean) => {
      setWishSelected(selectAll ? new Set(wishlist) : new Set());
    },
    [wishlist]
  );

  const handleMoveWishToCart = useCallback(
    (id: string) => {
      const product = PRODUCTS.find((p) => p.id === id);
      const defaultVariantId = product?.variants[0]?.id || 'default';
      upsertCartItem(id, defaultVariantId, 1);
      setWishlist((prev) => prev.filter((item) => item !== id));
      setWishSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      triggerJellyPop(document.getElementById('cart-count'));
      triggerJellyPop(document.getElementById('open-cart-btn'));
    },
    [upsertCartItem]
  );

  const handleRemoveWishItem = useCallback((id: string) => {
    setWishlist((prev) => prev.filter((item) => item !== id));
    setWishSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const handleRemoveSelectedWish = useCallback(() => {
    setWishlist((prev) => prev.filter((id) => !wishSelected.has(id)));
    setWishSelected(new Set());
  }, [wishSelected]);

  const handleAddSelectedWishToCart = useCallback(() => {
    const selectedIds = wishlist.filter((id) => wishSelected.has(id));
    if (selectedIds.length === 0) return;
    selectedIds.forEach((id) => {
      const product = PRODUCTS.find((p) => p.id === id);
      const defaultVariantId = product?.variants[0]?.id || 'default';
      upsertCartItem(id, defaultVariantId, 1);
    });
    triggerJellyPop(document.getElementById('cart-count'));
    triggerJellyPop(document.getElementById('open-cart-btn'));
  }, [wishlist, wishSelected, upsertCartItem]);

  const cartTotalQty = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface selection:bg-light-primary selection:text-light-on-primary">
      <Navbar
        t={t}
        lang={lang}
        currentView={currentView}
        isSticky={isSticky}
        cartTotalQty={cartTotalQty}
        wishlistCount={wishlist.length}
        onToggleLang={handleToggleLang}
        onNavigateView={(view) => navigateView(view)}
        onJumpMerchFilter={handleJumpMerchFilter}
        onOpenCart={() => {
          setIsWishlistOpen(false);
          setIsCartOpen(true);
        }}
        onOpenWishlist={() => {
          setIsCartOpen(false);
          setIsWishlistOpen(true);
        }}
      />

      <main className={`flex-1 view-stage ${isTransitioning ? 'is-blurring' : ''}`}>
        {currentView === 'home' && (
          <HomeView
            t={t}
            lang={lang}
            wishlist={wishlist}
            onNavigateView={(view) => navigateView(view)}
            onJumpIpCatalog={handleJumpIpCatalog}
            onOpenDetail={handleOpenDetail}
            onAddToCart={handleAddToCartQuick}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {currentView === 'about' && <AboutView t={t} onBack={handleBack} />}

        {currentView === 'collaborators' && <CollaboratorsView t={t} onBack={handleBack} />}

        {currentView === 'merch' && (
          <MerchView
            t={t}
            lang={lang}
            wishlist={wishlist}
            activeFilter={merchFilter}
            onChangeFilter={setMerchFilter}
            onBack={handleBack}
            onNavigateView={(view) => navigateView(view)}
            onOpenDetail={handleOpenDetail}
            onAddToCart={handleAddToCartQuick}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogView
            t={t}
            lang={lang}
            wishlist={wishlist}
            filterState={catalogFilter}
            onUpdateFilter={setCatalogFilter}
            onResetFilters={() => setCatalogFilter(DEFAULT_CATALOG_FILTER)}
            onBack={handleBack}
            onOpenDetail={handleOpenDetail}
            onAddToCart={handleAddToCartQuick}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {currentView === 'product-detail' && (
          <ProductDetailView
            t={t}
            lang={lang}
            productId={detailProductId}
            wishlist={wishlist}
            onBack={handleBack}
            onAddToCartWithVariant={handleAddToCartWithVariant}
            onAddToCartQuick={handleAddToCartQuick}
            onToggleWishlist={handleToggleWishlist}
            onOpenDetail={handleOpenDetail}
          />
        )}

        {currentView === 'socials' && <SocialsView t={t} onBack={handleBack} />}

        {currentView === 'policies' && <PoliciesView t={t} onBack={handleBack} />}

        {currentView === 'faq' && <FaqView t={t} onBack={handleBack} />}
      </main>

      <Footer t={t} />

      {/* Back to Top Button */}
      <button
        type="button"
        id="back-to-top-btn"
        onClick={() => smoothScrollToY(0, 500)}
        aria-label={lang === 'zh' ? '返回顶部' : 'Back to top'}
        className={`back-to-top w-12 h-12 rounded-full lumaa-ribbon-gradient text-light-on-primary shadow-lg inline-flex items-center justify-center cursor-pointer ${
          showBackToTop ? 'is-shown' : ''
        }`}
      >
        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
          arrow_upward
        </span>
      </button>

      {/* Frosted Glass Page Transition Overlay */}
      <div
        className={`lumaa-glass-loader fixed inset-0 z-50 flex items-center justify-center ${
          isTransitioning ? 'is-active' : ''
        }`}
        aria-hidden={!isTransitioning}
      >
        <div className="flex flex-col items-center gap-3 px-6 py-4 rounded-xl bg-light-surface-container-lowest/90 border border-light-outline-variant/50 shadow-xl">
          <div className="w-8 h-8 rounded-full lumaa-ribbon-gradient lumaa-loader-dot" />
          <span className="font-label text-label-sm text-light-primary tracking-wider">LUMAA LIFE</span>
        </div>
      </div>

      {/* Drawers & Modals */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        t={t}
        lang={lang}
        cart={cart}
        cartSelected={cartSelected}
        onToggleSelect={handleToggleCartSelect}
        onToggleSelectAll={handleToggleCartSelectAll}
        onIncrementQty={handleIncrementCartQty}
        onDecrementQty={handleDecrementCartQty}
        onRemoveItem={handleRemoveCartItem}
        onBrowseMerch={() => {
          setIsCartOpen(false);
          navigateView('merch');
        }}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        t={t}
        lang={lang}
        wishlist={wishlist}
        wishSelected={wishSelected}
        onToggleSelect={handleToggleWishSelect}
        onToggleSelectAll={handleToggleWishSelectAll}
        onMoveToCart={handleMoveWishToCart}
        onRemoveItem={handleRemoveWishItem}
        onRemoveSelected={handleRemoveSelectedWish}
        onAddSelectedToCart={handleAddSelectedWishToCart}
        onBrowseMerch={() => {
          setIsWishlistOpen(false);
          navigateView('merch');
        }}
      />

      {showTermsModal && (
        <TermsModal
          t={t}
          onAccept={() => {
            persistTermsAccepted();
            setShowTermsModal(false);
          }}
          onViewPolicies={() => {
            persistTermsAccepted();
            setShowTermsModal(false);
            navigateView('policies');
          }}
        />
      )}
    </div>
  );
}
