'use client';

import React from 'react';
import { Mic, TrendingUp, Users, Package } from 'lucide-react';
import { LanguageCode } from '@/types';
import { translations } from '@/lib/localization';

export type TabDestination = 'speak' | 'business' | 'customers' | 'stock';

interface NavigationProps {
  activeTab: TabDestination;
  onChangeTab: (tab: TabDestination) => void;
  language: LanguageCode;
}

export function Navigation({ activeTab, onChangeTab, language }: NavigationProps) {
  const t = translations[language] || translations.te;

  const items = [
    {
      id: 'speak' as TabDestination,
      label: t.tabs.speak,
      icon: Mic,
      isSpecial: true,
    },
    {
      id: 'business' as TabDestination,
      label: t.tabs.business,
      icon: TrendingUp,
    },
    {
      id: 'customers' as TabDestination,
      label: t.tabs.customers,
      icon: Users,
    },
    {
      id: 'stock' as TabDestination,
      label: t.tabs.stock,
      icon: Package,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EBE8F3] py-1.5 px-3 shadow-lg">
      <div className="max-w-xl mx-auto flex items-center justify-around">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          if (item.isSpecial) {
            return (
              <button
                key={item.id}
                onClick={() => onChangeTab(item.id)}
                className="relative -top-3 flex flex-col items-center focus:outline-hidden"
                aria-label={item.label}
              >
                <div
                  className={`w-13 h-13 rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-md ${
                    isActive
                      ? 'bg-gradient-to-tr from-[#5830A7] to-[#7541D8] text-white ring-4 ring-[#7541D8]/20'
                      : 'bg-[#7541D8] text-white hover:bg-[#5830A7]'
                  }`}
                >
                  <Icon className="w-6 h-6 stroke-[2.2]" />
                </div>
                <span
                  className={`text-[11px] font-semibold mt-1 ${
                    isActive ? 'text-[#7541D8]' : 'text-[#787386]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] rounded-xl transition-colors ${
                isActive ? 'text-[#7541D8]' : 'text-[#787386] hover:text-[#211D2B]'
              }`}
              aria-label={item.label}
            >
              <div
                className={`p-1 rounded-lg ${
                  isActive ? 'bg-[#7541D8]/10' : 'bg-transparent'
                }`}
              >
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>
              <span className={`text-[11px] mt-0.5 ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
