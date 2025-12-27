
import React from 'react';
import { 
  Bell, 
  X, 
  AlertTriangle, 
  Calendar, 
  CheckCircle2, 
  ShieldAlert, 
  Trash2, 
  Clock 
} from 'lucide-react';
import { AppNotification, Currency } from '../types';

interface NotificationCenterProps {
  notifications: AppNotification[];
  currency: Currency;
  onClear: (id: string) => void;
  onClearAll: () => void;
  onMarkAsRead: (id: string) => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  notifications, 
  currency, 
  onClear, 
  onClearAll,
  onMarkAsRead
}) => {
  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'budget_warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'budget_exceeded': return <ShieldAlert className="w-5 h-5 text-rose-500" />;
      case 'bill_reminder': return <Calendar className="w-5 h-5 text-accent" />;
      default: return <Bell className="w-5 h-5 text-slate-400" />;
    }
  };

  const getCardStyles = (type: AppNotification['type']) => {
    switch (type) {
      case 'budget_warning': return 'bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/50';
      case 'budget_exceeded': return 'bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/50';
      case 'bill_reminder': return 'bg-accent/5 dark:bg-accent/10 border-accent/10 dark:border-accent/20';
      default: return 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-end px-1">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Alerts</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1 opacity-70">Security & Reminders</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={onClearAll}
            className="text-[9px] font-bold text-rose-500 uppercase tracking-widest flex items-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950 px-4 py-2 rounded-2xl transition-all active:scale-95"
          >
            <Trash2 className="w-3.5 h-3.5" /> Wipe Clean
          </button>
        )}
      </header>

      {notifications.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-[48px] p-16 flex flex-col items-center justify-center text-center border-2 border-slate-50 dark:border-slate-800 border-dashed shadow-sm">
          <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800/50 rounded-[40px] flex items-center justify-center text-slate-200 dark:text-slate-700 mb-8 animate-pulse">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-xl mb-3 tracking-tight">Silent Channels</h3>
          <p className="text-sm text-slate-400 px-8 leading-relaxed font-medium">Your portfolio is currently optimal. No critical alerts found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notif) => (
            <div 
              key={notif.id}
              className={`p-6 rounded-[36px] border transition-all relative group cursor-pointer active:scale-[0.98] ${getCardStyles(notif.type)} ${notif.isRead ? 'opacity-50' : 'shadow-md shadow-slate-200/50 dark:shadow-none'}`}
              onClick={() => onMarkAsRead(notif.id)}
            >
              <div className="flex gap-5">
                <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl shadow-sm h-fit">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 pr-6">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mb-1.5 tracking-tight">{notif.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{notif.message}</p>
                  <div className="mt-4 flex items-center gap-4">
                    <span className="flex items-center gap-2 text-[9px] font-bold text-slate-300 dark:text-slate-500 uppercase tracking-widest">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {!notif.isRead && (
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse"></span>
                        <span className="text-[9px] font-bold text-accent uppercase tracking-widest">New</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onClear(notif.id);
                }}
                className="absolute top-5 right-5 p-2 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-sm active:scale-90"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Logic Card */}
      <div className="bg-slate-900 dark:bg-slate-900 rounded-[40px] p-8 text-white/40 flex items-start gap-5 border border-white/5">
        <div className="bg-white/5 p-3 rounded-2xl">
          <ShieldAlert className="w-6 h-6 text-accent" />
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-accent tracking-[0.2em] mb-1.5">Detection Engine</p>
          <p className="text-xs font-medium leading-relaxed">
            Real-time triggers for budget thresholds (80%+) and upcoming bill cycles within 72 hours. AI analyzed for accuracy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;
