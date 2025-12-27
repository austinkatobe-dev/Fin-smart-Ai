
import React, { useState } from 'react';
import { 
  ArrowRight, 
  Check, 
  User, 
  Users, 
  GraduationCap, 
  Heart, 
  MapPin,
  Navigation,
  Loader2,
  Wallet,
  Lock,
  Keyboard
} from 'lucide-react';
import { Category, HouseholdProfile, Budget, SavingsGoal, Currency } from '../types';
import { CURRENCIES } from '../constants';
import { getFriendlyLocationName } from '../services/geminiService';

interface OnboardingProps {
  onComplete: (data: {
    income: number;
    profile: HouseholdProfile;
    location: string;
    budgets: Budget[];
    goal: SavingsGoal;
    currency: Currency;
    pin: string;
  }) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<HouseholdProfile>(HouseholdProfile.Single);
  const [income, setIncome] = useState('');
  const [location, setLocation] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [currency, setCurrency] = useState<Currency>(CURRENCIES[0]);
  const [pin, setPin] = useState('');
  
  const [budgets, setBudgets] = useState<Record<Category, string>>({
    [Category.Food]: '400',
    [Category.Rent]: '1200',
    [Category.Transport]: '150',
    [Category.Entertainment]: '100',
    [Category.Health]: '50',
    [Category.Shopping]: '200',
    [Category.Other]: '100',
  });
  const [goalName, setGoalName] = useState('Emergency Fund');
  const [goalTarget, setGoalTarget] = useState('5000');

  const totalSteps = 7;

  const nextStep = () => {
    if (step === totalSteps) {
      handleFinish();
      return;
    }
    setStep(s => Math.min(s + 1, totalSteps));
  };
  
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleFinish = () => {
    const finalBudgets: Budget[] = (Object.entries(budgets) as [string, string][]).map(([cat, limit]) => ({
      category: cat as Category,
      limit: parseFloat(limit) || 0,
      spent: 0
    }));

    const finalGoal: SavingsGoal = {
      id: 'initial-goal',
      name: goalName,
      targetAmount: parseFloat(goalTarget) || 0,
      currentAmount: 0,
      deadline: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
      color: 'bg-indigo-600'
    };

    onComplete({
      income: parseFloat(income) || 0,
      profile,
      location,
      budgets: finalBudgets,
      goal: finalGoal,
      currency,
      pin: pin
    });
  };

