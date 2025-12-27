
import React, { useState } from 'react';
import { Lock, Delete, ShieldCheck, AlertCircle, Shield } from 'lucide-react';

interface PinLockProps {
  onUnlock: () => void;
  savedPin: string;
}

const PinLock: React.FC<PinLockProps> = ({ onUnlock, savedPin }) => {
  const [pinInput, setPinInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handlePinPress = (val: string) => {
    if (status === 'success') return;
    if (pinInput.length >= 6) return;
    
    const newPin = pinInput + val;
    setPinInput(newPin);
    setErrorMsg('');

    if (newPin === savedPin) {
      handleSuccess();
    } else if (newPin.length >= 6) {
      handleError();
    }
  };

  const handleSuccess = () => {
    setStatus('success');
    if ('vibrate' in navigator) navigator.vibrate([30, 50, 30]);
    setTimeout(onUnlock, 600);
  };

  const handleError = () => {
    setStatus('error');
    setErrorMsg('Incorrect PIN');
    if ('vibrate' in navigator) navigator.vibrate([50, 100, 50]);
    setTimeout(() => {
      setPinInput('');
      setStatus('idle');
      setErrorMsg('');
    }, 1000);
  };

  const handleManualCheck = () => {
    if (pinInput === savedPin) {
      handleSuccess();
    } else {
      handleError();
    }
  };

  const handleDelete = () => {
    if (status === 'success') return;
    setPinInput(prev => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 bg-slate-50 dark:bg-slate-950 z-[1000] flex flex-col items-center justify-center p-6 text-slate-900 dark:text-slate-100 animate-in fade-in duration-500 font-sans transition-colors overflow-y-auto">
      
      {/* Central Content Wrapper */}
      <div className="w-full max-w-[320px] flex flex-col items-center justify-center space-y-10 py-8">
        
        {/* Header Section */}
        <div className="w-full flex flex-col items-center animate-in slide-in-from-top-4 duration-700">
          <div className="w-16 h-16 rounded-[24px] bg-accent flex items-center justify-center shadow-2xl shadow-accent/20 mb-6 transform hover:scale-105 transition-transform duration-300">
            <span className="text-white font-black text-3xl italic">F</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-center mb-1">Welcome Back</h2>
          <p className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">Secure Access Required</p>
        </div>

        {/* PIN Indicators Section */}
        <div className="flex flex-col items-center w-full space-y-6">
          <div className="flex gap-4">
            {[...Array(6)].map((_, i) => {
              const isActive = pinInput.length > i;
              const isHidden = i >= 4 && savedPin.length === 4;
              
              return (
                <div 
                  key={i} 
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${
                    status === 'error' && isActive 
                      ? 'bg-rose-500 border-rose-500 animate-shake' 
                      : status === 'success' && isActive
                      ? 'bg-emerald-500 border-emerald-500'
                      : isActive 
                      ? 'bg-accent border-accent scale-110 shadow-[0_0_12px_var(--accent-main)]' 
                      : 'border-slate-200 dark:border-slate-800'
                  } ${isHidden ? 'hidden' : 'block'}`}
                />
              );
            })}
          </div>

          <div className="h-6 flex items-center">
            {errorMsg ? (
              <p className="text-rose-500 text-[9px] font-black uppercase tracking-widest animate-bounce flex items-center gap-1.5 bg-rose-500/10 px-3 py-1 rounded-full">
                <AlertCircle className="w-3 h-3" /> {errorMsg}
              </p>
            ) : status === 'success' ? (
              <p className="text-emerald-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3 h-3" /> Identity Verified
              </p>
            ) : (
                <p className="text-slate-300 dark:text-slate-700 text-[9px] font-black uppercase tracking-widest">
                  Enter {savedPin.length} digits
                </p>
            )}
          </div>
        </div>

        {/* Keypad Section */}
        <div className="grid grid-cols-3 gap-4 w-full animate-in slide-in-from-bottom-4 duration-700 delay-100">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button 
              key={num} 
              onClick={() => handlePinPress(num.toString())}
              className="w-full aspect-square rounded-[24px] bg-white dark:bg-slate-900 flex items-center justify-center text-xl font-black text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-800 active:bg-accent active:text-white active:border-accent transition-all shadow-sm active:scale-90 hover:border-accent/30"
            >
              {num}
            </button>
          ))}
          <div className="flex items-center justify-center">
             <Shield className="w-5 h-5 text-slate-200 dark:text-slate-800" />
          </div>
          <button 
            onClick={() => handlePinPress('0')}
            className="w-full aspect-square rounded-[24px] bg-white dark:bg-slate-900 flex items-center justify-center text-xl font-black text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-800 active:bg-accent active:text-white active:border-accent transition-all shadow-sm active:scale-90 hover:border-accent/30"
          >
            0
          </button>
          <button 
            onClick={handleDelete}
            className="w-full aspect-square rounded-[24px] flex items-center justify-center text-slate-400 hover:text-rose-500 active:text-rose-600 transition-colors active:scale-75"
          >
            <Delete className="w-7 h-7" />
          </button>
        </div>
        
        {/* Verification Trigger for variable length PINs */}
        <div className="h-12 w-full">
          {pinInput.length >= 4 && pinInput.length < 6 && (
            <button 
              onClick={handleManualCheck}
              className="w-full py-4 rounded-[20px] bg-accent text-white text-[10px] font-black uppercase tracking-widest shadow-xl shadow-accent/20 active:scale-95 transition-all animate-in fade-in zoom-in duration-300"
            >
              Verify Code
            </button>
          )}
        </div>

        {/* Footer / Safety Section */}
        <div className="w-full animate-in fade-in duration-1000 delay-500">
          <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-4 rounded-2xl flex items-center gap-3 border border-slate-100 dark:border-slate-800">
             <div className="p-2 bg-accent/10 rounded-xl">
               <Lock className="w-4 h-4 text-accent" />
             </div>
             <p className="text-[8px] font-bold text-slate-400 dark:text-slate-500 leading-relaxed uppercase tracking-widest">
               Secured by end-to-end device encryption.
             </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.15s ease-in-out 0s 2;
        }
      `}</style>
    </div>
  );
};

export default PinLock;
