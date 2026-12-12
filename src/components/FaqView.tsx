import React from 'react';
import { I18nDict } from '../data/i18n';

interface FaqViewProps {
  t: I18nDict;
  onBack: () => void;
}

function renderInlineStrong(text: string): React.ReactNode[] {
  const normalized = text.replace(/&amp;/g, '&');
  const parts = normalized.split(/(<strong>.*?<\/strong>)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('<strong>') && part.endsWith('</strong>')) {
      return <strong key={idx}>{part.slice(8, -9)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderParagraphs(html: string): React.ReactNode {
  const pMatches = html.match(/<p>([\s\S]*?)<\/p>/g);
  if (!pMatches) {
    return <p>{renderInlineStrong(html)}</p>;
  }
  return pMatches.map((pTag, idx) => {
    const inner = pTag.slice(3, -4);
    return <p key={idx}>{renderInlineStrong(inner)}</p>;
  });
}

export const FaqView: React.FC<FaqViewProps> = ({ t, onBack }) => {
  return (
    <section id="faq" className="view-stage py-14 lg:py-16 bg-light-surface-container-low border-t border-light-outline-variant/30">
      <div className="max-w-[1200px] mx-auto px-gutter-lg">
        <div className="mb-8">
          <button
            type="button"
            onClick={onBack}
            className="mb-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>{t.back_home}</span>
          </button>
          <p className="font-label text-label-lg text-light-primary mb-1">FREQUENTLY ASKED QUESTIONS</p>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-2">
            {t.faq_title}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">{t.faq_desc}</p>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {t.faq_items.map((item, idx) => (
            <details
              key={item.q}
              open={idx === 0}
              className="group rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-gutter-md"
            >
              <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none">
                <span className="font-title text-title-md text-light-on-surface">{item.q}</span>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant group-open:rotate-180 transition-transform duration-200"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="pt-3 mt-3 border-t border-light-outline-variant/30 font-body text-body-md text-light-on-surface-variant space-y-2">
                {renderParagraphs(item.a)}
              </div>
            </details>
          ))}
        </div>

        {/* Legal Basis Notice */}
        <div className="mt-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-gutter-md">
          <p className="font-label text-label-lg text-light-on-surface mb-1">{t.faq_legal_title}</p>
          <p className="font-body text-body-md text-light-on-surface-variant">{t.faq_legal_body}</p>
        </div>
      </div>
    </section>
  );
};