  const handleAutoLocate = () => {
    if ("geolocation" in navigator) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const name = await getFriendlyLocationName(position.coords.latitude, position.coords.longitude);
            setLocation(name);
          } catch (err) { console.error(err); } finally { setIsLocating(false); }
        },
        () => setIsLocating(false)
      );
    }
  };

  const progress = (step / totalSteps) * 100;

  return (
    <div className="fixed inset-0 bg-slate-50 z-[200] flex flex-col items-center justify-between p-8 font-sans overflow-y-auto">
      <div className="w-full max-w-sm">
        <div className="flex justify-between items-center mb-8">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-100">
            <span className="text-white font-black text-xl italic">F</span>
          </div>
          <span className="text-xs font-black text-slate-300 uppercase tracking-widest">
            Step {step} of {totalSteps}
          </span>
        </div>
        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mb-12">
          <div className="h-full bg-indigo-600 transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="w-full max-w-sm flex-1 flex flex-col justify-center">
        {step === 1 && (
          <div className="animate-in slide-in-from-bottom-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2 leading-tight">Your household.</h1>
            <p className="text-slate-500 mb-8 font-medium">This helps AI tailor your insights.</p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { type: HouseholdProfile.Single, icon: <User /> },
                { type: HouseholdProfile.Couple, icon: <Heart /> },
                { type: HouseholdProfile.Family, icon: <Users /> },
                { type: HouseholdProfile.Student, icon: <GraduationCap /> },
              ].map((p) => (
                <button
                  key={p.type}
                  onClick={() => setProfile(p.type)}
                  className={`flex flex-col items-center gap-3 p-6 rounded-[32px] border-2 transition-all ${
                    profile === p.type ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 bg-white text-slate-400'
                  }`}
                >
                  <div className={`p-3 rounded-2xl ${profile === p.type ? 'bg-indigo-600 text-white' : 'bg-slate-50'}`}>
                    {React.cloneElement(p.icon as React.ReactElement, { className: "w-6 h-6" })}
                  </div>
                  <span className="text-sm font-black uppercase tracking-tighter">{p.type}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in slide-in-from-bottom-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2 leading-tight">Pick currency.</h1>
            <p className="text-slate-500 mb-8 font-medium">Standard for your transactions.</p>
            <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {CURRENCIES.map((curr) => (
                <button
                  key={curr.code}
                  onClick={() => setCurrency(curr)}
                  className={`w-full flex items-center justify-between p-5 rounded-3xl border-2 transition-all ${
                    currency.code === curr.code ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                      currency.code === curr.code ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400'
                    }`}>
                      {curr.symbol}
                    </div>
                    <div className="text-left font-bold text-slate-800">{curr.code}</div>
                  </div>
                  {currency.code === curr.code && <Check className="w-5 h-5 text-indigo-600" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in slide-in-from-bottom-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2 leading-tight">Monthly income?</h1>
            <p className="text-slate-500 mb-8 font-medium">How much do you bring home?</p>
            <div className="relative">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 text-3xl font-black">{currency.symbol}</span>
              <input
                type="number"
                placeholder="0.00"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="w-full bg-white border-none rounded-[32px] p-8 pl-16 text-4xl font-black text-slate-900 shadow-xl shadow-slate-100 focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in slide-in-from-bottom-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2 leading-tight">Spending goals?</h1>
            <p className="text-slate-500 mb-8 font-medium">Monthly limits for categories.</p>
            <div className="space-y-3">
              {Object.keys(budgets).slice(0, 4).map((cat) => (
                <div key={cat} className="flex items-center gap-4 bg-white p-4 rounded-3xl shadow-sm border border-slate-50">
                  <div className="flex-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{cat}</p>
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-bold text-slate-300">{currency.symbol}</span>
                      <input 
                        type="number" 
                        value={budgets[cat as Category]}
                        onChange={(e) => setBudgets(prev => ({ ...prev, [cat]: e.target.value }))}
                        className="w-full bg-transparent border-none p-0 text-lg font-black text-slate-800 focus:ring-0"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="animate-in slide-in-from-bottom-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2 leading-tight">Major goal.</h1>
            <div className="bg-white p-6 rounded-[32px] shadow-xl shadow-slate-100 space-y-4 border border-slate-50">
              <input
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-600"
                placeholder="Goal Name"
              />
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold">{currency.symbol}</span>
                <input
                  type="number"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 font-black text-slate-800 focus:ring-2 focus:ring-indigo-600 text-xl"
                  placeholder="Target Amount"
                />
              </div>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="animate-in slide-in-from-bottom-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2 leading-tight">Location.</h1>
            <div className="relative">
              <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 w-8 h-8" />
              <input
                type="text"
                placeholder="City, State"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-white border-none rounded-[32px] p-8 pl-16 pr-24 text-2xl font-black text-slate-900 shadow-xl shadow-slate-100 focus:ring-2 focus:ring-indigo-600"
              />
              <button 
                onClick={handleAutoLocate}
                className="absolute right-6 top-1/2 -translate-y-1/2 p-3 bg-indigo-50 text-indigo-600 rounded-2xl"
              >
                {isLocating ? <Loader2 className="w-6 h-6 animate-spin" /> : <Navigation className="w-6 h-6" />}
              </button>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="animate-in slide-in-from-bottom-8 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-indigo-600/10 rounded-[28px] flex items-center justify-center mb-8">
              <Keyboard className="w-10 h-10 text-indigo-600" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 mb-4 leading-tight">Secure your vault.</h1>
            <p className="text-slate-500 mb-10 font-medium px-6">Set a 4-6 digit PIN to protect your financial information.</p>
            <input 
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full max-w-[200px] text-center bg-white border-2 border-slate-100 rounded-[28px] p-6 text-4xl font-black tracking-[0.5em] focus:ring-2 focus:ring-indigo-600 outline-none shadow-sm"
            />
          </div>
        )}
      </div>

      <div className="w-full max-w-sm flex gap-4 mt-8">
        <button 
          onClick={nextStep}
          disabled={step === 7 && (pin.length < 4 || pin.length > 6)}
          className="flex-1 h-16 bg-indigo-600 text-white rounded-[24px] font-black uppercase text-xs tracking-widest shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
        >
          {step === totalSteps ? 'Get Started' : 'Next'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
