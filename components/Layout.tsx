
import React from 'react';
import { AppTab } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  hasFile: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, hasFile }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">D</div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">DocuVoice AI</h1>
          </div>
          
          {hasFile && (
            <nav className="flex bg-slate-100 p-1 rounded-xl">
              {[
                { id: AppTab.SUMMARY, label: 'Summary' },
                { id: AppTab.CHAT, label: 'Chat Assistant' },
                { id: AppTab.LIVE, label: 'Live Voice' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as AppTab)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      <footer className="py-6 border-t border-slate-200 text-center text-slate-400 text-sm">
        Powered by Gemini 3.0 & 2.5 Flash Native Audio
      </footer>
    </div>
  );
};

export default Layout;
