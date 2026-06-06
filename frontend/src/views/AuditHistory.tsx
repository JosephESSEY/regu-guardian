import React, { useState, useEffect } from 'react';
import { CheckCircle, WarningCircle, Trash, MagnifyingGlass, Funnel } from '@phosphor-icons/react';
import { useLanguage } from '../contexts/LanguageContext';

export const AuditHistory: React.FC<{ dateRange?: string }> = ({ dateRange = 'all' }) => {
  const [audits, setAudits] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'PASS' | 'FAIL'>('ALL');
  const { t } = useLanguage();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('audits') || '[]');
    const now = new Date();
    const filtered = saved.filter((item: any) => {
      if (dateRange === 'all') return true;
      const itemDate = new Date(item.date);
      const diffTime = Math.abs(now.getTime() - itemDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      if (dateRange === 'today') return diffDays <= 1;
      if (dateRange === 'week') return diffDays <= 7;
      if (dateRange === 'month') return diffDays <= 30;
      return true;
    });
    setAudits(filtered);
  }, [dateRange]);

  const clearHistory = () => {
    if (window.confirm(t('settings.confirm_clear'))) {
      localStorage.removeItem('audits');
      setAudits([]);
    }
  };

  const filteredAudits = audits.filter(item => {
    const matchesFilter = filter === 'ALL' || item.status === filter;
    const matchesSearch = 
      (item.video_id && item.video_id.toLowerCase().includes(searchTerm.toLowerCase())) || 
      (item.url && item.url.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{t('history.title')}</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium text-lg">{t('history.subtitle')}</p>
          </div>
          {audits.length > 0 && (
            <button 
              onClick={clearHistory}
              className="flex items-center space-x-2 px-5 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-bold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors shadow-sm"
            >
              <Trash weight="bold" className="w-5 h-5" />
              <span>{t('history.clear')}</span>
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MagnifyingGlass weight="bold" className="h-5 w-5 text-slate-400 dark:text-slate-500" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 focus:border-slate-400 dark:focus:border-slate-500 outline-none transition-all font-medium"
                placeholder={t('history.search_placeholder')}
              />
            </div>
            <div className="relative shrink-0 sm:w-48">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Funnel weight="bold" className="h-5 w-5 text-slate-400 dark:text-slate-500" />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="block w-full pl-12 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 focus:border-slate-400 dark:focus:border-slate-500 outline-none transition-all font-medium appearance-none cursor-pointer"
              >
                <option value="ALL">{t('history.filter_all')}</option>
                <option value="PASS">{t('history.filter_pass')}</option>
                <option value="FAIL">{t('history.filter_fail')}</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {filteredAudits.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MagnifyingGlass weight="duotone" className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{t('history.no_audits')}</h3>
                <p className="text-slate-500 dark:text-slate-400 font-medium">{t('history.adjust_search')}</p>
              </div>
            ) : (
              filteredAudits.map((item, i) => {
                const isPass = item.status === 'PASS';
                return (
                  <div key={i} className="flex items-center p-5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-slate-100 dark:border-slate-800 transition-all cursor-pointer">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-slate-800 mr-5 shadow-sm shrink-0 transition-colors duration-300`}>
                      {isPass ? (
                        <CheckCircle weight="duotone" className={`w-7 h-7 text-slate-900 dark:text-white`} />
                      ) : (
                        <WarningCircle weight="duotone" className={`w-7 h-7 text-slate-900 dark:text-white`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-lg font-extrabold text-slate-900 dark:text-white truncate" title={item.url}>
                        {item.video_id ? item.video_id : item.url}
                      </p>
                      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1 flex items-center space-x-2">
                        <span>{new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString()}</span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="truncate text-slate-400 dark:text-slate-500 font-mono text-xs">{item.session_id}</span>
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center space-x-4">
                      <div className={`text-sm font-black uppercase ${isPass ? 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30' : 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30'} px-4 py-2 rounded-full shadow-sm`}>
                        {item.status}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
