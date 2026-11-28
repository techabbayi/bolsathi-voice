'use client';

import React from 'react';
import { Settings, History, Globe } from 'lucide-react';
import { BusinessProfile, LanguageCode } from '@/types';
import { translations } from '@/lib/localization';

interface HeaderProps {
  business: BusinessProfile;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onLanguageChange: (lang: LanguageCode) => void;
}

export function Header({
  business,
  onOpenSettings,
  onOpenHistory,
  onLanguageChange,
}: HeaderProps) {
  const t = translations[business.language] || translations.te;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE8F3] px-4 py-3 shadow-xs">
      <div className="max-w-xl mx-auto flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#5830A7] to-[#7541D8] flex items-center justify-center text-white font-bold text-lg shadow-sm">
            B
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-[#211D2B] text-base leading-tight tracking-tight">
                {business.name || 'Bolsaati'}
              </h1>
              {business.isDemoMode && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#EBE8F3] text-[#5830A7] rounded-md tracking-wide">
                  {t.demoModeBadge}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#787386] font-medium leading-none mt-0.5">
              {business.ownerName ? `${business.ownerName} · ` : ''}{t.tagline}
            </p>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5">
          {/* Quick language toggle */}
          <div className="flex items-center bg-[#F3F0FA] p-0.5 rounded-lg border border-[#E4DEF2]">
            <button
              onClick={() => onLanguageChange('te')}
              className={`px-1.5 py-1 text-xs font-semibold rounded-md transition-all ${
                business.language === 'te'
                  ? 'bg-[#7541D8] text-white shadow-xs'
                  : 'text-[#787386] hover:text-[#211D2B]'
              }`}
              title="తెలుగు"
            >
              తె
            </button>
            <button
              onClick={() => onLanguageChange('hi')}
              className={`px-1.5 py-1 text-xs font-semibold rounded-md transition-all ${
                business.language === 'hi'
                  ? 'bg-[#7541D8] text-white shadow-xs'
                  : 'text-[#787386] hover:text-[#211D2B]'
              }`}
              title="हिंदी"
            >
              हि
            </button>
            <button
              onClick={() => onLanguageChange('en')}
              className={`px-1.5 py-1 text-xs font-semibold rounded-md transition-all ${
                business.language === 'en'
                  ? 'bg-[#7541D8] text-white shadow-xs'
                  : 'text-[#787386] hover:text-[#211D2B]'
              }`}
              title="English"
            >
              EN
            </button>
          </div>

          {/* History button */}
          <button
            onClick={onOpenHistory}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#787386] hover:text-[#211D2B] hover:bg-[#F3F0FA] transition-colors"
            title="Transaction Ledger"
            aria-label="Transaction Ledger"
          >
            <History className="w-5 h-5" />
          </button>

          {/* Settings button */}
          <button
            onClick={onOpenSettings}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#787386] hover:text-[#211D2B] hover:bg-[#F3F0FA] transition-colors"
            title="Settings"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
