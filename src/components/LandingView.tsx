import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Globe2,
  Lock,
  MessageSquare,
  Minus,
  Plus,
  Video,
} from 'lucide-react';
import type { Translations } from '../lib/i18n';
import type { ChatMode, Language, RegionPreference } from '../lib/protocol';
import { parseInterests } from '../lib/safety';
import { BrandMark } from './BrandMark';
import { WorldMapVisual } from './WorldMapVisual';

export type InfoModalKey = 'about' | 'guidelines' | 'terms' | 'privacy' | 'contact';

interface LandingViewProps {
  t: Translations;
  lang: Language;
  onlineCount: number;
  waitingCount: number;
  socketConnected: boolean;
  defaultMode: ChatMode;
  defaultRegion: RegionPreference;
  savedInterests: string[];
  errorMessage: string | null;
  onChangeInterests: (tags: string[]) => void;
  onStart: (mode: ChatMode, region: RegionPreference, interests: string[]) => void;
  onOpenInfo: (key: InfoModalKey) => void;
}

export function LandingView({
  t,
  lang,
  onlineCount,
  waitingCount,
  socketConnected,
  defaultMode,
  defaultRegion,
  savedInterests,
  errorMessage,
  onChangeInterests,
  onStart,
  onOpenInfo,
}: LandingViewProps) {
  const [mode, setMode] = useState<ChatMode>(defaultMode);
  const [region, setRegion] = useState<RegionPreference>(defaultRegion);
  const [interestsInput, setInterestsInput] = useState(savedInterests.join(', '));
  const [openFaq, setOpenFaq] = useState<number>(0);

  const handleStart = (selectedMode: ChatMode = mode) => {
    const tags = parseInterests(interestsInput);
    onChangeInterests(tags);
    onStart(selectedMode, region, tags);
  };

  const countLabel = onlineCount === 1 ? t.onlineSingular : t.onlinePlural;

  return (
    <main className={`w-full max-w-[1080px] mx-auto px-4 sm:px-6 pb-16 pt-2 sm:pt-4 ${lang === 'bn' ? 'font-bangla' : ''}`}>
      {/* Primary Hero Card */}
      <section className="bg-white dark:bg-[#111f1b] rounded-[28px] shadow-[0_18px_50px_-24px_rgba(0,106,78,0.18)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] border border-[#0f2a22]/8 dark:border-emerald-200/10 p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Core Proposition + Controls */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-2.5 mb-3">
              <BrandMark size="md" />
              <span className="text-sm font-semibold tracking-tight text-[#0d261f] dark:text-emerald-50">
                {t.brandName}
              </span>
            </div>

            <h1 className="text-[clamp(2rem,3.6vw,3.15rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0d261f] dark:text-emerald-50 text-balance">
              {t.heroTitle}
            </h1>

            <p className="mt-3 text-[15px] sm:text-base text-[#486158] dark:text-[#9ab3a9] leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Real-time live server online count */}
            <div className="mt-4 flex items-center flex-wrap gap-x-2 gap-y-1 text-sm text-[#486158] dark:text-[#9ab3a9]">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  socketConnected
                    ? 'bg-[#10966e] animate-pulse'
                    : 'bg-amber-500'
                }`}
                aria-hidden="true"
              />
              <strong className="font-semibold text-[#0d261f] dark:text-emerald-50 tabular-nums">
                {socketConnected ? onlineCount : '—'}
              </strong>
              <span>{countLabel}</span>
              {waitingCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {waitingCount} {t.waitingInline}
                  </span>
                </>
              )}
            </div>

            {/* Mode & Region selectors */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-medium text-[#486158] dark:text-[#9ab3a9] mb-1.5">
                  {t.modeLabel}
                </span>
                <div
                  role="group"
                  aria-label={t.modeLabel}
                  className="grid grid-cols-2 p-1 rounded-xl bg-[#f2f8f5] dark:bg-[#0c1613] border border-[#0f2a22]/8 dark:border-emerald-200/10"
                >
                  <button
                    type="button"
                    onClick={() => setMode('text')}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'text'
                        ? 'bg-white dark:bg-[#19302a] text-[#006a4e] dark:text-emerald-300 shadow-xs'
                        : 'text-[#486158] dark:text-[#9ab3a9] hover:text-[#0d261f] dark:hover:text-emerald-100'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.modeText}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('video')}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'video'
                        ? 'bg-white dark:bg-[#19302a] text-[#006a4e] dark:text-emerald-300 shadow-xs'
                        : 'text-[#486158] dark:text-[#9ab3a9] hover:text-[#0d261f] dark:hover:text-emerald-100'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.modeVideo}</span>
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#486158] dark:text-[#9ab3a9] mb-1.5">
                  {t.regionLabel}
                </span>
                <div
                  role="group"
                  aria-label={t.regionLabel}
                  className="grid grid-cols-2 p-1 rounded-xl bg-[#f2f8f5] dark:bg-[#0c1613] border border-[#0f2a22]/8 dark:border-emerald-200/10"
                >
                  <button
                    type="button"
                    onClick={() => setRegion('worldwide')}
                    className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      region === 'worldwide'
                        ? 'bg-white dark:bg-[#19302a] text-[#006a4e] dark:text-emerald-300 shadow-xs'
                        : 'text-[#486158] dark:text-[#9ab3a9] hover:text-[#0d261f] dark:hover:text-emerald-100'
                    }`}
                  >
                    <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.regionWorldwide}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegion('bd')}
                    className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      region === 'bd'
                        ? 'bg-white dark:bg-[#19302a] text-[#006a4e] dark:text-emerald-300 shadow-xs'
                        : 'text-[#486158] dark:text-[#9ab3a9] hover:text-[#0d261f] dark:hover:text-emerald-100'
                    }`}
                  >
                    <span>{t.regionBd}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Optional interests */}
            <div className="mt-3">
              <label
                htmlFor="hero-interests"
                className="block text-xs font-medium text-[#486158] dark:text-[#9ab3a9] mb-1.5"
              >
                {t.interestsLabel}
              </label>
              <input
                id="hero-interests"
                type="text"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleStart();
                }}
                placeholder={t.interestsPlaceholder}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#f5f9f7] dark:bg-[#0c1613] text-[#0d261f] dark:text-emerald-50 placeholder:text-[#486158]/60 dark:placeholder:text-[#9ab3a9]/55 border border-[#0f2a22]/10 dark:border-emerald-200/12 focus:outline-none focus:ring-2 focus:ring-[#006a4e]/35 dark:focus:ring-emerald-400/40"
              />
            </div>

            {/* Primary CTA row */}
            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleStart(mode)}
                className="flex-1 min-h-[50px] px-6 rounded-full bg-[#006a4e] hover:bg-[#00563f] dark:bg-[#10966e] dark:hover:bg-[#0c7e5c] text-white text-[15px] font-semibold tracking-tight transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                {mode === 'video' ? (
                  <Video className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{mode === 'video' ? t.startVideoCall : t.startTextChat}</span>
              </button>
              <button
                type="button"
                onClick={() => handleStart(mode === 'text' ? 'video' : 'text')}
                aria-label={mode === 'text' ? t.startVideoCall : t.startTextChat}
                title={mode === 'text' ? t.startVideoCall : t.startTextChat}
                className="w-[50px] h-[50px] rounded-full bg-[#006a4e] hover:bg-[#00563f] dark:bg-[#10966e] dark:hover:bg-[#0c7e5c] text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer shrink-0"
              >
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="mt-3 text-xs font-medium text-[#d93848] dark:text-rose-400"
              >
                {errorMessage}
              </p>
            )}

            {/* Quiet unboxed trust indicators */}
            <div className="mt-5 flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006a4e] dark:text-emerald-400">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.privateNoticeTitle}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 text-xs text-[#486158] dark:text-[#9ab3a9]">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5 text-[#006a4e] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  {t.trustNoAccount}
                </span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5 text-[#006a4e] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  {t.trustTemporary}
                </span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5 text-[#006a4e] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  {t.trustAutoDeleted}
                </span>
              </div>
              <p className="text-[11.5px] leading-relaxed text-[#486158]/85 dark:text-[#9ab3a9]/80 max-w-md mt-0.5">
                {t.disclaimer}
              </p>
            </div>
          </div>

          {/* Right Column: Dotted World Map Visual */}
          <div className="lg:col-span-6 flex items-stretch">
            <WorldMapVisual t={t} />
          </div>
        </div>
      </section>

      {/* Quiet Footer Links Row */}
      <nav
        aria-label="Site information"
        className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#486158] dark:text-[#9ab3a9]"
      >
        <button
          type="button"
          onClick={() => onOpenInfo('about')}
          className="hover:text-[#006a4e] dark:hover:text-emerald-300 underline-offset-4 hover:underline cursor-pointer"
        >
          {t.footerAbout}
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onOpenInfo('guidelines')}
          className="hover:text-[#006a4e] dark:hover:text-emerald-300 underline-offset-4 hover:underline cursor-pointer"
        >
          {t.footerGuidelines}
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onOpenInfo('terms')}
          className="hover:text-[#006a4e] dark:hover:text-emerald-300 underline-offset-4 hover:underline cursor-pointer"
        >
          {t.footerTerms}
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onOpenInfo('privacy')}
          className="hover:text-[#006a4e] dark:hover:text-emerald-300 underline-offset-4 hover:underline cursor-pointer"
        >
          {t.footerPrivacy}
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onOpenInfo('contact')}
          className="hover:text-[#006a4e] dark:hover:text-emerald-300 underline-offset-4 hover:underline cursor-pointer"
        >
          {t.footerContact}
        </button>
      </nav>

      {/* FAQ Accordion */}
      <section className="mt-8 max-w-[720px] mx-auto bg-white dark:bg-[#111f1b] rounded-[24px] shadow-[0_12px_36px_-22px_rgba(0,106,78,0.16)] dark:shadow-[0_18px_48px_-20px_rgba(0,0,0,0.55)] border border-[#0f2a22]/8 dark:border-emerald-200/10 p-6 sm:p-8">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0d261f] dark:text-emerald-50 mb-4">
          {t.faqTitle}
        </h2>
        <div className="divide-y divide-[#0f2a22]/8 dark:divide-emerald-200/10">
          {t.faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={faq.q} className="py-3.5 first:pt-1 last:pb-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : index)}
                  className="w-full flex items-center justify-between gap-4 text-left text-sm font-semibold text-[#0d261f] dark:text-emerald-50 hover:text-[#006a4e] dark:hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <Minus className="w-4 h-4 shrink-0 text-[#006a4e] dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Plus className="w-4 h-4 shrink-0 text-[#486158] dark:text-[#9ab3a9]" aria-hidden="true" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 text-sm leading-relaxed text-[#486158] dark:text-[#9ab3a9] pr-6">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
