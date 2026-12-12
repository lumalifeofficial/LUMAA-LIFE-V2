import React, { useRef } from 'react';
import { I18nDict } from '../data/i18n';

interface CollaboratorsViewProps {
  t: I18nDict;
  onBack: () => void;
}

export const CollaboratorsView: React.FC<CollaboratorsViewProps> = ({ t, onBack }) => {
  const gridRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>('.spotlight-card');
    if (!cards) return;
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--card-mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--card-mouse-y', `${e.clientY - rect.top}px`);
    });
  };

  const handleMouseLeave = () => {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>('.spotlight-card');
    if (!cards) return;
    cards.forEach((card) => {
      card.style.setProperty('--card-mouse-x', '-500px');
      card.style.setProperty('--card-mouse-y', '-500px');
    });
  };

  return (
    <section id="collaborators" className="view-stage py-14 lg:py-20 lumaa-dark-gradient text-dark-on-surface">
      <div className="max-w-[1200px] mx-auto px-gutter-lg">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-surface-container-high border border-dark-outline-variant/50 text-dark-on-surface font-label text-label-lg hover:bg-dark-surface-container-highest cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>{t.back_home}</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-10">
          <div>
            <p className="font-label text-label-lg text-dark-tertiary mb-1">IP CREATORS &amp; PRE-ORDER FLOW</p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface">
              {t.ch2_title}
            </h2>
          </div>
          <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">{t.ch2_desc}</p>
        </div>

        <div
          ref={gridRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="spotlight-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg"
        >
          <article className="spotlight-card rounded-md p-gutter-lg border border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-md">
            <div>
              <div className="w-11 h-11 rounded-DEFAULT bg-dark-surface-container-high flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[24px] text-dark-tertiary">palette</span>
              </div>
              <h3 className="font-title text-title-lg text-dark-on-surface mb-2">{t.ip1_title}</h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">{t.ip1_desc}</p>
            </div>
            <span className="font-mono text-mono-md text-dark-secondary">CO-CREATE · 01</span>
          </article>

          <article className="spotlight-card rounded-md p-gutter-lg border border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-md">
            <div>
              <div className="w-11 h-11 rounded-DEFAULT bg-dark-surface-container-high flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[24px] text-dark-primary">precision_manufacturing</span>
              </div>
              <h3 className="font-title text-title-lg text-dark-on-surface mb-2">{t.ip2_title}</h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">{t.ip2_desc}</p>
            </div>
            <span className="font-mono text-mono-md text-dark-secondary">PRODUCTION · 02</span>
          </article>

          <article className="spotlight-card rounded-md p-gutter-lg border border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-md">
            <div>
              <div className="w-11 h-11 rounded-DEFAULT bg-dark-surface-container-high flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[24px] text-dark-secondary">verified_user</span>
              </div>
              <h3 className="font-title text-title-lg text-dark-on-surface mb-2">{t.ip3_title}</h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">{t.ip3_desc}</p>
            </div>
            <span className="font-mono text-mono-md text-dark-secondary">TRUST · LUMAA GROUP</span>
          </article>
        </div>

        <div className="mt-10 pt-8 border-t border-dark-outline-variant/30 grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="rounded-md bg-dark-surface-container-low/90 border border-dark-outline-variant/30 p-gutter-md">
            <p className="font-mono text-mono-md text-dark-tertiary mb-1">{t.step1_eyebrow}</p>
            <p className="font-title text-title-md text-dark-on-surface mb-1">{t.step1_title}</p>
            <p className="font-body text-body-md text-dark-on-surface-variant text-balance">{t.step1_desc}</p>
          </div>
          <div className="rounded-md bg-dark-surface-container-low/90 border border-dark-outline-variant/30 p-gutter-md">
            <p className="font-mono text-mono-md text-dark-tertiary mb-1">{t.step2_eyebrow}</p>
            <p className="font-title text-title-md text-dark-on-surface mb-1">{t.step2_title}</p>
            <p className="font-body text-body-md text-dark-on-surface-variant text-balance">{t.step2_desc}</p>
          </div>
          <div className="rounded-md bg-dark-surface-container-low/90 border border-dark-outline-variant/30 p-gutter-md">
            <p className="font-mono text-mono-md text-dark-tertiary mb-1">{t.step3_eyebrow}</p>
            <p className="font-title text-title-md text-dark-on-surface mb-1">{t.step3_title}</p>
            <p className="font-body text-body-md text-dark-on-surface-variant text-balance">{t.step3_desc}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
