import React, { useState } from 'react';
import { SquaresFour, ClockCounterClockwise, Gear, FileText, CaretRight, CaretLeft } from '@phosphor-icons/react';
import { useLanguage } from '../contexts/LanguageContext';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useLanguage();

  const navItems = [
    { id: 'dashboard', icon: SquaresFour, label: t('sidebar.dashboard') },
    { id: 'history', icon: ClockCounterClockwise, label: t('sidebar.history') },
    { id: 'reports', icon: FileText, label: t('sidebar.reports') },
  ];

  return (
    <div 
      className={`bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between py-8 transition-all duration-300 ease-in-out relative
        ${isExpanded ? 'w-64' : 'w-24'}`}
    >
      <div className="flex flex-col space-y-6">
        <div className={`flex items-center justify-center mb-8 h-12 transition-all ${isExpanded ? 'px-8 justify-start' : ''}`}>
          <div className="w-12 h-12 rounded-full bg-brand-600 dark:bg-brand-500 flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-xl">R</span>
          </div>
          {isExpanded && <span className="ml-4 font-bold text-xl text-slate-900 dark:text-white truncate">Regu Guardian</span>}
        </div>
        
        <nav className="flex flex-col space-y-2 px-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`p-3 rounded-xl flex items-center transition-all group ${
                currentView === item.id 
                  ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400' 
                  : 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
              } ${isExpanded ? 'justify-start px-4' : 'justify-center'}`}
              title={!isExpanded ? item.label : undefined}
            >
              <item.icon weight={currentView === item.id ? "fill" : "regular"} className="w-6 h-6 flex-shrink-0" />
              {isExpanded && <span className="ml-4 font-medium whitespace-nowrap">{item.label}</span>}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex flex-col space-y-2 px-4">
        <button
          onClick={() => onNavigate('settings')}
          className={`p-3 rounded-xl flex items-center transition-all group ${
            currentView === 'settings' 
              ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400' 
              : 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          } ${isExpanded ? 'justify-start px-4' : 'justify-center'}`}
          title={!isExpanded ? t('sidebar.settings') : undefined}
        >
          <Gear weight={currentView === 'settings' ? "fill" : "regular"} className="w-6 h-6 flex-shrink-0" />
          {isExpanded && <span className="ml-4 font-medium whitespace-nowrap">{t('sidebar.settings')}</span>}
        </button>
        
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`p-3 rounded-xl flex items-center transition-all group mt-4 border border-transparent hover:border-slate-200 dark:hover:border-slate-700
            text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200
            ${isExpanded ? 'justify-start px-4' : 'justify-center'}`}
          title={isExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {isExpanded ? (
            <>
              <CaretLeft weight="bold" className="w-5 h-5 flex-shrink-0" />
              <span className="ml-4 font-medium whitespace-nowrap text-sm">Collapse</span>
            </>
          ) : (
            <CaretRight weight="bold" className="w-5 h-5 flex-shrink-0" />
          )}
        </button>
      </div>
    </div>
  );
};
