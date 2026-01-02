
import React from 'react';
import { 
  Search, 
  Bell, 
  HelpCircle, 
  Plus, 
  Command, 
  ChevronDown, 
  LayoutGrid,
  Zap
} from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  user: User;
  onQuickAction: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onQuickAction }) => {
  return (
    <header className="h-16 glass sticky top-0 z-40 flex items-center justify-between px-8 border-b border-slate-200">
      <div className="flex items-center gap-6 flex-1">
        {/* Breadcrumb Simulation */}
        <div className="hidden lg:flex items-center gap-2 text-slate-400">
          <LayoutGrid size={16} />
          <span className="text-xs font-bold uppercase tracking-widest">Dashboard</span>
          <span className="text-slate-300">/</span>
          <span className="text-xs font-bold text-slate-900 uppercase tracking-widest">Command Center</span>
        </div>

        {/* Intelligent Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search data, commands, users..." 
              className="w-full pl-12 pr-12 py-2 bg-slate-100/50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:border-blue-500 focus:bg-white transition-all shadow-inner"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-400 shadow-sm pointer-events-none">
              <Command size={10} />
              <span>K</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4 ml-6">
        {/* Quick Actions */}
        <button 
          onClick={onQuickAction}
          className="hidden md:flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-2xl text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/30 transform hover:scale-105 active:scale-95 group"
        >
          <Plus size={16} className="group-hover:rotate-90 transition-transform" />
          <span>Quick Actions</span>
        </button>

        <div className="w-[1px] h-6 bg-slate-200 mx-2 hidden md:block"></div>

        {/* Notif, Help cluster */}
        <div className="flex items-center gap-1.5">
          <button className="p-2.5 text-slate-500 hover:bg-white hover:text-blue-600 rounded-xl transition-all relative group">
            <Bell size={20} />
            <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white animate-pulse"></span>
            
            {/* Simple Dropdown Mockup on hover style */}
            <div className="absolute top-full right-0 mt-2 w-72 glass p-4 rounded-3xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all z-50 border border-slate-200">
               <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-black uppercase text-slate-900 tracking-widest">Notifications</h4>
                  <span className="text-[10px] text-blue-600 font-bold">Mark all read</span>
               </div>
               <div className="space-y-3">
                  <div className="flex gap-3 p-2 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer">
                     <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 flex-shrink-0">
                        <Zap size={14} />
                     </div>
                     <div className="flex flex-col">
                        <p className="text-[11px] font-bold text-slate-800">System health optimized</p>
                        <p className="text-[9px] text-slate-500">All modules running at 99.9%</p>
                     </div>
                  </div>
               </div>
            </div>
          </button>
          
          <button className="p-2.5 text-slate-500 hover:bg-white hover:text-blue-600 rounded-xl transition-all">
            <HelpCircle size={20} />
          </button>
        </div>

        <div className="w-[1px] h-6 bg-slate-200 mx-2"></div>

        {/* User context */}
        <div className="flex items-center gap-3 pl-2 group cursor-pointer hover:bg-white p-1 rounded-2xl transition-all">
          <div className="flex flex-col text-right hidden lg:flex">
            <span className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{user.name}</span>
            <div className="flex items-center justify-end gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Online</span>
            </div>
          </div>
          <div className="relative">
            <img 
              src={user.avatar} 
              className="w-10 h-10 rounded-xl border-2 border-slate-100 shadow-sm"
              alt="Profile"
            />
            <ChevronDown size={14} className="absolute -bottom-1 -right-1 bg-white rounded-full shadow-md text-slate-400" />
          </div>
        </div>
      </div>
    </header>
  );
};
