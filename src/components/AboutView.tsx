import React from 'react';
import { I18nDict } from '../data/i18n';
import { BRAND_LOGO_URL } from '../data/products';

interface AboutViewProps {
  t: I18nDict;
  onBack: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ t, onBack }) => {
  return (
    <section
      id="about"
      className="view-stage py-14 lg:py-20 bg-gradient-to-b from-light-surface via-light-surface-container-low/50 to-light-surface border-b border-light-outline-variant/30"
    >
      <div className="max-w-[1200px] mx-auto px-gutter-lg">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>{t.back_home}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-0.5 rounded-full bg-light-primary inline-block" aria-hidden="true" />
              <p className="font-label text-label-lg text-light-primary tracking-wider">{t.about_eyebrow}</p>
            </div>

            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface tracking-tight">
              {t.about_title}
            </h2>

            <p className="font-title text-title-md text-light-secondary leading-snug">{t.about_subtitle}</p>

            {/* 2x2 Category Pillars */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant/40 px-3.5 py-3 flex items-center gap-2.5 shadow-sm transition-transform duration-300 hover:-translate-y-0.5">
                <span className="w-8 h-8 rounded-DEFAULT bg-light-primary-container/60 text-light-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    toys
                  </span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface">{t.about_tag_1}</span>
              </div>

              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant/40 px-3.5 py-3 flex items-center gap-2.5 shadow-sm transition-transform duration-300 hover:-translate-y-0.5">
                <span className="w-8 h-8 rounded-DEFAULT bg-brand-butter/60 text-light-on-tertiary-container inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    edit_note
                  </span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface">{t.about_tag_2}</span>
              </div>

              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant/40 px-3.5 py-3 flex items-center gap-2.5 shadow-sm transition-transform duration-300 hover:-translate-y-0.5">
                <span className="w-8 h-8 rounded-DEFAULT bg-light-secondary-container/70 text-light-secondary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    key
                  </span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface">{t.about_tag_3}</span>
              </div>

              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant/40 px-3.5 py-3 flex items-center gap-2.5 shadow-sm transition-transform duration-300 hover:-translate-y-0.5">
                <span className="w-8 h-8 rounded-DEFAULT bg-light-primary-container/60 text-light-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    cottage
                  </span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface">{t.about_tag_4}</span>
              </div>
            </div>
          </div>

          {/* Right Double-Framed Story Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl p-1 bg-gradient-to-br from-light-primary/25 via-light-outline-variant/40 to-brand-butter/70 shadow-md">
              <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg lg:p-10 flex flex-col gap-6">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-light-outline-variant/30">
                  <div className="flex items-center gap-3">
                    <img
                      src={BRAND_LOGO_URL}
                      alt="LUMAA LIFE"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-DEFAULT object-cover border border-light-outline-variant/40 bg-brand-cream"
                    />
                    <span className="font-mono text-mono-md text-light-secondary tracking-wide">
                      LUMAA GROUP ENTERPRISE
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-brand-cream border border-light-outline-variant/40 font-mono text-mono-md text-light-primary">
                    CARRY A SMILE ♡
                  </span>
                </div>

                <div className="flex flex-col gap-5">
                  <div className="border-l-2 border-light-primary/35 pl-5">
                    <p className="font-mono text-mono-md text-light-primary/80 mb-1.5">01 · ORIGIN</p>
                    <p className="font-body text-body-lg text-light-on-surface leading-relaxed">{t.about_p1}</p>
                  </div>

                  <div className="border-l-2 border-brand-butter pl-5">
                    <p className="font-mono text-mono-md text-light-secondary mb-1.5">02 · PHILOSOPHY</p>
                    <p className="font-body text-body-lg text-light-on-surface-variant leading-relaxed">{t.about_p2}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-light-outline-variant/30 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-mono-md text-light-secondary">MALAYSIA · ORIGINAL DESIGN</span>
                  <span className="font-label text-label-sm text-light-primary">{t.about_motto}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
