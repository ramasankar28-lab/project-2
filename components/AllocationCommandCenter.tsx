
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  Eye, 
  Edit2, 
  Trash2, 
  RefreshCw, 
  MoreVertical, 
  ChevronDown, 
  Calendar, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  UserPlus, 
  LayoutGrid, 
  Table as TableIcon, 
  FileSpreadsheet, 
  History, 
  Settings, 
  Command, 
  ArrowRight,
  User as UserIcon,
  BookOpen,
  GraduationCap,
  FlaskConical,
  Briefcase,
  Layers,
  Sparkles,
  MoreHorizontal,
  X,
  ShieldCheck,
  BarChart3,
  ExternalLink,
  Users,
  ChevronLeft
} from 'lucide-react';
import { FacultyAllocation, AllocationStatus } from '../types';
import { BulkImportWizard } from './BulkImportWizard';

const MOCK_ALLOCATIONS: FacultyAllocation[] = [
  {
    id: 'alc_1',
    faculty: { id: 'f_1', name: 'Dr. Rajesh Kumar', avatar: 'https://i.pravatar.cc/150?u=rajesh', dept: 'CSE', employeeId: 'CSE-2045' },
    course: { id: 'c_1', code: 'CS3401', name: 'Database Management Systems', type: 'Theory', credits: '3-0-0-3', electiveType: 'Core' },
    academic: { year: 'II Year', semester: 'Odd', academicYear: '2024-25' },
    workload: { current: 12, max: 18 },
    status: 'Active',
    conflicts: []
  },
  {
    id: 'alc_2',
    faculty: { id: 'f_2', name: 'Prof. Sarah Wilson', avatar: 'https://i.pravatar.cc/150?u=sarah', dept: 'CSE', employeeId: 'CSE-1022' },
    course: { id: 'c_2', code: 'CS4202', name: 'Machine Learning Lab', type: 'Lab', credits: '0-0-4-2', electiveType: 'Professional Elective' },
    academic: { year: 'IV Year', semester: 'Odd', academicYear: '2024-25' },
    workload: { current: 19, max: 18 },
    status: 'Conflict',
    conflicts: ['Workload Exceeded']
  },
  {
    id: 'alc_3',
    faculty: { id: 'f_3', name: 'Dr. Emily Chen', avatar: 'https://i.pravatar.cc/150?u=emily', dept: 'ECE', employeeId: 'ECE-3101' },
    course: { id: 'c_3', code: 'EC2201', name: 'Digital Signal Processing', type: 'Theory', credits: '3-1-0-4', electiveType: 'Core' },
    academic: { year: 'III Year', semester: 'Even', academicYear: '2024-25' },
    workload: { current: 14, max: 18 },
    status: 'Pending',
    conflicts: []
  },
  {
    id: 'alc_4',
    faculty: { id: 'f_4', name: 'Prof. David Miller', avatar: 'https://i.pravatar.cc/150?u=david', dept: 'MECH', employeeId: 'ME-094' },
    course: { id: 'c_4', code: 'ME5501', name: 'Thermal Engineering', type: 'Theory + Lab', credits: '3-0-2-4', electiveType: 'Core' },
    academic: { year: 'III Year', semester: 'Odd', academicYear: '2024-25' },
    workload: { current: 8, max: 18 },
    status: 'Approved',
    conflicts: []
  }
];

