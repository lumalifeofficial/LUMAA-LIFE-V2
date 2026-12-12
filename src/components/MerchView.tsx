import React, { useEffect, useRef, useState } from 'react';
import { I18nDict } from '../data/i18n';
import { PRODUCTS } from '../data/products';
import { Lang, PageView, ProductCategory } from '../types';
import { ProductCard } from './ProductCard';

interface MerchViewProps {
  t: I18nDict;
  lang: Lang;
  wishlist: string[];
  activeFilter: 'all' | ProductCategory;
  onChangeFilter: (filter: 'all' | ProductCategory) => void;
  onBack: () => void;
  onNavigateView: (view: PageView) => void;
  onOpenDetail: (productId: string, imgEl: HTMLImageElement | null) => void;
  onAddToCart: (productId: string, sourceEl: HTMLElement | null) => void;
  onToggleWishlist: (productId: string, sourceEl: HTMLElement | null) => void;
}

export const MerchView: React.FC<MerchViewProps> = ({
  t,
  lang,
  wishlist,
  activeFilter,
  onChangeFilter,
  onBack,
  onNavigateView,
  onOpenDetail,
  onAddToCart,
  onToggleWishlist,
}) => {
  const [visibleCount, setVisibleCount] = useState(activeFilter === 'all' ? 6 : PRODUCTS.length);
  const [switchPhase, setSwitchPhase] = useState<'idle' | 'out-left' | 'out-right' | 'in-left' | 'in-right'>('idle');
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const filterChips: { value: 'all' | ProductCategory; label: string }[] = [
    { value: 'all', label: t.filter_all },
    { value: '饰品挂件', label: t.filter_acc },
    { value: '包袋收纳', label: t.filter_bag },
    { value: '桌面文具', label: t.filter_stat },
  ];

  const filtered = activeFilter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeFilter);
  const displayList = filtered.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(activeFilter === 'all' ? 6 : PRODUCTS.length);
  }, [activeFilter]);

  // Progressive prefetch sentinel
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => (prev < filtered.length ? filtered.length : prev));
        }
      },
      { rootMargin: `${window.innerHeight || 900}px 0px` }
    );
    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [filtered.length]);

  const handleFilterClick = (nextFilter: 'all' | ProductCategory, nextIdx: number) => {
    if (nextFilter === activeFilter) return;
    const prevIdx = filterChips.findIndex((c) => c.value === activeFilter);
    const dir = nextIdx >= prevIdx ? 1 : -1;
    setSwitchPhase(dir >= 0 ? 'out-left' : 'out-right');
    window.setTimeout(() => {
      onChangeFilter(nextFilter);
      setSwitchPhase(dir >= 0 ? 'in-right' : 'in-left');
    }, 145);
  };

  const gridStateClass =
    switchPhase === 'out-left'
      ? 'is-switching-left'
      : switchPhase === 'out-right'
        ? 'is-switching-right'
        : '';

  const cardEnterClass =
    switchPhase === 'in-right'
      ? 'lumaa-slide-in-right'
      : switchPhase === 'in-left'
        ? 'lumaa-slide-in-left'
        : '';

  return (
    <section id="merch" className="view-stage py-14 lg:py-20 lumaa-merch-gradient border-b border-light-outline-variant/30">
      <div className="max-w-[1200px] mx-auto px-gutter-lg">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>{t.back_home}</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-10">
          <div>
            <p className="font-label text-label-lg text-light-primary mb-1">PRE-ORDER COLLECTION</p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">{t.ch3_title}</h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-balance">{t.ch3_desc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 mb-8" role="group" aria-label="文创品类筛选">
          {filterChips.map((chip, idx) => {
            const active = chip.value === activeFilter;
            return (
              <button
                key={chip.value}
                type="button"
                aria-pressed={active}
                onClick={() => handleFilterClick(chip.value, idx)}
                className={`filter-chip px-4 py-2 rounded-full font-label text-label-lg cursor-pointer ${
                  active
                    ? 'lumaa-ribbon-gradient text-light-on-primary shadow-sm'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 hover:bg-light-surface-container'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div
          id="product-grid"
          className={`lumaa-catalog-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch ${gridStateClass}`}
        >
          {displayList.map((product, idx) => (
            <ProductCard
              key={`${activeFilter}-${product.id}`}
              product={product}
              lang={lang}
              t={t}
              wished={wishlist.includes(product.id)}
              animationClass={cardEnterClass}
              animationDelayMs={cardEnterClass ? Math.min(idx, 6) * 28 : undefined}
              onOpenDetail={onOpenDetail}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>

        <div ref={sentinelRef} className="h-4 w-full" aria-hidden="true" />

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigateView('catalog')}
            className="lumaa-hover-btn inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg shadow-sm cursor-pointer"
          >
            <span>{t.ch3_catalog_cta}</span>
            <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
              tune
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
