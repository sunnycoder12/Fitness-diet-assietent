import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, NavLink } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { 
  Bot, 
  LayoutDashboard, 
  Utensils, 
  Dumbbell, 
  TrendingUp 
} from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isChatPage = location.pathname === '/chat';

  const bottomNavItems = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/diet', label: 'Diet', icon: Utensils },
    { to: '/workout', label: 'Workout', icon: Dumbbell },
    { to: '/progress', label: 'Progress', icon: TrendingUp },
    { to: '/chat', label: 'AI Chat', icon: Bot, isSpecial: true },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col antialiased">
      {/* Top Fixed/Sticky Navbar */}
      <Navbar onToggleMobileMenu={() => setMobileMenuOpen(true)} />

      {/* Main App Body with proper Sidebar and Content Flow */}
      <div className="flex-1 flex w-full">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Dynamic page outlet with comfortable mobile breathing room */}
        <main className="flex-1 min-w-0 px-3.5 py-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (< lg screens) */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 z-40 lg:hidden flex items-center justify-around py-1.5 px-2 shadow-dropdown">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive
                  ? 'text-brand-600 font-bold'
                  : 'text-slate-500 hover:text-slate-900 font-medium'
              }`}
            >
              <div className={`relative p-1 rounded-xl transition-transform ${
                isActive ? 'scale-110' : ''
              }`}>
                <Icon className={`w-5 h-5 ${
                  isActive ? 'stroke-[2.5] text-brand-600' : 'stroke-[1.8]'
                }`} />
                {item.isSpecial && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                )}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Desktop-only Floating AI Assistant Trigger */}
      {!isChatPage && (
        <button
          onClick={() => navigate('/chat')}
          className="hidden lg:flex fixed bottom-6 right-6 z-30 items-center gap-2.5 px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-2xl shadow-card transition transform hover:-translate-y-0.5 cursor-pointer"
          aria-label="Ask FitGenie Assistant"
        >
          <Bot className="w-4 h-4 text-brand-400 stroke-[2]" />
          <span>Ask FitGenie AI</span>
        </button>
      )}
    </div>
  );
};
