import React from 'react';
import { AcademyView } from './components/AcademyView';
import { AdminStudioView } from './components/AdminStudioView';
import { AIWorkforceView } from './components/AIWorkforceView';
import { BookingModal } from './components/BookingModal';
import { ConsultantDrawer } from './components/ConsultantDrawer';
import { ContextProfilerBar } from './components/ContextProfilerBar';
import { GlossaryView } from './components/GlossaryView';
import { PricingAndBookingView } from './components/PricingAndBookingView';
import { ProjectBuilderView } from './components/ProjectBuilderView';
import { RestructuringView } from './components/RestructuringView';
import { Sidebar } from './components/Sidebar';
import { SmartConsultantView } from './components/SmartConsultantView';
import { ToolsCalculatorsView } from './components/ToolsCalculatorsView';
import { TopBar } from './components/TopBar';
import { AppProvider, useApp } from './context/AppContext';
import { ModuleId } from './types/aiAgents';

const CONTEXT_ENABLED_MODULES: ModuleId[] = [
  'consultant',
  'project_builder',
  'restructuring',
  'tools',
  'ai_workforce',
];

const WorkspaceShell: React.FC = () => {
  const { activeModule } = useApp();

  const renderActiveView = () => {
    switch (activeModule) {
      case 'consultant':
        return <SmartConsultantView />;
      case 'project_builder':
        return <ProjectBuilderView />;
      case 'restructuring':
        return <RestructuringView />;
      case 'tools':
        return <ToolsCalculatorsView />;
      case 'academy':
        return <AcademyView />;
      case 'glossary':
        return <GlossaryView />;
      case 'ai_workforce':
        return <AIWorkforceView />;
      case 'pricing':
        return <PricingAndBookingView />;
      case 'admin':
        return <AdminStudioView />;
      default:
        return <SmartConsultantView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#071426] text-slate-900 dark:text-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {CONTEXT_ENABLED_MODULES.includes(activeModule) && <ContextProfilerBar />}
          {renderActiveView()}
        </main>
      </div>

      <ConsultantDrawer />
      <BookingModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <WorkspaceShell />
    </AppProvider>
  );
}
