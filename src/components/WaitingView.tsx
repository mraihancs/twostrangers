import { useMemo, useState } from 'react';
import { Check, Copy, Link2, Loader2, MessageSquare, Video, X } from 'lucide-react';
import type { Translations } from '../lib/i18n';
import type { ChatMode, Language, RegionPreference } from '../lib/protocol';
import { generateRoomCode } from '../lib/safety';

interface WaitingViewProps {
  t: Translations;
  lang: Language;
  mode: ChatMode;
  region: RegionPreference;
  privateCode: string | null;
  onlineCount: number;
  waitingCount: number;
  onCancel: () => void;
  onSwitchToPrivate: (code: string) => void;
}

export function WaitingView({
  t,
  lang,
  mode,
  region,
  privateCode,
  onlineCount,
  waitingCount,
  onCancel,
  onSwitchToPrivate,
}: WaitingViewProps) {
  const [copied, setCopied] = useState(false);

  const generatedInviteCode = useMemo(
    () => privateCode ?? generateRoomCode(6),
    [privateCode]
  );

  const inviteUrl = useMemo(() => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('room', generatedInviteCode);
    url.searchParams.set('mode', mode);
    return url.toString();
  }, [generatedInviteCode, mode]);

  const handleCopyInvite = async () => {
    // Ensure we are waiting in that private room code if user clicked copy from random queue
    if (!privateCode) {
      onSwitchToPrivate(generatedInviteCode);
    }
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback: select input text not needed, just mark copied state after fallback attempt
      setCopied(false);
    }
  };

  return (
    <main
      className={`w-full max-w-[620px] mx-auto px-4 sm:px-6 pt-8 pb-16 ${
        lang === 'bn' ? 'font-bangla' : ''
      }`}
    >
      <section className="bg-white dark:bg-[#111f1b] rounded-[28px] shadow-[0_18px_50px_-24px_rgba(0,106,78,0.18)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] border border-[#0f2a22]/8 dark:border-emerald-200/10 p-8 sm:p-12 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-[#f2f8f5] dark:bg-[#162823] flex items-center justify-center mb-6 relative">
          {mode === 'video' ? (
            <Video className="w-7 h-7 text-[#006a4e] dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <MessageSquare
              className="w-7 h-7 text-[#006a4e] dark:text-emerald-400"
              aria-hidden="true"
            />
          )}
          <Loader2
            className="w-5 h-5 text-[#d93848] animate-spin absolute -top-1.5 -right-1.5 bg-white dark:bg-[#111f1b] rounded-full p-0.5"
            aria-hidden="true"
          />
        </div>

        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0d261f] dark:text-emerald-50">
          {privateCode
            ? t.waitingPrivateTitle
            : mode === 'video'
              ? t.waitingTitleVideo
              : t.waitingTitleText}
        </h1>

        <p className="mt-2.5 text-sm sm:text-[15px] text-[#486158] dark:text-[#9ab3a9] max-w-md mx-auto leading-relaxed">
          {privateCode ? t.waitingPrivateSubtitle : t.waitingSubtitle}
        </p>

        {/* Quiet unboxed live queue metadata */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#486158] dark:text-[#9ab3a9]">
          <span className="tabular-nums">
            {onlineCount} {onlineCount === 1 ? t.onlineSingular : t.onlinePlural}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {waitingCount} {t.waitingInline}
          </span>
          <span aria-hidden="true">·</span>
          <span>{region === 'bd' ? t.regionTagBd : t.regionTagGlobal}</span>
          <span aria-hidden="true">·</span>
          <span>{mode === 'video' ? t.modeVideo : t.modeText}</span>
        </div>

        {/* Private invite room helper for instant two-session connection */}
        <div className="mt-8 pt-6 border-t border-[#0f2a22]/8 dark:border-emerald-200/10">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0d261f] dark:text-emerald-100 mb-2">
            <Link2 className="w-3.5 h-3.5 text-[#006a4e] dark:text-emerald-400" aria-hidden="true" />
            <span className="font-mono-code tracking-wide">{generatedInviteCode}</span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-md mx-auto">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              aria-label="Private room invite link"
              className="flex-1 rounded-xl px-3 py-2 text-xs font-mono-code bg-[#f5f9f7] dark:bg-[#0c1613] text-[#486158] dark:text-[#9ab3a9] border border-[#0f2a22]/10 dark:border-emerald-200/12 focus:outline-none truncate"
            />
            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#006a4e] hover:bg-[#00563f] dark:bg-[#10966e] dark:hover:bg-[#0c7e5c] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.copiedInviteLink}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.copyInviteLink}</span>
                </>
              )}
            </button>
          </div>
          <p className="mt-2.5 text-xs text-[#486158]/80 dark:text-[#9ab3a9]/75 max-w-sm mx-auto">
            {t.shareHint}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-7 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold text-[#486158] dark:text-[#9ab3a9] hover:text-[#d93848] dark:hover:text-rose-400 bg-[#f2f8f5] dark:bg-[#162823] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>{t.cancelSearch}</span>
        </button>
      </section>
    </main>
  );
}
