import React from "react";
import { 
  Link2, 
  FileText, 
  BarChart3, 
  Inbox, 
  Megaphone, 
  Key, 
  Users, 
  Webhook, 
  Terminal, 
  Settings, 
  BookOpen, 
  HelpCircle,
  Sparkles
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
}

export default function Sidebar({ activeTab, setActiveTab, isDemoMode, setIsDemoMode }: SidebarProps) {
  const menuItems = [
    { id: "connections", name: "Connections", icon: Link2 },
    { id: "messenger", name: "Messenger Inbox", icon: Inbox },
    { id: "create-post", name: "Create Post", icon: Sparkles },
    { id: "post-queue", name: "Posts Queue", icon: FileText },
    { id: "analytics", name: "Analytics", icon: BarChart3 },
    { id: "api-guide", name: "API Setup Guide", icon: Key },
  ];

  return (
    <div className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col h-screen fixed left-0 top-0 text-slate-700 font-sans z-10 select-none">
      {/* Profile Header */}
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
            BD
          </div>
          <div className="overflow-hidden">
            <h2 className="font-semibold text-sm text-slate-800 truncate">Ba Danh</h2>
            <p className="text-xs text-slate-500 truncate">danhcan@gmail.com</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-[10px] font-bold text-slate-400 uppercase px-3 mb-2 tracking-wider">
          Menu
        </p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-blue-50 text-blue-900 font-semibold border border-blue-100"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
              {item.name}
            </button>
          );
        })}

        {/* Dummy Disabled Items matching Screenshot for realism */}
        <p className="text-[10px] font-bold text-slate-400 uppercase px-3 pt-4 mb-2 tracking-wider">
          Platform Utilities
        </p>
        <div className="space-y-0.5 opacity-60">
          <div className="flex items-center gap-3 px-3 py-2 text-xs text-slate-500">
            <Megaphone className="w-3.5 h-3.5 text-slate-400" />
            <span>Ad Manager</span>
          </div>
          <div className="flex items-center gap-3 px-3 py-2 text-xs text-slate-500">
            <Webhook className="w-3.5 h-3.5 text-slate-400" />
            <span>Webhooks</span>
          </div>
          <div className="flex items-center gap-3 px-3 py-2 text-xs text-slate-500">
            <Terminal className="w-3.5 h-3.5 text-slate-400" />
            <span>System Logs</span>
          </div>
        </div>
      </nav>

      {/* Demo / Live Mode Selector */}
      <div className="p-4 border-t border-slate-200 bg-slate-100/50">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-600">Active Mode</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
            isDemoMode ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
          }`}>
            {isDemoMode ? "Demo Mode" : "Real API"}
          </span>
        </div>
        <button
          onClick={() => setIsDemoMode(!isDemoMode)}
          className={`w-full py-1.5 px-3 rounded-md text-xs font-medium border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            isDemoMode 
              ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100" 
              : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
          }`}
        >
          {isDemoMode ? "Switch to Live FB API" : "Switch to Demo Mode"}
        </button>
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1">
          <BookOpen className="w-3 h-3" />
          <span>Documentation</span>
        </div>
        <span className="text-[10px] text-slate-400">v1.2.0</span>
      </div>
    </div>
  );
}
