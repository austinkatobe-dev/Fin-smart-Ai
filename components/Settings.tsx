
import React, { useState } from 'react';
import { 
  User, 
  MapPin, 
  Coins, 
  Trash2, 
  ChevronRight, 
  Info,
  Users,
  Heart,
  GraduationCap,
  Check,
  Navigation,
  Loader2,
  Palette,
  Sun,
  Moon
} from 'lucide-react';
import { HouseholdProfile, Currency } from '../types';
import { CURRENCIES } from '../constants';
import { getFriendlyLocationName } from '../services/geminiService';

interface SettingsProps {
  profile: HouseholdProfile;
  setProfile: (p: HouseholdProfile) => void;
  location: string;
  setLocation: (l: string) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  accentKey: string;
  setAccentKey: (k: any) => void;
  isDarkMode: boolean;
  setIsDarkMode: (v: boolean) => void;
  onReset: () => void;
}

const ACCENT_OPTIONS = [
  { key: 'indigo', label: 'Indigo', color: '#4f46e5' },
  { key: 'rose', label: 'Rose', color: '#e11d48' },
  { key: 'emerald', label: 'Emerald', color: '#10b981' },
  { key: 'amber', label: 'Amber', color: '#f59e0b' },
  { key: 'violet', label: 'Violet', color: '#7c3aed' },
  { key: 'slate', label: 'Slate', color: '#334155' },
];

const Settings: React.FC<SettingsProps> = ({
  profile,
  setProfile,
  location,
  setLocation,
  currency,
  setCurrency,
  accentKey,
  setAccentKey,
  isDarkMode,
  setIsDarkMode,
  onReset
}) => {
  const [isLocating, setIsLocating] = useState(false);

  const handleDetectLocation = () => {
    if ("geolocation" in navigator) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const name = await getFriendlyLocationName(
              position.coords.latitude,
              position.coords.longitude
            );
            setLocation(name);
          } catch (error) {
            console.error("Failed to resolve location name", error);
          } finally {
            setIsLocating(false);
          }
        },
        (error) => {
          console.error("Geolocation error", error);
          setIsLocating(false);
          alert("Could not access location. Please check browser permissions.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  return (
    <div className="space-y-8 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="px-1">
        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Settings</h1>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">App Configuration</p>
      </header>

      {/* Appearance Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <Palette className="w-4 h-4 text-accent" />
          <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Appearance</h2>
        </div>
        
        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-500">
                 {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
               </div>
               <span className="text-sm font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight">Dark Mode</span>
            </div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`w-14 h-8 rounded-full transition-all relative ${isDarkMode ? 'bg-accent' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-sm transition-all ${isDarkMode ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          {/* Accent Color Picker */}
          <div>
             <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-4">Branding Accent</span>
             <div className="flex flex-wrap gap-3">
               {ACCENT_OPTIONS.map((opt) => (
                 <button
                   key={opt.key}
                   onClick={() => setAccentKey(opt.key)}
                   className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${accentKey === opt.key ? 'scale-110 shadow-lg ring-4 ring-white dark:ring-slate-800' : 'opacity-60 grayscale-[0.5]'}`}
                   style={{ backgroundColor: opt.color }}
                 >
                   {accentKey === opt.key && <Check className="w-5 h-5 text-white" />}
                 </button>
               ))}
             </div>
          </div>
        </div>
      </section>

      {/* Account Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <User className="w-4 h-4 text-accent" />
          <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Household Profile</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: HouseholdProfile.Single, icon: <User className="w-4 h-4" /> },
            { id: HouseholdProfile.Couple, icon: <Heart className="w-4 h-4" /> },
            { id: HouseholdProfile.Family, icon: <Users className="w-4 h-4" /> },
            { id: HouseholdProfile.Student, icon: <GraduationCap className="w-4 h-4" /> },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setProfile(p.id)}
              className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                profile === p.id 
                  ? 'border-accent bg-accent/10 text-accent shadow-sm' 
                  : 'border-white dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400'
              }`}
            >
              <div className={`p-2 rounded-xl ${profile === p.id ? 'bg-accent text-white' : 'bg-slate-50 dark:bg-slate-800'}`}>
                {p.icon}
              </div>
              <span className="text-xs font-black uppercase tracking-tighter">{p.id}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Location Section */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-rose-500" />
            <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Market Location</h2>
          </div>
          <button 
            onClick={handleDetectLocation}
            disabled={isLocating}
            className="flex items-center gap-1.5 text-[10px] font-black uppercase text-accent hover:opacity-80 transition-colors disabled:opacity-50"
          >
            {isLocating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Navigation className="w-3 h-3" />}
            Detect Current
          </button>
        </div>
        <div className="relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 pl-11 text-sm font-bold text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-accent outline-none shadow-sm transition-all"
            placeholder="City, Country"
          />
        </div>
        <p className="px-4 text-[10px] text-slate-400 font-medium leading-relaxed italic">Used for Gemini Search and Maps grounding to find local store deals.</p>
      </section>

      {/* Currency Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <Coins className="w-4 h-4 text-amber-500" />
          <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Preferred Currency</h2>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800 no-scrollbar">
            {CURRENCIES.map((curr) => (
              <button
                key={curr.code}
                onClick={() => setCurrency(curr)}
                className={`w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                  currency.code === curr.code ? 'bg-accent/10' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    currency.code === curr.code ? 'bg-accent text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}>
                    {curr.symbol}
                  </div>
                  <div className="text-left">
                    <p className={`text-xs font-black ${currency.code === curr.code ? 'text-accent' : 'text-slate-800 dark:text-slate-200'}`}>
                      {currency.code}
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{curr.name}</p>
                  </div>
                </div>
                {currency.code === curr.code && <Check className="w-4 h-4 text-accent" />}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 px-1">
          <Trash2 className="w-4 h-4 text-rose-500" />
          <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Data Management</h2>
        </div>
        <button 
          onClick={onReset}
          className="w-full flex items-center gap-3 p-5 rounded-[28px] bg-rose-50 dark:bg-rose-950/30 text-rose-600 border border-rose-100 dark:border-rose-900 hover:bg-rose-100 dark:hover:bg-rose-900 transition-all active:scale-95 group"
        >
          <div className="p-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm text-rose-500">
            <Trash2 className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-black uppercase tracking-tight">Reset Application</p>
            <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest">Delete all local storage</p>
          </div>
          <ChevronRight className="w-4 h-4 ml-auto opacity-40 group-hover:translate-x-1 transition-transform" />
        </button>
      </section>

      {/* Info */}
      <div className="bg-slate-900 dark:bg-slate-900 rounded-[32px] p-6 text-white/50 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-accent" />
          <span className="text-[10px] font-black uppercase tracking-widest text-accent">About FinSmart AI</span>
        </div>
        <p className="text-xs font-medium leading-relaxed">
          FinSmart uses Google Gemini 2.5 Flash and 3 Pro models to provide real-time financial reasoning. Your data never leaves this device's local storage.
        </p>
        <div className="flex justify-between items-center pt-2">
          <span className="text-[10px] font-bold">Version 1.3.0</span>
          <span className="text-[10px] font-bold bg-white/10 px-2 py-1 rounded-lg">Production Build</span>
        </div>
      </div>
    </div>
  );
};

export default Settings;
