import React, { useEffect, useRef, useState } from 'react';
import { I18nDict } from '../data/i18n';
import { getProductVariant, PRODUCTS } from '../data/products';
import { Lang } from '../types';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  t: I18nDict;
  lang: Lang;
  productId: string;
  wishlist: string[];
  onBack: () => void;
  onAddToCartWithVariant: (productId: string, variantId: string, qty: number) => void;
  onAddToCartQuick: (productId: string, sourceEl: HTMLElement | null) => void;
  onToggleWishlist: (productId: string, sourceEl: HTMLElement | null) => void;
  onOpenDetail: (productId: string, imgEl: HTMLImageElement | null) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  t,
  lang,
  productId,
  wishlist,
  onBack,
  onAddToCartWithVariant,
  onAddToCartQuick,
  onToggleWishlist,
  onOpenDetail,
}) => {
  const product = PRODUCTS.find((x) => x.id === productId) || PRODUCTS[0];
  const [variantId, setVariantId] = useState<string>(product.variants[0]?.id || 'default');
  const [qty, setQty] = useState<number>(1);
  const [addedToast, setAddedToast] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tileCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tileRafRef = useRef<number | null>(null);
  const dragStateRef = useRef({ dragging: false, startX: 0, deltaX: 0 });
  const [disableTrackTransition, setDisableTrackTransition] = useState(false);

  useEffect(() => {
    setVariantId(product.variants[0]?.id || 'default');
    setQty(1);
    setAddedToast(false);
  }, [product.id]);

  const variants =
    product.variants.length > 0
      ? product.variants
      : [{ id: 'default', name: product.name, nameEn: product.en, color: '#960928' }];

  const slides = variants.map((item, idx) => ({
    variantId: item.id,
    color: item.color,
    img: product.img,
    label: lang === 'en' ? item.nameEn : item.name,
    sku: `${product.sku}-${item.id.slice(0, 3).toUpperCase()}`,
    zoomed: idx % 2 === 1,
  }));

  const activeVariant = getProductVariant(product, variantId) || variants[0];
  const slideIdx = Math.max(
    0,
    slides.findIndex((s) => s.variantId === activeVariant.id)
  );
  const activeSlide = slides[slideIdx] || slides[0];

  const wished = wishlist.includes(product.id);
  const pName = lang === 'en' ? product.en : product.name;
  const pCat = lang === 'en' ? product.categoryEn : product.category;
  const pWhat = lang === 'en' ? product.whatIsItEn : product.whatIsIt;
  const pMat = lang === 'en' ? product.materialEn : product.material;
  const pLead = lang === 'en' ? product.leadTimeEn : product.leadTime;
  const vName = lang === 'en' ? activeVariant.nameEn : activeVariant.name;

  const related = PRODUCTS.filter(
    (x) => x.id !== product.id && (x.designer === product.designer || x.category === product.category)
  ).slice(0, 3);

  const playTileDissolve = (prevIdx: number) => {
    const tileCanvas = tileCanvasRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!tileCanvas || !viewport || !track) return;
    const prevSlideEl = track.children[prevIdx] as HTMLElement | undefined;
    const prevImg = prevSlideEl ? prevSlideEl.querySelector('img') : null;
    const prevSlide = slides[prevIdx];
    if (!prevImg || !prevImg.complete || !prevImg.naturalWidth) return;

    if (tileRafRef.current) {
      cancelAnimationFrame(tileRafRef.current);
      tileRafRef.current = null;
    }

    const W = viewport.clientWidth || 400;
    const H = viewport.clientHeight || 400;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    tileCanvas.width = Math.round(W * dpr);
    tileCanvas.height = Math.round(H * dpr);
    tileCanvas.classList.remove('hidden');

    const ctx = tileCanvas.getContext('2d');
    if (!ctx) return;

    const off = document.createElement('canvas');
    off.width = tileCanvas.width;
    off.height = tileCanvas.height;
    const octx = off.getContext('2d');
    if (!octx) return;
    octx.scale(dpr, dpr);

    const iw = prevImg.naturalWidth;
    const ih = prevImg.naturalHeight;
    const scale = Math.max(W / iw, H / ih) * (prevIdx % 2 === 1 ? 1.06 : 1);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;
    octx.drawImage(prevImg, dx, dy, dw, dh);

    if (prevSlide && prevSlide.color) {
      const grad = octx.createRadialGradient(W * 0.8, H * 0.8, 0, W * 0.8, H * 0.8, W * 0.58);
      grad.addColorStop(0, `${prevSlide.color}33`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, W, H);
      octx.strokeStyle = `${prevSlide.color}66`;
      octx.lineWidth = 10;
      octx.strokeRect(0, 0, W, H);
    }

    const TILE = 54;
    const cols = Math.ceil(W / TILE);
    const rows = Math.ceil(H / TILE);
    const tiles: { x: number; y: number; w: number; h: number; tStart: number; tEnd: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * TILE;
        const y = r * TILE;
        tiles.push({ x, y, w: Math.min(TILE, W - x), h: Math.min(TILE, H - y), tStart: 0, tEnd: 0 });
      }
    }
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = tiles[i];
      tiles[i] = tiles[j];
      tiles[j] = tmp;
    }

    const TOTAL_MS = 800;
    const FADE_MS = 220;
    const STAGGER_SPAN = TOTAL_MS - FADE_MS;
    const count = tiles.length;
    tiles.forEach((tile, idx) => {
      tile.tStart = count > 1 ? (idx / (count - 1)) * STAGGER_SPAN : 0;
      tile.tEnd = tile.tStart + FADE_MS;
    });

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, tileCanvas.width, tileCanvas.height);

      let anyLeft = false;
      for (let i = 0; i < count; i++) {
        const tile = tiles[i];
        if (elapsed >= tile.tEnd) continue;
        anyLeft = true;
        const pFade = elapsed <= tile.tStart ? 0 : Math.min(1, (elapsed - tile.tStart) / FADE_MS);
        const alpha = 1 - pFade;
        const sx = tile.x * dpr;
        const sy = tile.y * dpr;
        const sw = tile.w * dpr;
        const sh = tile.h * dpr;
        ctx.globalAlpha = alpha;
        ctx.drawImage(off, sx, sy, sw, sh, sx, sy, sw, sh);
      }
      ctx.globalAlpha = 1;

      if (anyLeft && elapsed < TOTAL_MS) {
        tileRafRef.current = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, tileCanvas.width, tileCanvas.height);
        tileCanvas.classList.add('hidden');
        tileRafRef.current = null;
      }
    };

    tileRafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (tileRafRef.current) cancelAnimationFrame(tileRafRef.current);
    };
  }, []);

  const selectSlide = (nextIdx: number, useTileDissolve = true) => {
    const targetIdx = (nextIdx + slides.length) % slides.length;
    if (useTileDissolve && targetIdx !== slideIdx) {
      setDisableTrackTransition(true);
      playTileDissolve(slideIdx);
    } else {
      setDisableTrackTransition(false);
    }
    const targetSlide = slides[targetIdx];
    if (targetSlide) setVariantId(targetSlide.variantId);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStateRef.current = { dragging: true, startX: e.clientX, deltaX: 0 };
    setDisableTrackTransition(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging || !viewportRef.current || !trackRef.current) return;
    const deltaX = e.clientX - dragStateRef.current.startX;
    dragStateRef.current.deltaX = deltaX;
    const width = viewportRef.current.clientWidth || 1;
    const pct = (deltaX / width) * 100;
    trackRef.current.style.transform = `translateX(calc(-${slideIdx * 100}% + ${pct.toFixed(2)}%))`;
  };

  const handlePointerEnd = () => {
    if (!dragStateRef.current.dragging) return;
    const deltaX = dragStateRef.current.deltaX;
    dragStateRef.current.dragging = false;
    setDisableTrackTransition(false);
    if (trackRef.current) {
      trackRef.current.style.transform = '';
    }
    if (deltaX < -40) selectSlide(slideIdx + 1, false);
    else if (deltaX > 40) selectSlide(slideIdx - 1, false);
  };

  const thumbColsClass = slides.length <= 3 ? 'grid-cols-3' : 'grid-cols-4';

  return (
    <section id="product-detail" className="view-stage py-12 lg:py-16 bg-light-surface">
      <div className="max-w-[1200px] mx-auto px-gutter-lg">
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>{t.detail_back}</span>
          </button>
          <span className="font-mono text-mono-md text-light-secondary">
            {activeSlide.sku} · {product.designer}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Interactive Swipe & Carousel Gallery */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div
              id="detail-carousel-viewport"
              ref={viewportRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className="relative rounded-xl overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm aspect-square select-none touch-pan-y cursor-grab active:cursor-grabbing"
              style={{ boxShadow: `0 18px 40px -20px ${activeSlide.color}66` }}
            >
              <div
                ref={trackRef}
                className="flex h-full w-full"
                style={{
                  transform: `translateX(-${slideIdx * 100}%)`,
                  transition: disableTrackTransition ? 'none' : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {slides.map((s) => (
                  <div key={s.variantId} className="relative w-full h-full shrink-0 overflow-hidden">
                    <img
                      src={s.img}
                      alt={`${pName} - ${s.label}`}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${
                        s.zoomed ? 'scale-[1.06]' : 'scale-100'
                      } transition-transform duration-500`}
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at 80% 80%, ${s.color}26 0%, transparent 58%)`,
                        boxShadow: `inset 0 0 0 5px ${s.color}66`,
                      }}
                    />
                    <div className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant/50 shadow-sm">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-light-on-surface/20"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="font-label text-label-sm text-light-on-surface">{s.label}</span>
                    </div>
                  </div>
                ))}
              </div>

              <canvas
                ref={tileCanvasRef}
                className="absolute inset-0 w-full h-full z-10 pointer-events-none hidden"
              />

              <span className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-brand-butter text-light-on-tertiary-container font-label text-label-sm shadow-sm pointer-events-none">
                Pre-Order
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist(product.id, e.currentTarget);
                }}
                aria-label="Toggle Wishlist"
                className="absolute top-4 right-4 z-20 w-11 h-11 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant/40 inline-flex items-center justify-center shadow-sm cursor-pointer transition-transform hover:scale-110 active:scale-95"
              >
                <span
                  className={`material-symbols-outlined text-[22px] pointer-events-none ${
                    wished ? 'text-light-primary' : 'text-light-on-surface-variant'
                  }`}
                  style={wished ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  favorite
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  selectSlide(slideIdx - 1, true);
                }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant/50 text-light-on-surface inline-flex items-center justify-center shadow-sm cursor-pointer hover:bg-light-surface-container transition-transform hover:scale-105 active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  selectSlide(slideIdx + 1, true);
                }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant/50 text-light-on-surface inline-flex items-center justify-center shadow-sm cursor-pointer hover:bg-light-surface-container transition-transform hover:scale-105 active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>

              <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-lowest/92 border border-light-outline-variant/40 shadow-sm">
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">
                  {slideIdx + 1} / {slides.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.variantId}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        selectSlide(idx, true);
                      }}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === slideIdx ? 'w-5 bg-light-primary' : 'w-2 bg-light-outline-variant hover:bg-light-secondary'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className={`grid ${thumbColsClass} gap-2.5`}>
              {slides.map((s, idx) => (
                <button
                  key={s.variantId}
                  type="button"
                  onClick={() => selectSlide(idx, true)}
                  className="group flex flex-col gap-1 text-left cursor-pointer"
                >
                  <div
                    className={`relative aspect-square rounded-DEFAULT overflow-hidden border transition-all ${
                      idx === slideIdx
                        ? 'border-light-primary ring-2 ring-light-primary/25'
                        : 'border-light-outline-variant/50 opacity-75 group-hover:opacity-100'
                    }`}
                  >
                    <img
                      src={s.img}
                      alt={s.label}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${
                        s.zoomed ? 'scale-[1.06]' : 'scale-100'
                      } transition-transform duration-500`}
                    />
                    <span
                      className="absolute bottom-1.5 right-1.5 w-3 h-3 rounded-full border border-white/80 shadow-sm"
                      style={{ backgroundColor: s.color }}
                    />
                  </div>
                  <span
                    className={`font-label text-label-sm text-center truncate w-full ${
                      idx === slideIdx ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Product Info, Variant & Quantity Selection */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/50 font-label text-label-sm text-light-primary">
                  {product.designer}
                </span>
                <span className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/50 font-label text-label-sm text-light-secondary">
                  {pCat}
                </span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                  {pName}
                </h2>
                <p className="font-headline text-headline-md text-light-primary tabular-nums">
                  RM {product.price.toFixed(2)}
                </p>
              </div>
            </div>

            {/* What It Is */}
            <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex flex-col gap-3">
              <p className="font-label text-label-sm text-light-primary uppercase tracking-wider">
                {t.detail_what_title}
              </p>
              <p className="font-body text-body-md text-light-on-surface leading-relaxed">{pWhat}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-light-outline-variant/30">
                <div>
                  <p className="font-label text-label-sm text-light-secondary">{t.detail_material_label}</p>
                  <p className="font-body text-body-md text-light-on-surface mt-0.5">{pMat}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-secondary">{t.detail_size_label}</p>
                  <p className="font-body text-body-md text-light-on-surface mt-0.5">{product.size}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-secondary">{t.detail_lead_label}</p>
                  <p className="font-body text-body-md text-light-on-surface mt-0.5">{pLead}</p>
                </div>
              </div>
            </div>

            {/* Variant Selector */}
            <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-title text-title-md text-light-on-surface">{t.detail_variant_label}</p>
                <span className="font-label text-label-sm text-light-primary">{vName}</span>
              </div>
              <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={t.detail_variant_label}>
                {variants.map((item, idx) => {
                  const active = item.id === activeVariant.id;
                  const itemLabel = lang === 'en' ? item.nameEn : item.name;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => selectSlide(idx, true)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border font-label text-label-sm cursor-pointer transition-all ${
                        active
                          ? 'bg-light-primary/10 border-light-primary text-light-primary ring-2 ring-light-primary/25'
                          : 'bg-light-surface-container-low border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-light-on-surface/20 shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{itemLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-title text-title-md text-light-on-surface">{t.detail_qty_label}</span>
                  <div className="inline-flex items-center gap-2 bg-light-surface-container-low border border-light-outline-variant/60 rounded-full px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/50 font-title text-title-md cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono text-mono-md w-8 text-center tabular-nums">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/50 font-title text-title-md cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-label text-label-sm text-light-secondary block">{t.detail_subtotal_label}</span>
                  <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                    RM {(product.price * qty).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCartWithVariant(product.id, activeVariant.id, qty);
                    setAddedToast(true);
                  }}
                  className="lumaa-hover-btn lumaa-primary-breath flex-1 min-w-[200px] py-3.5 px-6 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                  <span>{t.add_to_cart}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => onToggleWishlist(product.id, e.currentTarget)}
                  className="lumaa-hover-btn lumaa-secondary-muted px-5 py-3.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span
                    className={`material-symbols-outlined text-[19px] pointer-events-none ${
                      wished ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                    style={wished ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    favorite
                  </span>
                  <span>{wished ? t.detail_wish_saved : t.add_to_wishlist}</span>
                </button>
              </div>
              {addedToast && (
                <p className="font-label text-label-sm text-light-primary text-center">{t.detail_added_toast}</p>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-14 pt-10 border-t border-light-outline-variant/40">
          <h3 className="font-headline text-headline-sm text-light-on-surface mb-6">{t.detail_related_title}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                lang={lang}
                t={t}
                wished={wishlist.includes(item.id)}
                onOpenDetail={onOpenDetail}
                onAddToCart={onAddToCartQuick}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
