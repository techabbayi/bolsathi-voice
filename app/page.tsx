'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { Navigation, TabDestination } from '@/components/layout/Navigation';
import { VoiceEngine } from '@/components/voice/VoiceEngine';
import { BusinessScreen } from '@/components/dashboard/BusinessScreen';
import { CustomersScreen } from '@/components/customers/CustomersScreen';
import { InventoryScreen } from '@/components/inventory/InventoryScreen';
import { TransactionHistoryModal } from '@/components/transactions/TransactionHistoryModal';
import { SettingsModal } from '@/components/settings/SettingsModal';
import { BusinessProfile, Customer, DashboardSummary, InventoryItem, LanguageCode, Transaction, WeeklyChartDataPoint } from '@/types';
import { translations } from '@/lib/localization';
import { TrendingUp, TrendingDown, Users } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabDestination>('speak');
  const [business, setBusiness] = useState<BusinessProfile>({
    id: 'biz_default',
    name: 'Raju Tea Corner',
    ownerName: 'Raju',
    businessType: 'Tea stall',
    language: 'te',
    currency: 'INR',
    voiceResponseEnabled: true,
    voiceSpeed: 1.0,
    theme: 'light',
    isDemoMode: true,
    updatedAt: '',
  });

  const [summary, setSummary] = useState<DashboardSummary>({
    todaySales: 2450,
    todayExpenses: 650,
    netRecorded: 1800,
    pendingCredit: 1250,
    lowStockCount: 0,
    transactionCount: 6,
    isDemoMode: true,
  });

  const [weekly, setWeekly] = useState<WeeklyChartDataPoint[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal open states
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Fetch all live data
  const fetchData = useCallback(async () => {
    try {
      const [dashRes, txRes, custRes, invRes, setRes] = await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/transactions'),
        fetch('/api/customers'),
        fetch('/api/inventory'),
        fetch('/api/settings'),
      ]);

      if (dashRes.ok) {
        const dash = await dashRes.json();
        if (dash.summary) setSummary(dash.summary);
        if (dash.weekly) setWeekly(dash.weekly);
        if (dash.business) setBusiness(dash.business);
      }
      if (txRes.ok) setTransactions(await txRes.json());
      if (custRes.ok) setCustomers(await custRes.json());
      if (invRes.ok) setInventory(await invRes.json());
      if (setRes.ok) {
        const settings = await setRes.json();
        setBusiness((prev) => ({ ...prev, ...settings }));
      }
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Language switch handler
  const handleLanguageChange = async (lang: LanguageCode) => {
    setBusiness((prev) => ({ ...prev, language: lang }));
    try {
      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang }),
      });
    } catch (e) {
      console.warn('Failed to update language on server:', e);
    }
  };

  const t = translations[business.language] || translations.te;

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex justify-center text-[#211D2B]">
      {/* Mobile-first centered frame with desktop shadow */}
      <div className="w-full max-w-xl min-h-screen flex flex-col bg-[#F8F7FC] sm:shadow-2xl sm:border-x sm:border-[#EBE8F3] relative pb-24">
        {/* Top Header */}
        <Header
          business={business}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenHistory={() => setIsHistoryOpen(true)}
          onLanguageChange={handleLanguageChange}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4">
          {activeTab === 'speak' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Friendly Personal Greeting */}
              <div className="pt-2 px-1">
                <h2 className="text-xl sm:text-2xl font-black text-[#211D2B] tracking-tight">
                  {t.greeting(business.ownerName || 'Raju')}
                </h2>
                <p className="text-xs sm:text-sm text-[#787386] font-medium mt-0.5">
                  {t.subtitle}
                </p>
              </div>

              {/* Today's Summary Card Grid */}
              <div className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#787386] uppercase tracking-wider">
                    {t.todaySummary}
                  </span>
                  <button
                    onClick={() => setActiveTab('business')}
                    className="text-xs font-bold text-[#7541D8] hover:underline"
                  >
                    Details →
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Sales */}
                  <div className="p-3 bg-[#F8F7FC] rounded-xl border border-[#EAE6F5]">
                    <span className="text-[11px] text-[#787386] font-semibold block">
                      {t.salesToday}
                    </span>
                    <p className="text-lg font-black text-[#21A568] mt-0.5">
                      ₹{summary.todaySales.toLocaleString('en-IN')}
                    </p>
                  </div>

                  {/* Expenses */}
                  <div className="p-3 bg-[#F8F7FC] rounded-xl border border-[#EAE6F5]">
                    <span className="text-[11px] text-[#787386] font-semibold block">
                      {t.expensesToday}
                    </span>
                    <p className="text-lg font-black text-[#E45B5B] mt-0.5">
                      ₹{summary.todayExpenses.toLocaleString('en-IN')}
                    </p>
                  </div>

                  {/* Net Recorded */}
                  <div className="p-3 bg-[#F8F7FC] rounded-xl border border-[#EAE6F5]">
                    <span className="text-[11px] text-[#787386] font-semibold block">
                      {t.netRecorded}
                    </span>
                    <p
                      className={`text-lg font-black mt-0.5 ${
                        summary.netRecorded >= 0 ? 'text-[#7541D8]' : 'text-[#E45B5B]'
                      }`}
                    >
                      ₹{summary.netRecorded.toLocaleString('en-IN')}
                    </p>
                  </div>

                  {/* Customer Dues */}
                  <div className="p-3 bg-[#F8F7FC] rounded-xl border border-[#EAE6F5]">
                    <span className="text-[11px] text-[#787386] font-semibold block">
                      {t.pendingDues}
                    </span>
                    <p className="text-lg font-black text-[#E08518] mt-0.5">
                      ₹{summary.pendingCredit.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Voice Interaction Engine */}
              <div className="bg-white rounded-3xl p-5 border border-[#EBE8F3] shadow-sm">
                <VoiceEngine business={business} onRefreshData={fetchData} />
              </div>
            </div>
          )}

          {activeTab === 'business' && (
            <BusinessScreen
              summary={summary}
              weekly={weekly}
              transactions={transactions}
              business={business}
              onOpenHistory={() => setIsHistoryOpen(true)}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersScreen
              customers={customers}
              language={business.language}
              onRefresh={fetchData}
            />
          )}

          {activeTab === 'stock' && (
            <InventoryScreen
              inventory={inventory}
              language={business.language}
              onRefresh={fetchData}
            />
          )}

          {/* Creator Attribution & Links */}
          <footer className="mt-8 mb-4 text-center">
            <p className="text-xs font-semibold text-[#787386] flex items-center justify-center gap-1">
              Made with <span className="text-[#E45B5B]">❤️</span> by <span className="font-bold text-[#211D2B]">techabbayi</span>
            </p>
            <div className="flex items-center justify-center gap-2.5 mt-2 text-[11px] font-semibold">
              <a
                href="https://github.com/techabbayi"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#7541D8] hover:text-[#5830A7] transition-colors bg-white px-2.5 py-1 rounded-lg border border-[#EBE8F3] shadow-2xs hover:shadow-xs active:scale-95"
              >
                <GithubIcon className="w-3.5 h-3.5" />
                <span>GitHub / More Works</span>
              </a>
              <a
                href="https://www.linkedin.com/in/lokeswaramuthumula/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0077B5] hover:text-[#005582] transition-colors bg-white px-2.5 py-1 rounded-lg border border-[#EBE8F3] shadow-2xs hover:shadow-xs active:scale-95"
              >
                <LinkedinIcon className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </a>
            </div>
          </footer>
        </main>

        {/* Bottom Navigation */}
        <Navigation
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          language={business.language}
        />

        {/* Transaction History Modal */}
        <TransactionHistoryModal
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          transactions={transactions}
          onRefresh={fetchData}
        />

        {/* Settings Modal */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          business={business}
          onUpdateBusiness={(updated) => setBusiness(updated)}
          onResetDemo={fetchData}
        />
      </div>
    </div>
  );
}
