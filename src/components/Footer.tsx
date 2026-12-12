import React from 'react';
import { I18nDict } from '../data/i18n';
import { BRAND_LOGO_URL, WHATSAPP_BASE_URL } from '../data/products';

interface FooterProps {
  t: I18nDict;
}

export const Footer: React.FC<FooterProps> = ({ t }) => {
  return (
    <footer className="bg-light-inverse-surface text-light-inverse-on-surface py-14">
      <div className="max-w-[1200px] mx-auto px-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
        <div className="md:col-span-5 flex flex-col gap-gutter-md">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_LOGO_URL}
              alt="LUMAA LIFE"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-DEFAULT object-cover bg-brand-cream"
            />
            <div>
              <p className="font-headline text-title-lg">LUMAA LIFE</p>
              <p className="font-label text-label-sm opacity-80">{t.footer_sub}</p>
            </div>
          </div>
          <p className="font-body text-body-md opacity-85 max-w-sm">{t.footer_desc}</p>
        </div>

        <div className="md:col-span-4 flex flex-col gap-gutter-sm">
          <p className="font-title text-title-md mb-1">{t.footer_social}</p>
          <div className="flex flex-wrap gap-2">
            <a
              href="https://www.instagram.com/lumaalife?igsh=MXVydGF4aHMwc3N3ZA=="
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/10 hover:bg-light-surface-container-lowest/20 font-label text-label-sm transition-colors"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
              </svg>
              <span>Instagram</span>
            </a>

            <a
              href="https://www.facebook.com/share/1Dte1ddjKg/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/10 hover:bg-light-surface-container-lowest/20 font-label text-label-sm transition-colors"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5 21v-7.6h2.55l.38-2.96H13.5V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46c-.27-.04-1.2-.12-2.29-.12-2.27 0-3.82 1.38-3.82 3.92v2.18H7.86v2.96h2.57V21h3.07Z" />
              </svg>
              <span>Facebook</span>
            </a>

            <a
              href="https://xhslink.com/m/3S6djVTHWs7"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/10 hover:bg-light-surface-container-lowest/20 font-label text-label-sm transition-colors"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="4" fill="#FF2442" />
                <text x="12" y="15" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fff">
                  RED
                </text>
              </svg>
              <span>{t.soc_xhs_title}</span>
            </a>

            <a
              href="https://www.tiktok.com/@lumaa.life?_r=1&_t=ZS-97w75Xfuvdx"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/10 hover:bg-light-surface-container-lowest/20 font-label text-label-sm transition-colors"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
              </svg>
              <span>TikTok</span>
            </a>

            <a
              href="https://t.me/LUMAALIFE"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/10 hover:bg-light-surface-container-lowest/20 font-label text-label-sm transition-colors"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19.2 4.4 3.4 10.5c-1.08.43-1.07 1.04-.2 1.31l4.05 1.26 9.38-5.92c.44-.27.85-.12.52.17l-7.6 6.86-.28 4.18c.41 0 .59-.19.82-.41l1.97-1.91 4.1 3.03c.75.42 1.3.2 1.48-.7l2.69-12.67c.27-1.1-.42-1.6-1.13-1.2Z" />
              </svg>
              <span>Telegram</span>
            </a>
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col gap-gutter-sm">
          <p className="font-title text-title-md mb-1">{t.footer_contact}</p>
          <a
            href={WHATSAPP_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-body text-body-md hover:underline"
          >
            <svg className="w-4 h-4 shrink-0" style={{ color: '#25D366' }} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.12c-.24.69-1.41 1.31-1.95 1.39-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.96-1.28-4.89-4.27-5.04-4.47-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.78-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.32 2.38 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.08.13.08.73-.16 1.42Z" />
            </svg>
            <span>WhatsApp: 0198688608</span>
          </a>
          <a href="mailto:LUMAALIFE@GMAIL.COM" className="inline-flex items-center gap-2 font-body text-body-md hover:underline">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              mail
            </span>
            <span>LUMAALIFE@GMAIL.COM</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
