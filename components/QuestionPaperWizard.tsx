
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ClipboardList, 
  Target, 
  CheckCircle, 
  ChevronRight, 
  ChevronLeft, 
  Lock, 
  Calendar, 
  Clock, 
  BrainCircuit, 
  Sparkles,
  Plus,
  Trash2,
  Copy,
  Dices,
  BarChart,
  AlertTriangle,
  FileText,
  Save,
  X,
  Loader2,
  GraduationCap,
  FlaskConical,
  Briefcase,
  Monitor,
  Calculator,
  Search,
  BadgeInfo,
  Info,
  TrendingUp,
  Settings,
  ShieldCheck,
  LayoutGrid,
  // Fix: Added missing Users icon import from lucide-react
  Users
} from 'lucide-react';
import { 
  ExamConfig, 
  PaperSection, 
  Question, 
  ProgramType, 
  BloomLevel, 
  DifficultyLevel 
} from '../types';
import { generateAIQuestion } from '../services/gemini';

const PROGRAM_OPTIONS = [
  { id: 'B.Tech', icon: GraduationCap, label: 'B.Tech', sub: '4 Years', color: 'blue' },
  { id: 'M.Tech', icon: FlaskConical, label: 'M.Tech', sub: '2 Years', color: 'indigo' },
  { id: 'MBA', icon: Briefcase, label: 'MBA', sub: '2 Years', color: 'emerald' },
  { id: 'MCA', icon: Monitor, label: 'MCA', sub: '3 Years', color: 'violet' },
  { id: 'B.Sc', icon: Calculator, label: 'B.Sc', sub: '3 Years', color: 'amber' },
  { id: 'Ph.D', icon: Target, label: 'Ph.D', sub: '3-5 Years', color: 'rose' },
];

const ASSESSMENT_TYPES = [
  { id: 'MID-1', label: 'Mid-Term 1', sub: '90 min • 15%', marks: 50, color: 'blue' },
  { id: 'MID-2', label: 'Mid-Term 2', sub: '90 min • 15%', marks: 50, color: 'indigo' },
  { id: 'END-SEM', label: 'End Semester', sub: '180 min • 60%', marks: 100, color: 'purple' },
  { id: 'SUPPLEMENTARY', label: 'Supplementary', sub: '180 min • 100%', marks: 100, color: 'orange' },
];

const BRANCH_MAP: Record<string, string[]> = {
  'B.Tech': ['Computer Science & Engineering', 'Electronics & Communication', 'Mechanical Engineering', 'Civil Engineering', 'Information Technology', 'Artificial Intelligence'],
  'M.Tech': ['VLSI Design', 'Structural Engineering', 'Software Engineering'],
  'MBA': ['Finance', 'Marketing', 'Human Resource Management'],
};

const COURSES: Record<string, any[]> = {
  'Computer Science & Engineering': [
    { code: 'CS3401', name: 'Database Management Systems', credits: '4.0', regulation: 'R22' },
    { code: 'CS301', name: 'Data Structures & Algorithms', credits: '4.0', regulation: 'R22' },
    { code: 'CS402', name: 'Operating Systems', credits: '3.0', regulation: 'R22' },
  ],
};

const BLOOM_LEVELS: BloomLevel[] = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];
const DIFFICULTY_LEVELS: DifficultyLevel[] = ['Easy', 'Medium', 'Hard'];

