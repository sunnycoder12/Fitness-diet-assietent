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
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 h-24 flex items-center transition-all">
      <div className="w-full px-6 sm:px-8 lg:px-10 flex items-center justify-between">
        {/* Left: Mobile Toggle & Brand */}
        <div className="flex items-center gap-4">
          {isAuthenticated && (
            <button
              onClick={onToggleMobileMenu}
              className="p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden transition"
              aria-label="Toggle Navigation Menu"
            >
              <Menu className="w-6 h-6 stroke-[2]" />
            </button>
          )}

          <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-3.5 group">
            <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-subtle group-hover:bg-brand-700 transition transform group-hover:scale-[1.02]">
              <Activity className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-extrabold text-xl tracking-tight text-slate-900">
                FitGenie<span className="text-brand-600">.ai</span>
              </span>
              <span className="hidden sm:inline-flex text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Clinical Health
              </span>
            </div>
          </Link>
        </div>

        {/* Right side navigation & user account */}
        <div className="flex items-center gap-4 sm:gap-5">
          {isAuthenticated ? (
            <>
              {/* Voice toggle button */}
              <button
                onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                title={isVoiceEnabled ? "Voice Assistant Enabled" : "Voice Assistant Muted"}
                className={`hidden sm:inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  isVoiceEnabled 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 shadow-2xs' 
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isVoiceEnabled ? (
                  <Mic className="w-4 h-4 text-emerald-600 stroke-[2.2] animate-pulse" />
                ) : (
                  <MicOff className="w-4 h-4 text-slate-400 stroke-[2]" />
                )}
                <span>Voice {isVoiceEnabled ? 'Active' : 'Muted'}</span>
              </button>

              {/* User profile capsule */}
              <div className="flex items-center gap-3.5 pl-3.5 border-l border-slate-200">
                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-brand-600 to-teal-700 text-white font-extrabold text-sm flex items-center justify-center shadow-subtle">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden md:flex flex-col text-left">
                  <span className="text-sm font-bold text-slate-900 leading-tight">{user?.name}</span>
                  <span className="text-xs text-slate-500 leading-tight mt-0.5 truncate max-w-[160px]">{user?.email}</span>
                </div>
                
                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-2.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition ml-1"
                >
                  <LogOut className="w-4 h-4 stroke-[2]" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/login')}
                className="text-xs font-bold text-slate-700 hover:text-slate-900 px-4 py-2.5 rounded-xl transition"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-subtle transition"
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
