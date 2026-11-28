'use client';

import React, { useState } from 'react';
import { History, Search, Trash2, Edit2, X, Filter } from 'lucide-react';
import { Transaction, TransactionType } from '@/types';

interface TransactionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  onRefresh: () => void;
}

export function TransactionHistoryModal({
  isOpen,
  onClose,
  transactions,
  onRefresh,
}: TransactionHistoryModalProps) {
  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  if (!isOpen) return null;

  const filtered = transactions.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchDesc = t.description?.toLowerCase().includes(q);
      const matchCust = t.customerName?.toLowerCase().includes(q);
      const matchItem = t.itemName?.toLowerCase().includes(q);
      if (!matchDesc && !matchCust && !matchItem) return false;
    }
    return true;
  });

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this transaction? Balances and stock will be recalculated.')) {
      return;
    }
    setIsDeleting(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTx) return;
    try {
      const res = await fetch(`/api/transactions/${editingTx.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(editAmount) || 0,
          description: editDesc,
        }),
      });
      if (res.ok) {
        setEditingTx(null);
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#EBE8F3] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#F0EDF7] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#7541D8]/10 text-[#7541D8] flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#211D2B]">Transaction Ledger</h2>
              <p className="text-[11px] text-[#787386]">Total {transactions.length} recorded entries</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#787386] hover:bg-[#F3F0FA] rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter controls */}
        <div className="p-3 bg-[#F8F7FC] border-b border-[#EBE8F3] space-y-2">
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {['all', 'sale', 'expense', 'credit', 'repayment', 'stock_in', 'stock_out'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg capitalize whitespace-nowrap transition-colors ${
                  filterType === type
                    ? 'bg-[#7541D8] text-white shadow-xs'
                    : 'bg-white text-[#787386] border border-[#E4DEF2] hover:text-[#211D2B]'
                }`}
              >
                {type.replace('_', ' ')}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9A95A6] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by note, customer, item..."
              className="w-full bg-white border border-[#D5CFE8] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#211D2B] placeholder:text-[#9A95A6] focus:border-[#7541D8]"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <p className="text-xs text-[#787386] text-center py-10">No matching transactions</p>
          ) : (
            filtered.map((tx) => (
              <div
                key={tx.id}
                className="p-3 rounded-xl bg-[#F8F7FC] border border-[#EAE6F5] flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 text-[9px] uppercase font-bold rounded-md ${
                        tx.type === 'sale'
                          ? 'bg-[#21A568]/15 text-[#21A568]'
                          : tx.type === 'expense'
                          ? 'bg-[#E45B5B]/15 text-[#E45B5B]'
                          : tx.type === 'credit'
                          ? 'bg-[#F3A53D]/15 text-[#E08518]'
                          : 'bg-[#7541D8]/15 text-[#7541D8]'
                      }`}
                    >
                      {tx.type}
                    </span>
                    <span className="text-xs font-bold text-[#211D2B]">
                      {tx.customerName ? `Khata: ${tx.customerName}` : tx.itemName ? `Stock: ${tx.itemName}` : tx.description || tx.type}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#787386] mt-0.5">
                    {new Date(tx.date).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    · {tx.source}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span
                      className={`text-sm font-black ${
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
                    {tx.quantity && (
                      <span className="block text-[10px] text-[#787386] font-medium">
                        {tx.quantity} {tx.unit}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center">
                    <button
                      onClick={() => {
                        setEditingTx(tx);
                        setEditAmount(tx.amount?.toString() || '0');
                        setEditDesc(tx.description || '');
                      }}
                      className="p-1 text-[#787386] hover:text-[#7541D8] rounded-md"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(tx.id)}
                      disabled={isDeleting === tx.id}
                      className="p-1 text-[#787386] hover:text-red-600 rounded-md"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Inline Edit Modal */}
        {editingTx && (
          <div className="p-4 bg-white border-t border-[#EBE8F3] animate-in slide-in-from-bottom-2">
            <form onSubmit={handleSaveEdit} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#211D2B]">Edit Transaction</span>
                <button
                  type="button"
                  onClick={() => setEditingTx(null)}
                  className="text-xs text-[#787386]"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  placeholder="Amount"
                  className="bg-[#F8F7FC] border border-[#D5CFE8] rounded-lg px-2.5 py-1 text-xs font-bold"
                />
                <input
                  type="text"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Note"
                  className="bg-[#F8F7FC] border border-[#D5CFE8] rounded-lg px-2.5 py-1 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-1.5 bg-[#7541D8] text-white rounded-lg text-xs font-bold"
              >
                Save Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
