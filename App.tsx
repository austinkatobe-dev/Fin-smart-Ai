
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  ShoppingCart, 
  PieChart, 
  Plus,
  ArrowUpRight,
  Settings as SettingsIcon,
  Target,
  Bell,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Shopping from './components/Shopping';
import Settings from './components/Settings';
import AddTransactionModal from './components/AddTransactionModal';
import AddGoalModal from './components/AddGoalModal';
import Onboarding from './components/Onboarding';
import NotificationCenter from './components/NotificationCenter';
import PinLock from './components/PinLock';
import { 
  INITIAL_TRANSACTIONS, 
  INITIAL_GOALS, 
  INITIAL_BUDGETS,
  INITIAL_BILLS,
  CURRENCIES
} from './constants';
import { 
  Transaction, 
  SavingsGoal, 
  Budget, 
  AIAdvice, 
  HouseholdProfile,
  Category,
  Currency,
  Bill,
  AppNotification
} from './types';
import { getFinancialAdvice } from './services/geminiService';

const ACCENT_COLORS = {
  indigo: { main: '#4f46e5', soft: '#f5f7ff', rgb: '79, 70, 229' },
  rose: { main: '#e11d48', soft: '#fff5f7', rgb: '225, 29, 72' },
  emerald: { main: '#10b981', soft: '#f0fdf4', rgb: '16, 185, 129' },
  amber: { main: '#f59e0b', soft: '#fffbeb', rgb: '245, 158, 11' },
  violet: { main: '#7c3aed', soft: '#f5f3ff', rgb: '124, 58, 237' },
  slate: { main: '#334155', soft: '#f8fafc', rgb: '51, 65, 85' },
};

