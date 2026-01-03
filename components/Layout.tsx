import React, { useState } from 'react';
import { View, User } from '../types';
import AuthModal from './AuthModal';

interface LayoutProps {
  children: React.ReactNode;
  activeView: View;
  onViewChange: (view: View) => void;
  currentUser: User | null;
  onLogin: (user: User) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange, currentUser, onLogin, onLogout }) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'modules', label: 'Modules' },
    { id: 'practice', label: 'Practice' },
    { id: 'games', label: 'Games' },
    { id: 'leaderboard', label: 'Leaderboard' },
  ];

  return (
    <div className="min-h-screen flex flex-col font-['Lexend']">
      <nav className="bg-white/80 backdrop-blur-md border-b border-indigo-50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-24 items-center">
            <div className="flex items-center">
              <span 
                className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent cursor-pointer tracking-tighter"
                onClick={() => onViewChange('home')}
              >
                EnglishGM
              </span>
            </div>
            
            <div className="hidden sm:flex sm:space-x-4 bg-indigo-50/50 p-2 rounded-full">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id as View)}
                  className={`px-6 py-3 rounded-full text-base font-bold transition-all duration-300 ${
                    activeView === item.id || (activeView === 'module-detail' && item.id === 'modules')
                      ? 'bg-white text-indigo-600 shadow-md scale-105'
                      : 'text-slate-500 hover:text-indigo-600 hover:scale-105'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center">
              {currentUser ? (
                <div className="relative">
                  <button 
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-3 bg-white border border-indigo-100 p-1.5 pr-5 rounded-full hover:shadow-lg transition-all"
                  >
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-xl">
                      {currentUser.avatar}
                    </div>
                    <div className="text-left hidden md:block">
                      <p className="text-sm font-black text-slate-800 leading-none mb-0.5">{currentUser.name}</p>
                      <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">{currentUser.score} XP</p>
                    </div>
                  </button>

                  {showProfileMenu && (
                    <div className="absolute right-0 mt-4 w-48 bg-white rounded-[2rem] shadow-2xl border border-indigo-50 p-3 animate-in slide-in-from-top-2 duration-200">
                      <button 
                        onClick={() => { onViewChange('leaderboard'); setShowProfileMenu(false); }}
                        className="w-full text-left px-5 py-3 hover:bg-indigo-50 rounded-2xl text-sm font-bold text-slate-600 transition-colors"
                      >
                        My Progress
                      </button>
                      <button 
                        onClick={() => { onLogout(); setShowProfileMenu(false); }}
                        className="w-full text-left px-5 py-3 hover:bg-rose-50 rounded-2xl text-sm font-bold text-rose-500 transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-8 py-3.5 bg-indigo-600 text-white rounded-full text-base font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all hover:-translate-y-0.5"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLogin={onLogin}
      />

      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-white border-t border-indigo-50 text-slate-500 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="w-12 h-1 bg-indigo-100 mx-auto mb-6 rounded-full"></div>
          <p className="academic-font italic text-lg mb-4 text-slate-400">"Language is the road map of a culture." — Rita Mae Brown</p>
          
          <div className="flex flex-col items-center gap-2 mb-6">
            <a 
              href="mailto:phamtragiang206@gmail.com" 
              className="flex items-center gap-2 text-indigo-500 hover:text-indigo-700 transition-colors font-medium group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              phamtragiang206@gmail.com
            </a>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-light">© 2024 EnglishGM. Made with ❤️ for English Learners.</p>
            <p className="text-xs text-slate-400 font-medium">Ôn luyện Tiếng Anh cho người học từ 13 tuổi trở lên.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;