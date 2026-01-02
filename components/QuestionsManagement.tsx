
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  Eye, 
  Edit2, 
  Trash2, 
  Copy, 
  BarChart2, 
  Sparkles, 
  Command, 
  Mic, 
  LayoutGrid, 
  Table as TableIcon, 
  Kanban, 
  ChevronDown, 
  ChevronRight, 
  X, 
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  MoreVertical,
  BrainCircuit,
  Settings,
  ShieldCheck,
  Type as TypeIcon,
  Image as ImageIcon,
  MessageSquare,
  Hash,
  Loader2,
  Zap,
  TrendingUp,
  Triangle,
  // Fix: Added missing Lucide icon imports
  Bell,
  Target,
  ChevronLeft,
  Calculator,
  ChevronUp,
  FileText
} from 'lucide-react';
import { Question, QuestionStatus, BloomLevel, DifficultyLevel } from '../types';
import { generateAIQuestion } from '../services/gemini';

const BLOOM_CONFIG: Record<BloomLevel, { color: string, bg: string, icon: string }> = {
  Remember: { color: 'text-sky-600', bg: 'bg-sky-50', icon: '🧠' },
  Understand: { color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '💡' },
  Apply: { color: 'text-amber-600', bg: 'bg-amber-50', icon: '🛠️' },
  Analyze: { color: 'text-orange-600', bg: 'bg-orange-50', icon: '🔬' },
  Evaluate: { color: 'text-violet-600', bg: 'bg-violet-50', icon: '⚖️' },
  Create: { color: 'text-rose-600', bg: 'bg-rose-50', icon: '🎨' },
};

// Fix: Added missing Bloom and Difficulty levels constants for the UI mappings
const BLOOM_LEVELS: BloomLevel[] = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];
const DIFFICULTY_LEVELS: DifficultyLevel[] = ['Easy', 'Medium', 'Hard'];

const MOCK_QUESTIONS: Question[] = [
  { id: '1', text: 'Explain the principles of ACID properties in Database Management Systems.', co: 'CO1', bloomLevel: 'Understand', difficulty: 'Medium', marks: 5, unit: 1, status: 'Active', type: 'Theory', tags: ['dbms', 'acid'], createdAt: '2024-03-20', author: 'Dr. Sarah' },
  { id: '2', text: 'Apply Normalization rules to the following table to reach 3NF.', co: 'CO2', bloomLevel: 'Apply', difficulty: 'Hard', marks: 10, unit: 2, status: 'Active', type: 'Problem Solving', tags: ['normalization', 'sql'], createdAt: '2024-03-21', author: 'Prof. Wilson' },
  { id: '3', text: 'List the components of a primary key.', co: 'CO1', bloomLevel: 'Remember', difficulty: 'Easy', marks: 2, unit: 1, status: 'Draft', type: 'Short Answer', tags: ['keys'], createdAt: '2024-03-22', author: 'Dr. Sarah' },
  { id: '4', text: 'Evaluate the performance of B-Trees vs Hash Indexing for large datasets.', co: 'CO4', bloomLevel: 'Evaluate', difficulty: 'Hard', marks: 15, unit: 4, status: 'Review', type: 'Long Answer', tags: ['indexing'], createdAt: '2024-03-23', author: 'Dr. Emily' },
  { id: '5', text: 'Design a schema for an e-commerce platform using ER diagrams.', co: 'CO5', bloomLevel: 'Create', difficulty: 'Hard', marks: 20, unit: 3, status: 'Active', type: 'Design', tags: ['er-diagram'], createdAt: '2024-03-24', author: 'Dr. Miller' },
];

