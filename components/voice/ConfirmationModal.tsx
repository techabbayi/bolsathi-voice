'use client';

import React, { useState } from 'react';
import { Check, X, Edit2, AlertCircle, ArrowUpRight, ArrowDownLeft, UserPlus, ShoppingBag, Plus, Minus } from 'lucide-react';
import { ProposedTransaction, LanguageCode, ExpenseCategory } from '@/types';
import { translations } from '@/lib/localization';

interface ConfirmationModalProps {
  proposals: ProposedTransaction[];
  language: LanguageCode;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (saved: unknown) => void;
}

export function ConfirmationModal({
  proposals: initialProposals,
  language,
  isOpen,
  onClose,
  onSuccess,
}: ConfirmationModalProps) {
  const [proposals, setProposals] = useState<ProposedTransaction[]>(initialProposals);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync state if initial proposals change
  React.useEffect(() => {
    setProposals(initialProposals);
    setEditingIndex(null);
    setErrorMsg(null);
  }, [initialProposals]);

  if (!isOpen || proposals.length === 0) return null;

  const t = translations[language] || translations.te;

  const handleUpdateProposal = (index: number, updated: Partial<ProposedTransaction>) => {
    const list = [...proposals];
    list[index] = { ...list[index], ...updated };
    setProposals(list);
  };

  const handleRemoveProposal = (index: number) => {
    const list = proposals.filter((_, i) => i !== index);
    if (list.length === 0) {
      onClose();
    } else {
      setProposals(list);
    }
  };

  const handleConfirmAndSave = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/assistant/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposals }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save entries');
      }
      onSuccess(data);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error saving entries';
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getIntentBadge = (intent: string) => {
    switch (intent) {
      case 'sale':
        return {
          label: language === 'te' ? 'అమ్మకం' : language === 'hi' ? 'बिक्री' : 'Sale',
          bg: 'bg-[#21A568]/10 text-[#21A568] border-[#21A568]/20',
          icon: ArrowUpRight,
        };
      case 'expense':
        return {
          label: language === 'te' ? 'ఖర్చు' : language === 'hi' ? 'खर्च' : 'Expense',
          bg: 'bg-[#E45B5B]/10 text-[#E45B5B] border-[#E45B5B]/20',
          icon: ArrowDownLeft,
        };
      case 'credit':
        return {
          label: language === 'te' ? 'కస్టమర్ అప్పు' : language === 'hi' ? 'उधारी' : 'Customer Credit',
          bg: 'bg-[#F3A53D]/10 text-[#E08518] border-[#F3A53D]/20',
          icon: UserPlus,
        };
      case 'repayment':
        return {
          label: language === 'te' ? 'తిరిగి చెల్లింపు' : language === 'hi' ? 'वापसी' : 'Repayment',
          bg: 'bg-[#7541D8]/10 text-[#7541D8] border-[#7541D8]/20',
          icon: Check,
        };
      case 'stock_in':
        return {
          label: language === 'te' ? 'స్టాక్ చేరిక' : language === 'hi' ? 'स्टॉक जोड़ना' : 'Stock In',
          bg: 'bg-[#7541D8]/10 text-[#7541D8] border-[#7541D8]/20',
          icon: Plus,
        };
      case 'stock_out':
        return {
          label: language === 'te' ? 'స్టాక్ వాడకం' : language === 'hi' ? 'स्टॉक निकालना' : 'Stock Out',
          bg: 'bg-[#787386]/10 text-[#787386] border-[#787386]/20',
          icon: Minus,
        };
      default:
        return {
          label: intent,
          bg: 'bg-gray-100 text-gray-700 border-gray-200',
          icon: ShoppingBag,
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#EBE8F3] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-5 pb-3 border-b border-[#F0EDF7] flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7541D8] animate-pulse" />
              <h2 className="text-lg font-bold text-[#211D2B]">{t.confirmTitle}</h2>
            </div>
            <p className="text-xs text-[#787386] mt-0.5">{t.confirmSubtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#787386] hover:bg-[#F3F0FA] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-5 space-y-3.5 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {proposals.map((item, index) => {
            const badge = getIntentBadge(item.intent);
            const isEditing = editingIndex === index;
            const Icon = badge.icon;

            return (
              <div
                key={index}
                className="bg-[#F8F7FC] border border-[#E9E5F5] rounded-xl p-3.5 transition-all shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border ${badge.bg}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {badge.label}
                    </span>
                    {item.customer && (
                      <span className="text-xs font-semibold text-[#211D2B] bg-white px-2 py-0.5 rounded-md border border-[#E4DEF2]">
                        👤 {item.customer}
                      </span>
                    )}
                    {item.item && (
                      <span className="text-xs font-semibold text-[#211D2B] bg-white px-2 py-0.5 rounded-md border border-[#E4DEF2]">
                        📦 {item.item}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingIndex(isEditing ? null : index)}
                      className="p-1.5 text-[#787386] hover:text-[#7541D8] hover:bg-white rounded-lg transition-colors text-xs font-medium flex items-center gap-1"
                      title={t.edit}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>{isEditing ? 'Done' : t.edit}</span>
                    </button>
                    <button
                      onClick={() => handleRemoveProposal(index)}
                      className="p-1.5 text-[#787386] hover:text-red-600 hover:bg-white rounded-lg transition-colors"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Amount or Quantity Display */}
                {!isEditing ? (
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <div>
                      <p className="text-xs text-[#787386]">{item.description}</p>
                    </div>
                    <div>
                      {item.amount !== undefined ? (
                        <span
                          className={`text-xl font-extrabold ${
                            item.intent === 'sale'
                              ? 'text-[#21A568]'
                              : item.intent === 'expense'
                              ? 'text-[#E45B5B]'
                              : 'text-[#211D2B]'
                          }`}
                        >
                          {item.intent === 'sale' ? '+' : item.intent === 'expense' ? '-' : ''}₹
                          {item.amount.toLocaleString('en-IN')}
                        </span>
                      ) : item.quantity !== undefined ? (
                        <span className="text-lg font-extrabold text-[#7541D8]">
                          {item.quantity} {item.unit || 'units'}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  /* Inline Edit Form */
                  <div className="mt-3 pt-3 border-t border-[#E4DEF2] space-y-2.5">
                    {item.amount !== undefined && (
                      <div>
                        <label className="text-[11px] font-semibold text-[#787386] block mb-1">
                          Amount (₹)
                        </label>
                        <input
                          type="number"
                          value={item.amount || ''}
                          onChange={(e) =>
                            handleUpdateProposal(index, { amount: parseFloat(e.target.value) || 0 })
                          }
                          className="w-full bg-white border border-[#D5CFE8] rounded-lg px-3 py-1.5 text-sm font-bold text-[#211D2B] focus:outline-hidden focus:border-[#7541D8]"
                        />
                      </div>
                    )}

                    {(item.intent === 'credit' || item.intent === 'repayment') && (
                      <div>
                        <label className="text-[11px] font-semibold text-[#787386] block mb-1">
                          Customer Name
                        </label>
                        <input
                          type="text"
                          value={item.customer || ''}
                          onChange={(e) => handleUpdateProposal(index, { customer: e.target.value })}
                          className="w-full bg-white border border-[#D5CFE8] rounded-lg px-3 py-1.5 text-sm font-medium text-[#211D2B] focus:outline-hidden focus:border-[#7541D8]"
                        />
                      </div>
                    )}

                    {(item.intent === 'stock_in' || item.intent === 'stock_out') && (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-semibold text-[#787386] block mb-1">
                            Quantity
                          </label>
                          <input
                            type="number"
                            value={item.quantity || ''}
                            onChange={(e) =>
                              handleUpdateProposal(index, { quantity: parseFloat(e.target.value) || 0 })
                            }
                            className="w-full bg-white border border-[#D5CFE8] rounded-lg px-3 py-1.5 text-sm font-medium text-[#211D2B] focus:outline-hidden focus:border-[#7541D8]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-[#787386] block mb-1">
                            Unit
                          </label>
                          <input
                            type="text"
                            value={item.unit || ''}
                            onChange={(e) => handleUpdateProposal(index, { unit: e.target.value })}
                            className="w-full bg-white border border-[#D5CFE8] rounded-lg px-3 py-1.5 text-sm font-medium text-[#211D2B] focus:outline-hidden focus:border-[#7541D8]"
                          />
                        </div>
                      </div>
                    )}

                    {item.intent === 'expense' && (
                      <div>
                        <label className="text-[11px] font-semibold text-[#787386] block mb-1">
                          Expense Category
                        </label>
                        <select
                          value={item.category || 'miscellaneous'}
                          onChange={(e) =>
                            handleUpdateProposal(index, { category: e.target.value as ExpenseCategory })
                          }
                          className="w-full bg-white border border-[#D5CFE8] rounded-lg px-3 py-1.5 text-xs font-medium text-[#211D2B] focus:outline-hidden focus:border-[#7541D8]"
                        >
                          <option value="milk_ingredients">Milk / Ingredients</option>
                          <option value="stock_purchase">Stock Purchase</option>
                          <option value="transport">Transport</option>
                          <option value="electricity">Electricity / Power</option>
                          <option value="rent">Shop Rent</option>
                          <option value="salary">Salary / Wages</option>
                          <option value="miscellaneous">Miscellaneous</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="text-[11px] font-semibold text-[#787386] block mb-1">
                        Note / Description
                      </label>
                      <input
                        type="text"
                        value={item.description || ''}
                        onChange={(e) => handleUpdateProposal(index, { description: e.target.value })}
                        className="w-full bg-white border border-[#D5CFE8] rounded-lg px-3 py-1.5 text-xs text-[#211D2B] focus:outline-hidden focus:border-[#7541D8]"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer buttons */}
        <div className="px-5 py-4 bg-[#F8F7FC] border-t border-[#EBE8F3] flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-3 px-4 rounded-xl border border-[#D5CFE8] text-[#787386] font-semibold text-sm hover:bg-white transition-colors"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={handleConfirmAndSave}
            disabled={isSubmitting}
            className="flex-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#5830A7] to-[#7541D8] text-white font-bold text-sm shadow-md hover:opacity-95 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Check className="w-4 h-4 stroke-[2.5]" />
            )}
            <span>{t.confirmSave}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
