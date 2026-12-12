import React, { useState } from 'react';
import { I18nDict } from '../data/i18n';
import { PRODUCTS } from '../data/products';
import { CatalogFilterState, Lang } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  t: I18nDict;
  lang: Lang;
  wishlist: string[];
  filterState: CatalogFilterState;
  onUpdateFilter: (next: CatalogFilterState) => void;
  onResetFilters: () => void;
  onBack: () => void;
  onOpenDetail: (productId: string, imgEl: HTMLImageElement | null) => void;
  onAddToCart: (productId: string, sourceEl: HTMLElement | null) => void;
  onToggleWishlist: (productId: string, sourceEl: HTMLElement | null) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  t,
  lang,
  wishlist,
  filterState,
  onUpdateFilter,
  onResetFilters,
  onBack,
  onOpenDetail,
  onAddToCart,
  onToggleWishlist,
}) => {
  const [pricePreset, setPricePreset] = useState<string>('all');
  const [animatingPhase, setAnimatingPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const [renderKey, setRenderKey] = useState(0);

  const triggerGridSwitch = (updater: () => void) => {
    setAnimatingPhase('out');
    window.setTimeout(() => {
      updater();
      setRenderKey((k) => k + 1);
      setAnimatingPhase('in');
    }, 145);
  };

  let filtered = PRODUCTS.filter((p) => {
    if (filterState.ip !== 'all' && p.designer !== filterState.ip) return false;
    if (filterState.category !== 'all' && p.category !== filterState.category) return false;
    if (filterState.minPrice !== null && p.price < filterState.minPrice) return false;
    if (filterState.maxPrice !== null && p.price > filterState.maxPrice) return false;
    return true;
  });

  if (filterState.sort === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (filterState.sort === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  const handlePricePreset = (preset: string) => {
    setPricePreset(preset);
    triggerGridSwitch(() => {
      if (preset === 'all') {
        onUpdateFilter({ ...filterState, minPrice: null, maxPrice: null });
      } else {
        const [minV, maxV] = preset.split('-').map(Number);
        onUpdateFilter({
          ...filterState,
          minPrice: minV,
          maxPrice: maxV >= 999 ? null : maxV,
        });
      }
    });
  };

  const handleCustomPrice = (type: 'min' | 'max', rawVal: string) => {
    setPricePreset('');
    const num = rawVal.trim() === '' ? null : Number(rawVal);
    onUpdateFilter({
      ...filterState,
      minPrice: type === 'min' ? num : filterState.minPrice,
      maxPrice: type === 'max' ? num : filterState.maxPrice,
    });
  };

  const handleReset = () => {
    setPricePreset('all');
    triggerGridSwitch(() => {
      onResetFilters();
    });
  };

  const ipOptions = [
    { value: 'all', label: t.cat_ip_all },
    { value: 'Mochi Bear IP', label: 'Mochi Bear IP' },
    { value: 'Studio Butter', label: 'Studio Butter' },
    { value: 'LUMAA Studio', label: 'LUMAA Studio' },
    { value: 'LUMAA & Friends', label: 'LUMAA & Friends' },
  ];

  const pricePresets = [
    { value: 'all', label: t.cat_price_all },
    { value: '0-15', label: t.cat_price_1 },
    { value: '15-25', label: 'RM 15 – 25' },
    { value: '25-999', label: t.cat_price_3 },
  ];

  const catOptions = [
    { value: 'all', label: t.cat_cat_all },
    { value: '饰品挂件', label: t.filter_acc },
    { value: '包袋收纳', label: t.filter_bag },
    { value: '桌面文具', label: t.filter_stat },
  ];

  return (
    <section id="catalog" className="view-stage py-14 lg:py-16 lumaa-merch-gradient">
      <div className="max-w-[1200px] mx-auto px-gutter-lg">
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>{t.back_home}</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-6 border-b border-light-outline-variant/40 mb-8">
          <div>
            <p className="font-label text-label-lg text-light-primary mb-1">CHAPTER 03 · ALL MERCHANDISE CATALOG</p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">{t.cat_title}</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-mono-md text-light-secondary tabular-nums">
              {t.cat_count(filtered.length)}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm cursor-pointer hover:bg-light-surface-container"
            >
              {t.cat_reset}
            </button>
          </div>
        </div>

        {/* Filter Control Panel */}
        <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/50 p-6 mb-8 flex flex-col gap-5 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 flex flex-col gap-2.5">
              <p className="font-label text-label-sm text-light-secondary">{t.cat_ip_label}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="IP 系列筛选">
                {ipOptions.map((opt) => {
                  const active = filterState.ip === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        if (opt.value === filterState.ip) return;
                        triggerGridSwitch(() => onUpdateFilter({ ...filterState, ip: opt.value }));
                      }}
                      className={`ip-chip px-3.5 py-2 rounded-full font-label text-label-sm cursor-pointer ${
                        active
                          ? 'lumaa-ribbon-gradient text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-2.5">
              <p className="font-label text-label-sm text-light-secondary">{t.cat_price_label}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="价格区间预设">
                {pricePresets.map((opt) => {
                  const active = pricePreset === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handlePricePreset(opt.value)}
                      className={`price-chip px-3.5 py-2 rounded-full font-label text-label-sm cursor-pointer ${
                        active
                          ? 'lumaa-ribbon-gradient text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <label htmlFor="price-min-input" className="font-label text-label-sm text-light-on-surface-variant">
                  {t.cat_price_custom}
                </label>
                <input
                  id="price-min-input"
                  type="number"
                  min={0}
                  max={200}
                  value={filterState.minPrice ?? ''}
                  onChange={(e) => handleCustomPrice('min', e.target.value)}
                  placeholder={t.cat_min_ph}
                  className="w-28 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3.5 py-1.5 font-mono text-mono-md text-light-on-surface"
                />
                <span className="font-mono text-mono-md text-light-on-surface-variant">—</span>
                <input
                  id="price-max-input"
                  type="number"
                  min={0}
                  max={200}
                  value={filterState.maxPrice ?? ''}
                  onChange={(e) => handleCustomPrice('max', e.target.value)}
                  placeholder={t.cat_max_ph}
                  className="w-28 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3.5 py-1.5 font-mono text-mono-md text-light-on-surface"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-light-outline-variant/30 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="商品品类筛选">
              <span className="font-label text-label-sm text-light-on-surface-variant mr-1">{t.cat_cat_label}</span>
              {catOptions.map((opt) => {
                const active = filterState.category === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (opt.value === filterState.category) return;
                      triggerGridSwitch(() => onUpdateFilter({ ...filterState, category: opt.value }));
                    }}
                    className={`cat-chip px-3.5 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${
                      active
                        ? 'lumaa-ribbon-gradient text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="catalog-sort-select" className="font-label text-label-sm text-light-on-surface-variant">
                {t.cat_sort_label}
              </label>
              <select
                id="catalog-sort-select"
                value={filterState.sort}
                onChange={(e) => {
                  const val = e.target.value as CatalogFilterState['sort'];
                  triggerGridSwitch(() => onUpdateFilter({ ...filterState, sort: val }));
                }}
                className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-1.5 font-label text-label-sm text-light-on-surface cursor-pointer"
              >
                <option value="default">{t.sort_default}</option>
                <option value="price-asc">{t.sort_asc}</option>
                <option value="price-desc">{t.sort_desc}</option>
              </select>
            </div>
          </div>
        </div>

        <div
          id="catalog-product-grid"
          className={`lumaa-catalog-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch ${
            animatingPhase === 'out' ? 'is-switching-left' : ''
          }`}
        >
          {filtered.length === 0 ? (
            <div className="lumaa-slide-in-right col-span-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/50 py-14 px-6 flex flex-col items-center text-center gap-3">
              <span className="material-symbols-outlined text-[40px] text-light-secondary">search_off</span>
              <p className="font-title text-title-lg text-light-on-surface">{t.cat_empty_title}</p>
              <p className="font-body text-body-md text-light-on-surface-variant">{t.cat_empty_desc}</p>
              <button
                type="button"
                onClick={handleReset}
                className="lumaa-hover-btn mt-2 px-5 py-2.5 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-sm cursor-pointer"
              >
                {t.cat_empty_reset}
              </button>
            </div>
          ) : (
            filtered.map((product, idx) => (
              <ProductCard
                key={`${renderKey}-${product.id}`}
                product={product}
                lang={lang}
                t={t}
                wished={wishlist.includes(product.id)}
                subtitleMode="category"
                animationClass={animatingPhase === 'in' ? 'lumaa-slide-in-right' : ''}
                animationDelayMs={animatingPhase === 'in' ? Math.min(idx, 6) * 28 : undefined}
                onOpenDetail={onOpenDetail}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
};
