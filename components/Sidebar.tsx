
import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Users, 
  BookOpen, 
  BarChart3, 
  Settings, 
  ChevronLeft, 
  HelpCircle,
  FileText,
  GitBranch,
  Layers,
  FileCheck,
  Sparkles,
  Search,
  ChevronRight,
  Link2,
  Network,
  CalendarCheck,
  Settings2,
  FilePlus,
  Home,
  Lock,
  ChevronDown,
  User as UserIcon,
  Crown,
  Bell,
  Palette,
  LogOut,
  LifeBuoy,
  // Fix: Added missing icons Zap and ArrowRight
  Zap,
  ArrowRight
} from 'lucide-react';
import { NavItem, User } from '../types';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  activeTab: string;
  setActiveTab: (val: string) => void;
  user: User;
  role: 'admin' | 'faculty';
  onRoleSwitch: (role: 'admin' | 'faculty') => void;
}

interface NavGroup {
  title: string;
  items: NavItemExtended[];
}

interface NavItemExtended extends NavItem {
  subtitle?: string;
  children?: NavItemExtended[];
  notification?: string;
  progress?: number;
  highlight?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isCollapsed, 
  setIsCollapsed, 
  activeTab, 
  setActiveTab, 
  user,
  role,
  onRoleSwitch
}) => {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['academic', 'my-courses']);

  const toggleGroup = (id: string) => {
    setExpandedGroups(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const adminNav: NavGroup[] = [
    {
      title: 'OVERVIEW',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ]
    },
    {
      title: 'ACADEMIC STRUCTURE',
      items: [
        { id: 'programs', label: 'Programs', icon: GraduationCap, badge: '24' },
        { id: 'branches', label: 'Branches', icon: GitBranch, badge: '68' },
        { id: 'regulations', label: 'Regulations', icon: FileCheck, badge: '12' },
      ]
    },
    {
      title: 'MAPPINGS',
      items: [
        { id: 'pb-mapping', label: 'Program-Branch', subtitle: 'Mapping', icon: Link2, progress: 87 },
        { 
          id: 'courses', 
          label: 'Courses', 
          icon: BookOpen, 
          badge: '342',
          children: [
            { id: 'courses-theory', label: 'Theory Courses', icon: BookOpen, badge: '234' },
            { id: 'courses-lab', label: 'Lab Courses', icon: Layers, badge: '89' },
            { id: 'courses-electives', label: 'Electives', icon: Sparkles, badge: '19' },
          ]
        },
        { id: 'bc-mapping', label: 'Branch-Course', icon: Network, notification: '⚠️ 12' },
      ]
    },
    {
      title: 'FACULTY',
      items: [
        { id: 'faculty', label: 'Faculty', icon: Users, badge: '156' },
        { id: 'faculty-mapping', label: 'Course Allocation', subtitle: 'Faculty mapping', icon: CalendarCheck, notification: '5' },
      ]
    },
    {
      title: 'ASSESSMENT',
      items: [
        { 
          id: 'plugins', 
          label: 'Course Plugins', 
          icon: Settings2,
          children: [
            { id: 'plugin-bloom', label: "Bloom's Taxonomy", icon: Sparkles, badge: '6' },
            { id: 'plugin-diff', label: "Difficulty Levels", icon: Zap, badge: '3' },
          ]
        },
        { id: 'questions', label: 'Question Papers', subtitle: 'Generate & manage', icon: FilePlus, badge: '1,247', highlight: true },
      ]
    }
  ];

  const facultyNav: NavGroup[] = [
    {
      title: 'HOME',
      items: [
        { id: 'dashboard', label: 'Dashboard', subtitle: 'Overview', icon: Home },
      ]
    },
    {
      title: 'MY WORK',
      items: [
        { 
          id: 'my-courses', 
          label: 'My Courses', 
          icon: BookOpen, 
          badge: '4',
          children: [
            { id: 'c1', label: 'Database Systems', icon: BookOpen },
            { id: 'c2', label: 'Data Structures', icon: BookOpen },
            { id: 'c3', label: 'Web Technologies', icon: BookOpen },
            { id: 'c4', label: 'Machine Learning', icon: BookOpen },
          ]
        },
      ]
    },
    {
      title: 'ACCOUNT',
      items: [
        { id: 'password', label: 'Change Password', icon: Lock },
        { id: 'support', label: 'Help Center', icon: LifeBuoy, badge: 'Guide' },
      ]
    }
  ];

  const currentNav = role === 'admin' ? adminNav : facultyNav;

  return (
    <div 
      className={`sidebar-gradient sidebar-noise text-slate-300 h-screen flex flex-col transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] relative z-[1000] border-r border-white/[0.08] shadow-2xl ${
        isCollapsed ? 'w-[72px]' : 'w-[280px]'
      }`}
    >
      {/* 🎯 Header Section */}
      <div className={`h-20 px-6 flex items-center gap-3 relative transition-all duration-300 ${isCollapsed ? 'justify-center' : ''}`}>
        <div className="flex-shrink-0 w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(0,102,255,0.4)] transform rotate-12 group hover:rotate-0 transition-transform cursor-pointer animate-pulse-soft">
          <Sparkles className="text-white" size={22} />
        </div>
        {!isCollapsed && (
          <div className="flex flex-col whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-500">
            <span className="font-extrabold text-xl tracking-tighter text-white">WEBSAGA</span>
            <span className="text-[10px] font-black text-blue-400 tracking-[0.2em] uppercase">Academic ERP</span>
          </div>
        )}
        
        {/* Toggle Button */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#1a1f3a] text-slate-400 rounded-xl shadow-2xl border border-white/10 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all transform hover:scale-110 active:scale-95 z-[1100]"
        >
          {isCollapsed ? <ChevronRight size={14} strokeWidth={3} /> : <ChevronLeft size={14} strokeWidth={3} />}
        </button>
      </div>

      {/* 🎭 User Profile Section */}
      <div className="px-4 mb-6">
        <div 
          onClick={() => !isCollapsed && setProfileMenuOpen(!profileMenuOpen)}
          className={`relative p-2 rounded-2xl transition-all duration-300 group cursor-pointer flex items-center gap-3 ${
            isCollapsed ? 'justify-center' : 'hover:bg-white/5 border border-transparent hover:border-white/10'
          }`}
        >
          <div className="relative flex-shrink-0">
            <img 
              src={user.avatar} 
              className={`w-10 h-10 rounded-xl object-cover ring-2 transition-all duration-300 ${
                role === 'admin' ? 'ring-amber-500/50 group-hover:ring-amber-500' : 'ring-emerald-500/50 group-hover:ring-emerald-500'
              }`}
              alt={user.name}
            />
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#0A0E27] rounded-full shadow-lg"></div>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0 animate-in fade-in duration-500">
              <p className="text-sm font-bold text-white truncate">{user.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-1 ${
                  role === 'admin' ? 'bg-amber-500/20 text-amber-500' : 'bg-emerald-500/20 text-emerald-500'
                }`}>
                  {role === 'admin' ? <Crown size={8} /> : <UserIcon size={8} />}
                  {role}
                </span>
                <span className="text-[9px] text-slate-500 font-bold uppercase truncate">MIT</span>
              </div>
            </div>
          )}
          {!isCollapsed && <ChevronDown size={14} className={`text-slate-500 transition-transform duration-300 ${profileMenuOpen ? 'rotate-180' : ''}`} />}
          
          {/* Profile Dropdown Menu */}
          {!isCollapsed && profileMenuOpen && (
            <div className="absolute top-full left-0 mt-2 w-full glass-dark rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-2 z-[1200] animate-in fade-in zoom-in-95 duration-200">
              {[
                { label: 'My Profile', icon: UserIcon, sub: 'View & edit details' },
                { label: 'Settings', icon: Settings, sub: 'Preferences' },
                { label: 'Notifications', icon: Bell, sub: '3 Alerts', badge: '3' },
                { label: 'Appearance', icon: Palette, sub: 'Theme settings' },
              ].map(item => (
                <button key={item.label} className="w-full text-left p-2.5 rounded-xl hover:bg-white/10 transition-all group/item flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover/item:bg-blue-600 transition-colors">
                    <item.icon size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white flex justify-between">
                      {item.label}
                      {item.badge && <span className="bg-rose-500 text-white px-1 rounded-full text-[8px]">{item.badge}</span>}
                    </p>
                    <p className="text-[9px] text-slate-500">{item.sub}</p>
                  </div>
                </button>
              ))}
              <div className="h-px bg-white/5 my-2"></div>
              <button 
                onClick={() => onRoleSwitch(role === 'admin' ? 'faculty' : 'admin')}
                className="w-full text-left p-2.5 rounded-xl hover:bg-white/10 transition-all flex items-center gap-3 text-blue-400"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <GitBranch size={16} />
                </div>
                <span className="text-xs font-bold">Switch to {role === 'admin' ? 'Faculty' : 'Admin'}</span>
              </button>
              <button className="w-full text-left p-2.5 rounded-xl hover:bg-rose-500/10 transition-all flex items-center gap-3 text-rose-500 mt-1">
                <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
                  <LogOut size={16} />
                </div>
                <span className="text-xs font-bold">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 📊 Quick Stats Bar */}
      {!isCollapsed && (
        <div className="px-4 mb-8">
          <div className="bg-white/5 rounded-2xl p-3 flex items-center justify-around border border-white/5 overflow-hidden">
            {[
              { icon: GraduationCap, val: role === 'admin' ? '24' : '4', label: role === 'admin' ? 'Progs' : 'Courses' },
              { icon: BookOpen, val: role === 'admin' ? '342' : '127', label: role === 'admin' ? 'Crse' : 'Ques' },
              { icon: Users, val: role === 'admin' ? '156' : '12', label: role === 'admin' ? 'Fac' : 'Papers' },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center group cursor-pointer hover:scale-105 transition-transform">
                <stat.icon size={14} className="text-blue-400 group-hover:text-blue-300 mb-1" />
                <span className="text-[11px] font-black text-white">{stat.val}</span>
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 🗺️ Navigation Menu */}
      <div className="flex-1 px-3 py-2 space-y-8 overflow-y-auto custom-scrollbar">
        {currentNav.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1.5">
            {!isCollapsed && (
              <h3 className="text-[9px] font-black text-slate-600 px-4 tracking-[0.2em] uppercase mb-3 animate-in fade-in duration-700">
                {group.title}
              </h3>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const isExpanded = expandedGroups.includes(item.id);
                const hasChildren = item.children && item.children.length > 0;

                return (
                  <div key={item.id} className="space-y-1">
                    <button
                      onClick={() => {
                        if (hasChildren) toggleGroup(item.id);
                        setActiveTab(item.id);
                      }}
                      className={`w-full group flex items-center gap-3.5 px-3.5 py-3 rounded-[1.25rem] transition-all duration-300 relative ${
                        isActive 
                          ? 'bg-blue-600 text-white active-glow' 
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.03] hover:translate-x-1'
                      } ${item.highlight ? 'ring-2 ring-blue-500/20 bg-blue-500/5' : ''}`}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-cyan-400 rounded-r-full shadow-[0_0_12px_rgba(34,211,238,0.8)]"></div>
                      )}
                      
                      <div className={`flex-shrink-0 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                        <Icon size={20} className={`${isActive ? 'text-white' : item.highlight ? 'text-blue-400' : 'text-slate-400 group-hover:text-blue-500'}`} />
                      </div>

                      {!isCollapsed && (
                        <div className="flex-1 flex flex-col items-start min-w-0 animate-in fade-in slide-in-from-left-2">
                          <div className="w-full flex items-center justify-between">
                            <span className={`text-[13px] font-bold truncate ${isActive ? 'text-white' : 'text-slate-300'}`}>
                              {item.label}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {item.notification && (
                                <span className="bg-rose-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full animate-shake">
                                  {item.notification}
                                </span>
                              )}
                              {item.badge && !item.notification && (
                                <span className={`text-[9px] px-1.5 py-0.5 rounded-lg font-black ${
                                  isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-500'
                                }`}>
                                  {item.badge}
                                </span>
                              )}
                              {hasChildren && (
                                <ChevronRight size={14} className={`transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
                              )}
                            </div>
                          </div>
                          {item.subtitle && (
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight truncate w-full">
                              {item.subtitle}
                            </span>
                          )}
                          {item.progress !== undefined && (
                            <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                              <div className="h-full bg-blue-400 transition-all duration-1000" style={{ width: `${item.progress}%` }}></div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Tooltip for Collapsed Mode */}
                      {isCollapsed && (
                        <div className="fixed left-20 glass-dark text-white text-[11px] font-bold py-2 px-3 rounded-xl opacity-0 translate-x-[-10px] group-hover:opacity-100 group-hover:translate-x-0 transition-all pointer-events-none z-[2000] shadow-2xl border border-white/10 whitespace-nowrap">
                          {item.label}
                          {item.badge && <span className="ml-2 opacity-50">{item.badge}</span>}
                        </div>
                      )}
                    </button>

                    {/* Expandable Sub-items */}
                    {!isCollapsed && hasChildren && isExpanded && (
                      <div className="ml-8 space-y-1 mt-1 animate-in slide-in-from-top-2 duration-300">
                        {item.children.map(child => (
                          <button
                            key={child.id}
                            onClick={() => setActiveTab(child.id)}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition-all ${
                              activeTab === child.id ? 'bg-blue-500/10 text-blue-400 font-bold' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                            }`}
                          >
                            <span className="text-xs truncate">{child.label}</span>
                            {child.badge && <span className="text-[8px] font-black px-1.5 py-0.5 bg-slate-800 rounded-md">{child.badge}</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 🚀 Footer Area */}
      {!isCollapsed && (
        <div className="p-4 mt-auto border-t border-white/5 bg-black/10">
           <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-full p-3 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3 group cursor-pointer hover:bg-blue-600 transition-all duration-300">
                 <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:bg-white/20 group-hover:text-white transition-all">
                    <LifeBuoy size={16} />
                 </div>
                 <div className="text-left flex-1">
                    <p className="text-xs font-bold text-white">Help Center</p>
                    <p className="text-[9px] text-slate-500 group-hover:text-blue-100">Guides & Support</p>
                 </div>
                 <ArrowRight size={14} className="text-slate-700 group-hover:text-white" />
              </div>
              <p className="text-[9px] font-bold text-slate-600 tracking-widest uppercase py-2">
                Version 2.4.0-Stable
              </p>
           </div>
        </div>
      )}
    </div>
  );
};
