import React from 'react';
import ReactMarkdown from 'react-markdown';
import { CheckCircle, XCircle, Warning, ShieldWarning, CaretRight } from '@phosphor-icons/react';
import { useLanguage } from '../contexts/LanguageContext';
import type { AuditResponse } from '../services/api';

interface AuditResultProps {
  result: AuditResponse;
  onReset: () => void;
}

export const AuditResult: React.FC<AuditResultProps> = ({ result, onReset }) => {
  const isPass = result.status === 'PASS';
  const { t } = useLanguage();

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-100 text-red-600 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800';
      case 'MAJOR': return 'bg-orange-100 text-orange-600 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800';
      case 'WARNING': return 'bg-yellow-100 text-yellow-700 border border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800';
      default: return 'bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    }
  };

  const getSeverityIconBg = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-100 dark:bg-red-900/20';
      case 'MAJOR': return 'bg-orange-100 dark:bg-orange-900/20';
      case 'WARNING': return 'bg-yellow-100 dark:bg-yellow-900/20';
      default: return 'bg-slate-100 dark:bg-slate-800';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return <XCircle weight="duotone" className="w-6 h-6 text-slate-900 dark:text-white" />;
      case 'MAJOR': return <Warning weight="duotone" className="w-6 h-6 text-slate-900 dark:text-white" />;
      case 'WARNING': return <Warning weight="duotone" className="w-6 h-6 text-slate-900 dark:text-white" />;
      default: return <ShieldWarning weight="duotone" className="w-6 h-6 text-slate-900 dark:text-white" />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 pt-0 relative z-10">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation */}
        <div className="flex items-center text-sm font-semibold text-slate-500 dark:text-slate-400">
          <button onClick={onReset} className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('result.dashboard')}</button>
          <CaretRight weight="bold" className="w-4 h-4 mx-2 text-slate-300 dark:text-slate-600" />
          <span className="text-slate-900 dark:text-white">{t('result.title')}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Status Banner */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-10 shadow-sm border border-slate-200/60 dark:border-slate-800 flex items-center justify-between transition-colors duration-300">
              <div className="flex items-center space-x-6">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center shadow-inner ${isPass ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                  {isPass ? (
                    <CheckCircle weight="duotone" className="w-8 h-8 text-slate-900 dark:text-white" />
                  ) : (
                    <XCircle weight="duotone" className="w-8 h-8 text-slate-900 dark:text-white" />
                  )}
                </div>
                <div>
                  <h2 className={`text-4xl font-extrabold tracking-tight ${isPass ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {isPass ? t('result.pass') : t('result.fail')}
                  </h2>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-2">
                    {t('result.session')}: {result.session_id.substring(0,8)}... • {t('result.video')}: {result.video_id}
                  </p>
                </div>
              </div>
              <div className="px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hidden sm:block transition-colors duration-300">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block text-center mb-1">{t('result.status_code')}</span>
                <span className={`text-xl font-black tracking-widest block text-center ${isPass ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {result.status}
                </span>
              </div>
            </div>

            {/* Executive Summary */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-10 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-3 mb-8">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shadow-inner transition-colors duration-300">
                  <ShieldWarning weight="duotone" className="w-6 h-6 text-slate-900 dark:text-white" />
                </div>
                <span>{t('result.summary')}</span>
              </h3>
              <div className="prose prose-slate dark:prose-invert prose-headings:text-slate-800 dark:prose-headings:text-slate-200 prose-a:text-brand-600 dark:prose-a:text-brand-400 max-w-none text-slate-600 dark:text-slate-400 font-medium leading-relaxed transition-colors duration-300">
                <ReactMarkdown>{result.final_report}</ReactMarkdown>
              </div>
            </div>
          </div>

          {/* Right Column: Violations */}
          <div className="space-y-6">
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white pl-2">{t('result.issues')}</h3>
            
            <div className="space-y-4">
              {result.compliance_results.length === 0 ? (
                <div className="p-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center shadow-sm transition-colors duration-300">
                  <div className="w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle weight="duotone" className="w-10 h-10 text-slate-900 dark:text-white" />
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 font-bold text-lg">{t('result.no_issues')}</p>
                  <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">{t('result.everything_great')}</p>
                </div>
              ) : (
                result.compliance_results.map((issue, idx) => (
                  <div 
                    key={idx}
                    className="p-6 rounded-[1.5rem] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
                  >
                    {/* Left color bar indicator */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${issue.severity === 'CRITICAL' ? 'bg-red-500' : issue.severity === 'MAJOR' ? 'bg-orange-500' : 'bg-yellow-500'}`}></div>

                    <div className="flex items-start justify-between mb-4 pl-3">
                      <div className="flex items-center space-x-3">
                        <div className={`bg-slate-100 dark:bg-slate-800 p-2 rounded-xl`}>
                          {getSeverityIcon(issue.severity)}
                        </div>
                        <span className="text-base font-extrabold text-slate-900 dark:text-white">
                          {issue.category}
                        </span>
                      </div>
                      <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest ${getSeverityStyle(issue.severity)}`}>
                        {issue.severity}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed pl-3">
                      {issue.description}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