const App: React.FC = () => {
  const [currentUser] = useState<{ email: string; name: string }>(() => {
    const saved = localStorage.getItem('finsmart_user_session');
    return saved ? JSON.parse(saved) : { email: 'guest@local.host', name: 'User' };
  });

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(() => {
    return localStorage.getItem('finsmart_onboarding_complete') === 'true';
  });

  const [activeView, setActiveView] = useState('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('finsmart_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });
  const [goals, setGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('finsmart_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('finsmart_budgets');
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });
  const [bills] = useState<Bill[]>(() => {
    const saved = localStorage.getItem('finsmart_bills');
    return saved ? JSON.parse(saved) : INITIAL_BILLS;
  });
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('finsmart_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const [profile, setProfile] = useState<HouseholdProfile>(() => {
    return (localStorage.getItem('finsmart_profile') as HouseholdProfile) || HouseholdProfile.Single;
  });
  const [location, setLocation] = useState(() => localStorage.getItem('finsmart_location') || '');
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('finsmart_currency');
    return saved ? JSON.parse(saved) : CURRENCIES[0];
  });
  const [savedPin, setSavedPin] = useState(() => localStorage.getItem('finsmart_pin') || '');

  const [accentKey, setAccentKey] = useState<keyof typeof ACCENT_COLORS>(() => {
    return (localStorage.getItem('finsmart_accent_key') as keyof typeof ACCENT_COLORS) || 'indigo';
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('finsmart_theme') === 'dark';
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddGoalModalOpen, setIsAddGoalModalOpen] = useState(false);
  const [advice, setAdvice] = useState<AIAdvice[]>([]);
  const [depositInputs, setDepositInputs] = useState<Record<string, string>>({});

  // Lock logic
  const [isAppLocked, setIsAppLocked] = useState(() => {
    return localStorage.getItem('finsmart_onboarding_complete') === 'true';
  });

  useEffect(() => {
    const root = document.documentElement;
    const colors = ACCENT_COLORS[accentKey];
    root.style.setProperty('--accent-main', colors.main);
    root.style.setProperty('--accent-main-rgb', colors.rgb);
    root.style.setProperty('--accent-soft', isDarkMode ? '#0f172a' : colors.soft);
    
    if (isDarkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    
    localStorage.setItem('finsmart_accent_key', accentKey);
    localStorage.setItem('finsmart_theme', isDarkMode ? 'dark' : 'light');
  }, [accentKey, isDarkMode]);

  // Auto-lock on app hide
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && hasCompletedOnboarding) {
        setIsAppLocked(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [hasCompletedOnboarding]);

  useEffect(() => {
    localStorage.setItem('finsmart_transactions', JSON.stringify(transactions));
    localStorage.setItem('finsmart_goals', JSON.stringify(goals));
    localStorage.setItem('finsmart_budgets', JSON.stringify(budgets));
    localStorage.setItem('finsmart_profile', profile);
    localStorage.setItem('finsmart_location', location);
    localStorage.setItem('finsmart_currency', JSON.stringify(currency));
    if (savedPin) localStorage.setItem('finsmart_pin', savedPin);
  }, [transactions, goals, budgets, profile, location, currency, savedPin]);

  const balance = useMemo(() => {
    return transactions.reduce((acc, t) => t.type === 'income' ? acc + t.amount : acc - t.amount, 0);
  }, [transactions]);

  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  useEffect(() => {
    if (hasCompletedOnboarding) {
      getFinancialAdvice(transactions, budgets, goals, profile).then(setAdvice);
    }
  }, [hasCompletedOnboarding, transactions, budgets, goals, profile]);

  const handleOnboardingComplete = (data: {
    income: number;
    profile: HouseholdProfile;
    location: string;
    budgets: Budget[];
    goal: SavingsGoal;
    currency: Currency;
    pin: string;
  }) => {
    setProfile(data.profile);
    setLocation(data.location);
    setBudgets(data.budgets);
    setGoals([data.goal]);
    setCurrency(data.currency);
    setSavedPin(data.pin);
    
    const initialIncome: Transaction = {
      id: 'initial-income',
      amount: data.income,
      description: 'Initial Balance',
      category: Category.Other,
      type: 'income',
      date: new Date().toISOString()
    };
    setTransactions([initialIncome]);
    setHasCompletedOnboarding(true);
    localStorage.setItem('finsmart_pin', data.pin);
    localStorage.setItem('finsmart_onboarding_complete', 'true');
    setIsAppLocked(false);
  };

  const handleDeposit = (goal: SavingsGoal) => {
    const inputVal = depositInputs[goal.id];
    const amt = parseFloat(inputVal);
    if (isNaN(amt) || amt <= 0 || amt > balance) return;
    
    setGoals(prev => prev.map(g => g.id === goal.id ? { ...g, currentAmount: g.currentAmount + amt } : g));
    setTransactions(prev => [{
      id: Math.random().toString(36),
      amount: amt,
      description: `Savings: ${goal.name}`,
      category: Category.Other,
      type: 'expense',
      date: new Date().toISOString()
    }, ...prev]);
    
    setDepositInputs(prev => ({ ...prev, [goal.id]: '' }));
  };

  const handleResetApp = () => {
    if (confirm("Reset everything? This action cannot be undone.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  if (!hasCompletedOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (isAppLocked) {
    return <PinLock savedPin={savedPin} onUnlock={() => setIsAppLocked(false)} />;
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-500 relative">
      <header className="sticky top-0 z-40 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-2xl px-6 py-6 flex justify-between items-center transition-all">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-accent flex items-center justify-center shadow-lg shadow-accent/20 active:scale-95 transition-transform duration-300">
            <span className="text-white font-extrabold text-xl italic leading-none">F</span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-none tracking-tight">FinSmart</h2>
            <p className="text-[10px] text-accent mt-1.5 uppercase tracking-widest font-bold opacity-80">{profile} Plan</p>
          </div>
        </div>
        <div className="flex gap-2.5">
           <button 
            onClick={() => setActiveView('notifications')}
            className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-accent shadow-sm transition-all active:scale-90 relative"
          >
            <Bell className={`w-5 h-5 transition-colors ${unreadCount > 0 ? 'text-accent' : ''}`} />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-4 ring-white dark:ring-slate-900"></span>
            )}
          </button>
           <button 
            onClick={() => setIsAppLocked(true)}
            className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-accent shadow-sm transition-all active:scale-90"
          >
            <Lock className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 px-6 pt-2 pb-32">
        <div key={activeView} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {activeView === 'dashboard' && (
            <Dashboard 
              transactions={transactions} 
              goals={goals} 
              budgets={budgets} 
              advice={advice} 
              currency={currency} 
              onAddTransaction={() => setIsAddModalOpen(true)} 
              onNavigate={setActiveView}
            />
          )}
          {activeView === 'shopping' && <Shopping balance={balance} budgets={budgets} location={location} currency={currency} />}
          {activeView === 'notifications' && (
            <NotificationCenter 
              notifications={notifications} 
              currency={currency} 
              onClear={(id) => setNotifications(prev => prev.filter(n => n.id !== id))} 
              onClearAll={() => setNotifications([])}
              onMarkAsRead={(id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))}
            />
          )}
          {activeView === 'settings' && (
            <Settings 
              profile={profile} setProfile={setProfile} location={location} setLocation={setLocation}
              currency={currency} setCurrency={setCurrency} accentKey={accentKey} setAccentKey={setAccentKey}
              isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} 
              onReset={handleResetApp}
            />
          )}
          {activeView === 'savings' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center px-1">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Savings Vault</h1>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1 opacity-70">Long-term Growth</p>
                </div>
                <button 
                  onClick={() => setIsAddGoalModalOpen(true)}
                  className="w-12 h-12 bg-accent text-white rounded-[20px] flex items-center justify-center shadow-lg active:scale-95 transition-all duration-300"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-5">
                {goals.map(goal => (
                  <div key={goal.id} className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{goal.name}</h3>
                      <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-accent">
                        <Target className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="flex justify-between items-baseline mb-4">
                      <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{currency.symbol}{goal.currentAmount.toLocaleString()}</span>
                      <span className="text-xs font-bold text-slate-400">Target: {currency.symbol}{goal.targetAmount.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-8">
                      <div 
                        className={`h-full ${goal.color.includes('bg-indigo') ? 'bg-accent' : goal.color} transition-all duration-1000 ease-out`} 
                        style={{ width: `${Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)}%` }} 
                      />
                    </div>
                    
                    <div className="flex flex-col gap-3">
                      <div className="relative group">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm group-focus-within:text-accent transition-colors">{currency.symbol}</span>
                        <input 
                          type="number" 
                          placeholder="Deposit amount"
                          className="w-full pl-9 pr-4 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-transparent focus:border-accent/20 dark:focus:border-accent/20 font-bold text-sm outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600"
                          value={depositInputs[goal.id] || ''}
                          onChange={(e) => setDepositInputs(prev => ({ ...prev, [goal.id]: e.target.value }))}
                        />
                      </div>
                      <button 
                        onClick={() => handleDeposit(goal)}
                        disabled={!depositInputs[goal.id] || parseFloat(depositInputs[goal.id]) <= 0}
                        className="w-full py-4.5 bg-accent text-white rounded-[24px] font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-xl shadow-accent/20 disabled:opacity-40 disabled:shadow-none"
                      >
                        <ArrowUpRight className="w-4 h-4" /> Move to Goal
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <nav className="fixed bottom-6 left-6 right-6 h-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-3xl rounded-[32px] border border-slate-100 dark:border-slate-800 flex justify-around items-center px-4 shadow-2xl shadow-slate-200/50 dark:shadow-none z-40 transition-all duration-300">
        <TabButton active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} icon={<LayoutDashboard className="w-6 h-6" />} label="Home" />
        <TabButton active={activeView === 'savings'} onClick={() => setActiveView('savings')} icon={<Wallet className="w-6 h-6" />} label="Vault" />
        <div className="relative -top-8">
           <button 
            onClick={() => setIsAddModalOpen(true)}
            className="w-16 h-16 bg-accent rounded-[24px] flex items-center justify-center text-white shadow-2xl shadow-accent/40 active:scale-90 transition-all duration-300 hover:rotate-90"
           >
             <Plus className="w-8 h-8" />
           </button>
        </div>
        <TabButton active={activeView === 'shopping'} onClick={() => setActiveView('shopping')} icon={<ShoppingCart className="w-6 h-6" />} label="Shop" />
        <TabButton active={activeView === 'settings'} onClick={() => setActiveView('settings')} icon={<SettingsIcon className="w-6 h-6" />} label="Settings" />
      </nav>

      <AddTransactionModal isOpen={isAddModalOpen} currency={currency} onClose={() => setIsAddModalOpen(false)} onAdd={(t) => {
        const trans = { ...t, id: Math.random().toString(36) };
        setTransactions(prev => [trans, ...prev]);
        if (trans.type === 'expense') {
          setBudgets(prev => prev.map(b => b.category === trans.category ? { ...b, spent: b.spent + trans.amount } : b));
        }
      }} />
      <AddGoalModal isOpen={isAddGoalModalOpen} currency={currency} onClose={() => setIsAddGoalModalOpen(false)} onAdd={(g) => setGoals(prev => [{ ...g, id: Math.random().toString(36), currentAmount: 0 }, ...prev])} />
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ 
  active, onClick, icon, label 
}) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 group transition-all duration-300 ${active ? 'text-accent' : 'text-slate-400 hover:text-slate-600'}`}>
    <div className={`p-2.5 rounded-2xl transition-all duration-300 ${active ? 'bg-accent/10 scale-105' : 'group-active:scale-90'}`}>{icon}</div>
    <span className={`text-[9px] font-bold uppercase tracking-tight transition-all duration-300 ${active ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>{label}</span>
  </button>
);

export default App;
