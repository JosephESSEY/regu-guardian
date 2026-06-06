import React, { useEffect, useState } from 'react';
import { Pulse, ShieldCheck, MagnifyingGlass } from '@phosphor-icons/react';
import { checkHealth } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

interface TopbarProps {
  dateRange: 'today' | 'week' | 'month' | 'all';
  setDateRange: (range: 'today' | 'week' | 'month' | 'all') => void;
}

export const Topbar: React.FC<TopbarProps> = ({ dateRange, setDateRange }) => {
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const verifyHealth = async () => {
      try {
        const res = await checkHealth();
        setIsHealthy(res.status === 'healthy');
      } catch {
        setIsHealthy(false);
      }
    };
    verifyHealth();
    const interval = setInterval(verifyHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-28 px-10 flex items-center justify-between bg-transparent transition-colors duration-300">
      {/* Left section: Logo / Title */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center space-x-2.5 mb-1">
           <ShieldCheck weight="duotone" className="w-8 h-8 text-slate-900 dark:text-white" />
           <span className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">{t('app.title')}</span>
        </div>
        <h1 className="text-sm font-medium text-slate-500 dark:text-slate-400 ml-10">{t('topbar.subtitle')}</h1>
      </div>
      
      {/* Center section: Segmented Controls */}
      <div className="hidden md:flex items-center p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-sm transition-colors duration-300">
        <button 
          onClick={() => setDateRange('today')}
          className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${dateRange === 'today' ? 'bg-slate-900 dark:bg-brand-500 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >{t('topbar.today')}</button>
        <button 
          onClick={() => setDateRange('week')}
          className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${dateRange === 'week' ? 'bg-slate-900 dark:bg-brand-500 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >{t('topbar.this_week')}</button>
        <button 
          onClick={() => setDateRange('month')}
          className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${dateRange === 'month' ? 'bg-slate-900 dark:bg-brand-500 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >{t('topbar.this_month')}</button>
        <button 
          onClick={() => setDateRange('all')}
          className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${dateRange === 'all' ? 'bg-slate-900 dark:bg-brand-500 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >{t('topbar.all_time')}</button>
      </div>

      {/* Right section: Search & Health */}
      <div className="flex items-center space-x-4">
        <div className="relative hidden xl:block">
          <MagnifyingGlass weight="bold" className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder={t('topbar.search_placeholder')} 
            className="pl-12 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-sm font-medium outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-brand-500 w-64 shadow-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-colors duration-300"
          />
        </div>
        
        <div className="flex items-center space-x-2 bg-white dark:bg-slate-900 rounded-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
          <Pulse weight="bold" className={`w-4 h-4 text-slate-900 dark:text-slate-100`} />
          <span className={`text-xs font-bold uppercase tracking-wider ${isHealthy ? 'text-green-500' : 'text-red-500'}`}>
            {isHealthy === null ? t('topbar.chk') : isHealthy ? t('topbar.online') : t('topbar.offline')}
          </span>
        </div>
      </div>
    </header>
  );
};
