import React from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';

const TopHeader = () => {
  return (
    <header className="h-20 bg-surface/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10 glass">
      
      {/* Search */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search records, appointments..." 
            className="w-full bg-slate-100/50 border-none rounded-full py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-6">
        <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
          <Bell className="w-6 h-6" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border-2 border-white"></span>
        </button>

        <div className="flex items-center gap-3 cursor-pointer pl-6 border-l border-slate-200">
          <img 
            src="https://ui-avatars.com/api/?name=Rohan+User&background=0ea5e9&color=fff" 
            alt="Profile" 
            className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
          />
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-slate-800">Rohan User</p>
            <p className="text-xs text-slate-500">Patient</p>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
        </div>
      </div>
    </header>
  );
};

export default TopHeader;
