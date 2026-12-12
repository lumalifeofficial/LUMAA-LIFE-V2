import React, { useRef, useState } from 'react';
import { I18nDict } from '../data/i18n';
import { WHATSAPP_BASE_URL } from '../data/products';

interface SocialsViewProps {
  t: I18nDict;
  onBack: () => void;
}

export const SocialsView: React.FC<SocialsViewProps> = ({ t, onBack }) => {
  const [trackingCode, setTrackingCode] = useState('');
  const trackingLinkRef = useRef<HTMLAnchorElement | null>(null);

  const trimmed = trackingCode.trim();
  const trackingUrl = trimmed
    ? `https://www.tracking.my/track/${encodeURIComponent(trimmed)}`
    : 'https://www.tracking.my/';

  const handleTrackingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    trackingLinkRef.current?.click();
  };

  return (
    <section id="socials" className="view-stage py-14 lg:py-20 lumaa-social-gradient border-b border-light-outline-variant/30">
      <div className="max-w-[1200px] mx-auto px-gutter-lg flex flex-col gap-12">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>{t.back_home}</span>
          </button>

          <div className="mb-8">
            <p className="font-label text-label-lg text-light-primary mb-1">OFFICIAL CHANNELS &amp; SUPPORT</p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">{t.ch4_title}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            <a
              href="https://www.instagram.com/lumaalife?igsh=MXVydGF4aHMwc3N3ZA=="
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex items-center gap-4"
            >
              <div
                className="lumaa-social-logo w-12 h-12 rounded-DEFAULT flex items-center justify-center shrink-0 shadow-sm"
                style={{ background: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 52%, #8134AF 100%)' }}
              >
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-title text-title-md text-light-on-surface truncate">Instagram</p>
                <p className="font-label text-label-sm text-light-secondary truncate">{t.soc_ig}</p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-primary lumaa-social-arrow shrink-0" aria-hidden="true">
                arrow_outward
              </span>
            </a>

            <a
              href="https://www.facebook.com/share/1Dte1ddjKg/"
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex items-center gap-4"
            >
              <div
                className="lumaa-social-logo w-12 h-12 rounded-DEFAULT flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: '#1877F2' }}
              >
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 21v-7.6h2.55l.38-2.96H13.5V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46c-.27-.04-1.2-.12-2.29-.12-2.27 0-3.82 1.38-3.82 3.92v2.18H7.86v2.96h2.57V21h3.07Z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-title text-title-md text-light-on-surface truncate">Facebook</p>
                <p className="font-label text-label-sm text-light-secondary truncate">{t.soc_fb}</p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-primary lumaa-social-arrow shrink-0" aria-hidden="true">
                arrow_outward
              </span>
            </a>

            <a
              href="https://xhslink.com/m/3S6djVTHWs7"
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex items-center gap-4"
            >
              <div
                className="lumaa-social-logo w-12 h-12 rounded-DEFAULT flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: '#FF2442' }}
              >
                <svg className="w-8 h-8 text-white" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                  <text x="16" y="20" textAnchor="middle" fontSize="10.5" fontWeight="800" fontFamily="system-ui, sans-serif" letterSpacing="-0.4">
                    小红书
                  </text>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-title text-title-md text-light-on-surface truncate">{t.soc_xhs_title}</p>
                <p className="font-label text-label-sm text-light-secondary truncate">{t.soc_xhs}</p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-primary lumaa-social-arrow shrink-0" aria-hidden="true">
                arrow_outward
              </span>
            </a>

            <a
              href="https://www.tiktok.com/@lumaa.life?_r=1&_t=ZS-97w75Xfuvdx"
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex items-center gap-4"
            >
              <div
                className="lumaa-social-logo w-12 h-12 rounded-DEFAULT flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: '#111111' }}
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#25F4EE"
                    d="M16.1 5.32s.51.5 0 0A4.28 4.28 0 0 1 15.04 2.5h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.16c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V8.51a7.35 7.35 0 0 0 4.3 1.38V6.8s-1.88.09-3.24-1.48Z"
                    transform="translate(-0.7,-0.4)"
                  />
                  <path
                    fill="#FE2C55"
                    d="M17.1 6.32s.51.5 0 0A4.28 4.28 0 0 1 16.04 3.5h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48v-3.16c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.51a7.35 7.35 0 0 0 4.3 1.38V7.8s-1.88.09-3.24-1.48Z"
                    transform="translate(0.5,0.4)"
                  />
                  <path
                    fill="#FFFFFF"
                    d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"
                  />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-title text-title-md text-light-on-surface truncate">TikTok</p>
                <p className="font-label text-label-sm text-light-secondary truncate">{t.soc_tt}</p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-primary lumaa-social-arrow shrink-0" aria-hidden="true">
                arrow_outward
              </span>
            </a>

            <a
              href="https://t.me/LUMAALIFE"
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex items-center gap-4"
            >
              <div
                className="lumaa-social-logo w-12 h-12 rounded-DEFAULT flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: '#229ED9' }}
              >
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.2 4.4 3.4 10.5c-1.08.43-1.07 1.04-.2 1.31l4.05 1.26 9.38-5.92c.44-.27.85-.12.52.17l-7.6 6.86-.28 4.18c.41 0 .59-.19.82-.41l1.97-1.91 4.1 3.03c.75.42 1.3.2 1.48-.7l2.69-12.67c.27-1.1-.42-1.6-1.13-1.2Z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-title text-title-md text-light-on-surface truncate">Telegram</p>
                <p className="font-label text-label-sm text-light-secondary truncate">{t.soc_tg}</p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-primary lumaa-social-arrow shrink-0" aria-hidden="true">
                arrow_outward
              </span>
            </a>

            <a
              href={WHATSAPP_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="lumaa-social-card rounded-md bg-light-surface-container-lowest border border-light-outline-variant/50 p-5 flex items-center gap-4"
            >
              <div
                className="lumaa-social-logo w-12 h-12 rounded-DEFAULT flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: '#25D366' }}
              >
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.12c-.24.69-1.41 1.31-1.95 1.39-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.96-1.28-4.89-4.27-5.04-4.47-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.78-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.32 2.38 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.08.13.08.73-.16 1.42Z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-title text-title-md text-light-on-surface truncate">WhatsApp</p>
                <p className="font-label text-label-sm text-light-secondary truncate">{t.soc_wa}</p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-primary lumaa-social-arrow shrink-0" aria-hidden="true">
                arrow_outward
              </span>
            </a>
          </div>
        </div>

        {/* Parcel Tracking Redirect Card */}
        <div
          id="tracking"
          className="rounded-xl bg-gradient-to-br from-light-surface-container-lowest via-light-surface-container-low to-brand-butter/30 border border-light-outline-variant/60 p-gutter-lg lg:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center"
        >
          <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
            <div className="inline-flex items-center gap-2 text-light-primary">
              <span className="material-symbols-outlined text-[20px]">package_2</span>
              <span className="font-label text-label-lg">{t.track_eyebrow}</span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {t.track_title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{t.track_desc}</p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <form onSubmit={handleTrackingSubmit} className="flex flex-col sm:flex-row gap-gutter-sm">
              <input
                type="text"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                placeholder={t.track_placeholder}
                className="flex-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-light-primary"
              />
              <a
                ref={trackingLinkRef}
                href={trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lumaa-hover-btn inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full lumaa-ribbon-gradient text-light-on-primary font-label text-label-lg whitespace-nowrap"
              >
                <span>{t.track_btn}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-body-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">{t.track_quick}</span>
              <a
                href="https://www.tracking.my/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
              >
                Tracking.my
              </a>
              <a
                href="https://www.jtexpress.my/tracking"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
              >
                J&amp;T Express
              </a>
              <a
                href="https://tracking.pos.com.my/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
              >
                PosLaju
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
