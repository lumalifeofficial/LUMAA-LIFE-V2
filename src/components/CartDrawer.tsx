import React, { useEffect, useRef, useState } from 'react';
import { I18nDict } from '../data/i18n';
import { getProductVariant, PRODUCTS, WHATSAPP_BASE_URL } from '../data/products';
import { CartItem, Lang } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  t: I18nDict;
  lang: Lang;
  cart: CartItem[];
  cartSelected: Set<string>;
  onToggleSelect: (key: string) => void;
  onToggleSelectAll: (selectAll: boolean) => void;
  onIncrementQty: (key: string) => void;
  onDecrementQty: (key: string) => void;
  onRemoveItem: (key: string) => void;
  onBrowseMerch: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  t,
  lang,
  cart,
  cartSelected,
  onToggleSelect,
  onToggleSelectAll,
  onIncrementQty,
  onDecrementQty,
  onRemoveItem,
  onBrowseMerch,
}) => {
  const selectAllRef = useRef<HTMLInputElement | null>(null);
  const [checkoutState, setCheckoutState] = useState<'idle' | 'submitting' | 'done'>('idle');

  const selectedItems = cart.filter((item) => cartSelected.has(item.key));
  const selectedQty = selectedItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = selectedItems.reduce((sum, item) => {
    const p = PRODUCTS.find((x) => x.id === item.id);
    return p ? sum + p.price * item.qty : sum;
  }, 0);

  useEffect(() => {
    if (!selectAllRef.current) return;
    selectAllRef.current.checked = cart.length > 0 && selectedItems.length === cart.length;
    selectAllRef.current.indeterminate = selectedItems.length > 0 && selectedItems.length < cart.length;
  }, [cart.length, selectedItems.length]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const orderText = selectedItems
    .map((item) => {
      const p = PRODUCTS.find((x) => x.id === item.id);
      if (!p) return '';
      const pName = lang === 'en' ? p.en : p.name;
      const v = getProductVariant(p, item.variantId);
      const vName = v ? ` [${lang === 'en' ? v.nameEn : v.name}]` : '';
      return `${pName}${vName} x${item.qty} (RM${(p.price * item.qty).toFixed(2)})`;
    })
    .filter(Boolean)
    .join('\n');

  const whatsappUrl =
    selectedItems.length > 0
      ? `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(`${t.wa_prefix}\n${orderText}`)}`
      : '#';

  const handleCheckoutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (selectedItems.length === 0 || checkoutState !== 'idle') {
      e.preventDefault();
      return;
    }
    setCheckoutState('submitting');
    window.setTimeout(() => {
      setCheckoutState('done');
      window.setTimeout(() => {
        setCheckoutState('idle');
      }, 2200);
    }, 650);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-light-on-surface/40 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="h-full w-full max-w-md bg-light-surface-container-lowest text-light-on-surface p-gutter-lg shadow-2xl flex flex-col justify-between gap-gutter-md">
        <header className="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant/40">
          <div>
            <h2 id="cart-drawer-title" className="font-title text-title-lg">
              {t.cart_title}
            </h2>
            <p className="font-label text-label-sm text-light-secondary">{t.cart_sub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Cart"
            className="w-9 h-9 rounded-full bg-light-surface-container-low inline-flex items-center justify-center cursor-pointer hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        {cart.length > 0 && (
          <div className="flex items-center justify-between px-3 py-2 rounded-DEFAULT bg-light-surface-container-low/70 border border-light-outline-variant/40">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                ref={selectAllRef}
                type="checkbox"
                onChange={(e) => onToggleSelectAll(e.target.checked)}
                className="w-4 h-4 rounded accent-light-primary cursor-pointer"
              />
              <span className="font-label text-label-sm text-light-on-surface">{t.select_all}</span>
            </label>
            <span className="font-label text-label-sm text-light-secondary tabular-nums">
              {t.selected_count(selectedItems.length)}
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-2 space-y-3">
          {cart.length === 0 ? (
            <div className="py-10 px-4 flex flex-col items-center text-center gap-3">
              <svg
                className="w-20 h-20 text-light-secondary opacity-80"
                viewBox="0 0 80 80"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <rect x="18" y="26" width="44" height="38" rx="10" fill="#FAF3E8" />
                <path d="M28 26v-4a12 12 0 0 1 24 0v4" strokeLinecap="round" />
                <circle cx="33" cy="43" r="2.2" fill="currentColor" />
                <circle cx="47" cy="43" r="2.2" fill="currentColor" />
                <path d="M36 49c2.5 2 5.5 2 8 0" strokeLinecap="round" />
              </svg>
              <p className="font-title text-title-md text-light-on-surface">{t.empty_cart_title}</p>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">{t.empty_cart_desc}</p>
              <button
                type="button"
                onClick={onBrowseMerch}
                className="mt-1 px-5 py-2.5 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-sm cursor-pointer"
              >
                {t.empty_browse}
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const p = PRODUCTS.find((x) => x.id === item.id);
              if (!p) return null;
              const pName = lang === 'en' ? p.en : p.name;
              const v = getProductVariant(p, item.variantId);
              const vName = v ? (lang === 'en' ? v.nameEn : v.name) : '';
              const checked = cartSelected.has(item.key);
              return (
                <div
                  key={item.key}
                  className={`flex items-center gap-2.5 p-3 rounded-DEFAULT border transition-colors ${
                    checked
                      ? 'bg-light-surface-container-low border-light-primary/35'
                      : 'bg-light-surface-container-low/50 border-light-outline-variant/40 opacity-80'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleSelect(item.key)}
                    aria-label={pName}
                    className="w-4 h-4 rounded accent-light-primary cursor-pointer shrink-0"
                  />
                  <img
                    src={p.img}
                    alt={pName}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-sm object-cover shrink-0 bg-brand-cream"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-title-md text-light-on-surface truncate">{pName}</p>
                    {v && (
                      <p className="font-label text-label-sm text-light-on-surface-variant flex items-center gap-1.5 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-light-on-surface/15 shrink-0"
                          style={{ backgroundColor: v.color }}
                        />
                        <span className="truncate">{vName}</span>
                      </p>
                    )}
                    <p className="font-body text-body-md text-light-primary tabular-nums">
                      RM {(p.price * item.qty).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onDecrementQty(item.key)}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 cursor-pointer hover:bg-light-surface-container"
                    >
                      -
                    </button>
                    <span className="font-mono text-mono-md w-5 text-center tabular-nums">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => onIncrementQty(item.key)}
                      aria-label="Increase quantity"
                      className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 cursor-pointer hover:bg-light-surface-container"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label="Remove item"
                      className="ml-0.5 w-7 h-7 rounded-full text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container inline-flex items-center justify-center cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px] pointer-events-none">delete_outline</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <footer className="pt-gutter-md border-t border-light-outline-variant/40 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">{t.cart_subtotal_label}</span>
              <span className="font-title text-title-lg text-light-primary tabular-nums">RM {subtotal.toFixed(2)}</span>
            </div>
            <p className="font-label text-label-sm text-light-secondary">
              {selectedItems.length === 0
                ? t.cart_select_hint
                : subtotal >= 50
                  ? t.ship_unlocked
                  : t.ship_more((50 - subtotal).toFixed(2))}
            </p>
            <div className="flex justify-center">
              <a
                id="whatsapp-checkout-link"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCheckoutClick}
                aria-disabled={selectedItems.length === 0}
                aria-busy={checkoutState === 'submitting'}
                style={checkoutState === 'done' ? { backgroundColor: '#16A34A' } : undefined}
                className={`lumaa-hover-btn h-12 rounded-full text-light-on-primary font-label text-label-lg text-center inline-flex items-center justify-center gap-2 transition-all duration-[240ms] ease-out overflow-hidden cursor-pointer ${
                  checkoutState === 'submitting' ? 'w-12 px-0' : 'w-full px-4'
                } ${checkoutState === 'done' ? '' : 'lumaa-ribbon-gradient'} ${
                  selectedItems.length === 0 ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                {checkoutState === 'idle' && (
                  <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
                    <span className="material-symbols-outlined text-[18px]">send</span>
                    <span>{t.cart_checkout_count(selectedQty)}</span>
                  </span>
                )}
                {checkoutState === 'submitting' && (
                  <span
                    className="w-5 h-5 rounded-full border-2 border-white/35 border-t-white animate-spin"
                    aria-hidden="true"
                  />
                )}
                {checkoutState === 'done' && (
                  <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
                    <span className="material-symbols-outlined text-[20px]">check_circle</span>
                    <span>{t.cart_submitted}</span>
                  </span>
                )}
              </a>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};
