
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  X, 
  UploadCloud, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  ChevronLeft, 
  HelpCircle, 
  Download, 
  BrainCircuit, 
  Sparkles, 
  Trash2, 
  Edit3, 
  Zap, 
  BarChart3, 
  Clock, 
  Mail,
  Loader2,
  Table as TableIcon,
  Search,
  Filter,
  Check,
  MoreVertical,
  ArrowRight
} from 'lucide-react';
import { ImportEntity, ValidationIssue, ImportPreviewRow, ColumnMapping } from '../types';

interface BulkImportWizardProps {
  entity: ImportEntity;
  onClose: () => void;
}

const STEPS = [
  { id: 'prepare', label: 'Prepare', icon: FileSpreadsheet, color: 'from-sky-600 to-blue-500' },
  { id: 'validate', label: 'Validate', icon: Search, color: 'from-amber-600 to-orange-500' },
  { id: 'import', label: 'Import', icon: Zap, color: 'from-emerald-600 to-green-500' },
  { id: 'done', label: 'Done', icon: CheckCircle2, color: 'from-indigo-600 to-purple-500' }
];

const MOCK_MAPPING: ColumnMapping[] = [
  { fileColumn: 'Full Name', systemField: 'name', confidence: 100 },
  { fileColumn: 'Emp ID', systemField: 'employeeId', confidence: 95 },
  { fileColumn: 'Dept Name', systemField: 'department', confidence: 92 },
  { fileColumn: 'Mail Address', systemField: 'email', confidence: 88 },
];

const MOCK_PREVIEW_DATA: ImportPreviewRow[] = [
  { 
    row: 1, 
    status: 'valid', 
    data: { name: 'Dr. Rajesh Kumar', employeeId: 'CSE-2045', department: 'CSE', email: 'rajesh.k@websaga.edu' }, 
    issues: [] 
  },
  { 
    row: 2, 
    status: 'error', 
    data: { name: 'Sarah W.', employeeId: 'CSE-1022', department: 'CSE', email: 'sarah.w' }, 
    issues: [
      { row: 2, field: 'email', severity: 'error', message: 'Invalid email format', suggestedValue: 'sarah.w@websaga.edu' }
    ] 
  },
  { 
    row: 3, 
    status: 'warning', 
    data: { name: 'Emily Chen', employeeId: 'ECE-3101', department: 'Electronics', email: 'emily.c@websaga.edu' }, 
    issues: [
      { row: 3, field: 'department', severity: 'warning', message: 'Department "Electronics" not found. Auto-map to "ECE"?' }
    ] 
  },
  { 
    row: 4, 
    status: 'valid', 
    data: { name: 'Prof. David Miller', employeeId: 'ME-094', department: 'MECH', email: 'david.m@websaga.edu' }, 
    issues: [] 
  },
];

