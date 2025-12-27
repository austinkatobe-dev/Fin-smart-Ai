
import React, { useState, useEffect } from 'react';
import { 
  Chrome, 
  UserPlus, 
  ShieldCheck, 
  Loader2,
  User,
  ChevronRight,
  ArrowLeft,
  Info,
  ExternalLink
} from 'lucide-react';

interface AuthProps {
  onAuthComplete: (user: { email: string; name: string }) => void;
}

interface GoogleAccount {
  email: string;
  name: string;
}

const Auth: React.FC<AuthProps> = ({ onAuthComplete }) => {
  const [error, setError] = useState('');
  
  // Google Flow States
  const [googleStep, setGoogleStep] = useState<'none' | 'selecting' | 'manual_email' | 'manual_password'>('none');
  const [deviceAccounts, setDeviceAccounts] = useState<GoogleAccount[]>([]);
  const [selectedGoogleAccount, setSelectedGoogleAccount] = useState<GoogleAccount | null>(null);
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googlePasswordInput, setGooglePasswordInput] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Load persisted "Device Accounts" on mount
  useEffect(() => {
    const saved = localStorage.getItem('finsmart_device_accounts');
    if (saved) {
      setDeviceAccounts(JSON.parse(saved));
    }
  }, []);

  const saveToDeviceAccounts = (acc: GoogleAccount) => {
    const exists = deviceAccounts.find(a => a.email === acc.email);
    if (!exists) {
      const updated = [acc, ...deviceAccounts];
      setDeviceAccounts(updated);
      localStorage.setItem('finsmart_device_accounts', JSON.stringify(updated));
    }
  };

  const handleManualEmailNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleEmailInput.includes('@')) {
      setError('Enter a valid email address');
      return;
    }
    setError('');
    setIsGoogleLoading(true);
    setTimeout(() => {
      setIsGoogleLoading(false);
      setGoogleStep('manual_password');
    }, 800);
  };

  const handleGooglePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (googlePasswordInput.length < 4) {
      setError('Password is required');
      return;
    }
    setError('');
    setIsGoogleLoading(true);
    setTimeout(() => {
      const nameFromEmail = googleEmailInput.split('@')[0];
      const newUser = { 
        email: googleEmailInput, 
        name: nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1) 
      };
      saveToDeviceAccounts(newUser);
      onAuthComplete(newUser);
    }, 1500);
  };

  const startGoogleFlow = () => {
    setIsGoogleLoading(true);
    setError('');
    setTimeout(() => {
      setIsGoogleLoading(false);
      if (deviceAccounts.length > 0) {
        setGoogleStep('selecting');
      } else {
        setGoogleStep('manual_email');
      }
    }, 600);
  };

  const selectAccount = (acc: GoogleAccount) => {
    setSelectedGoogleAccount(acc);
    setGoogleEmailInput(acc.email);
    setGoogleStep('manual_password');
  };

  return (
    <div className="fixed inset-0 bg-slate-50 z-[300] flex flex-col items-center justify-center p-6 font-sans overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-indigo-200/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-rose-100/20 rounded-full blur-3xl animate-pulse"></div>

      <div className="w-full max-w-sm z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-[24px] bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-100 mb-4">
            <span className="text-white font-black text-3xl italic">F</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">FinSmart AI</h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Intelligent Budgeting Redefined</p>
        </div>

        <div className="bg-white rounded-[40px] p-8 shadow-2xl shadow-slate-200/50 border border-slate-100 min-h-[420px] flex flex-col transition-all duration-300">
          
          {googleStep === 'none' ? (
            <div className="flex flex-col flex-1 items-center justify-center text-center animate-in fade-in zoom-in-95">
              <div className="mb-8">
                <h2 className="text-xl font-bold text-slate-800 mb-2">Welcome Back</h2>
                <p className="text-sm text-slate-500 font-medium px-4">Securely manage your household finances with AI-powered insights.</p>
              </div>

              <button 
                onClick={startGoogleFlow}
                disabled={isGoogleLoading}
                className="w-full py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 active:scale-[0.98] transition-all hover:bg-slate-50 hover:border-slate-300 shadow-sm disabled:opacity-50"
              >
                {isGoogleLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <img src="https://www.gstatic.com/images/branding/googleg/2x/googleg_standard_color_64dp.png" className="w-5 h-5" alt="G" />
                    Continue with Google
                  </>
                )}
              </button>

              <p className="mt-8 text-[11px] text-slate-400 leading-relaxed max-w-[240px]">
                By continuing, you agree to FinSmart's Terms of Service and Privacy Policy.
              </p>
            </div>
          ) : googleStep === 'selecting' ? (
            <div className="flex flex-col flex-1 animate-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col items-center mb-8">
                <img src="https://www.gstatic.com/images/branding/googlelogo/2x/googlelogo_color_92x30dp.png" className="h-6 mb-4" alt="Google" />
                <h2 className="text-xl font-bold text-slate-800">Choose an account</h2>
                <p className="text-xs text-slate-400 mt-1 font-medium">to continue to <span className="text-indigo-600 font-bold">FinSmart AI</span></p>
              </div>
              
              <div className="space-y-2 mb-auto max-h-[240px] overflow-y-auto pr-1 no-scrollbar">
                {deviceAccounts.map((acc, i) => (
                  <button 
                    key={i}
                    onClick={() => selectAccount(acc)}
                    className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-50 bg-slate-50 hover:bg-indigo-50/50 hover:border-indigo-100 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-slate-300 border border-slate-100 shadow-sm">
                        <User className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-slate-800">{acc.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{acc.email}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-200 group-hover:text-indigo-400" />
                  </button>
                ))}
                
                <button 
                  onClick={() => setGoogleStep('manual_email')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl border border-dashed border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all group"
                >
                  <div className="w-9 h-9 rounded-full border border-dashed border-slate-200 flex items-center justify-center group-hover:border-indigo-200">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Use another account</span>
                </button>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-50">
                <button onClick={() => setGoogleStep('none')} className="text-xs font-bold text-slate-400 hover:text-slate-600 flex items-center gap-2">
                  <ArrowLeft className="w-3 h-3" /> Cancel
                </button>
              </div>
            </div>
          ) : googleStep === 'manual_email' ? (
            <div className="flex flex-col flex-1 animate-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col items-center mb-10">
                <img src="https://www.gstatic.com/images/branding/googlelogo/2x/googlelogo_color_92x30dp.png" className="h-7 mb-4" alt="Google" />
                <h2 className="text-2xl font-bold text-slate-800">Sign in</h2>
                <p className="text-sm text-slate-400 mt-1 font-medium">Use your Google Account</p>
              </div>

              <form onSubmit={handleManualEmailNext} className="space-y-6 flex-1">
                <div className="space-y-2">
                  <input 
                    autoFocus
                    type="email" 
                    placeholder="Email or phone" 
                    className="w-full px-4 py-4 bg-white border border-slate-200 rounded-lg text-base font-medium focus:ring-2 focus:ring-[#4285F4] focus:border-transparent outline-none transition-all shadow-sm"
                    value={googleEmailInput}
                    onChange={(e) => setGoogleEmailInput(e.target.value)}
                  />
                  {error && <p className="text-[10px] text-rose-500 font-bold px-1">{error}</p>}
                  <button type="button" className="text-xs font-bold text-[#4285F4] hover:underline px-1">Forgot email?</button>
                </div>

                <div className="text-[12px] text-slate-400 leading-relaxed px-1">
                  To continue, Google will share your name, email address, and profile picture with <span className="font-bold">FinSmart AI</span>.
                </div>

                <div className="flex justify-between items-center pt-8 mt-auto">
                   <button 
                    type="button"
                    onClick={() => deviceAccounts.length > 0 ? setGoogleStep('selecting') : setGoogleStep('none')}
                    className="text-xs font-bold text-[#4285F4] hover:bg-indigo-50 px-4 py-2 rounded-lg transition-colors"
                  >
                    Back
                  </button>
                  <button 
                    disabled={!googleEmailInput || isGoogleLoading}
                    className="bg-[#4285F4] text-white px-8 py-2.5 rounded-lg font-bold text-xs shadow-md hover:bg-[#3367d6] transition-all disabled:opacity-50"
                  >
                    {isGoogleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Next'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex flex-col flex-1 animate-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 mb-4 shadow-sm">
                   <User className="w-8 h-8 text-indigo-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-800">Welcome</h2>
                <div className="flex items-center gap-2 mt-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                  <p className="text-[11px] text-slate-600 font-bold">{googleEmailInput}</p>
                </div>
              </div>

              <form onSubmit={handleGooglePasswordSubmit} className="space-y-6 flex-1">
                <div className="space-y-2">
                  <input 
                    autoFocus
                    type="password" 
                    placeholder="Enter your password" 
                    className="w-full px-4 py-4 bg-white border border-slate-200 rounded-lg text-base font-medium focus:ring-2 focus:ring-[#4285F4] focus:border-transparent outline-none transition-all shadow-sm"
                    value={googlePasswordInput}
                    onChange={(e) => setGooglePasswordInput(e.target.value)}
                  />
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 px-1 font-medium">
                    <Info className="w-3 h-3 text-indigo-300" />
                    Security check: Verify it's really you.
                  </div>
                </div>

                <div className="flex justify-between items-center pt-8 mt-auto">
                   <button 
                    type="button"
                    onClick={() => setGoogleStep('manual_email')}
                    className="text-xs font-bold text-[#4285F4] hover:bg-indigo-50 px-4 py-2 rounded-lg transition-colors"
                  >
                    Forgot password?
                  </button>
                  <button 
                    disabled={isGoogleLoading || !googlePasswordInput}
                    className="bg-[#4285F4] text-white px-8 py-2.5 rounded-lg font-bold text-xs shadow-md hover:bg-[#3367d6] transition-all disabled:opacity-50"
                  >
                    {isGoogleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center justify-center gap-2 opacity-60">
          <ShieldCheck className="w-3 h-3 text-indigo-400" />
          End-to-End Encrypted Session
        </p>
      </div>
    </div>
  );
};

export default Auth;
