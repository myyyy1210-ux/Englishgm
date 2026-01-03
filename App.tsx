
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Layout from './components/Layout';
import ModuleDetail from './components/ModuleDetail';
import ListeningTest from './components/ListeningTest';
import SpeakingPractice from './components/SpeakingPractice';
import ReadingPractice from './components/ReadingPractice';
import WritingPractice from './components/WritingPractice';
import LuckyWheelGame from './components/LuckyWheelGame';
import VocabMatchingGame from './components/VocabMatchingGame';
import EscapeRoomGame from './components/EscapeRoomGame';
import RolePlayGame from './components/RolePlayGame';
import AIChatbox from './components/AIChatbox';
import { View, ModuleData, User, LeaderboardEntry } from './types';
import { MODULES, LEADERBOARD } from './constants';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('home');
  const [selectedModule, setSelectedModule] = useState<ModuleData | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [checkingKey, setCheckingKey] = useState(true);

  // Fix: Mandatory initial check for Gemini 3 Pro API Key selection
  useEffect(() => {
    const checkKeyStatus = async () => {
      if (window.aistudio) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      }
      setCheckingKey(false);
    };
    checkKeyStatus();
  }, []);

  useEffect(() => {
    const clickSound = new Audio("https://cdn.pixabay.com/audio/2022/03/15/audio_5027877e87.mp3");
    clickSound.volume = 0.35;
    clickSound.preload = "auto";

    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button, a, [role="button"], input, .card-3d')) {
        clickSound.currentTime = 0;
        clickSound.play().catch(() => {});
      }
    };

    window.addEventListener('mousedown', handleGlobalClick);
    return () => window.removeEventListener('mousedown', handleGlobalClick);
  }, []);

  const handleModuleClick = (module: ModuleData) => {
    setSelectedModule(module);
    setActiveView('module-detail');
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveView('home');
  };

  const updateScore = useCallback((points: number) => {
    if (!currentUser) return;
    setCurrentUser(prev => {
      if (!prev) return null;
      return { ...prev, score: prev.score + points };
    });
  }, [currentUser]);

  // Fix: Mandatory key selection handler for Gemini 3 Pro features
  const handleOpenKeySelector = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Guideline: Assume success to avoid race condition
      setHasApiKey(true);
    }
  };

  const dynamicLeaderboard = useMemo(() => {
    let list: LeaderboardEntry[] = [...LEADERBOARD];
    if (currentUser) {
      const exists = list.find(entry => entry.name === currentUser.name);
      if (!exists) {
        list.push({ rank: 0, name: currentUser.name, score: currentUser.score, badge: 'Student', isCurrentUser: true });
      } else {
        list = list.map(entry => entry.name === currentUser.name ? { ...entry, score: currentUser.score, isCurrentUser: true } : entry);
      }
    }
    return list.sort((a, b) => b.score - a.score).map((entry, index) => ({ ...entry, rank: index + 1 }));
  }, [currentUser]);

  const renderContent = () => {
    if (checkingKey) return null;

    // Fix: Mandatory blocking UI for API Key selection (Gemini 3 Pro requirements)
    if (!hasApiKey) {
      return (
        <div className="min-h-[80vh] flex items-center justify-center p-4">
          <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-indigo-50 max-w-lg w-full text-center">
            <div className="w-24 h-24 bg-indigo-50 rounded-[2.5rem] flex items-center justify-center text-5xl mb-8 mx-auto animate-float">🔑</div>
            <h2 className="text-3xl font-black text-slate-900 mb-4 academic-font">Project Key Required</h2>
            <p className="text-slate-500 mb-8 font-medium">
              To use professional AI speaking and writing analysis, you must select your own Gemini API key from a paid Google Cloud project.
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="block text-indigo-500 hover:underline mt-2 font-black text-xs uppercase tracking-widest">View Billing Docs</a>
            </p>
            <button 
              onClick={handleOpenKeySelector}
              className="w-full py-5 bg-indigo-600 text-white rounded-full font-black text-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
            >
              Select Your Key
            </button>
          </div>
        </div>
      );
    }

    switch (activeView) {
      case 'home':
        return (
          <div className="animate-in fade-in duration-1000 relative">
            <section className="relative min-h-[90vh] flex items-center justify-center px-4 py-20 z-10">
              <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-7 text-center lg:text-left">
                  <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/70 backdrop-blur-xl border border-indigo-100 rounded-full shadow-lg mb-10 animate-in slide-in-from-left-12 duration-1000">
                    <span className="flex h-3 w-3 rounded-full bg-indigo-600 animate-ping"></span>
                    <span className="text-[11px] font-black uppercase tracking-[0.25em] text-indigo-800">Your Academic Portal is Live</span>
                  </div>
                  <h1 className="text-6xl md:text-9xl font-black text-slate-900 leading-[0.95] mb-12 academic-font tracking-tighter">
                    Discover <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-500 to-indigo-800">english every day</span>
                  </h1>
                  <div className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start">
                    <button onClick={() => setActiveView('modules')} className="group px-14 py-6 bg-indigo-600 text-white rounded-[2.5rem] font-black text-xl shadow-2xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-4">
                      Start
                      <svg className="w-6 h-6 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3.5"><path d="M14 5l7 7-7 7M21 12H3"/></svg>
                    </button>
                    <button onClick={() => setActiveView('games')} className="px-14 py-6 bg-white/80 backdrop-blur-md text-slate-700 border border-indigo-50 rounded-[2.5rem] font-black text-xl hover:border-indigo-200 transition-all shadow-xl">
                      Play Games 🎡
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-5 relative perspective-1000 hidden lg:block">
                  <div className="card-3d bg-white/90 backdrop-blur-2xl p-12 rounded-[5rem] shadow-2xl border border-white/50 relative overflow-hidden group">
                    <div className="inner-3d relative z-10 flex flex-col items-center">
                      <div className="w-52 h-52 bg-gradient-to-br from-indigo-50 to-purple-600 rounded-[4rem] flex items-center justify-center text-[8rem] shadow-2xl ring-[12px] ring-white">🦉</div>
                      <div className="text-center mt-10">
                        <h2 className="text-4xl font-black text-slate-800 academic-font">Prof. Hoot</h2>
                        <div className="inline-block px-5 py-2 bg-indigo-50 text-indigo-600 text-xs font-black rounded-full uppercase mt-2">English Support</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        );
      case 'modules':
        return (
          <div className="max-w-7xl mx-auto px-4 py-16 animate-in slide-in-from-bottom-8 duration-700">
            <h2 className="text-6xl font-black text-slate-800 academic-font mb-20 text-center">Modules</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              {MODULES.map((module) => (
                <div key={module.id} onClick={() => handleModuleClick(module)} className="card-3d group relative bg-white p-10 rounded-[4rem] border border-slate-50 shadow-xl hover:shadow-2xl cursor-pointer text-center transition-all">
                  <div className={`relative w-36 h-36 mx-auto bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-[3rem] flex items-center justify-center text-7xl shadow-2xl transition-all group-hover:-translate-y-4`}>
                    {module.icon}
                  </div>
                  <h3 className="text-3xl font-black text-slate-800 mt-10 mb-4">{module.title}</h3>
                  <p className="text-slate-400 italic mb-10">"{module.description}"</p>
                  <div className="inline-flex items-center px-10 py-4 bg-slate-900 text-white rounded-full font-black text-sm group-hover:bg-indigo-600 transition-all">Enter Unit</div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'games':
        return (
          <div className="max-w-7xl mx-auto px-4 py-20 animate-in slide-in-from-bottom-12 duration-700">
            <div className="text-center mb-16">
              <span className="inline-block px-5 py-2 bg-indigo-50 text-indigo-600 rounded-full text-xs font-black uppercase tracking-[0.25em] mb-4">Time for Fun! ✨</span>
              <h2 className="text-6xl font-black text-slate-800 academic-font tracking-tight">Play & learn center 🌈</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-12 max-w-4xl mx-auto">
              {[
                { title: 'Lucky wheel', desc: 'Spin for surprises!', icon: '🎡', view: 'lucky-wheel', color: 'from-pink-400 to-rose-500' },
                { title: 'Vocab match', desc: 'Linguistic matching!', icon: '🧩', view: 'vocab-match', color: 'from-emerald-400 to-teal-500' },
                { title: 'Escape room', desc: 'Unlock unit trials!', icon: '🔑', view: 'escape-room', color: 'from-slate-700 to-slate-900' },
                { title: 'Role-play', desc: 'Become a story star!', icon: '🎭', view: 'role-play', color: 'from-orange-300 to-amber-500' },
              ].map((game, idx) => (
                <div key={idx} className="group relative perspective-1000">
                  <div className={`relative bg-white p-12 rounded-[4rem] border border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col items-center text-center bouncy-hover h-full`}>
                    <div className={`w-28 h-28 bg-gradient-to-br ${game.color} rounded-[2.5rem] flex items-center justify-center text-6xl mb-8 shadow-lg transition-all group-hover:scale-110`}>
                      {game.icon}
                    </div>
                    <h3 className="text-3xl font-black text-slate-800 mb-2">{game.title}</h3>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-10">{game.desc}</p>
                    <button 
                      onClick={() => setActiveView(game.view as View)} 
                      className={`w-full py-5 mt-auto bg-gradient-to-r ${game.color} text-white rounded-full font-black text-lg shadow-lg hover:brightness-110 active:scale-95 transition-all`}
                    >
                      Play Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'lucky-wheel':
        return <LuckyWheelGame onBack={() => setActiveView('games')} onUpdateScore={updateScore} />;
      case 'vocab-match':
        return <VocabMatchingGame onBack={() => setActiveView('games')} onUpdateScore={updateScore} />;
      case 'escape-room':
        return <EscapeRoomGame onBack={() => setActiveView('games')} onUpdateScore={updateScore} />;
      case 'role-play':
        return <RolePlayGame onBack={() => setActiveView('games')} onUpdateScore={updateScore} />;
      case 'leaderboard':
        return (
          <div className="max-w-4xl mx-auto px-4 py-20 animate-in fade-in duration-700">
            <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-indigo-50">
              <div className="bg-indigo-950 p-12 text-center text-white">
                <h2 className="text-5xl font-black academic-font mb-3">Scholars</h2>
                <p className="text-indigo-300">Leading the way in English Mastery.</p>
              </div>
              <div className="p-10">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-400 text-xs font-black uppercase tracking-widest">
                      <th className="px-8 py-6">Rank</th>
                      <th className="px-8 py-6">Name</th>
                      <th className="px-8 py-6 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {dynamicLeaderboard.map((user) => (
                      <tr key={user.name} className={`group ${user.isCurrentUser ? 'bg-indigo-50' : ''}`}>
                        <td className="px-8 py-8 font-black text-xl text-slate-400">{user.rank}</td>
                        <td className="px-8 py-8 font-black text-slate-800 text-xl">{user.name} {user.isCurrentUser && " (You)"}</td>
                        <td className="px-8 py-8 text-right font-mono text-indigo-600 font-black text-2xl">{user.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 'practice':
        return (
          <div className="max-w-5xl mx-auto px-4 py-20 text-center animate-in zoom-in duration-500">
             <div className="bg-white p-16 rounded-[4rem] shadow-2xl border border-indigo-50">
               <h2 className="text-4xl font-black text-slate-800 mb-12">Skill training</h2>
               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                 {[
                   { skill: 'Listening', icon: '🎧', view: 'listening-test' },
                   { skill: 'Speaking', icon: '🎤', view: 'practice-speaking' },
                   { skill: 'Reading', icon: '📚', view: 'practice-reading' },
                   { skill: 'Writing', icon: '✍️', view: 'practice-writing' }
                 ].map((item, idx) => (
                   <button key={idx} onClick={() => item.view && setActiveView(item.view as any)} className="group bg-slate-50 p-10 rounded-[2.5rem] hover:bg-white hover:shadow-xl transition-all">
                     <div className="text-5xl mb-6 transform group-hover:scale-125 transition-transform">{item.icon}</div>
                     <span className="font-black text-slate-700 text-sm uppercase">{item.skill}</span>
                   </button>
                 ))}
               </div>
             </div>
          </div>
        );
      case 'listening-test':
        return <ListeningTest onBack={() => setActiveView('practice')} onUpdateScore={updateScore} />;
      case 'practice-speaking':
        return <SpeakingPractice onBack={() => setActiveView('practice')} onUpdateScore={updateScore} />;
      case 'practice-reading':
        return <ReadingPractice onBack={() => setActiveView('practice')} onUpdateScore={updateScore} />;
      case 'practice-writing':
        return <WritingPractice onBack={() => setActiveView('practice')} onUpdateScore={updateScore} />;
      case 'module-detail':
        return selectedModule ? <ModuleDetail module={selectedModule} onBack={() => setActiveView('modules')} onUpdateScore={updateScore} /> : null;
      default: return null;
    }
  };

  return (
    <Layout activeView={activeView} onViewChange={setActiveView} currentUser={currentUser} onLogin={handleLogin} onLogout={handleLogout}>
      {renderContent()}
      <AIChatbox />
    </Layout>
  );
};

export default App;
