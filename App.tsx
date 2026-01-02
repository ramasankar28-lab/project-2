
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { CourseForm } from './components/CourseForm';
import { QuestionPaperWizard } from './components/QuestionPaperWizard';
import { QuestionsManagement } from './components/QuestionsManagement';
import { AllocationCommandCenter } from './components/AllocationCommandCenter';
import { User, CourseFormData } from './types';
import { CheckCircle, AlertCircle, X, Sparkles, MessageCircle } from 'lucide-react';

const App: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showWizard, setShowWizard] = useState(false);
  const [role, setRole] = useState<'admin' | 'faculty'>('admin');
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  
  const currentUser: User = {
    name: "Alex Sterling",
    role: role === 'admin' ? "System Administrator" : "Senior Professor",
    avatar: "https://i.pravatar.cc/150?u=alex_erp",
    department: role === 'admin' ? "Institutional Command" : "Computer Science"
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSaveCourse = (data: CourseFormData) => {
    console.log('Course Saved:', data);
    setToast({ message: `Course ${data.code} added to library!`, type: 'success' });
    setActiveTab('courses');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard 
          onAddCourse={() => setActiveTab('add-course')} 
          onGeneratePaper={() => setShowWizard(true)}
        />;
      case 'add-course':
        return (
          <div className="p-12 h-full overflow-y-auto custom-scrollbar bg-slate-100/50">
             <CourseForm 
                onClose={() => setActiveTab('dashboard')} 
                onSave={handleSaveCourse}
             />
          </div>
        );
      case 'questions':
        return <QuestionsManagement />;
      case 'faculty':
      case 'faculty-mapping':
        return <AllocationCommandCenter />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full p-12 text-center bg-slate-50">
            <div className="w-24 h-24 bg-blue-100 rounded-2xl flex items-center justify-center mb-8 animate-pulse shadow-2xl shadow-blue-600/10">
              <span className="text-4xl text-blue-600 font-black capitalize">{activeTab[0]}</span>
            </div>
            <h2 className="text-3xl font-black text-slate-900 capitalize mb-4 tracking-tight">{activeTab.replace('-', ' ')}</h2>
            <p className="text-slate-500 max-w-md text-lg">
              This module is currently being optimized for hyper-performance. Our engineering team is finalizing the integration.
            </p>
            <button 
              onClick={() => setActiveTab('dashboard')}
              className="mt-10 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/20"
            >
              Return to Command Center
            </button>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] overflow-hidden relative selection:bg-blue-600 selection:text-white">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none opacity-20 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-400 blur-[150px] rounded-full"></div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-10 right-10 z-[1000] flex items-center gap-4 px-8 py-5 rounded-[2rem] glass shadow-2xl border-l-8 animate-in slide-in-from-right duration-500 ${
          toast.type === 'success' ? 'border-emerald-500 text-slate-900' : 'border-rose-500 text-slate-900'
        }`}>
          <div className={`p-2 rounded-xl ${toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
             {toast.type === 'success' ? <CheckCircle className="animate-bounce" size={24} /> : <AlertCircle className="animate-shake" size={24} />}
          </div>
          <div className="flex-1 min-w-[200px]">
            <p className="font-black text-sm uppercase tracking-widest">{toast.type === 'success' ? 'Task Executed' : 'System Alert'}</p>
            <p className="text-slate-500 text-xs font-bold">{toast.message}</p>
          </div>
          <button onClick={() => setToast(null)} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Side-Chat Mockup / Activity FAB (Premium Detail) */}
      <button className="fixed bottom-10 left-10 w-14 h-14 bg-white text-slate-900 rounded-[1.5rem] flex items-center justify-center shadow-2xl z-50 hover:bg-slate-900 hover:text-white transition-all transform hover:scale-110 active:scale-95 group border border-slate-200">
         <MessageCircle size={24} />
         <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-[9px] font-black border-2 border-white">2</div>
      </button>

      {/* Generation Wizard Modal */}
      {showWizard && (
        <QuestionPaperWizard onClose={() => setShowWizard(false)} />
      )}

      <Sidebar 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed} 
        activeTab={activeTab === 'add-course' ? 'courses' : activeTab} 
        setActiveTab={setActiveTab} 
        user={currentUser}
        role={role}
        onRoleSwitch={(newRole) => {
          setRole(newRole);
          setActiveTab('dashboard');
        }}
      />
      
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Header user={currentUser} onQuickAction={() => setShowWizard(true)} />
        <main className="flex-1 overflow-hidden relative">
          <div className="absolute inset-0">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
