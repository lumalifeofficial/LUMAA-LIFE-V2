import React, { useEffect, useRef } from 'react';
import { I18nDict } from '../data/i18n';
import { PRODUCTS } from '../data/products';
import { Lang } from '../types';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  t: I18nDict;
  lang: Lang;
  wishlist: string[];
  wishSelected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: (selectAll: boolean) => void;
  onMoveToCart: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onRemoveSelected: () => void;
  onAddSelectedToCart: () => void;
  onBrowseMerch: () => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  t,
  lang,
  wishlist,
  wishSelected,
  onToggleSelect,
  onToggleSelectAll,
  onMoveToCart,
  onRemoveItem,
  onRemoveSelected,
  onAddSelectedToCart,
  onBrowseMerch,
}) => {
  const selectAllRef = useRef<HTMLInputElement | null>(null);
  const selectedCount = wishlist.filter((id) => wishSelected.has(id)).length;

  useEffect(() => {
    if (!selectAllRef.current) return;
    selectAllRef.current.checked = wishlist.length > 0 && selectedCount === wishlist.length;
    selectAllRef.current.indeterminate = selectedCount > 0 && selectedCount < wishlist.length;
  }, [wishlist.length, selectedCount]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-light-on-surface/40 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="h-full w-full max-w-md bg-light-surface-container-lowest text-light-on-surface p-gutter-lg shadow-2xl flex flex-col justify-between gap-gutter-md">
        <header className="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant/40">
          <div>
            <h2 id="wishlist-drawer-title" className="font-title text-title-lg">
              {t.wish_title}
            </h2>
            <p className="font-label text-label-sm text-light-secondary">{t.wish_sub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Wishlist"
            className="w-9 h-9 rounded-full bg-light-surface-container-low inline-flex items-center justify-center cursor-pointer hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        {wishlist.length > 0 && (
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
              {t.selected_count(selectedCount)}
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-2 space-y-3">
          {wishlist.length === 0 ? (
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
              <p className="font-title text-title-md text-light-on-surface">{t.empty_wish_title}</p>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">{t.empty_wish_desc}</p>
              <button
                type="button"
                onClick={onBrowseMerch}
                className="mt-1 px-5 py-2.5 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-sm cursor-pointer"
              >
                {t.empty_browse}
              </button>
            </div>
          ) : (
            wishlist.map((id) => {
              const p = PRODUCTS.find((x) => x.id === id);
              if (!p) return null;
              const pName = lang === 'en' ? p.en : p.name;
              const checked = wishSelected.has(id);
              return (
                <div
                  key={id}
                  className={`flex items-center gap-2.5 p-3 rounded-DEFAULT border transition-colors ${
                    checked
                      ? 'bg-light-surface-container-low border-light-primary/35'
                      : 'bg-light-surface-container-low/50 border-light-outline-variant/40 opacity-80'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleSelect(id)}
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
                    <p className="font-body text-body-md text-light-primary tabular-nums">RM {p.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onMoveToCart(id)}
                      className="px-2.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer whitespace-nowrap"
                    >
                      {t.move_to_cart}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(id)}
                      aria-label="Remove from wishlist"
                      className="w-7 h-7 rounded-full text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container inline-flex items-center justify-center cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px] pointer-events-none">delete_outline</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {wishlist.length > 0 && (
          <footer className="pt-gutter-md border-t border-light-outline-variant/40 flex items-center gap-2.5">
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={onRemoveSelected}
              className="px-4 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-opacity disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">delete_outline</span>
              <span>{t.wish_remove_selected(selectedCount)}</span>
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={onAddSelectedToCart}
              className="lumaa-hover-btn flex-1 py-2.5 px-4 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[17px]">add_shopping_cart</span>
              <span>{t.wish_add_selected(selectedCount)}</span>
            </button>
          </footer>
        )}
      </div>
    </div>
  );
};
