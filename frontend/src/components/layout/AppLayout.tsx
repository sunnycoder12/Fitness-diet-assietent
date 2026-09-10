import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { Bot } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isChatPage = location.pathname === '/chat';

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      {/* Top Fixed/Sticky Navbar (Height: 80px / h-20) */}
      <Navbar onToggleMobileMenu={() => setMobileMenuOpen(true)} />

      {/* Main App Body with proper Sidebar and Content Flow */}
      <div className="flex-1 flex w-full">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Dynamic page outlet with comfortable breathing room */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      {/* Floating AI Assistant Trigger */}
      {!isChatPage && (
        <button
          onClick={() => navigate('/chat')}
          className="fixed bottom-6 right-6 z-30 flex items-center gap-2.5 px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-2xl shadow-card transition transform hover:-translate-y-0.5 cursor-pointer"
          aria-label="Ask FitGenie Assistant"
        >
          <Bot className="w-4 h-4 text-brand-400 stroke-[2]" />
          <span>Ask FitGenie AI</span>
        </button>
      )}
    </div>
  );
};
