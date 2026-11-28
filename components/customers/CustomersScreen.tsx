'use client';

import React, { useState } from 'react';
import { Users, Search, Plus, Phone, CheckCircle2, History, AlertCircle, X } from 'lucide-react';
import { Customer, LanguageCode } from '@/types';

interface CustomersScreenProps {
  customers: Customer[];
  language: LanguageCode;
  onRefresh: () => void;
}

export function CustomersScreen({ customers, language, onRefresh }: CustomersScreenProps) {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRepayModal, setShowRepayModal] = useState<Customer | null>(null);
  const [showCreditModal, setShowCreditModal] = useState<Customer | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState<Customer | null>(null);

  // Form states
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [actionAmount, setActionAmount] = useState('');
  const [actionNote, setActionNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [customerLedger, setCustomerLedger] = useState<unknown[]>([]);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search))
  );

  const totalOutstanding = customers.reduce((sum, c) => sum + (c.balance || 0), 0);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCustName.trim(),
          phone: newCustPhone.trim() || undefined,
          balance: 0,
        }),
      });
      if (!res.ok) throw new Error('Failed to create customer');
      setNewCustName('');
      setNewCustPhone('');
      setShowAddModal(false);
      onRefresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error adding customer');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecordRepayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showRepayModal || !actionAmount) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/customers/${showRepayModal.id}/repayments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(actionAmount),
          description: actionNote || `Repayment from ${showRepayModal.name}`,
        }),
      });
      if (!res.ok) throw new Error('Failed to record repayment');
      setActionAmount('');
      setActionNote('');
      setShowRepayModal(null);
      onRefresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error recording repayment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCreditModal || !actionAmount) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'credit',
          amount: parseFloat(actionAmount),
          customerId: showCreditModal.id,
          customerName: showCreditModal.name,
          description: actionNote || `Credit given to ${showCreditModal.name}`,
          source: 'manual',
        }),
      });
      if (!res.ok) throw new Error('Failed to record credit');
      setActionAmount('');
      setActionNote('');
      setShowCreditModal(null);
      onRefresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error recording credit');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openCustomerHistory = async (cust: Customer) => {
    setShowHistoryModal(cust);
    try {
      const res = await fetch(`/api/customers/${cust.id}`);
      const data = await res.json();
      setCustomerLedger(data.ledger || []);
    } catch (e) {
      console.warn('Error fetching customer ledger:', e);
    }
  };

  return (
    <div className="space-y-4 pb-8 animate-in fade-in duration-200">
      {/* Total Due Banner */}
      <div className="bg-gradient-to-tr from-[#5830A7] to-[#7541D8] text-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs text-purple-200 font-medium block">
            Total Customer Khata Dues
          </span>
          <p className="text-2xl font-black mt-0.5">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] text-purple-200">
            Across {customers.length} registered customers
          </span>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-2 rounded-xl bg-white text-[#7541D8] font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-transform"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#9A95A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer by name or phone..."
          className="w-full bg-white border border-[#D5CFE8] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#211D2B] placeholder:text-[#9A95A6] focus:outline-hidden focus:border-[#7541D8] shadow-2xs"
        />
      </div>

      {/* Customers List */}
      <div className="space-y-2.5">
        {filteredCustomers.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-[#EBE8F3] p-6">
            <Users className="w-10 h-10 text-[#D5CFE8] mx-auto mb-2" />
            <p className="text-xs font-bold text-[#211D2B]">No customers found</p>
            <p className="text-[11px] text-[#787386] mt-0.5">
              Add a customer or speak &ldquo;Ravi owes me 200&rdquo;
            </p>
          </div>
        ) : (
          filteredCustomers.map((cust) => (
            <div
              key={cust.id}
              className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs flex flex-col gap-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#211D2B]">{cust.name}</h4>
                  {cust.phone && (
                    <span className="text-[11px] text-[#787386] flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-[#9A95A6]" />
                      {cust.phone}
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-semibold uppercase text-[#787386] block">
                    Khata Balance
                  </span>
                  <span
                    className={`text-base font-black ${
                      cust.balance > 0 ? 'text-[#E08518]' : 'text-[#21A568]'
                    }`}
                  >
                    ₹{cust.balance.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-[#F0EDF7]">
                <button
                  onClick={() => {
                    setShowRepayModal(cust);
                    setActionAmount('');
                    setActionNote('');
                  }}
                  className="flex-1 py-1.5 px-2 bg-[#21A568]/10 text-[#21A568] hover:bg-[#21A568]/20 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Receive Payment</span>
                </button>
                <button
                  onClick={() => {
                    setShowCreditModal(cust);
                    setActionAmount('');
                    setActionNote('');
                  }}
                  className="flex-1 py-1.5 px-2 bg-[#F3A53D]/10 text-[#E08518] hover:bg-[#F3A53D]/20 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Give Credit</span>
                </button>
                <button
                  onClick={() => openCustomerHistory(cust)}
                  className="p-1.5 text-[#787386] hover:bg-[#F3F0FA] rounded-lg transition-colors"
                  title="View ledger history"
                >
                  <History className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-[#EBE8F3] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#211D2B]">Add New Customer</h3>
              <button onClick={() => setShowAddModal(false)}>
                <X className="w-5 h-5 text-[#787386]" />
              </button>
            </div>
            {errorMsg && (
              <div className="mb-3 p-2 bg-red-50 text-red-700 text-xs rounded-lg flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>{errorMsg}</span>
              </div>
            )}
            <form onSubmit={handleAddCustomer} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="e.g. Ramesh"
                  className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Phone Number (optional)
                </label>
                <input
                  type="tel"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="e.g. 9848012345"
                  className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
                />
              </div>
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#D5CFE8] text-xs font-semibold text-[#787386]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#7541D8] text-white text-xs font-bold"
                >
                  {isSubmitting ? 'Saving...' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Repayment Modal */}
      {showRepayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-[#EBE8F3] p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-[#211D2B]">Receive Repayment</h3>
                <p className="text-xs text-[#787386]">From {showRepayModal.name}</p>
              </div>
              <button onClick={() => setShowRepayModal(null)}>
                <X className="w-5 h-5 text-[#787386]" />
              </button>
            </div>
            <form onSubmit={handleRecordRepayment} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Amount Received (₹) *
                </label>
                <input
                  type="number"
                  required
                  autoFocus
                  value={actionAmount}
                  onChange={(e) => setActionAmount(e.target.value)}
                  placeholder={`Current due: ₹${showRepayModal.balance}`}
                  className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-base font-bold text-[#211D2B] focus:border-[#7541D8]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Note (optional)
                </label>
                <input
                  type="text"
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder="e.g. Paid in cash"
                  className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
                />
              </div>
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowRepayModal(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#D5CFE8] text-xs font-semibold text-[#787386]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#21A568] text-white text-xs font-bold"
                >
                  {isSubmitting ? 'Recording...' : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Credit Modal */}
      {showCreditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-[#EBE8F3] p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-[#211D2B]">Give Credit</h3>
                <p className="text-xs text-[#787386]">To {showCreditModal.name}</p>
              </div>
              <button onClick={() => setShowCreditModal(null)}>
                <X className="w-5 h-5 text-[#787386]" />
              </button>
            </div>
            <form onSubmit={handleAddCredit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Credit Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  autoFocus
                  value={actionAmount}
                  onChange={(e) => setActionAmount(e.target.value)}
                  placeholder="Amount"
                  className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-base font-bold text-[#211D2B] focus:border-[#7541D8]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Description / Items given
                </label>
                <input
                  type="text"
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder="e.g. 5 cups tea & samosa"
                  className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
                />
              </div>
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreditModal(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#D5CFE8] text-xs font-semibold text-[#787386]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#F3A53D] text-white text-xs font-bold"
                >
                  {isSubmitting ? 'Recording...' : 'Record Credit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Ledger History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#EBE8F3] max-h-[85vh] flex flex-col p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0EDF7]">
              <div>
                <h3 className="text-base font-bold text-[#211D2B]">{showHistoryModal.name}&apos;s Ledger</h3>
                <p className="text-xs text-[#E08518] font-bold">
                  Current Due: ₹{showHistoryModal.balance.toLocaleString('en-IN')}
                </p>
              </div>
              <button onClick={() => setShowHistoryModal(null)}>
                <X className="w-5 h-5 text-[#787386]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {customerLedger.length === 0 ? (
                <p className="text-xs text-[#787386] text-center py-6">No transaction records found</p>
              ) : (
                customerLedger.map((tx: any) => (
                  <div
                    key={tx.id}
                    className="p-2.5 rounded-xl bg-[#F8F7FC] border border-[#EBE8F3] flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#211D2B] block">
                        {tx.type === 'credit' ? 'Credit given' : 'Repayment received'}
                      </span>
                      <span className="text-[10px] text-[#787386]">
                        {new Date(tx.date).toLocaleDateString()} · {tx.description}
                      </span>
                    </div>
                    <span
                      className={`font-black ${
                        tx.type === 'credit' ? 'text-[#E08518]' : 'text-[#21A568]'
                      }`}
                    >
                      {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
