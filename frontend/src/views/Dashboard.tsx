import React, { useState, useEffect } from 'react';
import { Link, MagnifyingGlass, Spinner, WarningCircle, CheckCircle, Clock } from '@phosphor-icons/react';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardProps {
  onAuditStart: (url: string) => void;
  isAuditing: boolean;
  error: string | null;
  dateRange?: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ onAuditStart, isAuditing, error, dateRange = 'all' }) => {
  const [url, setUrl] = useState('');
  const [audits, setAudits] = useState<any[]>([]);
  const [progressIndex, setProgressIndex] = useState(0);
  const { t } = useLanguage();

  const PROGRESS_MESSAGES = [
    t('dashboard.auditing.init'),
    t('dashboard.auditing.download'),
    t('dashboard.auditing.upload'),
    t('dashboard.auditing.extract'),
    t('dashboard.auditing.rag'),
    t('dashboard.auditing.llm'),
    t('dashboard.auditing.report')
  ];

  useEffect(() => {
    if (isAuditing) {
      setProgressIndex(0);
      const interval = setInterval(() => {
        setProgressIndex(prev => Math.min(prev + 1, PROGRESS_MESSAGES.length - 1));
      }, 5500);
      return () => clearInterval(interval);
    }
  }, [isAuditing]);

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
  }, [dateRange, isAuditing]);

  const totalAudits = audits.length;
  const passedAudits = audits.filter(a => a.status === 'PASS').length;
  const failedAudits = audits.filter(a => a.status === 'FAIL').length;
  const passedPercentage = totalAudits === 0 ? 0 : Math.round((passedAudits / totalAudits) * 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onAuditStart(url.trim());
    }
  };

  return (
    <div className="flex-1 p-8 pt-0 overflow-y-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        
        {/* Left Column: Audit Form */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-10 shadow-sm border border-slate-200/60 dark:border-slate-800 relative overflow-hidden transition-colors duration-300">
            {/* Decorative background shape removed per user request */}
            
            <div className="relative z-10">
              <div className="mb-10">
                <span className="inline-block px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold uppercase tracking-wider rounded-full mb-4 transition-colors duration-300">
                  {t('dashboard.new_audit')}
                </span>
                <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {t('dashboard.title')}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-lg font-medium text-lg">
                  {t('dashboard.subtitle')}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="relative max-w-xl">
                <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                  <Link weight="bold" className="h-6 w-6 text-slate-400 dark:text-slate-500" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isAuditing}
                  required
                  className="block w-full pl-16 pr-40 py-5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800/50 focus:border-slate-400 dark:focus:border-slate-500 outline-none transition-all duration-300 font-medium text-lg shadow-inner"
                  placeholder={t('dashboard.enter_url')}
                />
                <button
                  type="submit"
                  disabled={isAuditing || !url}
                  className="absolute right-2.5 top-2.5 bottom-2.5 bg-slate-900 dark:bg-brand-600 hover:bg-slate-800 dark:hover:bg-brand-500 text-white px-8 rounded-xl font-semibold transition-colors duration-200 disabled:opacity-50 flex items-center space-x-2.5 shadow-sm"
                >
                  {isAuditing ? (
                    <>
                      <Spinner weight="bold" className="w-5 h-5 animate-spin" />
                      <span>{t('dashboard.auditing.init').split('...')[0]}</span>
                    </>
                  ) : (
                    <>
                      <MagnifyingGlass weight="bold" className="w-5 h-5" />
                      <span>{t('dashboard.analyze_btn')}</span>
                    </>
                  )}
                </button>
              </form>

              {error && (
                <div className="mt-8 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-start space-x-3 text-left max-w-xl transition-colors duration-300">
                  <WarningCircle weight="duotone" className="w-6 h-6 text-slate-900 dark:text-white flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">{t('dashboard.audit_failed')}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">{error}</p>
                  </div>
                </div>
              )}

              {isAuditing && (
                <div className="mt-10 p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 max-w-xl transition-colors duration-300">
                  <div className="flex items-center space-x-5 mb-5">
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 border-4 border-slate-100 dark:border-slate-800 rounded-full"></div>
                      <div className="w-12 h-12 border-4 border-slate-900 dark:border-brand-500 rounded-full border-t-transparent animate-spin absolute inset-0"></div>
                    </div>
                    <div className="flex-1">
                      <p className="text-base font-bold text-slate-900 dark:text-white">
                        {t('dashboard.analyzing')}
                      </p>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5 animate-pulse">
                        {PROGRESS_MESSAGES[progressIndex]}
                      </p>
                    </div>
                  </div>
                  

                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Stats / Widgets */}
        <div className="space-y-8">
          {/* Overview Card */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-8">{t('dashboard.overview')}</h3>
            
            <div className="flex justify-center mb-8">
              <div className="w-36 h-36 rounded-full relative shadow-inner" style={{ background: totalAudits > 0 ? `conic-gradient(#38bdf8 0% ${passedPercentage}%, #f97316 ${passedPercentage}% 100%)` : 'conic-gradient(#e2e8f0 0% 100%)' }}>
                <div className="absolute inset-5 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center shadow-sm transition-colors duration-300">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">{totalAudits}</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-center space-x-6 text-sm font-bold">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-brand-400"></span>
                <span className="text-slate-600 dark:text-slate-400">{t('dashboard.passed')}: {passedAudits}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-orange-500"></span>
                <span className="text-slate-600 dark:text-slate-400">{t('dashboard.failed')}: {failedAudits}</span>
              </div>
            </div>
          </div>

          {/* Recent Audits Card */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{t('dashboard.recent_audits')}</h3>
              <button className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <span className="text-slate-400 dark:text-slate-500 text-xs font-bold">↗</span>
              </button>
            </div>

            <div className="space-y-4">
              {audits.length === 0 ? (
                <div className="text-center p-4 text-slate-500 dark:text-slate-400 font-medium">
                  {t('dashboard.no_audits')}
                </div>
              ) : (
                audits.slice(0, 5).map((item, i) => {
                  const isPass = item.status === 'PASS';
                  return (
                    <div key={i} className="flex items-center p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all cursor-pointer">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-slate-800 mr-4 shadow-sm shrink-0 transition-colors duration-300`}>
                        {isPass ? (
                          <CheckCircle weight="duotone" className={`w-6 h-6 text-slate-900 dark:text-white`} />
                        ) : (
                          <WarningCircle weight="duotone" className={`w-6 h-6 text-slate-900 dark:text-white`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate" title={item.url}>
                          {item.video_id ? item.video_id : (item.url.length > 25 ? item.url.substring(0, 25) + '...' : item.url)}
                        </p>
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{new Date(item.date).toLocaleDateString()}</p>
                      </div>
                      <div className={`text-xs font-black uppercase ${isPass ? 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30' : 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30'} px-3 py-1 rounded-full whitespace-nowrap`}>
                        {item.status}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
