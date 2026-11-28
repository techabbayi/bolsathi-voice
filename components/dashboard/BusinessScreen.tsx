'use client';

import React from 'react';
import { TrendingUp, TrendingDown, Users, AlertTriangle, ArrowUpRight, ArrowDownLeft, Calendar } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { DashboardSummary, WeeklyChartDataPoint, Transaction, BusinessProfile } from '@/types';
import { translations } from '@/lib/localization';

interface BusinessScreenProps {
  summary: DashboardSummary;
  weekly: WeeklyChartDataPoint[];
  transactions: Transaction[];
  business: BusinessProfile;
  onOpenHistory: () => void;
}

export function BusinessScreen({
  summary,
  weekly,
  transactions,
  business,
  onOpenHistory,
}: BusinessScreenProps) {
  const t = translations[business.language] || translations.te;

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Today's High-Level Metric Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Sales Card */}
        <div className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs">
          <div className="flex items-center justify-between text-[#787386] mb-1">
            <span className="text-xs font-semibold">{t.salesToday}</span>
            <div className="w-6 h-6 rounded-lg bg-[#21A568]/10 text-[#21A568] flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-[#211D2B]">
            ₹{summary.todaySales.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-[#21A568] font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" /> Recorded sales
          </span>
        </div>

        {/* Expenses Card */}
        <div className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs">
          <div className="flex items-center justify-between text-[#787386] mb-1">
            <span className="text-xs font-semibold">{t.expensesToday}</span>
            <div className="w-6 h-6 rounded-lg bg-[#E45B5B]/10 text-[#E45B5B] flex items-center justify-center">
              <TrendingDown className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-[#211D2B]">
            ₹{summary.todayExpenses.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-[#E45B5B] font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowDownLeft className="w-3 h-3" /> Money spent
          </span>
        </div>

        {/* Net Recorded Card */}
        <div className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs">
          <div className="flex items-center justify-between text-[#787386] mb-1">
            <span className="text-xs font-semibold">{t.netRecorded}</span>
            <div className="w-6 h-6 rounded-lg bg-[#7541D8]/10 text-[#7541D8] flex items-center justify-center">
              ₹
            </div>
          </div>
          <p
            className={`text-xl sm:text-2xl font-extrabold ${
              summary.netRecorded >= 0 ? 'text-[#7541D8]' : 'text-[#E45B5B]'
            }`}
          >
            ₹{summary.netRecorded.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-[#787386] font-medium block mt-0.5">
            Estimated earnings
          </span>
        </div>

        {/* Pending Customer Dues */}
        <div className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs">
          <div className="flex items-center justify-between text-[#787386] mb-1">
            <span className="text-xs font-semibold">{t.pendingDues}</span>
            <div className="w-6 h-6 rounded-lg bg-[#F3A53D]/10 text-[#E08518] flex items-center justify-center">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-[#211D2B]">
            ₹{summary.pendingCredit.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-[#E08518] font-semibold block mt-0.5">
            Credit pending collection
          </span>
        </div>
      </div>

      {/* Low Stock Alert if any */}
      {summary.lowStockCount > 0 && (
        <div className="flex items-center justify-between p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-xs font-bold">
                {summary.lowStockCount} {summary.lowStockCount === 1 ? 'item is' : 'items are'} running low on stock
              </p>
              <p className="text-[11px] text-amber-700">Check stock tab to restock</p>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Trends Bar Chart */}
      <div className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-[#211D2B]">Weekly Business Performance</h3>
            <p className="text-[11px] text-[#787386]">Daily sales vs expenses (Last 7 days)</p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="flex items-center gap-1 text-[#21A568]">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#21A568]" /> Sales
            </span>
            <span className="flex items-center gap-1 text-[#E45B5B]">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#E45B5B]" /> Expenses
            </span>
          </div>
        </div>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EDF7" vertical={false} />
              <XAxis dataKey="day" stroke="#9A95A6" fontSize={11} tickLine={false} />
              <YAxis stroke="#9A95A6" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid #EBE8F3',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                  fontSize: '11px',
                }}
              />
              <Bar dataKey="sales" fill="#21A568" radius={[4, 4, 0, 0]} name="Sales (₹)" />
              <Bar dataKey="expenses" fill="#E45B5B" radius={[4, 4, 0, 0]} name="Expenses (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions Preview */}
      <div className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-[#211D2B]">Recent Activity</h3>
            <p className="text-[11px] text-[#787386]">Latest recorded transactions</p>
          </div>
          <button
            onClick={onOpenHistory}
            className="text-xs font-bold text-[#7541D8] hover:underline"
          >
            View all ({transactions.length})
          </button>
        </div>

        <div className="space-y-2.5">
          {transactions.slice(0, 5).map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8F7FC] border border-[#EAE6F5]"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    tx.type === 'sale'
                      ? 'bg-[#21A568]/10 text-[#21A568]'
                      : tx.type === 'expense'
                      ? 'bg-[#E45B5B]/10 text-[#E45B5B]'
                      : tx.type === 'credit'
                      ? 'bg-[#F3A53D]/10 text-[#E08518]'
                      : 'bg-[#7541D8]/10 text-[#7541D8]'
                  }`}
                >
                  {tx.type === 'sale'
                    ? '₹'
                    : tx.type === 'expense'
                    ? '-'
                    : tx.type === 'credit'
                    ? 'Cr'
                    : '✓'}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#211D2B]">
                    {tx.customerName ? `Khata: ${tx.customerName}` : tx.itemName ? `Stock: ${tx.itemName}` : tx.description || tx.type}
                  </p>
                  <span className="text-[10px] text-[#787386]">
                    {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span
                  className={`text-xs font-extrabold ${
                    tx.type === 'sale'
                      ? 'text-[#21A568]'
                      : tx.type === 'expense'
                      ? 'text-[#E45B5B]'
                      : 'text-[#211D2B]'
                  }`}
                >
                  {tx.type === 'sale' ? '+' : tx.type === 'expense' ? '-' : ''}₹
                  {tx.amount?.toLocaleString('en-IN') || 0}
                </span>
                <span className="block text-[9px] uppercase font-semibold text-[#9A95A6]">
                  {tx.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
