
import React, { useEffect, useState, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  BookOpen, 
  Building2, 
  ArrowUpRight,
  BrainCircuit,
  RefreshCw,
  Plus,
  FileText,
  GraduationCap,
  Layers,
  FileCheck,
  Zap,
  MoreVertical,
  Search,
  Filter,
  Download,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { getAcademicInsights } from '../services/gemini';
import { DashboardMetric, QuestionPaperRow } from '../types';

interface DashboardProps {
  onAddCourse: () => void;
  onGeneratePaper: () => void;
}

const stats: DashboardMetric[] = [
  { label: 'Total Programs', value: 24, change: '+3', trend: 'up', icon: GraduationCap, color: 'blue', meta: 'Last term: 21' },
  { label: 'Active Branches', value: 68, change: '+8%', trend: 'up', icon: Layers, color: 'emerald', meta: '8 Engineering' },
  { label: 'Regulations', value: 12, change: '2 pending', trend: 'neutral', icon: FileCheck, color: 'amber', meta: 'R24 active' },
  { label: 'Courses', value: 342, change: '+12', trend: 'up', icon: BookOpen, color: 'violet', meta: '240 Theory' },
  { label: 'Faculty', value: 156, change: '-2%', trend: 'down', icon: Users, color: 'rose', meta: 'Top dept: CSE' },
  { label: 'Question Papers', value: '1,247', change: '+24%', trend: 'up', icon: FileText, color: 'cyan', meta: '98% Approved' },
];

const mockPapers: QuestionPaperRow[] = [
  { id: '1', code: 'QP2024156', program: 'B.Tech', branch: 'CSE', course: 'Machine Learning', examType: 'Mid-Term', date: '3 days ago', status: 'Approved', createdBy: { name: 'Dr. Sarah', avatar: 'https://i.pravatar.cc/150?u=sarah' } },
  { id: '2', code: 'QP2024157', program: 'M.Tech', branch: 'VLSI', course: 'System Design', examType: 'End-Semester', date: '5 hours ago', status: 'Pending', createdBy: { name: 'Prof. Wilson', avatar: 'https://i.pravatar.cc/150?u=wilson' } },
  { id: '3', code: 'QP2024158', program: 'MBA', branch: 'Finance', course: 'Risk Analysis', examType: 'Mid-Term', date: '1 week ago', status: 'Rejected', createdBy: { name: 'Dr. Emily', avatar: 'https://i.pravatar.cc/150?u=emily' } },
  { id: '4', code: 'QP2024159', program: 'B.Tech', branch: 'ECE', course: 'Digital Signals', examType: 'Surprise Test', date: 'Today', status: 'Pending', createdBy: { name: 'Dr. James', avatar: 'https://i.pravatar.cc/150?u=james' } },
  { id: '5', code: 'QP2024160', program: 'Ph.D', branch: 'AI-DS', course: 'Neural Nets', examType: 'Assignment', date: '2 days ago', status: 'Approved', createdBy: { name: 'Dr. Miller', avatar: 'https://i.pravatar.cc/150?u=miller' } },
];

export const Dashboard: React.FC<DashboardProps> = ({ onAddCourse, onGeneratePaper }) => {
  const [insights, setInsights] = useState<string[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [activeChartTab, setActiveChartTab] = useState('distribution');

  const fetchInsights = async () => {
    setLoadingInsights(true);
    const result = await getAcademicInsights();
    setInsights(result);
    setLoadingInsights(false);
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="p-8 h-full overflow-y-auto custom-scrollbar bg-slate-50/50 relative">
      {/* Page Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div className="animate-fade-in">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            Command Center
            <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-widest">Admin 2.4</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">Institutional oversight & academic intelligence dashboard.</p>
        </div>
        <div className="flex items-center gap-3 animate-fade-in stagger-1">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase border border-emerald-100">
             <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
             System Live
          </div>
          <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
            <RefreshCw size={18} />
          </button>
          <button className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20">
            Export Report
          </button>
        </div>
      </div>

      {/* Hero Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
        {stats.map((stat, i) => (
          <div key={i} className="glass group p-6 rounded-[2rem] hover-lift hover:shadow-2xl hover:shadow-blue-600/10 transition-all animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex justify-between items-start mb-6">
              <div className={`p-3 rounded-2xl bg-${stat.color}-500/10 text-${stat.color}-600`}>
                <stat.icon size={22} />
              </div>
              <div className={`flex items-center gap-1 text-[10px] font-black ${
                stat.trend === 'up' ? 'text-emerald-500' : stat.trend === 'down' ? 'text-rose-500' : 'text-amber-500'
              }`}>
                {stat.change}
                {stat.trend === 'up' && <TrendingUp size={12} />}
                {stat.trend === 'down' && <TrendingDown size={12} />}
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter">{stat.value}</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100/50">
               <p className="text-[10px] text-slate-500 font-medium italic">{stat.meta}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Left Analysis Cluster */}
        <div className="lg:col-span-8 space-y-8">
           <div className="glass rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/40">
              <div className="flex justify-between items-center mb-8">
                 <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">Course Distribution Analysis</h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Cross-Departmental Metrics</p>
                 </div>
                 <div className="flex bg-slate-100 p-1 rounded-xl">
                    {['2D', '3D', 'Heat'].map(tab => (
                       <button 
                        key={tab}
                        onClick={() => setActiveChartTab(tab)}
                        className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                          activeChartTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                        }`}
                       >
                         {tab}
                       </button>
                    ))}
                 </div>
              </div>
              
              {/* Custom SVG Bar Chart Simulation */}
              <div className="h-72 flex items-end justify-between gap-4 px-4 pb-2">
                 {[45, 78, 56, 92, 63, 85, 42, 67, 88].map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center group relative">
                       <div 
                        className="w-full bg-gradient-to-t from-blue-600 to-cyan-400 rounded-t-xl transition-all duration-1000 ease-out hover:scale-x-110 shadow-lg shadow-blue-600/10 cursor-pointer"
                        style={{ height: `${val}%`, animation: `grow ${0.5 + i*0.1}s forwards` }}
                       >
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                             {val}
                          </div>
                       </div>
                       <span className="text-[9px] font-black text-slate-400 mt-4 uppercase tracking-tighter">
                          {['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AI', 'DS', 'CS'][i]}
                       </span>
                    </div>
                 ))}
              </div>
              <style>{`@keyframes grow { from { height: 0; } }`}</style>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass rounded-[2.5rem] p-8">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-base font-black text-slate-900 tracking-tight">Bloom's Taxonomy</h3>
                   <button className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest">Full Audit</button>
                </div>
                <div className="flex items-center gap-8">
                   {/* Simplified CSS Donut */}
                   <div className="relative w-32 h-32 flex-shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                        <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="12" fill="transparent" 
                          className="text-blue-600"
                          strokeDasharray="339"
                          strokeDashoffset="120"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-xl font-black text-slate-900">65%</span>
                         <span className="text-[8px] font-bold text-slate-400 uppercase">Balanced</span>
                      </div>
                   </div>
                   <div className="flex-1 space-y-3">
                      {[
                        { label: 'Create', color: 'bg-rose-500', pct: 15 },
                        { label: 'Apply', color: 'bg-emerald-500', pct: 35 },
                        { label: 'Recall', color: 'bg-amber-500', pct: 50 },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                              <span className="text-[10px] font-bold text-slate-500 uppercase">{item.label}</span>
                           </div>
                           <span className="text-[10px] font-black text-slate-900">{item.pct}%</span>
                        </div>
                      ))}
                   </div>
                </div>
              </div>

              <div className="glass rounded-[2.5rem] p-8 flex flex-col justify-between">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-base font-black text-slate-900 tracking-tight">Question Paper Trends</h3>
                   <div className="p-1 bg-slate-100 rounded-lg flex gap-1">
                      <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                      <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                   </div>
                </div>
                <div className="h-24 flex items-end gap-1">
                   {Array.from({length: 24}).map((_, i) => (
                      <div 
                        key={i} 
                        className={`flex-1 rounded-t-sm transition-all duration-500 ${i % 2 === 0 ? 'bg-indigo-600' : 'bg-slate-200'}`}
                        style={{ height: `${20 + Math.random() * 80}%` }}
                      ></div>
                   ))}
                </div>
                <div className="mt-4 flex justify-between text-[8px] font-black text-slate-400 uppercase tracking-widest">
                   <span>JAN</span>
                   <span>JUN</span>
                   <span>DEC</span>
                </div>
              </div>
           </div>
        </div>

        {/* Right Insights Sidebar */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
              <BrainCircuit className="absolute top-[-20px] right-[-20px] text-white/5 w-40 h-40 rotate-12 group-hover:rotate-45 transition-transform duration-700" />
              <div className="relative z-10">
                 <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-3">
                       <Zap className="text-blue-400" size={24} />
                       <h3 className="text-lg font-black tracking-tight">AI Leadership Insights</h3>
                    </div>
                    <button 
                      onClick={fetchInsights}
                      className={`p-2 hover:bg-white/10 rounded-xl transition-all ${loadingInsights ? 'animate-spin' : ''}`}
                    >
                      <RefreshCw size={18} />
                    </button>
                 </div>
                 
                 <div className="space-y-6">
                    {loadingInsights ? (
                       [1,2,3].map(i => <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse"></div>)
                    ) : (
                       insights.map((insight, idx) => (
                          <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-default">
                             <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600/30 flex items-center justify-center text-blue-400 text-xs font-black">{idx + 1}</div>
                             <p className="text-[11px] leading-relaxed text-slate-300 font-medium">{insight}</p>
                          </div>
                       ))
                    )}
                 </div>
                 
                 <button className="w-full mt-8 py-3 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20 active:scale-95">
                    Generate Strategic Audit
                 </button>
              </div>
           </div>

           <div className="glass rounded-[2.5rem] p-8 overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-base font-black text-slate-900 tracking-tight">Recent Activity</h3>
                 <button className="text-[10px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest">View History</button>
              </div>
              <div className="space-y-6 relative">
                 <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-100"></div>
                 {[
                   { user: 'Dr. Sarah', action: 'Approved QP2024156', time: '2m ago', color: 'bg-blue-600' },
                   { user: 'System', action: 'New course synced', time: '5m ago', color: 'bg-emerald-500' },
                   { user: 'Controller', action: 'Alert: Approval Delay', time: '12m ago', color: 'bg-amber-500' },
                 ].map((act, i) => (
                    <div key={i} className="relative pl-10 flex flex-col group">
                       <div className={`absolute left-0 top-1 w-8 h-8 rounded-xl ${act.color} ring-4 ring-white flex items-center justify-center group-hover:scale-110 transition-all`}>
                          <CheckCircle2 size={14} className="text-white" />
                       </div>
                       <span className="text-[11px] font-bold text-slate-800">{act.user} <span className="text-slate-500 font-medium">{act.action}</span></span>
                       <span className="text-[9px] text-slate-400 font-black uppercase mt-1">{act.time}</span>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {/* Recent Question Papers Premium Table */}
      <div className="glass rounded-[2.5rem] shadow-2xl shadow-slate-200/40 overflow-hidden mb-20 animate-fade-in stagger-2">
        <div className="px-10 py-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Recent Question Papers</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Audit Trail & Status Monitor</p>
           </div>
           <div className="flex items-center gap-3">
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                 <input type="text" placeholder="Filter code..." className="pl-9 pr-4 py-2 bg-slate-100/50 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-500 w-48" />
              </div>
              <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-all shadow-sm">
                 <Filter size={18} />
              </button>
              <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-all shadow-sm">
                 <Download size={18} />
              </button>
           </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
           <table className="w-full text-left min-w-[1000px]">
              <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100">
                 <tr>
                    <th className="px-10 py-5 w-12"><input type="checkbox" className="rounded" /></th>
                    <th className="px-6 py-5">QP Code</th>
                    <th className="px-6 py-5">Context</th>
                    <th className="px-6 py-5">Exam Type</th>
                    <th className="px-6 py-5">Created By</th>
                    <th className="px-6 py-5">Date</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-10 py-5 text-right">Actions</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                 {mockPapers.map((paper) => (
                    <tr key={paper.id} className="hover:bg-blue-50/30 transition-all group">
                       <td className="px-10 py-5"><input type="checkbox" className="rounded border-slate-300" /></td>
                       <td className="px-6 py-5">
                          <span className="mono text-xs font-bold bg-slate-100 px-2.5 py-1 rounded-lg text-slate-700 group-hover:bg-white transition-all">{paper.code}</span>
                       </td>
                       <td className="px-6 py-5">
                          <div className="flex flex-col">
                             <span className="text-xs font-bold text-slate-900">{paper.course}</span>
                             <div className="flex gap-1.5 mt-1">
                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded">{paper.program}</span>
                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-indigo-100 text-indigo-600 rounded">{paper.branch}</span>
                             </div>
                          </div>
                       </td>
                       <td className="px-6 py-5">
                          <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border ${
                            paper.examType === 'Mid-Term' ? 'border-blue-200 bg-blue-50 text-blue-600' :
                            paper.examType === 'End-Semester' ? 'border-purple-200 bg-purple-50 text-purple-600' : 'border-amber-200 bg-amber-50 text-amber-600'
                          }`}>
                            {paper.examType}
                          </span>
                       </td>
                       <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                             <img src={paper.createdBy.avatar} className="w-8 h-8 rounded-full border-2 border-white shadow-sm" alt="" />
                             <span className="text-xs font-bold text-slate-700">{paper.createdBy.name}</span>
                          </div>
                       </td>
                       <td className="px-6 py-5 text-xs text-slate-500 font-medium">{paper.date}</td>
                       <td className="px-6 py-5">
                          <span className={`flex items-center gap-1.5 text-[10px] font-black uppercase ${
                            paper.status === 'Approved' ? 'text-emerald-500' : 
                            paper.status === 'Pending' ? 'text-amber-500' : 'text-rose-500'
                          }`}>
                             <div className={`w-1.5 h-1.5 rounded-full ${
                               paper.status === 'Approved' ? 'bg-emerald-500' : 
                               paper.status === 'Pending' ? 'bg-amber-500' : 'bg-rose-500'
                             }`}></div>
                             {paper.status}
                          </span>
                       </td>
                       <td className="px-10 py-5 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                             <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all"><Eye size={16} /></button>
                             <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all"><Edit2 size={16} /></button>
                             <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition-all"><Trash2 size={16} /></button>
                          </div>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
        <div className="px-10 py-6 border-t border-slate-100 flex justify-between items-center text-xs font-bold text-slate-400">
           <span>Showing 1-5 of 1,247 results</span>
           <div className="flex gap-2">
              <button className="px-4 py-2 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all text-slate-600">Previous</button>
              <button className="px-4 py-2 bg-slate-900 text-white rounded-xl shadow-lg shadow-slate-900/10">Next</button>
           </div>
        </div>
      </div>

      {/* Floating Action Button Stack */}
      <div className="fixed bottom-10 right-10 flex flex-col items-end gap-4 z-50">
         <div className="flex flex-col gap-3 group">
            <button 
              onClick={onGeneratePaper}
              className="flex items-center gap-3 px-6 py-3 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-2xl translate-y-20 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hover:bg-indigo-700 active:scale-95"
            >
               <FileText size={18} />
               Build Paper
            </button>
            <button 
              onClick={onAddCourse}
              className="flex items-center gap-3 px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-2xl translate-y-20 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 hover:bg-emerald-700 active:scale-95"
            >
               <Plus size={18} />
               Add Course
            </button>
         </div>
         <button 
          onClick={onGeneratePaper}
          className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-[0_20px_50px_rgba(30,64,175,0.4)] hover:scale-110 active:scale-90 transition-all duration-300 pulse-blue group relative"
         >
            <Zap size={28} className="group-hover:rotate-12 transition-transform" />
            
            {/* Tooltip on hover */}
            <div className="absolute right-20 top-1/2 -translate-y-1/2 px-4 py-2 glass whitespace-nowrap rounded-xl text-xs font-black text-slate-900 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-2xl">
              Quick Generate QP
            </div>
         </button>
      </div>
    </div>
  );
};
