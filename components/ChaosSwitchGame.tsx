
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { CHAOS_SWITCH_DATA } from '../constants';
import { ChaosItem, ChaosRule } from '../types';

interface ChaosSwitchGameProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const ChaosSwitchGame: React.FC<ChaosSwitchGameProps> = ({ onBack, onUpdateScore }) => {
  const [gameState, setGameState] = useState<'lobby' | 'briefing' | 'playing' | 'result'>('lobby');
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [currentRule, setCurrentRule] = useState<ChaosRule | null>(null);
  const [activeItems, setActiveItems] = useState<(ChaosItem & { pos: { x: number, y: number }, key: string })[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [combo, setCombo] = useState(0);
  const [isGlitching, setIsGlitching] = useState(false);
  const [aiFeedback, setAiFeedback] = useState('');
  const [stats, setStats] = useState({ reaction: 0, focus: 0, adaptability: 0, taps: 0, mistakes: 0 });

  const gameTimerRef = useRef<number | null>(null);
  const spawnTimerRef = useRef<number | null>(null);
  const chaosTimerRef = useRef<number | null>(null);
  const turnCounterRef = useRef(0);

  // AI Game Master - Generate Rules
  const generateRule = async (isSwitch: boolean = false) => {
    if (isSwitch) setIsGlitching(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const attributes = Array.from(new Set(CHAOS_SWITCH_DATA[selectedTheme || 'review'].flatMap(i => i.attributes)));
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Create a chaotic reflex rule for "${selectedTheme}". 
        Attributes: ${attributes.join(', ')}. 
        Include a target attribute and whether it's reverse mode.
        JSON format: {"text_en": "string", "text_vi": "string", "target_attribute": "string", "is_reverse": boolean}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text_en: { type: Type.STRING },
              text_vi: { type: Type.STRING },
              target_attribute: { type: Type.STRING },
              is_reverse: { type: Type.BOOLEAN }
            },
            required: ["text_en", "text_vi", "target_attribute", "is_reverse"]
          }
        }
      });
      
      const newRule = JSON.parse(response.text || '{}');
      setCurrentRule(newRule);
      if (isSwitch) {
        setTimeout(() => setIsGlitching(false), 800);
      } else {
        setGameState('briefing');
      }
    } catch (e) {
      setCurrentRule({ text_en: "Tap anything nature!", text_vi: "Chạm vào thiên nhiên!", target_attribute: "nature", is_reverse: false });
      setGameState('briefing');
      setIsGlitching(false);
    }
  };

  const spawnItems = useCallback(() => {
    if (!selectedTheme) return;
    const pool = CHAOS_SWITCH_DATA[selectedTheme];
    const newItems = Array.from({ length: 6 }).map(() => {
      const item = pool[Math.floor(Math.random() * pool.length)];
      return {
        ...item,
        key: Math.random().toString(36).substr(2, 9),
        pos: { x: Math.random() * 80 + 10, y: Math.random() * 80 + 10 }
      };
    });
    setActiveItems(newItems);
  }, [selectedTheme]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTimeLeft(45);
    setCombo(0);
    turnCounterRef.current = 0;
    spawnItems();
  };

  const handleTap = (item: ChaosItem) => {
    if (!currentRule) return;
    
    const hasAttr = item.attributes.includes(currentRule.target_attribute);
    const isCorrect = currentRule.is_reverse ? !hasAttr : hasAttr;
    
    setStats(prev => ({ ...prev, taps: prev.taps + 1 }));

    if (isCorrect) {
      setScore(s => s + 10 + (combo * 2));
      setCombo(c => c + 1);
      setStats(prev => ({ ...prev, reaction: prev.reaction + 1, focus: prev.focus + 1 }));
      new Audio("https://cdn.pixabay.com/audio/2022/03/15/audio_fe65773a43.mp3").play().catch(() => {});
    } else {
      setCombo(0);
      setStats(prev => ({ ...prev, mistakes: prev.mistakes + 1 }));
      new Audio("https://cdn.pixabay.com/audio/2022/03/10/audio_c976f63435.mp3").play().catch(() => {});
    }

    turnCounterRef.current += 1;
    if (turnCounterRef.current >= 4) {
      turnCounterRef.current = 0;
      setStats(prev => ({ ...prev, adaptability: prev.adaptability + 1 }));
      generateRule(true);
    }
    
    spawnItems();
  };

  useEffect(() => {
    if (gameState === 'playing') {
      gameTimerRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            finishGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (gameTimerRef.current) clearInterval(gameTimerRef.current); };
  }, [gameState]);

  const finishGame = async () => {
    setGameState('result');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Player finished Chaos Switch. Score: ${score}, Adaptability: ${stats.adaptability}, Taps: ${stats.taps}. Provide a 1-sentence analytical reaction in both English and Vietnamese.`,
      });
      setAiFeedback(response.text || "You have a strong focus under pressure.");
      onUpdateScore(score);
    } catch (e) {
      setAiFeedback("Impressive reaction speed! / Tốc độ phản xạ rất ấn tượng!");
    }
  };

  if (gameState === 'lobby') {
    return (
      <div className="max-w-6xl mx-auto py-20 px-4 text-center animate-in fade-in duration-700 bg-slate-950 rounded-[5rem] border-4 border-slate-900 shadow-2xl">
        <h2 className="text-7xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-lime-400 italic tracking-tighter uppercase">
          Chaos Switch
        </h2>
        <p className="text-slate-400 font-bold mb-16 tracking-widest uppercase text-xs">AI-Driven Reflex Test</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.keys(CHAOS_SWITCH_DATA).map(theme => (
            <button
              key={theme}
              onClick={() => { setSelectedTheme(theme); generateRule(); }}
              className="bg-slate-900 p-8 rounded-[2rem] border-2 border-slate-800 hover:border-cyan-400 transition-all hover:-translate-y-2 group"
            >
              <div className="text-4xl mb-4 group-hover:scale-125 transition-transform">
                {theme === 'animals' ? '🐾' : theme === 'culture' ? '🏮' : theme === 'history' ? '🏺' : theme === 'travel' ? '✈️' : theme === 'environment' ? '🌍' : '🔄'}
              </div>
              <span className="font-black uppercase tracking-tighter text-slate-500 group-hover:text-cyan-400 text-xs">{theme}</span>
            </button>
          ))}
        </div>
        <button onClick={onBack} className="mt-16 text-slate-700 font-bold hover:text-indigo-600 transition-colors uppercase tracking-[0.2em] text-xs">
          ← ABORT MISSION
        </button>
      </div>
    );
  }

  if (gameState === 'briefing' && currentRule) {
    return (
      <div className="max-w-2xl mx-auto py-24 text-center animate-in zoom-in duration-500">
        <div className="bg-slate-900 p-16 rounded-[5rem] shadow-2xl border-t-[12px] border-fuchsia-500">
          <div className="w-20 h-20 bg-fuchsia-500 rounded-full flex items-center justify-center mx-auto mb-10 text-white text-3xl animate-pulse">🤖</div>
          <h2 className="text-4xl font-black text-white mb-6 uppercase tracking-tighter">{currentRule.text_en}</h2>
          <p className="text-xl font-bold text-fuchsia-400 italic mb-12">"{currentRule.text_vi}"</p>
          <button onClick={startGame} className="w-full bg-white text-slate-900 py-6 rounded-full font-black text-2xl hover:bg-cyan-400 transition-all shadow-xl active:scale-95">
            INITIATE ⚡
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'playing' && currentRule) {
    return (
      <div className={`fixed inset-0 bg-slate-950 flex flex-col items-center justify-center p-8 transition-colors duration-100 ${isGlitching ? 'bg-fuchsia-900/40' : ''}`}>
        <div className={`absolute inset-0 pointer-events-none glitch-overlay ${isGlitching ? 'opacity-30' : 'opacity-0'}`}></div>
        
        <div className="w-full max-w-5xl flex justify-between items-center mb-12 relative z-10">
          <div className="text-left">
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">XP EARNED</span>
             <span className="text-5xl font-black text-cyan-400">{score}</span>
          </div>
          <div className="text-center">
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">STABILITY</span>
             <span className={`text-6xl font-black ${timeLeft < 10 ? 'text-rose-500 animate-ping' : 'text-white'}`}>{timeLeft}s</span>
          </div>
          <div className="text-right">
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">ADAPT COMBO</span>
             <span className="text-5xl font-black text-fuchsia-500">x{combo}</span>
          </div>
        </div>

        <div className="relative w-full h-[60vh] bg-slate-900/50 rounded-[4rem] border-2 border-slate-800 overflow-hidden">
          {isGlitching ? (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950 z-50">
               <div className="text-5xl font-black text-white italic animate-bounce uppercase">RULE CHANGING...</div>
            </div>
          ) : (
            activeItems.map(item => (
              <button
                key={item.key}
                onClick={() => handleTap(item)}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 bg-white/5 hover:bg-white/10 p-6 rounded-[2rem] border-2 border-white/10 hover:border-cyan-400 transition-all active:scale-90 group"
                style={{ left: `${item.pos.x}%`, top: `${item.pos.y}%` }}
              >
                <div className="text-6xl mb-2">{item.icon}</div>
                <div className="text-[8px] font-black text-slate-500 uppercase tracking-tighter group-hover:text-cyan-400">{item.label}</div>
              </button>
            ))
          )}
        </div>

        <div className="mt-12 bg-slate-900 px-12 py-5 rounded-full border border-slate-800 text-white font-black text-xl tracking-tight uppercase shadow-2xl flex items-center gap-4">
          <span className="text-cyan-400">MISSION:</span> {currentRule.text_en}
        </div>
      </div>
    );
  }

  if (gameState === 'result') {
    return (
      <div className="max-w-4xl mx-auto py-20 px-6 text-center animate-in zoom-in duration-500">
        <div className="bg-slate-900 p-16 rounded-[5rem] shadow-2xl border-4 border-slate-800 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-lime-400"></div>
          <h2 className="text-6xl font-black text-white mb-12 academic-font italic tracking-tighter">Mission Over</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-slate-950 p-10 rounded-[3rem]">
              <span className="block text-[10px] font-black text-slate-600 uppercase mb-2">Reaction</span>
              <span className="text-4xl font-black text-cyan-400">{Math.min(100, (stats.reaction / stats.taps || 0) * 100).toFixed(0)}%</span>
            </div>
            <div className="bg-slate-950 p-10 rounded-[3rem]">
              <span className="block text-[10px] font-black text-slate-600 uppercase mb-2">Adaptability</span>
              <span className="text-4xl font-black text-fuchsia-500">{stats.adaptability}</span>
            </div>
            <div className="bg-slate-950 p-10 rounded-[3rem]">
              <span className="block text-[10px] font-black text-slate-600 uppercase mb-2">Total Score</span>
              <span className="text-4xl font-black text-lime-400">{score}</span>
            </div>
          </div>

          <div className="bg-slate-800 p-8 rounded-[3rem] text-slate-200 italic font-medium text-lg border border-slate-700 mb-12">
            "{aiFeedback}"
          </div>

          <div className="flex gap-4">
            <button onClick={() => setGameState('lobby')} className="flex-1 bg-white text-slate-900 py-6 rounded-full font-black text-xl hover:bg-cyan-400 transition-all shadow-xl active:scale-95">Re-Engage</button>
            <button onClick={onBack} className="flex-1 bg-slate-950 text-slate-500 border-2 border-slate-800 py-6 rounded-full font-black text-xl hover:bg-slate-900 transition-all">Hub Access</button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default ChaosSwitchGame;
