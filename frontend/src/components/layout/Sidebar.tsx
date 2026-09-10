import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Utensils, 
  Dumbbell, 
  TrendingUp, 
  Bot, 
  FileText, 
  Settings, 
  X, 
  ShieldCheck 
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/diet', label: 'Diet Plan', icon: Utensils },
    { to: '/workout', label: 'Workout Plan', icon: Dumbbell },
    { to: '/progress', label: 'Progress Tracking', icon: TrendingUp },
    { to: '/chat', label: 'AI Assistant', icon: Bot, badge: 'Voice' },
    { to: '/reports', label: 'Fitness Reports', icon: FileText },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white justify-between">
      <div>
        {/* Mobile drawer header */}
        <div className="p-4 flex items-center justify-between lg:hidden border-b border-slate-100">
          <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">Navigation</span>
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* Navigation list */}
        <div className="p-4 space-y-1.5">
          <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Main Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-brand-800 font-bold border-l-4 border-brand-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 stroke-[2]" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] bg-brand-100/70 text-brand-800 font-bold px-2 py-0.5 rounded-full border border-brand-200">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Safety notice at bottom */}
      <div className="p-4 border-t border-slate-200/80">
        <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-200/80">
          <div className="flex items-center gap-1.5 text-slate-700 text-xs font-semibold mb-1">
            <ShieldCheck className="w-4 h-4 text-brand-600 stroke-[2]" />
            <span>Wellness Protocol</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            General wellness and fitness guidance. Not a substitute for medical advice.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sticky sidebar - aligned under Navbar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-16 sm:top-20 lg:top-24 h-[calc(100vh-4rem)] sm:h-[calc(100vh-5rem)] lg:h-[calc(100vh-6rem)] bg-white border-r border-slate-200/80 z-20 overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-300"
            onClick={onCloseMobile}
          />
          {/* Drawer Container */}
          <div className="fixed inset-y-0 left-0 w-[82vw] max-w-xs z-50 shadow-dropdown bg-white rounded-r-3xl overflow-hidden flex flex-col transform transition-transform duration-300 ease-out">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