export const QuestionPaperWizard: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState<ExamConfig>({
    program: '',
    branch: '',
    course: '',
    assessmentType: '',
    date: '',
    timeSlot: '',
    difficultyProfile: 'Balanced',
    generateAnswerKey: false,
    multipleVariants: false
  });

  const [sections, setSections] = useState<PaperSection[]>([
    {
      id: 'sec_a',
      name: 'SECTION A - Short Answer',
      instruction: 'Answer ALL questions',
      marksPerQuestion: 2,
      // Fix: Added missing required properties for Question interface
      questions: Array(5).fill(null).map((_, i) => ({
        id: `q_a_${i}`,
        text: '',
        co: 'CO1',
        bloomLevel: 'Remember',
        difficulty: 'Easy',
        marks: 2,
        unit: 1,
        status: 'Active',
        type: 'Short Answer',
        tags: [],
        createdAt: new Date().toISOString(),
        author: 'System'
      }))
    },
    {
      id: 'sec_b',
      name: 'SECTION B - Descriptive',
      instruction: 'Answer any THREE questions',
      marksPerQuestion: 10,
      // Fix: Added missing required properties for Question interface
      questions: Array(3).fill(null).map((_, i) => ({
        id: `q_b_${i}`,
        text: '',
        co: 'CO2',
        bloomLevel: 'Apply',
        difficulty: 'Medium',
        marks: 10,
        unit: 2,
        status: 'Active',
        type: 'Descriptive',
        tags: [],
        createdAt: new Date().toISOString(),
        author: 'System'
      }))
    }
  ]);

  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [showAiModal, setShowAiModal] = useState<{ activeQId: string, sectionId: string } | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<{question: string, explanation: string}[]>([]);
  const [isAutoBalancing, setIsAutoBalancing] = useState(false);

  // Analytics Helpers
  const analytics = useMemo(() => {
    const allQuestions = sections.flatMap(s => s.questions);
    const coCount: Record<string, number> = {};
    const bloomCount: Record<string, number> = {};
    const diffCount: Record<string, number> = { Easy: 0, Medium: 0, Hard: 0 };
    
    allQuestions.forEach(q => {
      coCount[q.co] = (coCount[q.co] || 0) + 1;
      bloomCount[q.bloomLevel] = (bloomCount[q.bloomLevel] || 0) + 1;
      diffCount[q.difficulty] = (diffCount[q.difficulty] || 0) + 1;
    });

    const totalQuestions = allQuestions.length || 1;
    const marks = sections.reduce((acc, s) => acc + (s.questions.length * s.marksPerQuestion), 0);
    
    return { 
      coCount, 
      bloomCount, 
      diffCount, 
      totalMarks: marks,
      score: marks === 100 ? 85 : 45, // Simplified scoring logic
      allQuestions
    };
  }, [sections]);

  const handleAiSuggest = async (sectionId: string, qId: string) => {
    setIsGenerating(qId);
    const q = sections.find(s => s.id === sectionId)?.questions.find(q => q.id === qId);
    if (!q) return;

    const suggestions = await generateAIQuestion({
      course: config.course,
      co: q.co,
      bloom: q.bloomLevel,
      difficulty: q.difficulty,
      marks: q.marks
    });

    setAiSuggestions(suggestions);
    setShowAiModal({ activeQId: qId, sectionId });
    setIsGenerating(null);
  };

  const applyAiQuestion = (text: string) => {
    if (!showAiModal) return;
    const { sectionId, activeQId } = showAiModal;
    setSections(prev => prev.map(s => s.id === sectionId ? {
      ...s,
      questions: s.questions.map(q => q.id === activeQId ? { ...q, text } : q)
    } : s));
    setShowAiModal(null);
  };

  const updateQuestion = (sectionId: string, qId: string, updates: Partial<Question>) => {
    setSections(prev => prev.map(s => s.id === sectionId ? {
      ...s,
      questions: s.questions.map(q => q.id === qId ? { ...q, ...updates } : q)
    } : s));
  };

  const handleAutoBalance = async () => {
    setIsAutoBalancing(true);
    await new Promise(r => setTimeout(r, 1500));
    setSections(prev => prev.map(s => ({
      ...s,
      questions: s.questions.map((q, i) => ({
        ...q,
        co: `CO${(i % 5) + 1}`,
        bloomLevel: i % 2 === 0 ? 'Understand' : 'Apply',
        difficulty: i % 3 === 0 ? 'Hard' : (i % 2 === 0 ? 'Medium' : 'Easy')
      }))
    })));
    setIsAutoBalancing(false);
  };

  const Step1 = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
      {/* Left Form: Exam Setup */}
      <div className="lg:col-span-8 space-y-10">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-10">
          <div className="flex items-center gap-6 mb-10">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
              <ClipboardList size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Examination Configuration</h3>
              <p className="text-slate-500 text-sm mt-1">Provide the core parameters to build your examination blueprint</p>
            </div>
          </div>

          <div className="space-y-8">
            {/* Program Pills */}
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-4 flex justify-between">
                <span>Academic Program *</span>
                <span className="text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase">Selection Required</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {PROGRAM_OPTIONS.map((p) => {
                  const Icon = p.icon;
                  const isActive = config.program === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setConfig({ ...config, program: p.id as ProgramType, branch: '', course: '' })}
                      className={`relative p-5 rounded-2xl border-2 transition-all flex flex-col items-center text-center gap-2 group ${
                        isActive 
                        ? 'border-blue-500 bg-blue-50/50 ring-4 ring-blue-50' 
                        : 'border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50 shadow-sm'
                      }`}
                    >
                      {isActive && <div className="absolute top-3 right-3 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center"><CheckCircle className="text-white" size={12} /></div>}
                      <Icon size={32} className={`${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'} transition-colors`} />
                      <div>
                        <p className={`text-sm font-black ${isActive ? 'text-blue-900' : 'text-slate-700'}`}>{p.label}</p>
                        <p className="text-[10px] text-slate-400 font-bold">{p.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branch & Course Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <label className="block text-sm font-bold text-slate-800 mb-2">Branch / Specialization *</label>
                <div className="relative group">
                  <select 
                    disabled={!config.program}
                    value={config.branch}
                    onChange={(e) => setConfig({...config, branch: e.target.value, course: ''})}
                    className="w-full h-12 pl-4 pr-10 rounded-xl border-2 border-slate-200 focus:border-blue-500 transition-all outline-none appearance-none disabled:bg-slate-50 disabled:cursor-not-allowed disabled:border-slate-100"
                  >
                    <option value="">Select Branch</option>
                    {config.program && BRANCH_MAP[config.program].map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                  {!config.program ? (
                    <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  ) : (
                    <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-blue-500 rotate-90 transition-transform" size={16} />
                  )}
                </div>
              </div>

              <div className="relative">
                <label className="block text-sm font-bold text-slate-800 mb-2">Course / Subject *</label>
                <div className="relative group">
                  <select 
                    disabled={!config.branch}
                    value={config.course}
                    onChange={(e) => setConfig({...config, course: e.target.value})}
                    className="w-full h-12 pl-4 pr-10 rounded-xl border-2 border-slate-200 focus:border-blue-500 transition-all outline-none appearance-none disabled:bg-slate-50 disabled:border-slate-100"
                  >
                    <option value="">Select Course</option>
                    {config.branch && (COURSES[config.branch] || []).map(c => <option key={c.code} value={c.name}>{c.code} | {c.name}</option>)}
                  </select>
                  {!config.branch ? (
                    <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  ) : (
                    <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-blue-500 rotate-90 transition-transform" size={16} />
                  )}
                </div>
              </div>
            </div>

            {/* Assessment Type Radio Cards */}
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-4">Examination Type *</label>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {ASSESSMENT_TYPES.map(type => (
                  <button
                    key={type.id}
                    onClick={() => setConfig({...config, assessmentType: type.label})}
                    className={`relative p-5 rounded-2xl border-2 text-left transition-all ${
                      config.assessmentType === type.label 
                      ? 'border-purple-500 bg-purple-50 ring-4 ring-purple-50' 
                      : 'border-slate-100 hover:border-slate-200 bg-white'
                    }`}
                  >
                    <span className={`block text-xs font-black mb-1 ${config.assessmentType === type.label ? 'text-purple-700' : 'text-slate-800'}`}>{type.label}</span>
                    <span className="block text-[10px] text-slate-400 font-bold mb-3">{type.sub}</span>
                    <div className="flex justify-between items-center">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${config.assessmentType === type.label ? 'bg-purple-200 text-purple-700' : 'bg-slate-100 text-slate-500'}`}>
                        {type.marks} Marks
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Date & Time Picker */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-slate-50/50 rounded-3xl border border-slate-100">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Calendar size={18} className="text-blue-500" /> Date of Examination
                </label>
                <input 
                  type="date" 
                  value={config.date}
                  onChange={(e) => setConfig({...config, date: e.target.value})}
                  className="w-full h-12 px-4 rounded-xl border-2 border-white bg-white shadow-sm focus:border-blue-500 transition-all outline-none font-bold text-slate-700"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Clock size={18} className="text-blue-500" /> Session Slot
                </label>
                <div className="flex bg-white rounded-xl p-1 shadow-sm border-2 border-white">
                  {['Forenoon', 'Afternoon'].map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setConfig({...config, timeSlot: slot as any})}
                      className={`flex-1 py-2.5 rounded-lg text-xs font-black transition-all ${
                        config.timeSlot === slot 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {slot === 'Forenoon' ? '🌅 FN' : '🌇 AN'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar: Academic Panel */}
      <div className="lg:col-span-4 space-y-8">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden group">
          <Sparkles className="absolute top-[-20px] right-[-20px] text-white/5 w-48 h-48 rotate-12 transition-transform group-hover:rotate-45 duration-700" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md">
                <ShieldCheck className="text-blue-400" size={24} />
              </div>
              <h4 className="font-black text-lg tracking-tight">Academic Context</h4>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Regulation', val: 'R24', sub: 'LATEST', icon: FileText },
                { label: 'Batch', val: '2024-25', sub: 'ODD SEM', icon: Users },
                { label: 'Credits', val: '4.0', sub: '3-1-0', icon: Target },
                { label: 'Year', val: 'III Year', sub: '5TH SEM', icon: LayoutGrid },
              ].map((item, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                  <p className="text-[10px] text-slate-400 font-black uppercase mb-1">{item.label}</p>
                  <p className="font-black text-lg">{item.val}</p>
                  <p className="text-[10px] text-blue-400 font-bold mt-1 tracking-widest">{item.sub}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-8 border-t border-white/10">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase">Regulatory Check</span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-[10px] font-black uppercase">Passed</span>
              </div>
              <ul className="space-y-3">
                {[
                  'Compliance with Regulation 2024',
                  'CO-PO Mapping synchronized',
                  'Syllabus version 3.2 active'
                ].map((text, i) => (
                  <li key={i} className="flex items-center gap-2 text-[11px] text-slate-300 font-medium">
                    <CheckCircle size={14} className="text-emerald-400" /> {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-lg shadow-slate-200/20">
          <div className="flex items-center gap-2 text-slate-800 font-black mb-6">
            <Info size={18} className="text-indigo-600" />
            <span className="text-sm uppercase tracking-wider">Advanced Options</span>
          </div>
          
          <div className="space-y-6">
            {[
              { id: 'generateAnswerKey', label: 'Auto-Generate Answer Key', desc: 'Create AI-mapped rubrics' },
              { id: 'multipleVariants', label: 'Multiple Variants (Sets)', desc: 'Generate Set A & Set B' }
            ].map((opt) => (
              <label key={opt.id} className="flex items-start gap-4 cursor-pointer group">
                <div className="relative flex items-center">
                  <input 
                    type="checkbox" 
                    checked={(config as any)[opt.id]}
                    onChange={(e) => setConfig({...config, [opt.id]: e.target.checked})}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-6 bg-slate-200 rounded-full peer peer-checked:bg-indigo-600 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4 shadow-inner"></div>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{opt.label}</p>
                  <p className="text-[10px] text-slate-400 font-medium">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const Step2 = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 h-full animate-in fade-in slide-in-from-right-8 duration-500">
      {/* Main Structure Builder */}
      <div className="lg:col-span-8 space-y-8 overflow-y-auto custom-scrollbar pr-4 pb-24">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex justify-between items-center shadow-lg shadow-slate-200/40">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shadow-inner"><FileText size={24} /></div>
             <div>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Active Blueprint</p>
                <p className="text-lg font-black text-slate-900 tracking-tight">{config.course || 'Sample Subject'} | {config.assessmentType}</p>
             </div>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 text-indigo-600 font-black text-xs hover:bg-indigo-50 px-4 py-2.5 rounded-xl transition-all border border-indigo-100">
              <Plus size={16} /> New Section
            </button>
          </div>
        </div>

        {sections.map(section => (
          <div key={section.id} className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden group hover:border-indigo-200 transition-all duration-300">
            <div className="bg-slate-50 px-8 py-5 border-b border-slate-200 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-3">
                  <h4 className="font-black text-slate-900 tracking-tight uppercase text-sm">{section.name}</h4>
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[10px] font-black uppercase">{section.questions.length * section.marksPerQuestion} Marks Total</span>
                </div>
                <p className="text-xs text-slate-500 font-bold mt-1 opacity-70 italic">Instruction: {section.instruction}</p>
              </div>
              <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-200 rounded-xl transition-all">
                <Settings size={18} />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {section.questions.map((q, idx) => (
                <div key={q.id} className="p-8 hover:bg-slate-50/50 transition-colors group/row">
                  <div className="flex gap-6 items-start">
                    <div className="flex flex-col items-center gap-1 mt-2">
                      <span className="text-xs font-black text-slate-300 group-hover/row:text-indigo-400 transition-colors">Q{idx+1}</span>
                      <div className="w-1 h-12 bg-slate-100 rounded-full"></div>
                    </div>
                    <div className="flex-1 space-y-4">
                      <textarea
                        value={q.text}
                        onChange={(e) => updateQuestion(section.id, q.id, { text: e.target.value })}
                        placeholder="Define the question context or full statement here..."
                        className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none min-h-[100px] transition-all shadow-sm"
                      />
                      
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
                          <span className="text-[10px] font-black uppercase text-slate-400">CO</span>
                          <select 
                            value={q.co}
                            onChange={(e) => updateQuestion(section.id, q.id, { co: e.target.value })}
                            className="bg-transparent text-xs font-black outline-none cursor-pointer"
                          >
                            {['CO1', 'CO2', 'CO3', 'CO4', 'CO5'].map(co => <option key={co} value={co}>{co}</option>)}
                          </select>
                        </div>
                        
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
                          <BrainCircuit size={14} className="text-purple-500" />
                          <select 
                            value={q.bloomLevel}
                            onChange={(e) => updateQuestion(section.id, q.id, { bloomLevel: e.target.value as BloomLevel })}
                            className="bg-transparent text-xs font-black outline-none cursor-pointer"
                          >
                            {BLOOM_LEVELS.map(level => <option key={level} value={level}>{level}</option>)}
                          </select>
                        </div>

                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 transition-all ${
                          q.difficulty === 'Easy' ? 'border-emerald-100 bg-emerald-50 text-emerald-700' :
                          q.difficulty === 'Medium' ? 'border-amber-100 bg-amber-50 text-amber-700' : 'border-rose-100 bg-rose-50 text-rose-700'
                        }`}>
                          <div className={`w-2 h-2 rounded-full ${q.difficulty === 'Easy' ? 'bg-emerald-500' : q.difficulty === 'Medium' ? 'bg-amber-500' : 'bg-rose-500'}`} />
                          <select 
                            value={q.difficulty}
                            onChange={(e) => updateQuestion(section.id, q.id, { difficulty: e.target.value as DifficultyLevel })}
                            className="bg-transparent text-xs font-black outline-none cursor-pointer"
                          >
                            {DIFFICULTY_LEVELS.map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>

                        <div className="ml-auto flex items-center gap-2">
                          <button 
                            onClick={() => handleAiSuggest(section.id, q.id)}
                            disabled={isGenerating === q.id}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-black transition-all shadow-lg shadow-indigo-500/20 active:scale-95 disabled:opacity-50"
                          >
                            {isGenerating === q.id ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            AI Suggest
                          </button>
                          <div className="flex gap-1 border-l border-slate-200 pl-2">
                            <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><Copy size={16} /></button>
                            <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Dashboard Sidebar */}
      <div className="lg:col-span-4 h-full sticky top-0 overflow-y-auto custom-scrollbar pb-24">
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-2xl shadow-slate-200/60 space-y-10">
           <div className="flex items-center justify-between pb-6 border-b border-slate-100">
             <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl shadow-inner"><BarChart size={20} /></div>
                <h4 className="font-black text-slate-900 tracking-tight text-lg">Quality Analytics</h4>
             </div>
             <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase text-slate-400">Score</span>
                <span className={`text-xl font-black ${analytics.score >= 80 ? 'text-emerald-500' : 'text-amber-500'}`}>{analytics.score}%</span>
             </div>
           </div>

           {/* CO Distribution Progress Bars */}
           <div>
              <div className="flex justify-between items-center mb-5">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">CO Distribution</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-black uppercase">Goal: 20% / CO</span>
              </div>
              <div className="space-y-4">
                 {['CO1', 'CO2', 'CO3', 'CO4', 'CO5'].map(co => {
                   const count = analytics.coCount[co] || 0;
                   const total = analytics.allQuestions.length || 1;
                   const pct = (count / total) * 100;
                   return (
                    <div key={co} className="group">
                      <div className="flex justify-between text-[11px] font-black mb-1.5">
                        <span className="text-slate-600 group-hover:text-blue-600 transition-colors">{co} Coverage</span>
                        <span className="text-slate-400">{pct.toFixed(0)}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                        <div className={`h-full transition-all duration-700 ease-out ${pct > 25 ? 'bg-amber-500' : pct < 15 ? 'bg-rose-500' : 'bg-blue-500'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                   )
                 })}
              </div>
           </div>

           {/* Bloom's Donut Visual (Simplified with Tags) */}
           <div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-5">Bloom's Taxonomy Balance</span>
              <div className="grid grid-cols-2 gap-2">
                 {BLOOM_LEVELS.map(level => {
                    const count = analytics.bloomCount[level] || 0;
                    return (
                      <div key={level} className="flex items-center justify-between p-3 border border-slate-100 rounded-2xl bg-slate-50/50 hover:bg-white hover:border-indigo-200 transition-all cursor-default">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">{level}</span>
                        <span className="text-sm font-black text-slate-900">{count}q</span>
                      </div>
                    )
                 })}
              </div>
           </div>

           {/* Difficulty Stacked Bar */}
           <div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-5">Difficulty Curve</span>
              <div className="flex h-4 w-full rounded-full overflow-hidden shadow-inner">
                 {DIFFICULTY_LEVELS.map((d, i) => {
                    const count = analytics.diffCount[d] || 0;
                    const total = analytics.allQuestions.length || 1;
                    const pct = (count / total) * 100;
                    const colors = ['bg-emerald-400', 'bg-amber-400', 'bg-rose-400'];
                    return (
                      <div key={d} className={`${colors[i]} h-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                    )
                 })}
              </div>
              <div className="flex justify-between mt-3 text-[9px] font-black text-slate-400 uppercase">
                 <span className="text-emerald-500">Easy</span>
                 <span className="text-amber-500">Medium</span>
                 <span className="text-rose-500">Hard</span>
              </div>
           </div>

           {/* Stats Summary Card */}
           <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden">
              <TrendingUp className="absolute bottom-[-10px] right-[-10px] text-white/5 w-24 h-24" />
              <div className="grid grid-cols-2 gap-8 relative z-10">
                 <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Total Marks</p>
                    <p className="text-3xl font-black">{analytics.totalMarks}<span className="text-xs text-slate-500 font-bold ml-1">/ 100</span></p>
                 </div>
                 <div className="text-right">
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Solve Time</p>
                    <p className="text-3xl font-black">180<span className="text-xs text-slate-500 font-bold ml-1">m</span></p>
                 </div>
              </div>
              <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center text-xs font-bold text-slate-400">
                 <span>Feasibility Check</span>
                 <span className="text-emerald-400 flex items-center gap-1.5"><ShieldCheck size={14} /> High</span>
              </div>
           </div>

           <button 
            onClick={handleAutoBalance}
            disabled={isAutoBalancing}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
           >
              {isAutoBalancing ? <Loader2 size={18} className="animate-spin" /> : <Dices size={18} />}
              Auto-Balance Coverage
           </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-slate-50 w-full max-w-[1400px] h-[92vh] rounded-[3rem] shadow-[0_32px_128px_-12px_rgba(0,0,0,0.4)] overflow-hidden flex flex-col relative border border-white/20">
        
        {/* Wizard Navigation Header */}
        <div className="px-12 py-8 bg-white border-b border-slate-200 flex justify-between items-center z-20">
          <div className="flex items-center gap-8">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-4 tracking-tight">
              <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg">
                <Target size={24} />
              </div>
              Examination Wizard
            </h2>
            <div className="hidden lg:flex items-center gap-4">
              {[
                { id: 1, label: 'Exam Setup' },
                { id: 2, label: 'Question Mapping' },
                { id: 3, label: 'Generation & Output' }
              ].map(s => (
                <React.Fragment key={s.id}>
                  <div className={`flex items-center gap-3 px-4 py-2 rounded-2xl transition-all ${
                    step === s.id ? 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-100' : step > s.id ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400'
                  }`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border-2 transition-all ${
                      step === s.id ? 'border-indigo-600 bg-indigo-600 text-white scale-110 shadow-lg' : step > s.id ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300'
                    }`}>
                      {step > s.id ? <CheckCircle size={14} strokeWidth={3} /> : s.id}
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider">{s.label}</span>
                  </div>
                  {s.id < 3 && <div className="w-10 h-[2px] bg-slate-200 rounded-full" />}
                </React.Fragment>
              ))}
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-rose-50 hover:text-rose-600 rounded-2xl transition-all text-slate-400 group">
            <X size={28} className="group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        {/* Wizard Body (Scrollable Content) */}
        <div className="flex-1 overflow-hidden p-12 bg-slate-50/50">
          {step === 1 ? <Step1 /> : step === 2 ? <Step2 /> : (
            <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in zoom-in duration-500">
               <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full" />
                  <FileText size={120} className="text-indigo-600 relative z-10" />
               </div>
               <div className="text-center space-y-3">
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">Step 3: Preview & Generate</h3>
                  <p className="text-slate-500 max-w-md mx-auto">This final stage is undergoing a refresh for institutional branding. Check back shortly!</p>
               </div>
               <button 
                onClick={() => onClose()}
                className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-2xl shadow-slate-900/40 hover:scale-105 active:scale-95 transition-all"
               >
                 Return to Dashboard
               </button>
            </div>
          )}
        </div>

        {/* Wizard Footer (Actions) */}
        <div className="px-12 py-6 bg-white border-t border-slate-200 flex justify-between items-center z-20 shadow-[0_-8px_32px_-12px_rgba(0,0,0,0.05)]">
          <button 
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="flex items-center gap-3 px-6 py-3 rounded-2xl text-slate-500 font-black text-sm hover:bg-slate-100 transition-all disabled:opacity-0"
          >
            <ChevronLeft size={20} strokeWidth={3} />
            Previous
          </button>
          
          <div className="flex gap-4">
            <button className="flex items-center gap-3 px-8 py-3 rounded-2xl text-slate-600 font-black text-sm hover:bg-slate-100 transition-all border border-slate-200">
              <Save size={20} />
              Save as Draft
            </button>
            <button 
              onClick={() => step < 3 ? setStep(step + 1) : onClose()}
              className="flex items-center gap-3 px-10 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-sm shadow-[0_12px_24px_-8px_rgba(79,70,229,0.4)] hover:shadow-[0_20px_32px_-12px_rgba(79,70,229,0.5)] transition-all hover:-translate-y-1 active:translate-y-0 active:scale-95"
            >
              {step === 3 ? 'Finish & Export' : 'Continue to Design'}
              <ChevronRight size={20} strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* AI Suggestion Overlay Modal */}
        {showAiModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
             <div className="bg-white w-full max-w-3xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20 animate-in zoom-in-95 duration-300">
                <div className="px-10 py-8 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white flex justify-between items-center relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles size={80} /></div>
                   <div className="flex items-center gap-4 relative z-10">
                     <BrainCircuit size={32} className="text-indigo-200" />
                     <div>
                        <h4 className="text-2xl font-black tracking-tight">AI Smart Suggestions</h4>
                        <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mt-1">Targeting Bloom's: Apply | CO2</p>
                     </div>
                   </div>
                   <button onClick={() => setShowAiModal(null)} className="p-3 hover:bg-white/10 rounded-2xl transition-colors relative z-10">
                     <X size={24} />
                   </button>
                </div>
                <div className="p-10 space-y-6 max-h-[65vh] overflow-y-auto custom-scrollbar bg-slate-50">
                   {aiSuggestions.map((s, i) => (
                     <div key={i} className="group relative p-8 bg-white border-2 border-slate-100 rounded-3xl hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300">
                        <div className="absolute top-4 left-4 text-[10px] font-black text-slate-300">OPTION 0{i+1}</div>
                        <p className="text-base font-bold text-slate-800 mb-4 leading-relaxed mt-2">{s.question}</p>
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-500 font-medium mb-6">
                           <span className="font-black text-indigo-600 uppercase mr-2">Reasoning:</span> {s.explanation}
                        </div>
                        <button 
                          onClick={() => applyAiQuestion(s.question)}
                          className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-indigo-600 transition-all shadow-lg active:scale-95"
                        >
                          Integrate into Paper
                        </button>
                     </div>
                   ))}
                </div>
                <div className="px-10 py-6 bg-white border-t border-slate-100 flex justify-between items-center">
                   <p className="text-[10px] text-slate-400 font-bold max-w-xs">AI suggestions are generated based on Course Outcomes and Bloom's Level defined for the slot.</p>
                   <div className="flex gap-4">
                      <button onClick={() => setShowAiModal(null)} className="px-8 py-3 text-xs font-black text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-widest">Close</button>
                      <button 
                        onClick={() => handleAiSuggest(showAiModal.sectionId, showAiModal.activeQId)}
                        className="px-8 py-3 bg-indigo-50 text-indigo-700 rounded-2xl text-xs font-black hover:bg-indigo-100 transition-all uppercase tracking-widest flex items-center gap-2"
                      >
                        <Sparkles size={16} /> Regenerate
                      </button>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
