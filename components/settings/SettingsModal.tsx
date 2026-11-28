'use client';

import React, { useState } from 'react';
import { Settings, Globe, Volume2, RotateCcw, X, Check, AlertCircle } from 'lucide-react';
import { BusinessProfile, LanguageCode } from '@/types';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { translations } from '@/lib/localization';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  business: BusinessProfile;
  onUpdateBusiness: (updated: BusinessProfile) => void;
  onResetDemo: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  business,
  onUpdateBusiness,
  onResetDemo,
}: SettingsModalProps) {
  const [name, setName] = useState(business.name);
  const [ownerName, setOwnerName] = useState(business.ownerName);
  const [businessType, setBusinessType] = useState(business.businessType);
  const [language, setLanguage] = useState<LanguageCode>(business.language);
  const [voiceEnabled, setVoiceEnabled] = useState(business.voiceResponseEnabled);
  const [voiceSpeed, setVoiceSpeed] = useState(business.voiceSpeed || 1.0);
  const [isSaving, setIsSaving] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  if (!isOpen) return null;

  const t = translations[language] || translations.te;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          ownerName,
          businessType,
          language,
          voiceResponseEnabled: voiceEnabled,
          voiceSpeed,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onUpdateBusiness(data);
        onClose();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    try {
      await fetch('/api/demo/reset', { method: 'POST' });
      onResetDemo();
      setShowResetConfirm(false);
      onClose();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#EBE8F3] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#F0EDF7] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#7541D8]/10 text-[#7541D8] flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-[#211D2B]">Settings</h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#787386] hover:bg-[#F3F0FA] rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#787386] block mb-1">
              Shop / Business Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] font-semibold focus:border-[#7541D8]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#787386] block mb-1">Owner Name</label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#787386] block mb-1">
              Business Type
            </label>
            <input
              type="text"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              placeholder="e.g. Tea stall, Kirana, Street food"
              className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
            />
          </div>

          {/* Language Selection */}
          <div>
            <label className="text-xs font-semibold text-[#787386] block mb-1 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#7541D8]" />
              Preferred Language
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { code: 'te' as LanguageCode, label: 'తెలుగు (Telugu)' },
                { code: 'hi' as LanguageCode, label: 'हिंदी (Hindi)' },
                { code: 'en' as LanguageCode, label: 'English' },
              ].map((lang) => (
                <button
                  type="button"
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`py-2 px-1 text-xs font-semibold rounded-xl border text-center transition-all ${
                    language === lang.code
                      ? 'bg-[#7541D8] text-white border-[#7541D8] shadow-xs'
                      : 'bg-[#F8F7FC] text-[#211D2B] border-[#E4DEF2] hover:bg-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Response Toggle */}
          <div className="p-3 bg-[#F8F7FC] border border-[#EBE8F3] rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#7541D8]" />
                <div>
                  <span className="text-xs font-bold text-[#211D2B] block">Voice Response</span>
                  <span className="text-[10px] text-[#787386]">Speak assistant answers aloud</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={voiceEnabled}
                onChange={(e) => setVoiceEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#7541D8] cursor-pointer"
              />
            </div>

            {voiceEnabled && (
              <div>
                <div className="flex justify-between text-[11px] text-[#787386] mb-1">
                  <span>Voice Speed</span>
                  <span className="font-bold text-[#211D2B]">{voiceSpeed}x</span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.5"
                  step="0.05"
                  value={voiceSpeed}
                  onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                  className="w-full accent-[#7541D8]"
                />
              </div>
            )}
          </div>

          {/* Reset Demo Data Button */}
          <div className="pt-2">
            {!showResetConfirm ? (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="w-full py-2.5 px-3 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetDemo}</span>
              </button>
            ) : (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-red-700 text-xs font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Restore Raju Tea Corner seed data?</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="flex-1 py-1.5 rounded-lg border border-red-200 text-xs text-red-700 font-semibold bg-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold shadow-xs"
                  >
                    Yes, Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* About Bolsaati & Creator Branding */}
          <div className="pt-3 pb-1 text-center border-t border-[#F0EDF7] space-y-1.5">
            <p className="text-[11px] font-bold text-[#7541D8]">Bolsaati v1.0.0</p>
            <p className="text-[10px] text-[#787386]">
              &ldquo;Your business. Just speak.&rdquo; · Multilingual voice business assistant.
            </p>
            <p className="text-[11px] font-semibold text-[#211D2B] pt-1">
              Made with <span className="text-[#E45B5B]">❤️</span> by <span className="font-bold">techabbayi</span>
            </p>
            <div className="flex items-center justify-center gap-2 pt-0.5">
              <a
                href="https://github.com/techabbayi"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#7541D8] hover:underline bg-[#F8F7FC] px-2.5 py-1 rounded-md border border-[#E4DEF2]"
              >
                <GithubIcon className="w-3 h-3" />
                <span>GitHub / More Works</span>
              </a>
              <a
                href="https://www.linkedin.com/in/lokeswaramuthumula/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0077B5] hover:underline bg-[#F8F7FC] px-2.5 py-1 rounded-md border border-[#E4DEF2]"
              >
                <LinkedinIcon className="w-3 h-3" />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>

          {/* Save Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 bg-[#7541D8] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#5830A7] transition-colors"
            >
              {isSaving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
