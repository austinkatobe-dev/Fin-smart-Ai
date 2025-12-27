
import React, { useState } from 'react';
import { X, Check, Target, Calendar, Sparkles } from 'lucide-react';
import { SavingsGoal, Currency } from '../types';

interface AddGoalModalProps {
  isOpen: boolean;
  currency: Currency;
  onClose: () => void;
  onAdd: (goal: Omit<SavingsGoal, 'id' | 'currentAmount'>) => void;
}

const GOAL_COLORS = [
  'bg-rose-500', 'bg-indigo-600', 'bg-emerald-500', 
  'bg-amber-500', 'bg-sky-500', 'bg-violet-600', 
  'bg-slate-800', 'bg-pink-500'
];

const AddGoalModal: React.FC<AddGoalModalProps> = ({ isOpen, currency, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [selectedColor, setSelectedColor] = useState(GOAL_COLORS[1]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !target || !deadline) return;

    onAdd({
      name,
      targetAmount: parseFloat(target),
      deadline,
      color: selectedColor
    });

    setName('');
    setTarget('');
    setDeadline('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-50 w-full max-h-[90vh] rounded-t-[40px] p-8 pb-12 shadow-2xl overflow-y-auto animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-100">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">New Savings Goal</h2>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Future Planning</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm active:scale-90 transition-all">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-2 px-1">What are you saving for?</label>
              <div className="relative">
                <Sparkles className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" />
                <input
                  autoFocus
                  type="text"
                  placeholder="e.g., Summer Trip, New PC, Car"
                  className="w-full bg-white border border-slate-100 rounded-3xl p-5 pl-12 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-2 px-1">Target Amount</label>
                <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-slate-300">{currency.symbol}</span>
                  <input
                    type="number"
                    placeholder="5,000"
                    className="w-full bg-white border border-slate-100 rounded-3xl p-5 pl-10 font-black text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-2 px-1">Target Date</label>
                <div className="relative">
                  <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input
                    type="date"
                    className="w-full bg-white border border-slate-100 rounded-3xl p-5 pl-12 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 px-1">Pick a Theme Color</label>
              <div className="flex flex-wrap gap-3">
                {GOAL_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`w-10 h-10 rounded-xl transition-all ${color} ${selectedColor === color ? 'scale-125 ring-4 ring-white shadow-lg' : 'opacity-60 hover:opacity-100'}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit"
              className="w-full h-18 bg-indigo-600 rounded-[28px] flex items-center justify-center text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-100 active:scale-95 transition-all group"
            >
              <Check className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" /> Create Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGoalModal;
