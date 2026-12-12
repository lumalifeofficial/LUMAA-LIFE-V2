import React, { useEffect, useState } from 'react';
import { I18nDict } from '../data/i18n';
import { BRAND_LOGO_URL } from '../data/products';

interface TermsModalProps {
  t: I18nDict;
  onAccept: () => void;
  onViewPolicies: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ t, onAccept, onViewPolicies }) => {
  const [closing, setClosing] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const handleClose = (cb: () => void) => {
    setClosing(true);
    window.setTimeout(cb, 220);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-6 transition-colors duration-300"
      style={{
        backgroundColor: entered && !closing ? 'rgba(30, 27, 21, 0.45)' : 'rgba(30, 27, 21, 0)',
      }}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 shadow-2xl transition-all duration-300"
        style={{
          opacity: entered && !closing ? 1 : 0,
          transform: entered && !closing ? 'scale(1)' : 'scale(0.9)',
          transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        <div className="flex items-center gap-3 mb-3">
          <img
            src={BRAND_LOGO_URL}
            alt="LUMAA LIFE"
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-DEFAULT object-cover border border-light-outline-variant/40 bg-brand-cream"
          />
          <div>
            <p className="font-label text-label-sm text-light-primary">USER AGREEMENT</p>
            <h2 id="terms-modal-title" className="font-title text-title-lg text-light-on-surface">
              {t.terms_title}
            </h2>
          </div>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed mb-5">{t.terms_body}</p>
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => handleClose(onViewPolicies)}
            className="px-4 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm cursor-pointer hover:bg-light-surface-container"
          >
            {t.terms_view}
          </button>
          <button
            type="button"
            onClick={() => handleClose(onAccept)}
            className="px-5 py-2.5 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-sm shadow-sm cursor-pointer"
          >
            {t.terms_accept}
          </button>
        </div>
      </div>
    </div>
  );
};
