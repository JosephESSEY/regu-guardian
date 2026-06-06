import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Dashboard } from './views/Dashboard';
import { AuditResult } from './views/AuditResult';
import { AuditHistory } from './views/AuditHistory';
import { ReportsAnalytics } from './views/ReportsAnalytics';
import { Settings } from './views/Settings';
import { ComingSoon } from './views/ComingSoon';
import { startAudit, type AuditResponse } from './services/api';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';

export type DateRangeType = 'today' | 'week' | 'month' | 'all';

function AppContent() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [dateRange, setDateRange] = useState<DateRangeType>('all');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<AuditResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAuditStart = async (url: string) => {
    setIsAuditing(true);
    setError(null);
    setCurrentView('dashboard');
    try {
      const result = await startAudit(url);
      setAuditResult(result);
      
      const newAudit = {
        session_id: result.session_id,
        video_id: result.video_id,
        url: url,
        status: result.status,
        compliance_results: result.compliance_results,
        final_report: result.final_report,
        date: new Date().toISOString()
      };
      const existing = JSON.parse(localStorage.getItem('audits') || '[]');
      localStorage.setItem('audits', JSON.stringify([newAudit, ...existing]));
    } catch (err: any) {
      setError(err.message || 'An error occurred during the audit process.');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleReset = () => {
    setAuditResult(null);
    setError(null);
    setCurrentView('dashboard');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'history':
        if (auditResult) setAuditResult(null);
        return <AuditHistory dateRange={dateRange} />;
      case 'reports':
        if (auditResult) setAuditResult(null);
        return <ReportsAnalytics dateRange={dateRange} />;
      case 'settings':
        return <Settings />;
      case 'dashboard':
      default:
        return auditResult ? (
          <AuditResult result={auditResult} onReset={handleReset} />
        ) : (
          <Dashboard 
            onAuditStart={handleAuditStart} 
            isAuditing={isAuditing} 
            error={error} 
            dateRange={dateRange}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#F4F7FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans transition-colors duration-300">
      <Sidebar currentView={currentView} onNavigate={setCurrentView} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar dateRange={dateRange} setDateRange={setDateRange} />
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
