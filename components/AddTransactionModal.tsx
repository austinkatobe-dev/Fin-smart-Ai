
import React, { useState } from 'react';
import { X, Check, Mic, Tag as TagIcon, CreditCard, ChevronDown } from 'lucide-react';
import { CATEGORY_ICONS } from '../constants';
import { Category, Transaction, Currency } from '../types';

interface AddTransactionModalProps {
  isOpen: boolean;
  currency: Currency;
  onClose: () => void;
  onAdd: (t: Omit<Transaction, 'id'>) => void;
}

const PRESET_AMOUNTS = [10, 20, 50, 100];

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, currency, onClose, onAdd }) => {
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState<Category>(Category.Food);
  const [type, setType] = useState<'income' | 'expense'>('expense');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!amount || isNaN(parseFloat(amount))) return;
    onAdd({
      amount: parseFloat(amount),
      description: desc || category,
      category,
      type,
      date: new Date().toISOString()
    });
    setAmount('');
    setDesc('');
    onClose();
  };

  const handleKeypad = (val: string) => {
    if ('vibrate' in navigator) navigator.vibrate(10);
    if (val === 'C') {
      setAmount('');
      return;
    }
    if (val === '.' && amount.includes('.')) return;
    if (amount.length >= 10 && val !== 'C') return;
    setAmount(prev => prev + val);
  };

  const handlePreset = (val: number) => {
    if ('vibrate' in navigator) navigator.vibrate(15);
    setAmount(val.toString());
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-slate-50 dark:bg-slate-900 w-full max-h-[92vh] rounded-t-[48px] p-8 pb-12 shadow-2xl overflow-y-auto no-scrollbar animate-in slide-in-from-bottom-10 duration-500 cubic-bezier(0.4, 0, 0.2, 1)">
        <div className="flex justify-between items-center mb-10 px-1">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-accent/10 rounded-2xl text-accent">
               <CreditCard className="w-6 h-6" />
             </div>
             <div>
               <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Add Record</h2>
               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] opacity-70">New Entry</p>
             </div>
          </div>
          <button onClick={onClose} className="p-3.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-2xl transition-all shadow-sm active:scale-90">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Type Selector */}
        <div className="flex bg-slate-200/50 dark:bg-slate-800 p-1.5 rounded-[28px] mb-10">
          <button 
            onClick={() => setType('expense')}
            className={`flex-1 py-4 rounded-[22px] text-[10px] font-bold uppercase tracking-widest transition-all ${type === 'expense' ? 'bg-white dark:bg-slate-700 shadow-md text-rose-600' : 'text-slate-400'}`}
          >
            Expense
          </button>
          <button 
            onClick={() => setType('income')}
            className={`flex-1 py-4 rounded-[22px] text-[10px] font-bold uppercase tracking-widest transition-all ${type === 'income' ? 'bg-white dark:bg-slate-700 shadow-md text-emerald-600' : 'text-slate-400'}`}
          >
            Income
          </button>
        </div>

        {/* Dynamic Display */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="text-4xl font-extrabold text-slate-300 dark:text-slate-700">{currency.symbol}</span>
            <span className="text-7xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight tabular-nums truncate max-w-full px-2">
              {amount || '0'}
            </span>
          </div>
          <div className="px-4">
            <div className="relative group">
              <TagIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-accent transition-colors" />
              <input 
                type="text"
                placeholder="What was this for?"
                className="w-full bg-white dark:bg-slate-800/50 border-2 border-transparent focus:border-accent/10 rounded-[24px] py-5 pl-12 pr-5 text-sm font-bold text-slate-800 dark:text-slate-100 outline-none transition-all shadow-sm"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="flex justify-center gap-3 mb-10 px-2 overflow-x-auto no-scrollbar">
          {PRESET_AMOUNTS.map(amt => (
            <button 
              key={amt}
              onClick={() => handlePreset(amt)}
              className="px-6 py-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl text-[10px] font-bold text-slate-600 dark:text-slate-400 hover:border-accent hover:text-accent transition-all shadow-sm flex-shrink-0 active:scale-95"
            >
              +{currency.symbol}{amt}
            </button>
          ))}
        </div>

        {/* Categories Grid */}
        <div className="mb-10">
           <p className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.2em] mb-5 px-4 opacity-70">Category</p>
           <div className="flex gap-5 overflow-x-auto no-scrollbar pb-4 px-2">
            {Object.values(Category).map((cat) => (
              <button 
                key={cat}
                onClick={() => setCategory(cat as Category)}
                className={`flex flex-col items-center gap-3 flex-shrink-0 transition-all ${category === cat ? 'scale-105' : 'opacity-40 hover:opacity-60'}`}
              >
                <div className={`w-18 h-18 rounded-[28px] flex items-center justify-center transition-all ${category === cat ? 'bg-accent text-white shadow-xl shadow-accent/20' : 'bg-white dark:bg-slate-800 text-slate-500 border border-slate-100 dark:border-slate-800 shadow-sm'}`}>
                  {CATEGORY_ICONS[cat as Category]}
                </div>
                <span className="text-[9px] font-bold uppercase tracking-tight truncate w-18 text-center">{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Refined Keypad */}
        <div className="grid grid-cols-3 gap-4 mb-12">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'C'].map((val) => (
            <button 
              key={val}
              onClick={() => handleKeypad(val)}
              className="h-18 flex items-center justify-center bg-white dark:bg-slate-800/80 rounded-[28px] text-2xl font-extrabold text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-800 shadow-sm active:bg-accent active:text-white transition-all active:scale-90"
            >
              {val}
            </button>
          ))}
        </div>

        <div className="flex gap-4 sticky bottom-0 pt-4 bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-xl">
          <button className="w-18 h-18 bg-slate-100 dark:bg-slate-800 rounded-[32px] flex items-center justify-center text-slate-400 active:bg-slate-200 transition-all shadow-sm group">
            <Mic className="w-6 h-6 transition-transform group-active:scale-110" />
          </button>
          <button 
            onClick={handleSubmit}
            className="flex-1 h-18 bg-accent rounded-[32px] flex items-center justify-center text-white font-bold uppercase tracking-[0.2em] text-[10px] shadow-2xl shadow-accent/20 active:scale-[0.98] transition-all gap-3"
          >
            <Check className="w-6 h-6" /> Commit Transaction
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddTransactionModal;