export const QuestionsManagement: React.FC = () => {
  const [view, setView] = useState<'table' | 'cards' | 'board'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    co: [] as string[],
    bloom: [] as BloomLevel[],
    difficulty: [] as DifficultyLevel[],
    unit: [] as number[],
    marks: [1, 20] as [number, number]
  });

  const filteredQuestions = useMemo(() => {
    return MOCK_QUESTIONS.filter(q => {
      const matchesSearch = q.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCo = filters.co.length === 0 || filters.co.includes(q.co);
      const matchesBloom = filters.bloom.length === 0 || filters.bloom.includes(q.bloomLevel);
      const matchesDiff = filters.difficulty.length === 0 || filters.difficulty.includes(q.difficulty);
      const matchesUnit = filters.unit.length === 0 || filters.unit.includes(q.unit);
      const matchesMarks = q.marks >= filters.marks[0] && q.marks <= filters.marks[1];
      
      return matchesSearch && matchesCo && matchesBloom && matchesDiff && matchesUnit && matchesMarks;
    });
  }, [searchQuery, filters]);

  const toggleFilter = (type: keyof typeof filters, value: any) => {
    setFilters(prev => {
      const current = prev[type] as any[];
      if (current.includes(value)) {
        return { ...prev, [type]: current.filter(v => v !== value) };
      }
      return { ...prev, [type]: [...current, value] };
    });
  };

  return (
    <div className="flex flex-col h-full animate-fade-in bg-[#fdfdfd]">
      {/* Top Command Bar */}
      <div className="h-[72px] bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-6">
          <button className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-8">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Questions Library</h2>
            <nav className="flex items-center gap-1">
              {['Questions', 'Papers', 'Analytics', 'Settings'].map(tab => (
                <button 
                  key={tab} 
                  className={`px-4 py-2 rounded-xl text-sm font-black transition-all relative ${
                    tab === 'Questions' ? 'text-purple-600 bg-purple-50' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {tab}
                  {tab === 'Questions' && <div className="absolute bottom-[-14px] left-0 w-full h-1 bg-purple-600 rounded-t-full shadow-[0_-2px_8px_rgba(124,58,237,0.3)]" />}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex-1 max-w-xl mx-8">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-600 transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search by text, tags, or type '/' for commands..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-16 py-2.5 bg-slate-100 border border-transparent rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-purple-600/10 focus:border-purple-500 focus:bg-white transition-all shadow-inner"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-black text-slate-400">
              <Command size={10} /> K
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-2xl mr-4">
            <button onClick={() => setView('table')} className={`p-2 rounded-xl transition-all ${view === 'table' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><TableIcon size={18} /></button>
            <button onClick={() => setView('cards')} className={`p-2 rounded-xl transition-all ${view === 'cards' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={18} /></button>
            <button onClick={() => setView('board')} className={`p-2 rounded-xl transition-all ${view === 'board' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><Kanban size={18} /></button>
          </div>
          <button className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl relative">
            <Bell size={20} />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
          </button>
          <img src="https://i.pravatar.cc/150?u=sarah" className="w-10 h-10 rounded-xl border-2 border-white shadow-sm hover:scale-105 transition-transform cursor-pointer" alt="Avatar" />
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden px-8 py-6">
        {/* Smart Filter Studio */}
        <div className="mb-8 flex flex-col gap-4">
           <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm group cursor-pointer hover:border-purple-300 transition-all">
                 <Target className="text-purple-600" size={16} />
                 <span className="text-xs font-black text-slate-700">Course Outcome</span>
                 <ChevronDown size={14} className="text-slate-400 group-hover:text-purple-600" />
              </div>

              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm group cursor-pointer hover:border-purple-300 transition-all">
                 <BrainCircuit className="text-sky-600" size={16} />
                 <span className="text-xs font-black text-slate-700">Bloom's Level</span>
                 <ChevronDown size={14} className="text-slate-400 group-hover:text-purple-600" />
              </div>

              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm group cursor-pointer hover:border-purple-300 transition-all">
                 <TrendingUp className="text-emerald-600" size={16} />
                 <span className="text-xs font-black text-slate-700">Difficulty</span>
                 <ChevronDown size={14} className="text-slate-400 group-hover:text-purple-600" />
              </div>

              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm group cursor-pointer hover:border-purple-300 transition-all">
                 <Clock className="text-amber-600" size={16} />
                 <span className="text-xs font-black text-slate-700">Unit</span>
                 <ChevronDown size={14} className="text-slate-400 group-hover:text-purple-600" />
              </div>

              <div className="ml-auto flex items-center gap-3">
                 <button className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl text-xs font-black shadow-lg shadow-purple-600/20 active:scale-95 transition-all">
                    <Sparkles size={16} /> AI Generate
                 </button>
                 <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-xs font-black shadow-xl hover:bg-slate-800 transition-all">
                    <Plus size={16} /> Add Question
                 </button>
              </div>
           </div>

           <div className="flex items-center gap-2 h-8 overflow-hidden">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Active Filters:</span>
              <div className="flex gap-2">
                 {filters.bloom.map(b => (
                   <div key={b} className="flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-700 rounded-lg text-[10px] font-black border border-purple-100">
                     {b} <X size={10} className="cursor-pointer" onClick={() => toggleFilter('bloom', b)} />
                   </div>
                 ))}
                 <button className="text-[10px] font-black text-blue-600 hover:underline">Clear all</button>
              </div>
              <div className="ml-auto text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Showing {filteredQuestions.length} of {MOCK_QUESTIONS.length}
              </div>
           </div>
        </div>

        {/* Premium Data Table */}
        <div className="flex-1 bg-white rounded-[2rem] border border-slate-200 shadow-2xl shadow-slate-200/40 overflow-hidden flex flex-col relative group">
           <div className="overflow-x-auto custom-scrollbar flex-1">
              <table className="w-full text-left min-w-[1200px]">
                 <thead className="bg-slate-50/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-100">
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
                       <th className="px-8 py-5 w-12 text-center"><input type="checkbox" className="rounded-lg border-slate-300" /></th>
                       <th className="px-6 py-5 w-16">#</th>
                       <th className="px-6 py-5">Question Statement</th>
                       <th className="px-6 py-5 w-24">CO</th>
                       <th className="px-6 py-5 w-40">Bloom's Level</th>
                       <th className="px-6 py-5 w-32">Difficulty</th>
                       <th className="px-6 py-5 w-24">Unit</th>
                       <th className="px-6 py-5 w-24">Marks</th>
                       <th className="px-6 py-5 w-32">Status</th>
                       <th className="px-8 py-5 text-right w-40">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {filteredQuestions.map((q, i) => {
                      const bConfig = BLOOM_CONFIG[q.bloomLevel];
                      return (
                        <tr key={q.id} className="hover:bg-purple-50/30 transition-all group/row cursor-default">
                           <td className="px-8 py-6 text-center">
                             <input 
                              type="checkbox" 
                              checked={selectedQuestions.includes(q.id)}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedQuestions([...selectedQuestions, q.id]);
                                else setSelectedQuestions(selectedQuestions.filter(id => id !== q.id));
                              }}
                              className="rounded-lg border-slate-300" 
                             />
                           </td>
                           <td className="px-6 py-6 mono text-[11px] font-bold text-slate-400">{i + 1}</td>
                           <td className="px-6 py-6 max-w-md">
                              <div className="flex flex-col gap-1.5">
                                 <p className="text-sm font-bold text-slate-800 line-clamp-2 leading-relaxed group-hover/row:text-purple-700 transition-colors">
                                   {q.text}
                                 </p>
                                 <div className="flex gap-1.5">
                                    {q.tags.map(t => <span key={t} className="text-[9px] font-black px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded uppercase">#{t}</span>)}
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-6">
                              <span className="text-[10px] font-black px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg">{q.co}</span>
                           </td>
                           <td className="px-6 py-6">
                              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ${bConfig.bg} ${bConfig.color}`}>
                                 <span className="text-xs">{bConfig.icon}</span>
                                 <span className="text-[10px] font-black uppercase tracking-wider">{q.bloomLevel}</span>
                              </div>
                           </td>
                           <td className="px-6 py-6">
                              <div className="flex items-center gap-1">
                                 {[1, 2, 3].map(v => (
                                   <div key={v} className={`w-1.5 h-1.5 rounded-full ${
                                     q.difficulty === 'Easy' && v === 1 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                                     q.difficulty === 'Medium' && v <= 2 ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' :
                                     q.difficulty === 'Hard' && v <= 3 ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' :
                                     'bg-slate-200'
                                   }`} />
                                 ))}
                                 <span className="text-[10px] font-black text-slate-500 uppercase ml-2">{q.difficulty}</span>
                              </div>
                           </td>
                           <td className="px-6 py-6 text-center">
                              <span className="text-[10px] font-black text-slate-400 uppercase">Unit {q.unit}</span>
                           </td>
                           <td className="px-6 py-6">
                              <div className="text-center">
                                <span className={`text-xs font-black px-2.5 py-1 rounded-lg ${q.marks > 10 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'}`}>
                                  {q.marks}M
                                </span>
                              </div>
                           </td>
                           <td className="px-6 py-6">
                              <span className={`flex items-center gap-1.5 text-[10px] font-black uppercase ${
                                q.status === 'Active' ? 'text-emerald-500' : 
                                q.status === 'Draft' ? 'text-amber-500' : 
                                q.status === 'Review' ? 'text-blue-500' : 'text-slate-400'
                              }`}>
                                 <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                                   q.status === 'Active' ? 'bg-emerald-500' : 
                                   q.status === 'Draft' ? 'bg-amber-500' : 
                                   q.status === 'Review' ? 'bg-blue-500' : 'bg-slate-400'
                                 }`} />
                                 {q.status}
                              </span>
                           </td>
                           <td className="px-8 py-6 text-right">
                              <div className="flex items-center justify-end gap-1 opacity-0 group-hover/row:opacity-100 transition-all">
                                 <button title="Quick Preview" className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all"><Eye size={16} /></button>
                                 <button title="Edit Content" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><Edit2 size={16} /></button>
                                 <button title="Clone Question" className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><Copy size={16} /></button>
                                 <button title="Usage Data" className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"><BarChart2 size={16} /></button>
                                 <button title="Move to Archive" className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={16} /></button>
                              </div>
                           </td>
                        </tr>
                      );
                    })}
                 </tbody>
              </table>
           </div>

           {/* Table Footer */}
           <div className="px-10 py-6 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center z-10">
              <div className="flex items-center gap-6">
                 <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Showing 1-25 of {MOCK_QUESTIONS.length}</p>
                 <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Per page:</span>
                    <select className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-black outline-none focus:border-purple-500">
                       <option>25</option>
                       <option>50</option>
                       <option>100</option>
                    </select>
                 </div>
              </div>
              
              <div className="flex items-center gap-2">
                 <button className="p-2 rounded-xl text-slate-400 hover:bg-white hover:text-purple-600 transition-all border border-transparent hover:border-slate-200"><ChevronLeft size={20} /></button>
                 {[1, 2, 3, '...', 14].map((n, idx) => (
                   <button key={idx} className={`w-8 h-8 rounded-xl text-[10px] font-black transition-all ${n === 1 ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:bg-white hover:text-slate-900 border border-transparent hover:border-slate-200'}`}>
                     {n}
                   </button>
                 ))}
                 <button className="p-2 rounded-xl text-slate-400 hover:bg-white hover:text-purple-600 transition-all border border-transparent hover:border-slate-200"><ChevronRight size={20} /></button>
              </div>

              <div className="flex gap-2">
                 <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black text-slate-600 hover:bg-slate-50 transition-all">
                    <Download size={14} /> CSV
                 </button>
                 <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black text-slate-600 hover:bg-slate-50 transition-all">
                    <Plus size={14} /> Bulk Export
                 </button>
              </div>
           </div>
        </div>
      </div>

      {/* Add Question Modal (Blueprint) */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20 animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
             <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-600 rounded-2xl text-white shadow-lg"><Plus size={24} /></div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Create Academic Instrument</h3>
                    <p className="text-slate-500 text-sm mt-1">Define the cognitive statement and its regulatory metadata</p>
                  </div>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-2.5 hover:bg-rose-50 hover:text-rose-600 rounded-2xl transition-all text-slate-400">
                  <X size={24} />
                </button>
             </div>

             <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-10">
                {/* Question Statement Section */}
                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                     <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                        <MessageSquare size={16} className="text-purple-600" />
                        Question Statement
                     </h4>
                     <div className="flex items-center gap-3">
                        <button className="text-[10px] font-black text-purple-600 hover:bg-purple-50 px-3 py-1.5 rounded-lg border border-purple-100 transition-all">
                          ✨ AI IMPROVE
                        </button>
                        <span className="text-[10px] font-black text-slate-300 uppercase">0 / 5000 chars</span>
                     </div>
                   </div>
                   <div className="relative group">
                      <textarea 
                        className="w-full min-h-[160px] p-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] text-sm font-medium focus:ring-8 focus:ring-purple-600/5 focus:border-purple-400 focus:bg-white outline-none transition-all shadow-inner"
                        placeholder="Type your question statement here... Press '/' for AI assistance"
                      />
                      <div className="absolute bottom-4 right-6 flex items-center gap-3">
                         <button className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all"><TypeIcon size={18} /></button>
                         <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><ImageIcon size={18} /></button>
                         <button className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"><Calculator size={18} /></button>
                      </div>
                   </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   {/* Left Column Meta */}
                   <div className="space-y-6">
                      <div className="space-y-3">
                         <label className="text-xs font-black text-slate-800 uppercase tracking-widest">Course Outcome (CO) *</label>
                         <div className="relative">
                            <select className="w-full h-12 pl-4 pr-10 rounded-2xl border-2 border-slate-100 bg-white focus:border-purple-500 outline-none appearance-none font-bold text-sm text-slate-700 shadow-sm">
                               <option>CO1 | DBMS Architecture</option>
                               <option>CO2 | Data Models</option>
                               <option>CO3 | SQL Queries</option>
                               <option>CO4 | Database Tuning</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={18} />
                         </div>
                      </div>

                      <div className="space-y-3">
                         <label className="text-xs font-black text-slate-800 uppercase tracking-widest">Bloom's Taxonomy Level *</label>
                         <div className="grid grid-cols-3 gap-2">
                            {BLOOM_LEVELS.map(level => (
                              <button 
                                key={level} 
                                className={`py-3 rounded-xl border-2 text-[10px] font-black uppercase transition-all ${
                                  level === 'Understand' ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-lg shadow-purple-500/10' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                                }`}
                              >
                                {level}
                              </button>
                            ))}
                         </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-xs font-black text-slate-800 uppercase tracking-widest">Unit / Module *</label>
                        <div className="flex bg-slate-100 p-1.5 rounded-2xl border-2 border-slate-50 shadow-inner">
                           {[1, 2, 3, 4, 5].map(u => (
                             <button key={u} className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${u === 1 ? 'bg-white text-purple-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>U{u}</button>
                           ))}
                        </div>
                      </div>
                   </div>

                   {/* Right Column Meta */}
                   <div className="space-y-6">
                      <div className="space-y-3">
                         <label className="text-xs font-black text-slate-800 uppercase tracking-widest flex justify-between">
                            <span>Difficulty Level *</span>
                            <span className="text-blue-600 text-[10px] flex items-center gap-1"><Sparkles size={10} /> AI RECOMMENDS: MEDIUM</span>
                         </label>
                         <div className="flex gap-3">
                            {DIFFICULTY_LEVELS.map(d => (
                              <button 
                                key={d}
                                className={`flex-1 py-3.5 rounded-2xl border-2 flex items-center justify-center gap-2 transition-all ${
                                  d === 'Medium' ? 'border-amber-500 bg-amber-50 text-amber-700 shadow-lg shadow-amber-500/10' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                                }`}
                              >
                                 <div className={`w-2 h-2 rounded-full ${
                                   d === 'Easy' ? 'bg-emerald-500' : d === 'Medium' ? 'bg-amber-500' : 'bg-rose-500'
                                 }`} />
                                 <span className="text-[10px] font-black uppercase">{d}</span>
                              </button>
                            ))}
                         </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-xs font-black text-slate-800 uppercase tracking-widest">Marks Allocation *</label>
                        <div className="flex items-center bg-white border-2 border-slate-100 rounded-2xl p-1.5 shadow-sm">
                           <button className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all">
                              <ChevronDown size={24} />
                           </button>
                           <input type="number" defaultValue={5} className="flex-1 text-center text-2xl font-black text-slate-900 outline-none bg-transparent" />
                           <button className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all">
                              <ChevronUp size={24} />
                           </button>
                        </div>
                        <div className="flex gap-2">
                           {[2, 5, 10, 15].map(v => (
                             <button key={v} className="flex-1 py-1.5 bg-slate-50 rounded-lg text-[10px] font-black text-slate-500 hover:bg-slate-100">{v}M</button>
                           ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-xs font-black text-slate-800 uppercase tracking-widest">Organization Tags</label>
                        <div className="relative">
                           <input 
                            type="text" 
                            placeholder="Add tags... (e.g., conceptual, midterm)" 
                            className="w-full h-12 pl-10 pr-4 rounded-2xl border-2 border-slate-100 bg-white focus:border-purple-500 outline-none font-bold text-sm text-slate-700 shadow-sm placeholder:text-slate-300" 
                           />
                           <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {['database', 'theory'].map(t => (
                             <span key={t} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-black border border-indigo-100 flex items-center gap-1.5">
                               {t} <X size={10} className="cursor-pointer" />
                             </span>
                           ))}
                        </div>
                      </div>
                   </div>
                </div>

                {/* Answer Key Toggle-able Area */}
                <div className="bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 p-10 flex flex-col items-center text-center group hover:border-purple-300 hover:bg-purple-50/20 transition-all cursor-pointer">
                   <div className="p-4 bg-slate-50 rounded-[1.5rem] text-slate-300 mb-4 group-hover:bg-purple-100 group-hover:text-purple-600 transition-all">
                      <ShieldCheck size={32} />
                   </div>
                   <h5 className="font-black text-slate-900 tracking-tight">Enable Marking Scheme / Answer Key</h5>
                   <p className="text-xs text-slate-400 font-medium max-w-sm mt-1">Generate a digital answer key with AI-suggested model answers for automated grading assistants.</p>
                </div>
             </div>

             <div className="px-10 py-8 bg-white border-t border-slate-100 flex justify-between items-center shadow-[0_-8px_32px_-12px_rgba(0,0,0,0.05)]">
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="px-8 py-3.5 rounded-2xl text-slate-500 font-black text-sm hover:bg-slate-100 transition-all uppercase tracking-widest"
                >
                  Cancel
                </button>
                <div className="flex gap-4">
                   <button className="px-8 py-3.5 border-2 border-purple-200 text-purple-600 rounded-2xl font-black text-sm hover:bg-purple-50 transition-all uppercase tracking-widest">
                     Save as Draft
                   </button>
                   <button 
                    onClick={() => {
                      setIsAiProcessing(true);
                      setTimeout(() => {
                        setIsAiProcessing(false);
                        setShowAddModal(false);
                      }, 2000);
                    }}
                    disabled={isAiProcessing}
                    className="flex items-center gap-3 px-10 py-3.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-800 text-white rounded-2xl font-black text-sm shadow-2xl shadow-indigo-600/30 hover:-translate-y-1 active:scale-95 transition-all disabled:opacity-50"
                   >
                     {isAiProcessing ? <Loader2 className="animate-spin" size={20} /> : <Zap size={20} />}
                     Finalize & Publish
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Floating Action Bar (Bulk Actions) */}
      {selectedQuestions.length > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[50] flex items-center gap-6 px-8 py-4 bg-slate-900 text-white rounded-[2rem] shadow-2xl animate-in slide-in-from-bottom-10 duration-500 border border-white/10">
           <div className="flex items-center gap-4 border-r border-white/10 pr-6 mr-2">
              <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-black text-sm">{selectedQuestions.length}</div>
              <div className="flex flex-col">
                <span className="text-xs font-black uppercase tracking-widest">Selected</span>
                <button onClick={() => setSelectedQuestions([])} className="text-[10px] font-bold text-slate-400 hover:text-white transition-colors text-left">Deselect all</button>
              </div>
           </div>
           
           <div className="flex gap-2">
              <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-xl text-[11px] font-black uppercase transition-all"><Edit2 size={14} /> Batch Edit</button>
              <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-xl text-[11px] font-black uppercase transition-all"><Clock size={14} /> Move Unit</button>
              <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-xl text-[11px] font-black uppercase transition-all"><FileText size={14} /> Export</button>
              <button className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 rounded-xl text-[11px] font-black uppercase transition-all"><Trash2 size={14} /> Delete</button>
           </div>
        </div>
      )}
    </div>
  );
};
