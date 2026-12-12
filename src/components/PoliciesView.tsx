import React from 'react';
import { I18nDict } from '../data/i18n';

interface PoliciesViewProps {
  t: I18nDict;
  onBack: () => void;
}

function renderInlineStrong(text: string): React.ReactNode[] {
  const parts = text.split(/(<strong>.*?<\/strong>)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('<strong>') && part.endsWith('</strong>')) {
      return <strong key={idx}>{part.slice(8, -9)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const PoliciesView: React.FC<PoliciesViewProps> = ({ t, onBack }) => {
  return (
    <section id="policies" className="view-stage py-14 lg:py-16 bg-light-surface">
      <div className="max-w-[1200px] mx-auto px-gutter-lg">
        <div className="mb-8">
          <button
            type="button"
            onClick={onBack}
            className="mb-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>{t.back_home}</span>
          </button>
          <p className="font-label text-label-lg text-light-primary mb-1">TERMS &amp; CONDITIONS</p>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-2">
            {t.tc_title}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">{t.tc_desc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {t.tc_items.map((item, idx) => {
            const isLast = idx === t.tc_items.length - 1;
            return (
              <article
                key={item.title}
                className={`lumaa-hover-card rounded-md border border-light-outline-variant/50 p-gutter-lg ${
                  isLast ? 'md:col-span-2 bg-light-surface-container-low' : 'bg-light-surface-container-lowest'
                }`}
              >
                <h3 className="font-title text-title-md text-light-primary mb-2">{item.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                  {renderInlineStrong(item.body)}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
