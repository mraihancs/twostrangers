import { useState } from 'react';
import { ExternalLink, Trash2, UserPlus, X } from 'lucide-react';
import type { Translations } from '../lib/i18n';
import type { FriendRecord, Language } from '../lib/protocol';

interface FriendsDrawerProps {
  open: boolean;
  t: Translations;
  lang: Language;
  friends: FriendRecord[];
  onClose: () => void;
  onReconnect: (roomCode: string) => void;
  onRemove: (id: string) => void;
  onRename: (id: string, alias: string) => void;
}

export function FriendsDrawer({
  open,
  t,
  lang,
  friends,
  onClose,
  onReconnect,
  onRemove,
  onRename,
}: FriendsDrawerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [aliasDraft, setAliasDraft] = useState('');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.friendsTitle}
    >
      <div
        className="absolute inset-0 bg-[#0d261f]/35 dark:bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`relative w-full max-w-sm h-full bg-white dark:bg-[#111f1b] border-l border-[#0f2a22]/10 dark:border-emerald-200/12 shadow-2xl flex flex-col ${
          lang === 'bn' ? 'font-bangla' : ''
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#0f2a22]/8 dark:border-emerald-200/10">
          <h2 className="text-lg font-bold text-[#0d261f] dark:text-emerald-50">
            {t.friendsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeButton}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#486158] dark:text-[#9ab3a9] hover:bg-[#f2f8f5] dark:hover:bg-[#162823] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 chat-scroll">
          {friends.length === 0 ? (
            <div className="text-center py-12 px-2">
              <div className="w-12 h-12 rounded-2xl bg-[#f2f8f5] dark:bg-[#162823] flex items-center justify-center mx-auto mb-3">
                <UserPlus
                  className="w-5 h-5 text-[#006a4e] dark:text-emerald-400"
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm font-semibold text-[#0d261f] dark:text-emerald-50">
                {t.friendsEmptyTitle}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#486158] dark:text-[#9ab3a9]">
                {t.friendsEmptyBody}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#0f2a22]/8 dark:divide-emerald-200/10">
              {friends.map((friend) => {
                const isEditing = editingId === friend.id;
                return (
                  <li key={friend.id} className="py-4 first:pt-1">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          onRename(friend.id, aliasDraft);
                          setEditingId(null);
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={aliasDraft}
                          onChange={(e) => setAliasDraft(e.target.value)}
                          placeholder={t.friendsAliasPlaceholder}
                          autoFocus
                          className="flex-1 rounded-lg px-2.5 py-1.5 text-sm bg-[#f5f9f7] dark:bg-[#0c1613] text-[#0d261f] dark:text-emerald-50 border border-[#0f2a22]/15 dark:border-emerald-200/15 focus:outline-none focus:ring-2 focus:ring-[#006a4e]/35"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg bg-[#006a4e] text-white text-xs font-semibold cursor-pointer"
                        >
                          {t.saveButton}
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(friend.id);
                              setAliasDraft(friend.alias);
                            }}
                            className="text-sm font-semibold text-[#0d261f] dark:text-emerald-50 hover:text-[#006a4e] dark:hover:text-emerald-300 truncate block cursor-pointer"
                            title={t.friendsSaveAlias}
                          >
                            {friend.alias}
                          </button>
                          <div className="mt-0.5 text-xs text-[#486158] dark:text-[#9ab3a9] flex items-center gap-1.5">
                            <span>{friend.regionLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-code">{friend.roomCode}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onReconnect(friend.roomCode);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#f2f8f5] dark:bg-[#162823] text-[#006a4e] dark:text-emerald-300 text-xs font-semibold hover:bg-[#e3f2ec] dark:hover:bg-[#1e3730] cursor-pointer whitespace-nowrap"
                          >
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            <span>{t.friendsReconnect}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(friend.id)}
                            aria-label={`${t.friendsRemove} ${friend.alias}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#486158] dark:text-[#9ab3a9] hover:text-[#d93848] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
