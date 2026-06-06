import React, { useState, useEffect } from 'react';
import { ChartBar, WarningCircle, CheckCircle, TrendUp, ShieldWarning, ShieldCheck } from '@phosphor-icons/react';
import { useLanguage } from '../contexts/LanguageContext';

export const ReportsAnalytics: React.FC<{ dateRange?: string }> = ({ dateRange = 'all' }) => {
  const [audits, setAudits] = useState<any[]>([]);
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

  const totalAudits = audits.length;
  const passedAudits = audits.filter(a => a.status === 'PASS').length;
  const failedAudits = audits.filter(a => a.status === 'FAIL').length;
  const passRate = totalAudits === 0 ? 0 : Math.round((passedAudits / totalAudits) * 100);

  // Aggregate issues
  const issueCounts: Record<string, number> = {};
  let totalIssues = 0;

  audits.forEach(audit => {
    if (audit.compliance_results && Array.isArray(audit.compliance_results)) {
      audit.compliance_results.forEach((issue: any) => {
        totalIssues++;
        const cat = issue.category || 'Unknown';
        issueCounts[cat] = (issueCounts[cat] || 0) + 1;
      });
    }
  });

  const topIssues = Object.entries(issueCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{t('reports.title')}</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium text-lg">{t('reports.subtitle')}</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-200/60 dark:border-slate-800 flex items-center transition-all duration-300 hover:-translate-y-1">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 text-brand-500 dark:text-brand-400 rounded-2xl flex items-center justify-center mr-6 shrink-0">
              <ChartBar weight="duotone" className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('reports.total_audits')}</p>
              <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">{totalAudits}</p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-200/60 dark:border-slate-800 flex items-center transition-all duration-300 hover:-translate-y-1">
            <div className="w-16 h-16 bg-green-50 dark:bg-green-900/30 text-green-500 dark:text-green-400 rounded-2xl flex items-center justify-center mr-6 shrink-0">
              <TrendUp weight="duotone" className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('reports.pass_rate')}</p>
              <div className="flex items-baseline space-x-3 mt-1">
                <p className="text-4xl font-black text-slate-900 dark:text-white">{passRate}%</p>
                {passRate > 80 && <span className="text-[10px] font-black text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-md uppercase">{t('reports.good')}</span>}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-200/60 dark:border-slate-800 flex items-center transition-all duration-300 hover:-translate-y-1">
            <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/30 text-orange-500 dark:text-orange-400 rounded-2xl flex items-center justify-center mr-6 shrink-0">
              <ShieldWarning weight="duotone" className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('reports.issues_found')}</p>
              <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">{totalIssues}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Violations */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-8">{t('reports.top_issues')}</h3>
            {topIssues.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck weight="duotone" className="w-10 h-10 text-green-500 dark:text-green-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{t('reports.clean_record')}</h3>
                <p className="text-slate-500 dark:text-slate-400 font-medium">{t('reports.no_issues')}</p>
              </div>
            ) : (
              <div className="space-y-6">
                {topIssues.map(([category, count], idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-end mb-3">
                      <span className="font-bold text-slate-700 dark:text-slate-300">{category}</span>
                      <span className="font-black text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg text-sm transition-colors duration-300">{count}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 transition-colors duration-300">
                      <div 
                        className="bg-orange-400 dark:bg-orange-500 h-3 rounded-full transition-all duration-1000" 
                        style={{ width: `${Math.min(100, (count / totalIssues) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit Status Distribution */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-8">{t('reports.distribution')}</h3>
            {totalAudits === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ChartBar weight="duotone" className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">{t('reports.not_enough_data')}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full pb-6">
                <div className="w-48 h-48 rounded-full relative shadow-inner mb-10 transition-transform hover:scale-105 duration-500" style={{ background: `conic-gradient(#38bdf8 0% ${passRate}%, #f97316 ${passRate}% 100%)` }}>
                  <div className="absolute inset-6 bg-white dark:bg-slate-900 rounded-full flex flex-col items-center justify-center shadow-sm transition-colors duration-300">
                    <span className="text-4xl font-black text-slate-900 dark:text-white">{totalAudits}</span>
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase mt-1">{t('reports.total')}</span>
                  </div>
                </div>
                
                <div className="flex justify-center space-x-6 w-full max-w-sm">
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 flex-1 text-center border border-slate-100 dark:border-slate-800 transition-colors hover:bg-brand-50 dark:hover:bg-slate-800">
                    <CheckCircle weight="duotone" className="w-8 h-8 text-brand-500 dark:text-brand-400 mx-auto mb-2" />
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{passedAudits}</p>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mt-1">{t('reports.passed')}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 flex-1 text-center border border-slate-100 dark:border-slate-800 transition-colors hover:bg-orange-50 dark:hover:bg-slate-800">
                    <WarningCircle weight="duotone" className="w-8 h-8 text-orange-500 dark:text-orange-400 mx-auto mb-2" />
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{failedAudits}</p>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mt-1">{t('reports.failed')}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
};
