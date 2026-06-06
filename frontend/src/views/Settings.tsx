import React, { useState } from 'react';
import { User, Database, Key, CheckCircle, Bell, ShieldCheck, Palette, Translate } from '@phosphor-icons/react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

export const Settings: React.FC = () => {
  const [saved, setSaved] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const clearData = () => {
    if (window.confirm(t('settings.confirm_clear'))) {
      localStorage.removeItem('audits');
      alert(t('settings.cleared_alert'));
      window.location.reload();
    }
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{t('settings.title')}</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium text-lg">{t('settings.subtitle')}</p>
        </div>

        <div className="space-y-6 pb-8">
          
          {/* Preferences (Language & Theme) */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-14 h-14 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center shrink-0">
                <Palette weight="duotone" className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{t('settings.preferences')}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('settings.preferences_desc')}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('settings.language')}</label>
                <div className="flex space-x-4">
                  <button 
                    onClick={() => setLanguage('fr')}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold border transition-all ${language === 'fr' ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/30 dark:border-brand-700 dark:text-brand-300 shadow-sm' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}
                  >
                    Français
                  </button>
                  <button 
                    onClick={() => setLanguage('en')}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold border transition-all ${language === 'en' ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/30 dark:border-brand-700 dark:text-brand-300 shadow-sm' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}
                  >
                    English
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('settings.theme')}</label>
                <div className="flex space-x-4">
                  <button 
                    onClick={() => theme === 'dark' && toggleTheme()}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold border transition-all ${theme === 'light' ? 'bg-brand-50 border-brand-200 text-brand-700 shadow-sm' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}
                  >
                    {t('settings.light')}
                  </button>
                  <button 
                    onClick={() => theme === 'light' && toggleTheme()}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold border transition-all ${theme === 'dark' ? 'bg-brand-900/30 border-brand-700 text-brand-300 shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                  >
                    {t('settings.dark')}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Account Settings */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-14 h-14 bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-2xl flex items-center justify-center shrink-0">
                <User weight="duotone" className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{t('settings.profile')}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('settings.profile_desc')}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('settings.full_name')}</label>
                <input type="text" defaultValue="Admin User" className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 focus:border-slate-400 dark:focus:border-slate-500 outline-none transition-all font-medium" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('settings.email')}</label>
                <input type="email" defaultValue="admin@brandguardian.com" className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 focus:border-slate-400 dark:focus:border-slate-500 outline-none transition-all font-medium" />
              </div>
            </div>
          </div>

          {/* API Configuration */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-14 h-14 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center shrink-0">
                <Key weight="duotone" className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{t('settings.api_config')}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('settings.api_desc')}</p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('settings.endpoint')}</label>
                <input type="text" defaultValue="http://localhost:8000" className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-4 focus:ring-slate-100 dark:focus:ring-slate-800 focus:border-slate-400 dark:focus:border-slate-500 outline-none transition-all font-medium font-mono text-sm" />
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2.5 font-medium flex items-center">
                  <ShieldCheck weight="duotone" className="w-4 h-4 mr-1.5 text-green-500" />
                  {t('settings.connection_active')}
                </p>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center shrink-0">
                <Bell weight="duotone" className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{t('settings.notifications')}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('settings.notifications_desc')}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <label className="flex items-center justify-between p-4 border border-slate-100 dark:border-slate-800 rounded-2xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{t('settings.email_alerts')}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">{t('settings.email_alerts_desc')}</p>
                </div>
                <div className="relative inline-block w-12 h-6 rounded-full bg-slate-900 dark:bg-brand-500">
                  <span className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white transition-transform translate-x-6"></span>
                </div>
              </label>
              <label className="flex items-center justify-between p-4 border border-slate-100 dark:border-slate-800 rounded-2xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{t('settings.weekly_digest')}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">{t('settings.weekly_digest_desc')}</p>
                </div>
                <div className="relative inline-block w-12 h-6 rounded-full bg-slate-200 dark:bg-slate-700">
                  <span className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white transition-transform"></span>
                </div>
              </label>
            </div>
          </div>

          {/* Data Management */}
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-sm border border-slate-200/60 dark:border-slate-800 transition-colors duration-300">
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-14 h-14 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center shrink-0">
                <Database weight="duotone" className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{t('settings.data_management')}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('settings.data_desc')}</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 border border-orange-100 dark:border-orange-900/50 bg-orange-50/50 dark:bg-orange-900/10 rounded-2xl">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-lg">{t('settings.clear_storage')}</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">{t('settings.clear_storage_desc')}</p>
              </div>
              <button 
                onClick={clearData}
                className="mt-4 sm:mt-0 px-6 py-3 bg-white dark:bg-slate-800 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800 shadow-sm hover:bg-orange-50 dark:hover:bg-slate-700 font-bold rounded-xl transition-all whitespace-nowrap"
              >
                {t('settings.clear_btn')}
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button 
              onClick={handleSave}
              className="flex items-center px-8 py-3.5 bg-slate-900 dark:bg-brand-600 text-white font-bold rounded-xl hover:bg-slate-800 dark:hover:bg-brand-500 transition-colors shadow-sm"
            >
              {saved ? (
                <>
                  <CheckCircle weight="bold" className="w-5 h-5 mr-2" />
                  {t('settings.saved')}
                </>
              ) : t('settings.save_btn')}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
