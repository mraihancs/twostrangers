import { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import type { Translations } from '../lib/i18n';
import type { Language, ReportReason } from '../lib/protocol';
import { REPORT_REASONS } from '../lib/safety';
import type { InfoModalKey } from './LandingView';

interface InfoModalProps {
  modalKey: InfoModalKey | null;
  t: Translations;
  lang: Language;
  onClose: () => void;
}

export function InfoModal({ modalKey, t, lang, onClose }: InfoModalProps) {
  if (!modalKey) return null;
  const content = t.infoContent[modalKey];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div
        className="absolute inset-0 bg-[#0d261f]/40 dark:bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#111f1b] border border-[#0f2a22]/10 dark:border-emerald-200/12 shadow-2xl p-6 sm:p-7 ${
          lang === 'bn' ? 'font-bangla' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 className="text-lg font-bold text-[#0d261f] dark:text-emerald-50">
            {content.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeButton}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#486158] dark:text-[#9ab3a9] hover:bg-[#f2f8f5] dark:hover:bg-[#162823] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-3 text-sm leading-relaxed text-[#486158] dark:text-[#9ab3a9]">
          {content.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#006a4e] hover:bg-[#00563f] dark:bg-[#10966e] text-white text-xs font-semibold cursor-pointer"
          >
            {t.closeButton}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ReportModalProps {
  open: boolean;
  t: Translations;
  lang: Language;
  onClose: () => void;
  onSubmit: (reason: ReportReason, details: string) => void;
}

export function ReportModal({ open, t, lang, onClose, onSubmit }: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason>('harassment');
  const [details, setDetails] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(reason, details);
    setDetails('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.reportTitle}
    >
      <div
        className="absolute inset-0 bg-[#0d261f]/45 dark:bg-black/70 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        className={`relative w-full max-w-md rounded-2xl bg-white dark:bg-[#111f1b] border border-[#0f2a22]/10 dark:border-emerald-200/12 shadow-2xl p-6 ${
          lang === 'bn' ? 'font-bangla' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#d93848]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#0d261f] dark:text-emerald-50">
              {t.reportTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeButton}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#486158] dark:text-[#9ab3a9] hover:bg-[#f2f8f5] dark:hover:bg-[#162823] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-[#486158] dark:text-[#9ab3a9] mb-4">{t.reportSubtitle}</p>

        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold text-[#0d261f] dark:text-emerald-50 mb-1.5">
            {t.reportReasonLabel}
          </legend>
          {REPORT_REASONS.map((key) => (
            <label
              key={key}
              className="flex items-center gap-2.5 text-sm text-[#0d261f] dark:text-emerald-50 py-1.5 px-2.5 rounded-lg hover:bg-[#f2f8f5] dark:hover:bg-[#162823] cursor-pointer"
            >
              <input
                type="radio"
                name="report-reason"
                value={key}
                checked={reason === key}
                onChange={() => setReason(key)}
                className="accent-[#d93848]"
              />
              <span>{t.reportReasons[key]}</span>
            </label>
          ))}
        </fieldset>

        <div className="mt-4">
          <label
            htmlFor="report-details"
            className="block text-xs font-semibold text-[#0d261f] dark:text-emerald-50 mb-1.5"
          >
            {t.reportDetailsLabel}
          </label>
          <textarea
            id="report-details"
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={400}
            placeholder={t.reportDetailsPlaceholder}
            className="w-full rounded-xl px-3 py-2 text-sm bg-[#f5f9f7] dark:bg-[#0c1613] text-[#0d261f] dark:text-emerald-50 border border-[#0f2a22]/10 dark:border-emerald-200/12 focus:outline-none focus:ring-2 focus:ring-[#d93848]/35 resize-none"
          />
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold text-[#486158] dark:text-[#9ab3a9] hover:bg-[#f2f8f5] dark:hover:bg-[#162823] cursor-pointer"
          >
            {t.cancelSearch}
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-[#d93848] hover:bg-[#be2a39] text-white text-xs font-semibold cursor-pointer"
          >
            {t.reportSubmit}
          </button>
        </div>
      </form>
    </div>
  );
}
