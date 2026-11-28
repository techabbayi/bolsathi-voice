'use client';

import React, { useState } from 'react';
import { Package, Search, Plus, Minus, AlertTriangle, X } from 'lucide-react';
import { InventoryItem, LanguageCode } from '@/types';

interface InventoryScreenProps {
  inventory: InventoryItem[];
  language: LanguageCode;
  onRefresh: () => void;
}

export function InventoryScreen({ inventory, language, onRefresh }: InventoryScreenProps) {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [adjustingItem, setAdjustingItem] = useState<{ item: InventoryItem; mode: 'in' | 'out' } | null>(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New item form state
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('units');
  const [newItemThreshold, setNewItemThreshold] = useState('5');

  const filteredItems = inventory.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockItems = inventory.filter((item) => item.quantity <= item.lowStockThreshold);

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem || !adjustQty) return;
    setIsSubmitting(true);
    try {
      const delta = parseFloat(adjustQty);
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: adjustingItem.mode === 'in' ? 'stock_in' : 'stock_out',
          amount: 0,
          itemId: adjustingItem.item.id,
          itemName: adjustingItem.item.name,
          quantity: delta,
          unit: adjustingItem.item.unit,
          description: `Stock ${adjustingItem.mode === 'in' ? 'added' : 'reduced'}: ${delta} ${adjustingItem.item.unit}`,
          source: 'manual',
        }),
      });
      if (!res.ok) throw new Error('Failed to adjust stock');
      setAdjustingItem(null);
      setAdjustQty('');
      onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newItemName.trim(),
          quantity: parseFloat(newItemQty) || 0,
          unit: newItemUnit.trim() || 'units',
          lowStockThreshold: parseFloat(newItemThreshold) || 5,
        }),
      });
      if (!res.ok) throw new Error('Failed to create inventory item');
      setNewItemName('');
      setNewItemQty('');
      setShowAddModal(false);
      onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-8 animate-in fade-in duration-200">
      {/* Overview Banner */}
      <div className="bg-white rounded-2xl p-4 border border-[#EBE8F3] shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-[#787386]">Inventory Items</span>
          <p className="text-xl font-black text-[#211D2B] mt-0.5">{inventory.length} Stocked</p>
          {lowStockItems.length > 0 && (
            <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1 mt-0.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              {lowStockItems.length} low stock alert
            </span>
          )}
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-2 rounded-xl bg-[#7541D8] text-white font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-transform"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Item</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#9A95A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search stock item..."
          className="w-full bg-white border border-[#D5CFE8] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#211D2B] placeholder:text-[#9A95A6] focus:outline-hidden focus:border-[#7541D8] shadow-2xs"
        />
      </div>

      {/* Inventory Item Cards */}
      <div className="space-y-2.5">
        {filteredItems.map((item) => {
          const isLow = item.quantity <= item.lowStockThreshold;

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl p-4 border shadow-xs flex items-center justify-between ${
                isLow ? 'border-amber-300 ring-2 ring-amber-100' : 'border-[#EBE8F3]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-[#211D2B]">{item.name}</h4>
                  {isLow && (
                    <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-bold rounded-md">
                      Low Stock
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#787386] mt-0.5">
                  Threshold: {item.lowStockThreshold} {item.unit}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className={`text-base font-extrabold ${isLow ? 'text-amber-600' : 'text-[#7541D8]'}`}>
                    {item.quantity}
                  </span>
                  <span className="text-xs text-[#787386] font-medium ml-1">{item.unit}</span>
                </div>

                {/* Quick Add / Reduce Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setAdjustingItem({ item, mode: 'out' });
                      setAdjustQty('1');
                    }}
                    className="w-8 h-8 rounded-lg bg-[#F3F0FA] hover:bg-[#EAE6F5] text-[#787386] hover:text-[#211D2B] flex items-center justify-center transition-colors"
                    title="Reduce Stock"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setAdjustingItem({ item, mode: 'in' });
                      setAdjustQty('1');
                    }}
                    className="w-8 h-8 rounded-lg bg-[#7541D8]/10 hover:bg-[#7541D8]/20 text-[#7541D8] flex items-center justify-center transition-colors"
                    title="Add Stock"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Adjust Stock Modal */}
      {adjustingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-[#EBE8F3] p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-[#211D2B]">
                  {adjustingItem.mode === 'in' ? 'Add Stock' : 'Reduce Stock'}
                </h3>
                <p className="text-xs text-[#787386]">{adjustingItem.item.name}</p>
              </div>
              <button onClick={() => setAdjustingItem(null)}>
                <X className="w-5 h-5 text-[#787386]" />
              </button>
            </div>
            <form onSubmit={handleAdjustStock} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Quantity ({adjustingItem.item.unit}) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  autoFocus
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-base font-bold text-[#211D2B] focus:border-[#7541D8]"
                />
              </div>
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustingItem(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#D5CFE8] text-xs font-semibold text-[#787386]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`flex-1 py-2.5 rounded-xl text-white text-xs font-bold ${
                    adjustingItem.mode === 'in' ? 'bg-[#7541D8]' : 'bg-[#E45B5B]'
                  }`}
                >
                  {isSubmitting ? 'Updating...' : adjustingItem.mode === 'in' ? 'Add Stock' : 'Reduce Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-[#EBE8F3] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#211D2B]">Add Inventory Item</h3>
              <button onClick={() => setShowAddModal(false)}>
                <X className="w-5 h-5 text-[#787386]" />
              </button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Cardamom, Coffee powder"
                  className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-[#787386] block mb-1">
                    Initial Quantity
                  </label>
                  <input
                    type="number"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    placeholder="0"
                    className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#787386] block mb-1">Unit</label>
                  <input
                    type="text"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    placeholder="litres, kg, packets"
                    className="w-full bg-[#F8F7FC] border border-[#D5CFE8] rounded-xl px-3 py-2 text-xs text-[#211D2B] focus:border-[#7541D8]"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#787386] block mb-1">
                  Low Stock Threshold
                </label>
                <input
                  type="number"
                  value={newItemThreshold}
                  onChange={(e) => setNewItemThreshold(e.target.value)}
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
                  {isSubmitting ? 'Saving...' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
