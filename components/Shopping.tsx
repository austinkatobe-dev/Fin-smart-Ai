
import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Navigation, 
  Search, 
  ShoppingCart, 
  Sparkles, 
  Loader2, 
  ExternalLink, 
  RefreshCw, 
  Zap, 
  CheckCircle2,
  TrendingDown,
  Info,
  AlertTriangle,
  ShieldCheck,
  ChevronDown,
  Tag
} from 'lucide-react';
import { MOCK_STORES } from '../constants';
import { Store, Budget, Category, Currency as CurrencyType } from '../types';
import { 
  canIAffordThis, 
  searchStoreDeals, 
  getStoreInsights, 
  getFriendlyLocationName 
} from '../services/geminiService';

interface ShoppingProps {
  balance: number;
  budgets: Budget[];
  location: string;
  currency: CurrencyType;
}

const Shopping: React.FC<ShoppingProps> = ({ balance, budgets, location: initialLocation, currency }) => {
  const [stores, setStores] = useState<Store[]>(MOCK_STORES);
  const [searchTerm, setSearchTerm] = useState('');
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const [friendlyLocation, setFriendlyLocation] = useState(initialLocation);
  
  // Smart Check State
  const [affordItem, setAffordItem] = useState('');
  const [affordPrice, setAffordPrice] = useState('');
  const [affordCategory, setAffordCategory] = useState<Category>(Category.Shopping);
  const [affordResult, setAffordResult] = useState<string | null>(null);
  const [isCheckingAfford, setIsCheckingAfford] = useState(false);

  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<{text: string, sources: any[]} | null>(null);
  
  const [isScanning, setIsScanning] = useState(false);
  const [storeInsights, setStoreInsights] = useState<Record<string, string>>({});

  useEffect(() => {
    locateUser();
  }, []);

  const locateUser = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const newCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setCoords(newCoords);
        const name = await getFriendlyLocationName(newCoords.lat, newCoords.lng);
        setFriendlyLocation(name);
      });
    }
  };

  const handleScan = async () => {
    if (!coords) return;
    setIsScanning(true);
    const insights = await getStoreInsights(stores.map(s => s.name), coords);
    setStoreInsights(insights);
    setIsScanning(false);
  };

  const handleAffordCheck = async () => {
    if (!affordItem || !affordPrice) return;
    setIsCheckingAfford(true);
    setAffordResult(null);
    const result = await canIAffordThis(
      affordItem, 
      parseFloat(affordPrice), 
      affordCategory,
      budgets, 
      balance,
      currency.symbol,
      coords || undefined
    );
    setAffordResult(result || "Decision pending data verification.");
    setIsCheckingAfford(false);
  };

  const handleStoreSearch = async () => {
    if (!searchTerm) return;
    setIsSearching(true);
    const result = await searchStoreDeals(searchTerm, coords || undefined);
    setSearchResult(result);
    setIsSearching(false);
  };

  const getVerdictInfo = (text: string) => {
    if (text.includes('[SAFE]')) return { color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900', icon: <ShieldCheck className="w-5 h-5" />, label: 'Verified Safe' };
    if (text.includes('[RISKY]')) return { color: 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-900', icon: <AlertTriangle className="w-5 h-5" />, label: 'Financial Warning' };
    return { color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900', icon: <Info className="w-5 h-5" />, label: 'Decision Caution' };
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex items-end justify-between px-1">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Shopping</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1 opacity-70">Market Analysis</p>
        </div>
        <button 
          onClick={locateUser}
          className="flex items-center gap-2 text-[9px] text-accent font-bold uppercase tracking-widest bg-white dark:bg-slate-900 px-4 py-2.5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm active:scale-95 transition-all"
        >
          <div className="relative">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            <div className="absolute inset-0 bg-rose-400 rounded-full animate-ping opacity-40"></div>
          </div>
          {friendlyLocation || 'Locating...'}
        </button>
      </header>

      {/* Market Intel Card */}
      <div className="bg-slate-900 dark:bg-accent rounded-[40px] p-8 text-white shadow-xl shadow-slate-200 dark:shadow-none relative overflow-hidden group">
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-white/10 p-2.5 rounded-2xl backdrop-blur-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em]">Market Intelligence</h2>
            </div>
            <button 
              onClick={handleScan}
              disabled={isScanning || !coords}
              className={`p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/5 ${isScanning ? 'animate-spin' : ''}`}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          
          <div className="min-h-[60px] flex flex-col justify-center">
            {Object.keys(storeInsights).length > 0 ? (
              <div className="space-y-3 no-scrollbar max-h-40 overflow-y-auto pr-1">
                {Object.entries(storeInsights).map(([name, tip], i) => (
                  <div key={i} className="bg-white/5 p-4 rounded-2xl border border-white/5 animate-in slide-in-from-right duration-300">
                    <p className="text-[9px] font-bold uppercase tracking-widest opacity-50 mb-1">{name}</p>
                    <p className="text-xs font-medium leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm opacity-70 leading-relaxed font-medium">
                {coords 
                  ? "Scan local retailers for price variations and curated saving tips." 
                  : "Requires location access for real-time market grounding."}
              </p>
            )}
          </div>
        </div>
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/5 rounded-full blur-[60px]"></div>
      </div>

      {/* Decision Engine (Smart Check) */}
      <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl text-accent">
              <TrendingDown className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Decision Engine</h2>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest opacity-70">Affordability Score</p>
            </div>
          </div>
          <div className="text-right">
             <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mb-1">Total Fluidity</p>
             <p className="text-sm font-extrabold text-accent">{currency.symbol}{balance.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="relative group">
            <Tag className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-accent transition-colors" />
            <input 
              type="text" 
              placeholder="What are you buying?" 
              className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl pl-12 pr-5 py-4.5 text-sm border-2 border-transparent focus:border-accent/10 focus:bg-white dark:focus:bg-slate-800 font-bold placeholder:text-slate-300 transition-all outline-none"
              value={affordItem}
              onChange={e => setAffordItem(e.target.value)}
            />
          </div>

          <div className="flex gap-3">
            <div className="relative flex-[1.5] group">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-xs group-focus-within:text-accent">{currency.symbol}</span>
              <input 
                type="number" 
                placeholder="0.00" 
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl pl-10 pr-4 py-4.5 text-sm border-2 border-transparent focus:border-accent/10 focus:bg-white dark:focus:bg-slate-800 font-extrabold transition-all outline-none"
                value={affordPrice}
                onChange={e => setAffordPrice(e.target.value)}
              />
            </div>
            <div className="relative flex-1">
              <select 
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl px-5 py-4.5 text-[10px] border-2 border-transparent focus:border-accent/10 focus:bg-white dark:focus:bg-slate-800 font-bold appearance-none outline-none transition-all uppercase tracking-widest"
                value={affordCategory}
                onChange={e => setAffordCategory(e.target.value as Category)}
              >
                {Object.values(Category).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300 pointer-events-none" />
            </div>
          </div>

          <button 
            onClick={handleAffordCheck}
            disabled={isCheckingAfford || !affordItem || !affordPrice}
            className="w-full bg-accent text-white py-5 rounded-[24px] font-bold uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-accent/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-40 disabled:shadow-none"
          >
            {isCheckingAfford ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Verifying Portfolio...</>
            ) : (
              <><Zap className="w-4 h-4" /> Run Analysis</>
            )}
          </button>
        </div>

        {affordResult && (
          <div className={`mt-6 p-6 rounded-[32px] border animate-in zoom-in-95 duration-500 ${getVerdictInfo(affordResult).color}`}>
            <div className="flex items-center gap-3 mb-3">
              {getVerdictInfo(affordResult).icon}
              <span className="font-bold uppercase text-[10px] tracking-widest">{getVerdictInfo(affordResult).label}</span>
            </div>
            <p className="text-xs font-semibold leading-relaxed opacity-90">
              {affordResult.replace(/\[(SAFE|CAUTION|RISKY)\]/, '').trim()}
            </p>
          </div>
        )}
      </div>

      {/* Global Deal Search */}
      <div className="space-y-4">
        <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-accent transition-colors" />
          <input 
            type="text"
            placeholder="Search stores or specific items..."
            className="w-full pl-14 pr-28 py-5.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] shadow-sm focus:ring-4 focus:ring-accent/5 focus:outline-none font-medium transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleStoreSearch()}
          />
          <button 
            onClick={handleStoreSearch}
            className="absolute right-2.5 top-2.5 bottom-2.5 bg-slate-900 dark:bg-accent text-white px-6 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all shadow-md"
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Find'}
          </button>
        </div>

        {searchResult && (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] p-8 shadow-sm space-y-5 animate-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center gap-2.5 text-accent">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Grounding Success</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{searchResult.text}</p>
            
            <div className="pt-5 border-t border-slate-50 dark:border-slate-800">
              <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-4">Verified References</p>
              <div className="flex flex-wrap gap-2.5">
                {searchResult.sources.map((chunk, i) => chunk.web && (
                  <a 
                    key={i} 
                    href={chunk.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center gap-2 text-[10px] font-bold text-slate-500 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 transition-all group"
                  >
                    <ExternalLink className="w-3 h-3 text-slate-300 group-hover:text-accent transition-colors" />
                    {chunk.web.title?.split('|')[0] || 'Link'}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Retail Map / Stores List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Local Retailers</h2>
          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
            {stores.length} Results
          </span>
        </div>
        
        <div className="space-y-4">
          {stores.map((store) => (
            <div key={store.id} className="bg-white dark:bg-slate-900 rounded-[36px] p-6 shadow-sm border border-slate-100 dark:border-slate-800 group hover:shadow-md transition-all cursor-pointer active:scale-[0.99]">
              <div className="flex items-center gap-6">
                <div className="bg-slate-50 dark:bg-slate-800 w-16 h-16 rounded-[24px] flex items-center justify-center group-hover:bg-accent/10 transition-colors shadow-inner">
                  <Navigation className="w-7 h-7 text-slate-300 dark:text-slate-600 group-hover:text-accent transition-colors" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">{store.name}</h3>
                    <span className="text-[10px] font-bold text-accent bg-accent/5 px-2.5 py-1 rounded-lg border border-accent/10">{store.distance} km</span>
                  </div>
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {storeInsights[store.name] ? (
                      <div className="flex items-center gap-2 text-accent bg-accent/5 p-2 rounded-xl border border-accent/5 animate-in fade-in">
                        <Zap className="w-3 h-3 fill-accent" />
                        <p className="text-[10px] font-bold leading-tight">"{storeInsights[store.name]}"</p>
                      </div>
                    ) : (
                      store.bestDeals.map((deal, i) => (
                        <span key={i} className="text-[9px] font-bold uppercase text-slate-400 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">{deal}</span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Shopping;
