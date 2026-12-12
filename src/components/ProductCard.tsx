import React, { useRef, useState } from 'react';
import { I18nDict } from '../data/i18n';
import { Lang, Product } from '../types';

interface ProductCardProps {
  product: Product;
  lang: Lang;
  t: I18nDict;
  wished: boolean;
  animationClass?: string;
  animationDelayMs?: number;
  subtitleMode?: 'bilingual' | 'category';
  onOpenDetail: (productId: string, imgEl: HTMLImageElement | null) => void;
  onAddToCart: (productId: string, sourceEl: HTMLElement | null) => void;
  onToggleWishlist: (productId: string, sourceEl: HTMLElement | null) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  lang,
  t,
  wished,
  animationClass = '',
  animationDelayMs,
  subtitleMode = 'bilingual',
  onOpenDetail,
  onAddToCart,
  onToggleWishlist,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const pName = lang === 'en' ? product.en : product.name;
  const pSub =
    subtitleMode === 'category'
      ? lang === 'en'
        ? `${product.designer} · ${product.categoryEn}`
        : `${product.designer} · ${product.category}`
      : lang === 'en'
        ? `${product.designer} · ${product.categoryEn}`
        : `${product.designer} · ${product.en}`;
  const pDesc = lang === 'en' ? product.descEn : product.desc;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const px = relX / rect.width - 0.5;
    const py = relY / rect.height - 0.5;
    const rotY = px * 16;
    const rotX = -py * 16;
    card.style.setProperty('--glow-x', `${relX.toFixed(1)}px`);
    card.style.setProperty('--glow-y', `${relY.toFixed(1)}px`);
    card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(1.02)`;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
  };

  const handleCardClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input')) return;
    onOpenDetail(product.id, imgRef.current);
  };

  return (
    <article
      ref={cardRef}
      onClick={handleCardClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={animationDelayMs !== undefined ? { animationDelay: `${animationDelayMs}ms` } : undefined}
      className={`${animationClass} tilt-card cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-md`}
    >
      <div>
        <div className="blur-up-wrap relative rounded-DEFAULT overflow-hidden mb-3 aspect-square">
          {!imgError ? (
            <img
              ref={imgRef}
              src={product.img}
              alt={pName}
              referrerPolicy="no-referrer"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgError(true)}
              className={`blur-up-img w-full h-full object-cover ${imgLoaded ? 'is-loaded' : ''}`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-brand-cream via-light-surface-variant to-brand-butter/40">
              <span className="material-symbols-outlined text-[36px] text-light-primary mb-2" aria-hidden="true">
                redeem
              </span>
              <span className="font-title text-title-md text-light-on-surface">{pName}</span>
            </div>
          )}

          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-butter text-light-on-tertiary-container font-label text-label-sm shadow-sm">
            Pre-Order
          </span>

          <button
            type="button"
            data-wish-id={product.id}
            aria-label="Toggle Wishlist"
            style={{ transform: 'translateZ(24px)' }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id, e.currentTarget);
            }}
            className="wish-toggle-btn absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant/40 inline-flex items-center justify-center shadow-sm cursor-pointer transition-transform hover:scale-110 active:scale-95"
          >
            <span
              className={`material-symbols-outlined text-[20px] pointer-events-none ${
                wished ? 'text-light-primary' : 'text-light-on-surface-variant'
              }`}
              style={wished ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              favorite
            </span>
          </button>
        </div>

        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-title text-title-lg text-light-on-surface">{pName}</h3>
          <span className="font-title text-title-md text-light-primary tabular-nums shrink-0">
            RM {product.price.toFixed(2)}
          </span>
        </div>

        <p className="font-label text-label-sm text-light-secondary mb-2">{pSub}</p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{pDesc}</p>

        {product.variants.length > 0 && (
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center gap-1">
              {product.variants.slice(0, 4).map((v) => (
                <span
                  key={v.id}
                  className="w-3 h-3 rounded-full border border-light-on-surface/15 inline-block"
                  style={{ backgroundColor: v.color }}
                  title={lang === 'en' ? v.nameEn : v.name}
                />
              ))}
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {t.detail_colors_badge(product.variants.length)}
            </span>
          </div>
        )}
      </div>

      <footer className="pt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product.id, e.currentTarget);
          }}
          className="add-cart-btn lumaa-hover-btn flex-1 py-2.5 px-3 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] pointer-events-none" aria-hidden="true">
            add_shopping_cart
          </span>
          <span className="whitespace-nowrap">{t.add_to_cart}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id, e.currentTarget);
          }}
          className="lumaa-hover-btn px-3.5 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <span
            className={`material-symbols-outlined text-[16px] pointer-events-none ${
              wished ? 'text-light-primary' : 'text-light-on-surface-variant'
            }`}
            style={wished ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            favorite
          </span>
          <span className="whitespace-nowrap">{t.add_to_wishlist}</span>
        </button>
      </footer>
    </article>
  );
};
