
import React, { useMemo, useState } from 'react';
import { TrendingUp, Wallet, Target, Sparkles, ChevronRight, ChevronDown, Eye, EyeOff, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Transaction, SavingsGoal, Budget, AIAdvice, Currency } from '../types';
import { CATEGORY_ICONS } from '../constants';

interface DashboardProps {
  transactions: Transaction[];
  goals: SavingsGoal[];
  budgets: Budget[];
  advice: AIAdvice[];
  currency: Currency;
  onAddTransaction: () => void;
  onNavigate: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  transactions, 
  goals, 
  budgets, 
  advice,
  currency,
  onAddTransaction,
  onNavigate
}) => {
  const [expandedAdvice, setExpandedAdvice] = useState<number | null>(null);
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);

  const balance = useMemo(() => {
    return transactions.reduce((acc, t) => t.type === 'income' ? acc + t.amount : acc - t.amount, 0);
  }, [transactions]);

  const totalSpent = useMemo(() => budgets.reduce((acc, b) => acc + b.spent, 0), [budgets]);
  const totalBudget = useMemo(() => budgets.reduce((acc, b) => acc + b.limit, 0), [budgets]);
  const progressPercentage = Math.min((totalSpent / totalBudget) * 100, 100);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Balance Card */}
      <div className="relative overflow-hidden rounded-[48px] bg-slate-900 dark:bg-slate-900 p-9 text-white shadow-2xl shadow-slate-200 dark:shadow-none transition-all duration-500">
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-6">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-accent animate-pulse"></div>
               <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Available Funds</span>
             </div>
             <button 
              onClick={() => setIsBalanceVisible(!isBalanceVisible)}
              className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md active:scale-90 transition-all border border-white/5 hover:bg-white/20"
             >
               {isBalanceVisible ? <EyeOff className="w-4 h-4 opacity-70" /> : <Eye className="w-4 h-4 opacity-70" />}
             </button>
          </div>
          
          <div className="mb-10">
            <h1 className={`text-5xl font-extrabold tracking-tight transition-all duration-700 ease-in-out ${!isBalanceVisible ? 'blur-[18px] opacity-20 scale-95' : 'blur-0 opacity-100 scale-100'}`}>
              {currency.symbol}{balance.toLocaleString(undefined, { minimumFractionDigits: 0 })}
            </h1>
          </div>

          <div className="flex gap-4">
            <div className="flex-1 bg-white/5 backdrop-blur-md rounded-[24px] p-4 border border-white/5">
              <p className="text-[8px] font-bold uppercase tracking-widest opacity-40 mb-1.5">Free Credit</p>
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span className="text-sm">{currency.symbol}{Math.max(0, (totalBudget - totalSpent)).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex-1 bg-white/5 backdrop-blur-md rounded-[24px] p-4 border border-white/5">
              <p className="text-[8px] font-bold uppercase tracking-widest opacity-40 mb-1.5">Spent Today</p>
              <div className="flex items-center gap-2 text-rose-400 font-bold">
                <ArrowDownRight className="w-3.5 h-3.5" />
                <span className="text-sm">{currency.symbol}0</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/4"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-[60px] translate-y-1/4 -translate-x-1/4"></div>
      </div>

      {/* AI Advice Cards */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <Sparkles className="w-4 h-4 text-accent" />
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">AI Intelligence</h2>
        </div>
        <div className="space-y-3">
          {advice.slice(0, 2).map((item, idx) => (
            <div 
              key={idx}
              onClick={() => setExpandedAdvice(expandedAdvice === idx ? null : idx)}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] p-6 flex flex-col gap-2 shadow-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer active:scale-[0.98]"
            >
              <div className="flex gap-4 items-start">
                <div className="bg-accent/10 p-3 rounded-2xl">
                  <Sparkles className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-tight">{item.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed mt-1 font-medium">{item.message}</p>
                </div>
                <div className="pt-2">
                  <div className={`transition-transform duration-300 ${expandedAdvice === idx ? 'rotate-180' : ''}`}>
                    <ChevronDown className="w-4 h-4 text-slate-300" />
                  </div>
                </div>
              </div>
              {expandedAdvice === idx && item.reasoning && (
                <div className="mt-3 pt-4 border-t border-slate-50 dark:border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-widest italic animate-in fade-in slide-in-from-top-1 duration-300 bg-slate-50/50 dark:bg-slate-950/50 p-4 rounded-2xl">
                  {item.reasoning}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Expenditure Analysis */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Monthly Quota</h2>
          <span className="text-[10px] font-bold text-accent bg-accent/5 px-2.5 py-1 rounded-lg">{Math.round(progressPercentage)}% Used</span>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full mb-10 overflow-hidden shadow-inner">
            <div 
              className={`h-full ${progressPercentage > 90 ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]' : 'bg-accent shadow-[0_0_15px_rgba(var(--accent-main-rgb),0.3)]'} transition-all duration-1000 ease-out`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {budgets.slice(0, 4).map((b) => (
              <div key={b.category} className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-[28px] border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl text-slate-400 shadow-sm transition-transform group-hover:scale-110">
                    {CATEGORY_ICONS[b.category]}
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 dark:text-slate-600">{Math.round((b.spent/b.limit)*100)}%</span>
                </div>
                <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest truncate">{b.category}</p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">{currency.symbol}{b.spent.toFixed(0)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