export const AllocationCommandCenter: React.FC = () => {
  const [allocations, setAllocations] = useState<FacultyAllocation[]>(MOCK_ALLOCATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);

  const stats = useMemo(() => ({
    total: allocations.length,
    active: allocations.filter(a => a.status === 'Active' || a.status === 'Approved').length,
    pending: allocations.filter(a => a.status === 'Pending').length,
    conflicts: allocations.filter(a => a.status === 'Conflict').length,
  }), [allocations]);

  const toggleSelection = (id: string) => {
    setSelectedRows(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const getStatusStyle = (status: AllocationStatus) => {
    switch (status) {
      case 'Active': return 'bg-emerald-50 text-emerald-600 border-emerald-100 pulse-green';
      case 'Approved': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Pending': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Conflict': return 'bg-rose-50 text-rose-600 border-rose-100 animate-pulse';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] animate-fade-in relative">
      {showImport && (
        <BulkImportWizard entity="Faculty" onClose={() => setShowImport(false)} />
      )}

      {/* Supreme Header */}
      <header className="h-20 glass sticky top-0 z-[60] px-8 flex items-center justify-between border-b border-slate-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Faculty Allocation</h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Resource Command Center</p>
          </div>
        </div>

        {/* Omnisearch Intelligence Hub */}
        <div className="flex-1 max-w-2xl mx-12">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search faculty, courses, or type '@' for smart filters..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-16 py-3 bg-slate-100/50 border border-slate-200 rounded-[1.25rem] text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:border-blue-500 focus:bg-white transition-all shadow-inner"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-black text-slate-400">
              <Command size={10} /> K
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
            <Calendar size={16} className="text-blue-600" />
            <span className="text-xs font-black text-slate-700">2024-25</span>
            <ChevronDown size={14} className="text-slate-400" />
          </div>
          <button className="p-3 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-600/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group">
            <Plus size={20} className="group-hover:rotate-90 transition-transform" />
            <span className="text-xs font-black">Add Mapping</span>
          </button>
        </div>
      </header>

      {/* Intelligent Filter Panel */}
      <div className="px-8 py-4 bg-white/50 border-b border-slate-100 backdrop-blur-xl flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {[
            { id: 'program', label: 'All Programs', count: 8, icon: GraduationCap },
            { id: 'branch', label: 'All Branches', count: 24, icon: Layers },
            { id: 'regulation', label: 'R22', count: null, icon: History },
            { id: 'year', label: 'All Years', count: 4, icon: Calendar },
            { id: 'type', label: 'All Types', count: 3, icon: BookOpen },
          ].map(f => (
            <button 
              key={f.id}
              onClick={() => setActiveFilter(activeFilter === f.id ? null : f.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
                activeFilter === f.id 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20' 
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
              }`}
            >
              <f.icon size={16} />
              <span className="text-xs font-black uppercase tracking-wider">{f.label}</span>
              {f.count && <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${activeFilter === f.id ? 'bg-white/20' : 'bg-slate-100'}`}>{f.count}</span>}
              <ChevronDown size={14} className="opacity-50" />
            </button>
          ))}
          
          <div className="ml-auto flex items-center gap-3">
             <div className="flex bg-slate-100 p-1 rounded-xl">
               <button className="p-2 bg-white text-blue-600 rounded-lg shadow-sm"><TableIcon size={16} /></button>
               <button className="p-2 text-slate-400 hover:text-slate-600"><LayoutGrid size={16} /></button>
             </div>
             <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-all shadow-sm">
               <RefreshCw size={18} />
             </button>
          </div>
        </div>

        {/* Active Chips & Counter */}
        <div className="flex items-center justify-between">
           <div className="flex gap-2 items-center">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Active Filters:</span>
             <div className="flex gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-black border border-blue-100">
                  PROGRAM: B.TECH <X size={10} className="cursor-pointer" onClick={() => {}} />
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-black border border-amber-100">
                  SEM: ODD <X size={10} className="cursor-pointer" onClick={() => {}} />
                </div>
                <button className="text-[10px] font-black text-blue-600 hover:underline">Clear all</button>
             </div>
           </div>
           <div className="flex gap-6 items-center">
              <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest">
                 <span className="flex items-center gap-1.5 text-emerald-600"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {stats.active} Active</span>
                 <span className="flex items-center gap-1.5 text-amber-600"><div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> {stats.pending} Pending</span>
                 <span className="flex items-center gap-1.5 text-rose-600"><div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" /> {stats.conflicts} Conflicts</span>
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Showing {stats.total} Mappings</span>
           </div>
        </div>
      </div>

      {/* Master Data Table */}
      <div className="flex-1 overflow-hidden flex flex-col p-8 pt-4">
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl shadow-slate-200/40 overflow-hidden flex flex-col relative group">
           <div className="overflow-x-auto custom-scrollbar flex-1">
              <table className="w-full text-left min-w-[1400px]">
                 <thead className="bg-slate-50/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-100">
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
                       <th className="px-8 py-5 w-12 text-center"><input type="checkbox" className="rounded-lg border-slate-300" /></th>
                       <th className="px-6 py-5 w-16">#</th>
                       <th className="px-6 py-5">Faculty Member</th>
                       <th className="px-6 py-5">Course</th>
                       <th className="px-6 py-5">Academic Detail</th>
                       <th className="px-6 py-5">Type</th>
                       <th className="px-6 py-5">Status</th>
                       <th className="px-6 py-5">Workload Balance</th>
                       <th className="px-8 py-5 text-right w-40 sticky right-0 bg-slate-50/80 backdrop-blur-md border-l border-slate-100">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {allocations.map((alc, i) => (
                       <tr key={alc.id} className={`hover:bg-blue-50/30 transition-all group/row cursor-default ${alc.status === 'Conflict' ? 'bg-rose-50/20' : ''}`}>
                          <td className="px-8 py-6 text-center">
                             <input 
                              type="checkbox" 
                              checked={selectedRows.includes(alc.id)}
                              onChange={() => toggleSelection(alc.id)}
                              className="rounded-lg border-slate-300" 
                             />
                          </td>
                          <td className="px-6 py-6 mono text-[11px] font-bold text-slate-400">{i + 1}</td>
                          <td className="px-6 py-6 min-w-[240px]">
                             <div className="flex items-center gap-4">
                                <div className="relative group/avatar cursor-pointer">
                                   <img src={alc.faculty.avatar} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-sm transition-transform group-hover/avatar:scale-110" alt="" />
                                   <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${alc.status === 'Conflict' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                                </div>
                                <div>
                                   <p className="text-sm font-black text-slate-900 leading-none">{alc.faculty.name}</p>
                                   <div className="flex items-center gap-2 mt-1.5">
                                      <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-md">{alc.faculty.dept}</span>
                                      <span className="text-[10px] font-bold text-slate-400">{alc.faculty.employeeId}</span>
                                   </div>
                                </div>
                             </div>
                          </td>
                          <td className="px-6 py-6">
                             <div className="flex flex-col gap-1.5">
                                <div className="flex items-center gap-2">
                                   <span className="mono text-[11px] font-black bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{alc.course.code}</span>
                                   <p className="text-sm font-bold text-slate-800 line-clamp-1">{alc.course.name}</p>
                                </div>
                                <div className="flex gap-1.5">
                                   <span className="text-[9px] font-black uppercase text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">{alc.course.credits} Credits</span>
                                   <span className="text-[9px] font-black uppercase text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">{alc.course.electiveType}</span>
                                </div>
                             </div>
                          </td>
                          <td className="px-6 py-6">
                             <div className="flex flex-col">
                                <span className="text-xs font-black text-slate-900">{alc.academic.year}</span>
                                <div className="flex items-center gap-1.5 mt-1">
                                   <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${alc.academic.semester === 'Odd' ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-600'}`}>
                                      {alc.academic.semester}
                                   </span>
                                   <span className="text-[10px] font-bold text-slate-400">{alc.academic.academicYear}</span>
                                </div>
                             </div>
                          </td>
                          <td className="px-6 py-6">
                             <div className="flex items-center gap-2">
                                {alc.course.type.includes('Theory') ? <BookOpen size={14} className="text-blue-500" /> : <FlaskConical size={14} className="text-teal-500" />}
                                <span className="text-xs font-bold text-slate-700">{alc.course.type}</span>
                             </div>
                          </td>
                          <td className="px-6 py-6">
                             <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-wider ${getStatusStyle(alc.status)}`}>
                                {alc.status === 'Conflict' && <AlertTriangle size={12} />}
                                {alc.status === 'Approved' && <CheckCircle2 size={12} />}
                                {alc.status}
                             </div>
                          </td>
                          <td className="px-6 py-6">
                             <div className="flex flex-col gap-2 min-w-[120px]">
                                <div className="flex justify-between text-[10px] font-black uppercase">
                                   <span className={alc.workload.current > alc.workload.max ? 'text-rose-600' : 'text-slate-400'}>
                                      {alc.workload.current} / {alc.workload.max} hrs
                                   </span>
                                   <span className="text-slate-400">{Math.round((alc.workload.current / alc.workload.max) * 100)}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                                   <div 
                                      className={`h-full transition-all duration-1000 ${
                                         alc.workload.current > alc.workload.max ? 'bg-rose-500' : 
                                         alc.workload.current > alc.workload.max * 0.8 ? 'bg-amber-500' : 'bg-emerald-500'
                                      }`}
                                      style={{ width: `${Math.min(100, (alc.workload.current / alc.workload.max) * 100)}%` }}
                                   />
                                </div>
                             </div>
                          </td>
                          <td className="px-8 py-6 text-right sticky right-0 bg-white/80 group-hover/row:bg-blue-50/80 backdrop-blur-md border-l border-slate-100">
                             <div className="flex items-center justify-end gap-1 opacity-0 group-hover/row:opacity-100 transition-all">
                                <button title="View Details" className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-xl transition-all"><Eye size={18} /></button>
                                <button title="Edit Mapping" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all"><Edit2 size={18} /></button>
                                <button title="Reassign" className="p-2 text-slate-400 hover:text-amber-600 hover:bg-white rounded-xl transition-all"><RefreshCw size={18} /></button>
                                <button title="Delete" className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl transition-all"><Trash2 size={18} /></button>
                             </div>
                             <div className="group-hover/row:hidden">
                                <button className="p-2 text-slate-300 hover:text-slate-600"><MoreHorizontal size={18} /></button>
                             </div>
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>

           {/* Table Footer */}
           <div className="px-10 py-6 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center z-10">
              <div className="flex items-center gap-6">
                 <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Showing 1-50 of 1,248 mappings</p>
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
                 <button className="p-2 rounded-xl text-slate-400 hover:bg-white hover:text-blue-600 transition-all border border-transparent hover:border-slate-200" disabled><ChevronLeft size={20} /></button>
                 {[1, 2, 3, '...', 25].map((n, idx) => (
                   <button key={idx} className={`w-8 h-8 rounded-xl text-[10px] font-black transition-all ${n === 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-400 hover:bg-white hover:text-slate-900 border border-transparent hover:border-slate-200'}`}>
                     {n}
                   </button>
                 ))}
                 <button className="p-2 rounded-xl text-slate-400 hover:bg-white hover:text-blue-600 transition-all border border-transparent hover:border-slate-200"><ArrowRight size={20} /></button>
              </div>

              <div className="flex gap-2">
                 <button 
                  onClick={() => setShowImport(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black text-slate-600 hover:bg-slate-50 transition-all"
                 >
                    <FileSpreadsheet size={14} /> EXCEL
                 </button>
                 <button className="p-2 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-all">
                    <Settings size={18} />
                 </button>
              </div>
           </div>
        </div>
      </div>

      {/* Floating Action Bar for Selection */}
      {selectedRows.length > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-8 px-10 py-5 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl animate-in slide-in-from-bottom-10 border border-white/10">
           <div className="flex items-center gap-4 pr-8 border-r border-white/10">
              <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-xl font-black">{selectedRows.length}</div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest">Mappings Selected</p>
                <button onClick={() => setSelectedRows([])} className="text-[10px] font-bold text-slate-400 hover:text-white transition-colors">Deselect all</button>
              </div>
           </div>
           <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-5 py-3 hover:bg-white/10 rounded-2xl text-xs font-black uppercase tracking-widest transition-all"><RefreshCw size={16} /> Reassign</button>
              <button className="flex items-center gap-2 px-5 py-3 hover:bg-white/10 rounded-2xl text-xs font-black uppercase tracking-widest transition-all"><CheckCircle2 size={16} /> Bulk Approve</button>
              <button className="flex items-center gap-2 px-5 py-3 bg-rose-600 hover:bg-rose-700 rounded-2xl text-xs font-black uppercase tracking-widest transition-all"><Trash2 size={16} /> Delete</button>
           </div>
           <button onClick={() => setSelectedRows([])} className="p-2 hover:bg-white/10 rounded-xl"><X size={20} /></button>
        </div>
      )}

      {/* Primary Floating Action Hub */}
      <div className="fixed bottom-10 right-10 flex flex-col items-end gap-4 z-[90]">
         <div className="group flex flex-col gap-3">
            <button 
              onClick={() => setShowImport(true)}
              className="flex items-center gap-3 px-6 py-3.5 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-2xl translate-y-20 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hover:bg-emerald-700 active:scale-95"
            >
               <FileSpreadsheet size={18} /> Import Mapping
            </button>
            <button className="flex items-center gap-3 px-6 py-3.5 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-2xl translate-y-20 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 hover:bg-indigo-700 active:scale-95">
               <BarChart3 size={18} /> View Analytics
            </button>
            <button className="w-16 h-16 bg-blue-600 text-white rounded-[2rem] shadow-[0_20px_50px_rgba(30,64,175,0.4)] flex items-center justify-center hover:scale-110 active:scale-90 transition-all duration-300 pulse-blue group relative">
               <Zap size={28} className="group-hover:rotate-12 transition-transform" />
               <div className="absolute right-20 top-1/2 -translate-y-1/2 px-4 py-2 glass whitespace-nowrap rounded-xl text-xs font-black text-slate-900 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-2xl">
                 Quick Add Mapping
               </div>
            </button>
         </div>
      </div>
    </div>
  );
};