export const BulkImportWizard: React.FC<BulkImportWizardProps> = ({ entity, onClose }) => {
  const [step, setStep] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewRows, setPreviewRows] = useState<ImportPreviewRow[]>(MOCK_PREVIEW_DATA);
  const [importProgress, setImportProgress] = useState(0);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setIsUploading(true);
      let p = 0;
      const interval = setInterval(() => {
        p += 20;
        setUploadProgress(p);
        if (p >= 100) {
          clearInterval(interval);
          setIsUploading(false);
        }
      }, 300);
    }
  };

  const startValidation = () => {
    setStep(1);
    setIsProcessing(true);
    setTimeout(() => setIsProcessing(false), 2000);
  };

  const startImport = () => {
    setStep(2);
    let p = 0;
    const interval = setInterval(() => {
      p += 5;
      setImportProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        setStep(3);
      }
    }, 150);
  };

  const stats = useMemo(() => {
    const total = previewRows.length;
    const errors = previewRows.filter(r => r.status === 'error').length;
    const warnings = previewRows.filter(r => r.status === 'warning').length;
    const valid = total - errors - warnings;
    return { total, valid, errors, warnings, score: Math.round((valid / total) * 100) };
  }, [previewRows]);

  // UI Components for each step
  const PrepareStep = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-in fade-in slide-in-from-bottom-6 duration-500">
      {/* Left: Template Info */}
      <div className="space-y-8">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2rem] p-10 text-white shadow-2xl relative overflow-hidden group">
          <FileSpreadsheet className="absolute -top-10 -right-10 w-48 h-48 opacity-10 group-hover:rotate-12 transition-transform duration-700" />
          <div className="relative z-10 space-y-6">
            <h3 className="text-3xl font-black tracking-tight">Smart Template</h3>
            <p className="text-blue-100 font-medium leading-relaxed">
              Our AI-enhanced template includes built-in validation, lookup dropdowns, and formatting rules to ensure your data migrates perfectly.
            </p>
            <div className="flex flex-wrap gap-3">
              {['Auto-format', 'Lookup support', 'Clean headers'].map(tag => (
                <span key={tag} className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest border border-white/10">{tag}</span>
              ))}
            </div>
            <button className="w-full py-4 bg-white text-blue-700 rounded-2xl font-black text-sm shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3">
              <Download size={20} />
              Download {entity} Template
            </button>
          </div>
        </div>

        <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-200 border-dashed">
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2">
            <BrainCircuit size={18} className="text-blue-600" /> Pro Tips
          </h4>
          <ul className="space-y-4">
            {[
              'Maintain exact column headers for auto-mapping',
              'Check for hidden spaces in email addresses',
              'Ensure Employee IDs are unique across your file',
              'Date format should be YYYY-MM-DD'
            ].map((tip, i) => (
              <li key={i} className="flex gap-4 items-start group">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex-shrink-0 flex items-center justify-center text-blue-600 font-black text-[10px]">{i + 1}</div>
                <p className="text-sm text-slate-600 font-medium group-hover:text-slate-900 transition-colors">{tip}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right: Upload Zone */}
      <div className="space-y-6">
        <label 
          className={`relative h-[450px] border-4 border-dashed rounded-[3rem] transition-all flex flex-col items-center justify-center cursor-pointer group overflow-hidden ${
            file ? 'bg-emerald-50/50 border-emerald-300 shadow-xl' : 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-blue-50/30'
          }`}
        >
          <input type="file" className="hidden" onChange={handleFileUpload} accept=".csv,.xlsx,.xls" />
          
          {isUploading ? (
            <div className="flex flex-col items-center gap-6 animate-pulse">
              <div className="relative">
                <Loader2 size={80} className="text-blue-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-blue-600">{uploadProgress}%</div>
              </div>
              <p className="text-lg font-black text-slate-900 tracking-tight">Analyzing File Structure...</p>
            </div>
          ) : file ? (
            <div className="flex flex-col items-center gap-6 text-center px-10 animate-in zoom-in-90 duration-300">
              <div className="w-24 h-24 bg-emerald-600 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-emerald-600/30">
                <CheckCircle2 size={48} />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 tracking-tight mb-2 truncate max-w-sm">{file.name}</p>
                <p className="text-sm font-bold text-slate-500">342 rows detected • {Math.round(file.size / 1024)} KB</p>
              </div>
              <button 
                onClick={(e) => { e.preventDefault(); setFile(null); }}
                className="text-xs font-black text-rose-600 hover:underline uppercase tracking-widest"
              >
                Choose another file
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6 text-center group-hover:scale-105 transition-transform duration-500">
              <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                <UploadCloud size={48} />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 tracking-tight mb-2">Drop your file here</p>
                <p className="text-slate-500 font-medium max-w-xs">CSV, Excel or Google Sheets link. Max 10MB.</p>
              </div>
              <div className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl group-hover:bg-blue-600">
                Browse Files
              </div>
            </div>
          )}

          {/* Animated Background Pulse */}
          <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </label>
        
        <div className="flex items-center justify-between px-4">
          <div className="flex gap-4">
            <button className="text-[10px] font-black text-slate-400 hover:text-slate-600 uppercase flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-500" /> Last import: 2 days ago
            </button>
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Supports .XLSX, .CSV, .JSON</p>
        </div>
      </div>
    </div>
  );

  const ValidateStep = () => (
    <div className="flex flex-col h-full animate-in slide-in-from-right-10 duration-500">
      {isProcessing ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-8">
           <div className="relative">
              <div className="w-32 h-32 border-8 border-slate-100 rounded-full animate-spin border-t-amber-500 shadow-xl" />
              <div className="absolute inset-0 flex items-center justify-center">
                 <BrainCircuit size={48} className="text-amber-500 animate-pulse" />
              </div>
           </div>
           <div className="text-center space-y-2">
              <h3 className="text-3xl font-black text-slate-900 tracking-tight">AI Orchestrating Data...</h3>
              <p className="text-slate-500 font-medium">Running 127 validation rules against institutional records</p>
           </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
           {/* Summary Strip */}
           <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-lg flex items-center gap-5">
                 <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 ring-4 ring-slate-50">
                    <TableIcon size={24} />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Rows Processed</p>
                    <p className="text-xl font-black">{stats.total}</p>
                 </div>
              </div>
              <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 shadow-lg shadow-emerald-500/5 flex items-center gap-5">
                 <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                    <Check size={24} strokeWidth={4} />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-emerald-600 uppercase">Valid Records</p>
                    <p className="text-xl font-black text-emerald-900">{stats.valid}</p>
                 </div>
              </div>
              <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 shadow-lg flex items-center gap-5">
                 <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
                    <AlertCircle size={24} />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-amber-600 uppercase">Warnings</p>
                    <p className="text-xl font-black text-amber-900">{stats.warnings}</p>
                 </div>
              </div>
              <div className="bg-rose-50 p-6 rounded-3xl border border-rose-100 shadow-lg flex items-center gap-5">
                 <div className="w-12 h-12 rounded-2xl bg-rose-500 flex items-center justify-center text-white shadow-lg shadow-rose-500/30">
                    <X size={24} strokeWidth={4} />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-rose-600 uppercase">Blocked Errors</p>
                    <p className="text-xl font-black text-rose-900">{stats.errors}</p>
                 </div>
              </div>
           </div>

           {/* Preview Table */}
           <div className="flex-1 bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
              <div className="px-8 py-4 bg-slate-50/80 border-b border-slate-100 flex justify-between items-center">
                 <div className="flex items-center gap-4">
                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Data Preview</span>
                    <div className="flex gap-1.5 p-1 bg-white rounded-xl border border-slate-200">
                       <button className="px-3 py-1 bg-slate-900 text-white rounded-lg text-[9px] font-black">ALL</button>
                       <button className="px-3 py-1 hover:bg-slate-100 text-slate-500 rounded-lg text-[9px] font-black transition-colors">ISSUES ONLY</button>
                    </div>
                 </div>
                 <button className="flex items-center gap-2 text-[10px] font-black text-blue-600 hover:underline">
                    <Sparkles size={14} /> AUTO-FIX ALL COMMON ERRORS
                 </button>
              </div>
              <div className="flex-1 overflow-auto custom-scrollbar">
                 <table className="w-full text-left">
                    <thead className="sticky top-0 bg-white z-10 border-b border-slate-100">
                       <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
                          <th className="px-8 py-5 w-16 text-center">Row</th>
                          <th className="px-6 py-5 w-20">Status</th>
                          <th className="px-6 py-5">Full Name</th>
                          <th className="px-6 py-5">Emp ID</th>
                          <th className="px-6 py-5">Department</th>
                          <th className="px-6 py-5">Email Address</th>
                          <th className="px-8 py-5 text-right">Actions</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                       {previewRows.map((r, i) => (
                          <tr key={i} className={`hover:bg-slate-50/50 transition-all ${r.status === 'error' ? 'bg-rose-50/20' : r.status === 'warning' ? 'bg-amber-50/10' : ''}`}>
                             <td className="px-8 py-4 text-center mono text-[10px] font-bold text-slate-400">{r.row}</td>
                             <td className="px-6 py-4">
                                {r.status === 'valid' && <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center"><Check size={14} /></div>}
                                {r.status === 'warning' && <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center"><AlertCircle size={14} /></div>}
                                {r.status === 'error' && <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center"><X size={14} /></div>}
                             </td>
                             <td className="px-6 py-4 text-sm font-bold text-slate-800">{r.data.name}</td>
                             <td className="px-6 py-4 text-sm mono font-bold text-slate-600">{r.data.employeeId}</td>
                             <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${r.issues.some(iss => iss.field === 'department') ? 'border-amber-300 bg-amber-100 text-amber-800' : 'border-slate-100 bg-slate-50 text-slate-600'}`}>
                                   {r.data.department}
                                </span>
                             </td>
                             <td className="px-6 py-4">
                                <div className="flex flex-col gap-1">
                                   <span className={`text-sm ${r.issues.some(iss => iss.field === 'email') ? 'text-rose-600 underline decoration-wavy' : 'text-slate-600'}`}>{r.data.email}</span>
                                   {r.issues.map((iss, idx) => (
                                     <span key={idx} className={`text-[9px] font-bold ${iss.severity === 'error' ? 'text-rose-500' : 'text-amber-600'}`}>
                                        {iss.message} {iss.suggestedValue && <button className="ml-1 italic hover:underline">Apply fix?</button>}
                                     </span>
                                   ))}
                                </div>
                             </td>
                             <td className="px-8 py-4 text-right">
                                <div className="flex justify-end gap-2">
                                   <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><Edit3 size={16} /></button>
                                   <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={16} /></button>
                                </div>
                             </td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      )}
    </div>
  );

  const ImportStep = () => (
    <div className="h-full flex flex-col items-center justify-center gap-12 animate-in zoom-in-95 duration-500">
       <div className="relative">
          <div className="w-64 h-64 border-8 border-slate-100 rounded-full flex items-center justify-center relative shadow-inner overflow-hidden">
             <div className="absolute inset-0 bg-blue-600/5 animate-pulse" />
             <div className="z-10 flex flex-col items-center">
                <Zap size={80} className="text-blue-600 animate-bounce" />
                <span className="text-4xl font-black text-slate-900 mt-2">{importProgress}%</span>
             </div>
             {/* Dynamic filling water effect */}
             <div className="absolute bottom-0 left-0 w-full bg-blue-600 transition-all duration-300" style={{ height: `${importProgress}%`, opacity: 0.1 }} />
          </div>
          {/* Orbiting particles */}
          <div className="absolute inset-0 animate-spin-slow pointer-events-none">
             <div className="w-4 h-4 bg-blue-400 rounded-full blur-sm absolute -top-2 left-1/2" />
             <div className="w-3 h-3 bg-indigo-400 rounded-full blur-sm absolute -bottom-2 right-1/4" />
          </div>
       </div>

       <div className="text-center space-y-6 max-w-lg">
          <h3 className="text-3xl font-black text-slate-900 tracking-tight">Syncing with Command Center</h3>
          <div className="space-y-3">
             <div className="flex items-center gap-4 px-6 py-3 bg-white border border-slate-100 rounded-2xl shadow-sm text-left group">
                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white"><Check size={16} strokeWidth={4} /></div>
                <p className="text-xs font-bold text-slate-700">Database connection established</p>
             </div>
             <div className="flex items-center gap-4 px-6 py-3 bg-white border border-slate-100 rounded-2xl shadow-sm text-left group">
                <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white animate-spin"><Loader2 size={16} /></div>
                <p className="text-xs font-bold text-slate-700">Writing records (batch 2 of 14)...</p>
             </div>
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">DO NOT CLOSE THIS TAB OR DISCONNECT POWER</p>
       </div>
    </div>
  );

  const DoneStep = () => (
    <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-10 animate-in zoom-in duration-500">
       <div className="relative">
          <div className="w-40 h-40 bg-emerald-500 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl shadow-emerald-500/30 animate-bounce">
             <CheckCircle2 size={80} />
          </div>
          <div className="absolute -top-4 -right-4 w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg animate-pulse">
             <Sparkles size={24} />
          </div>
       </div>

       <div className="space-y-4">
          <h3 className="text-4xl font-black text-slate-900 tracking-tight">Mission Accomplished!</h3>
          <p className="text-slate-500 text-lg max-w-md mx-auto">
             342 new faculty records have been successfully integrated into the WebSaga Academic Ecosystem.
          </p>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl">
          <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Imported</p>
             <p className="text-3xl font-black text-emerald-600">315</p>
             <p className="text-[10px] font-bold text-slate-500 mt-1">Direct success</p>
          </div>
          <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Warnings</p>
             <p className="text-3xl font-black text-amber-600">22</p>
             <p className="text-[10px] font-bold text-slate-500 mt-1">Auto-formatted</p>
          </div>
          <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Notifications</p>
             <p className="text-3xl font-black text-indigo-600">337</p>
             <p className="text-[10px] font-bold text-slate-500 mt-1">Welcome emails sent</p>
          </div>
       </div>

       <div className="flex gap-4">
          <button className="px-10 py-4 bg-slate-900 text-white rounded-[1.5rem] font-black text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all">
             View Imported Records
          </button>
          <button className="px-10 py-4 bg-white border border-slate-200 text-slate-600 rounded-[1.5rem] font-black text-sm hover:bg-slate-50 transition-all">
             Download Final Report
          </button>
       </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-7xl h-[90vh] rounded-[3rem] shadow-[0_32px_128px_-12px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden border border-white/20 relative">
        
        {/* Header Bar */}
        <div className="h-24 px-12 border-b border-slate-100 flex items-center justify-between bg-white z-20">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
               {step === 0 && <UploadCloud size={32} />}
               {step === 1 && <Search size={32} />}
               {step === 2 && <Zap size={32} />}
               {step === 3 && <CheckCircle2 size={32} />}
            </div>
            <div>
               <h2 className="text-2xl font-black text-slate-900 tracking-tight">Bulk Import {entity}</h2>
               <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Academic Command 2024-25</p>
            </div>
          </div>

          {/* Revolutionary Stepper */}
          <div className="hidden xl:flex items-center gap-3">
             {STEPS.map((s, idx) => (
               <React.Fragment key={s.id}>
                  <div className="flex flex-col items-center gap-1 group relative">
                     <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 ${
                       step === idx ? `bg-gradient-to-tr ${s.color} text-white shadow-xl shadow-blue-500/30 scale-110` : 
                       step > idx ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-300'
                     }`}>
                        {step > idx ? <Check size={20} strokeWidth={4} /> : <s.icon size={20} />}
                     </div>
                     <span className={`text-[9px] font-black uppercase tracking-[0.2em] absolute -bottom-5 whitespace-nowrap ${step === idx ? 'text-slate-900' : 'text-slate-400'}`}>{s.label}</span>
                  </div>
                  {idx < 3 && <div className={`w-12 h-0.5 rounded-full transition-all duration-700 ${step > idx ? 'bg-emerald-500' : 'bg-slate-100'}`} />}
               </React.Fragment>
             ))}
          </div>

          <div className="flex items-center gap-4">
             <button className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all"><HelpCircle size={24} /></button>
             <button onClick={onClose} className="p-3 hover:bg-rose-50 hover:text-rose-600 rounded-2xl transition-all text-slate-400"><X size={28} /></button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-12 bg-[#fdfdfd] overflow-hidden">
           {step === 0 && <PrepareStep />}
           {step === 1 && <ValidateStep />}
           {step === 2 && <ImportStep />}
           {step === 3 && <DoneStep />}
        </div>

        {/* Footer Bar */}
        <div className="px-12 py-8 bg-white border-t border-slate-100 flex justify-between items-center z-20 shadow-[0_-8px_32px_-12px_rgba(0,0,0,0.05)]">
           <button 
            disabled={step === 0 || step === 2 || step === 3}
            onClick={() => setStep(step - 1)}
            className="flex items-center gap-3 px-8 py-3.5 rounded-2xl text-slate-500 font-black text-sm hover:bg-slate-100 transition-all disabled:opacity-0"
           >
              <ChevronLeft size={20} strokeWidth={3} />
              Previous
           </button>

           <div className="flex gap-4">
              {step === 0 && (
                 <>
                   <button className="px-8 py-3.5 rounded-2xl text-slate-500 font-black text-sm hover:bg-slate-100 transition-all uppercase tracking-widest">Cancel</button>
                   <button 
                    disabled={!file}
                    onClick={startValidation}
                    className="flex items-center gap-3 px-10 py-4 bg-slate-900 text-white rounded-[1.25rem] font-black text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:hover:scale-100"
                   >
                      Validate Records
                      <ChevronRight size={20} strokeWidth={3} />
                   </button>
                 </>
              )}

              {step === 1 && (
                <>
                  <button className="px-8 py-3.5 border-2 border-slate-200 text-slate-600 rounded-2xl font-black text-sm hover:bg-slate-50 transition-all">Save for Later</button>
                  <button 
                    onClick={startImport}
                    className="flex items-center gap-4 px-10 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 text-white rounded-[1.25rem] font-black text-sm shadow-2xl shadow-blue-500/30 hover:-translate-y-1 active:translate-y-0 active:scale-95 transition-all"
                  >
                     Import {stats.valid} Valid Rows
                     <ArrowRight size={20} strokeWidth={3} />
                  </button>
                </>
              )}

              {step === 3 && (
                <button 
                  onClick={onClose}
                  className="px-12 py-4 bg-slate-900 text-white rounded-[1.25rem] font-black text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all"
                >
                  Return to Dashboard
                </button>
              )}
           </div>
        </div>

        {/* Global Particles / Blur Accents */}
        <div className="absolute bottom-[-100px] right-[-100px] w-[400px] h-[400px] bg-blue-500/5 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none" />
      </div>
    </div>
  );
};
