import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Activity, 
  LogOut, 
  Menu, 
  Mic, 
  MicOff 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useVoice } from '../../context/VoiceContext';

interface NavbarProps {
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleMobileMenu }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { isVoiceEnabled, setIsVoiceEnabled } = useVoice();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 h-16 sm:h-20 lg:h-24 flex items-center transition-all">
      <div className="w-full px-3.5 sm:px-6 lg:px-10 flex items-center justify-between">
        {/* Left: Mobile Toggle & Brand */}
        <div className="flex items-center gap-2 sm:gap-4">
          {isAuthenticated && (
            <button
              onClick={onToggleMobileMenu}
              className="p-2 sm:p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden transition min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            </button>
          )}

          <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2.5 sm:gap-3.5 group">
            <div className="w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-xl sm:rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-subtle group-hover:bg-brand-700 transition transform group-hover:scale-[1.02]">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 stroke-[2.2]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base sm:text-lg lg:text-xl tracking-tight text-slate-900">
                FitGenie<span className="text-brand-600">.ai</span>
              </span>
              <span className="hidden md:inline-flex text-[10px] lg:text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Clinical Health
              </span>
            </div>
          </Link>
        </div>

        {/* Right side navigation & user account */}
        <div className="flex items-center gap-2 sm:gap-4 lg:gap-5">
          {isAuthenticated ? (
            <>
              {/* Voice toggle button - hidden on small mobile, visible from md up */}
              <button
                onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                title={isVoiceEnabled ? "Voice Assistant Enabled" : "Voice Assistant Muted"}
                className={`hidden md:inline-flex items-center gap-2 px-3.5 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  isVoiceEnabled 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 shadow-2xs' 
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isVoiceEnabled ? (
                  <Mic className="w-3.5 h-3.5 text-emerald-600 stroke-[2.2] animate-pulse" />
                ) : (
                  <MicOff className="w-3.5 h-3.5 text-slate-400 stroke-[2]" />
                )}
                <span>Voice {isVoiceEnabled ? 'Active' : 'Muted'}</span>
              </button>

              {/* User profile capsule */}
              <div className="flex items-center gap-2 sm:gap-3 sm:pl-3 sm:border-l sm:border-slate-200">
                <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full bg-gradient-to-tr from-brand-600 to-teal-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center shadow-subtle shrink-0">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs lg:text-sm font-bold text-slate-900 leading-tight">{user?.name}</span>
                  <span className="text-[11px] text-slate-500 leading-tight mt-0.5 truncate max-w-[140px]">{user?.email}</span>
                </div>
                
                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-2 sm:p-2.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                >
                  <LogOut className="w-4 h-4 stroke-[2]" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => navigate('/login')}
                className="text-xs font-bold text-slate-700 hover:text-slate-900 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl transition"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-subtle transition"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
