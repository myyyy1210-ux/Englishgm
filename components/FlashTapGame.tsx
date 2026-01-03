
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { FLASH_TAP_DATA } from '../constants';
import { FlashTapItem } from '../types';

interface FlashTapGameProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const FlashTapGame: React.FC<FlashTapGameProps> = ({ onBack, onUpdateScore }) => {
  const [gameState, setGameState] = useState<'lobby' | 'briefing' | 'playing' | 'result'>('lobby');
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [rule, setRule] = useState<{ text_en: string; text_vi: string; tag: string } | null>(null);
  const [currentItem, setCurrentItem] = useState<FlashTapItem | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [speed, setSpeed] = useState(1500);
  const [combo, setCombo] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [aiSummary, setAiSummary] = useState('');

  const spawnTimerRef = useRef<number | null>(null);

  const generateRule = async (theme: string) => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const themeTags = Array.from(new Set(FLASH_TAP_DATA[theme].flatMap(i => i.tags)));
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Create a fast reflex game rule for the theme "${theme}". 
        Available tags: ${themeTags.join(', ')}.
        Choose ONE specific tag. 
        Return JSON: {"text_en": "Tap ONLY items that are...", "text_vi": "Chỉ chạm vào những thứ...", "tag": "tag_name"}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text_en: { type: Type.STRING },
              text_vi: { type: Type.STRING },
              tag: { type: Type.STRING }
            },
            required: ["text_en", "text_vi", "tag"]
          }
        }
      });
      
      const result = JSON.parse(response.text || '{}');
      setRule(result);
      setGameState('briefing');
    } catch (error) {
      setRule({ text_en: "Tap ONLY correct items!", text_vi: "Chạm vào những mục đúng!", tag: FLASH_TAP_DATA[theme][0].tags[0] });
      setGameState('briefing');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const spawnItem = useCallback(() => {
    if (!selectedTheme) return;
    const items = FLASH_TAP_DATA[selectedTheme];
    const random = items[Math.floor(Math.random() * items.length)];
    setCurrentItem(random);
    setFeedback(null);
  }, [selectedTheme]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTimeLeft(30);
    setCombo(0);
    setSpeed(1500);
    spawnItem();
  };

  useEffect(() => {
    let timer: number;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = window.setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      finishGame();
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  useEffect(() => {
    if (gameState === 'playing') {
      spawnTimerRef.current = window.setInterval(spawnItem, speed);
    }
    return () => { if (spawnTimerRef.current) clearInterval(spawnTimerRef.current); };
  }, [gameState, speed, spawnItem]);

  const finishGame = async () => {
    setGameState('result');
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Player scored ${score} with max combo ${combo} in Flash Tap (${selectedTheme}). Provide a 1-sentence funny reaction in both English and Vietnamese.`,
      });
      setAiSummary(response.text || "Lightning fast! / Nhanh như chớp!");
      onUpdateScore(score);
    } catch (e) {
      setAiSummary("Great focus! / Sự tập trung tuyệt vời!");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTap = () => {
    if (!currentItem || !rule) return;
    const isCorrect = currentItem.tags.includes(rule.tag);
    
    if (isCorrect) {
      setScore(s => s + 10 + (combo * 2));
      setCombo(c => c + 1);
      setFeedback(true);
      setSpeed(s => Math.max(600, s - 50));
      new Audio("https://cdn.pixabay.com/audio/2022/03/15/audio_fe65773a43.mp3").play().catch(() => {});
    } else {
      setCombo(0);
      setFeedback(false);
      new Audio("https://cdn.pixabay.com/audio/2022/03/10/audio_c976f63435.mp3").play().catch(() => {});
    }
    
    setTimeout(spawnItem, 200);
  };

  if (gameState === 'lobby') {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center animate-in fade-in duration-700">
        <h2 className="text-6xl font-black mb-12 academic-font text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 uppercase italic tracking-tighter">
          Flash Tap Challenge
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {Object.keys(FLASH_TAP_DATA).map(theme => (
            <button
              key={theme}
              onClick={() => { setSelectedTheme(theme); generateRule(theme); }}
              className="bg-white p-10 rounded-[3rem] border-4 border-slate-50 hover:border-cyan-400 transition-all shadow-xl hover:-translate-y-2 group"
            >
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">
                {theme === 'animals' ? '🐾' : theme === 'culture' ? '🏮' : theme === 'travel' ? '✈️' : '🌍'}
              </div>
              <span className="font-black uppercase tracking-widest text-sm text-slate-800">{theme}</span>
            </button>
          ))}
        </div>
        <button onClick={onBack} className="mt-16 text-slate-400 font-bold hover:text-indigo-600 transition-colors uppercase tracking-[0.2em] text-xs">
          ← Back to Games Hub
        </button>
      </div>
    );
  }

  if (gameState === 'briefing' && rule) {
    return (
      <div className="max-w-2xl mx-auto py-24 text-center animate-in zoom-in duration-500">
        <div className="bg-white p-16 rounded-[5rem] shadow-2xl border-t-[12px] border-cyan-400">
          <span className="inline-block px-6 py-2 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-10">AI Mission</span>
          <h2 className="text-5xl font-black text-slate-800 mb-6">{rule.text_en}</h2>
          <p className="text-2xl font-bold text-cyan-600 italic mb-12">"{rule.text_vi}"</p>
          <button onClick={startGame} className="w-full bg-slate-900 text-white py-6 rounded-full font-black text-2xl hover:bg-cyan-500 transition-all shadow-xl">
            I AM READY ⚡
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'playing' && currentItem) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 flex flex-col items-center">
        <div className="w-full flex justify-between bg-white p-8 rounded-[3rem] shadow-xl mb-12 border border-indigo-50">
          <div className="text-center">
            <span className="block text-[10px] font-black text-slate-300 uppercase mb-1">XP</span>
            <span className="text-4xl font-black text-indigo-600">{score}</span>
          </div>
          <div className="text-center">
            <span className="block text-[10px] font-black text-slate-300 uppercase mb-1">Time</span>
            <span className={`text-4xl font-black ${timeLeft < 5 ? 'text-rose-500 animate-pulse' : 'text-slate-700'}`}>{timeLeft}s</span>
          </div>
          <div className="text-center">
            <span className="block text-[10px] font-black text-slate-300 uppercase mb-1">Combo</span>
            <span className="text-4xl font-black text-fuchsia-500">x{combo}</span>
          </div>
        </div>

        <button
          onClick={handleTap}
          className={`w-72 h-72 rounded-[5rem] bg-white border-[12px] transition-all flex flex-col items-center justify-center shadow-2xl relative overflow-hidden group active:scale-90 ${
            feedback === true ? 'border-emerald-400' : feedback === false ? 'border-rose-400 animate-shake' : 'border-slate-100 hover:border-cyan-200'
          }`}
        >
          <div className="text-[100px] mb-2">{currentItem.icon}</div>
          <span className="text-2xl font-black text-slate-800 uppercase tracking-widest">{currentItem.text}</span>
          {feedback !== null && (
            <div className={`absolute top-4 font-black text-2xl animate-out fade-out duration-500 ${feedback ? 'text-emerald-500' : 'text-rose-500'}`}>
              {feedback ? '+10' : '-5'}
            </div>
          )}
        </button>

        <div className="mt-12 bg-indigo-50 px-10 py-4 rounded-full border border-indigo-100 text-indigo-600 font-bold animate-pulse">
          RULE: {rule?.text_en}
        </div>
      </div>
    );
  }

  if (gameState === 'result') {
    return (
      <div className="max-w-2xl mx-auto py-24 text-center animate-in zoom-in duration-500">
        <div className="bg-white p-20 rounded-[5rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-fuchsia-500 to-cyan-400"></div>
          <div className="text-8xl mb-8">🚀</div>
          <h2 className="text-5xl font-black text-slate-800 mb-8 academic-font">Mission Summary</h2>
          <div className="grid grid-cols-2 gap-8 mb-12">
            <div className="bg-slate-50 p-8 rounded-[3rem]">
              <span className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Final XP</span>
              <span className="text-5xl font-black text-indigo-600">{score}</span>
            </div>
            <div className="bg-slate-50 p-8 rounded-[3rem]">
              <span className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Focus Rank</span>
              <span className="text-3xl font-black text-slate-700">{score > 150 ? 'Lightning' : score > 80 ? 'Sharp' : 'Trainee'}</span>
            </div>
          </div>
          <p className="bg-cyan-50 p-8 rounded-[3rem] italic text-cyan-800 font-medium mb-12">{aiSummary}</p>
          <div className="flex gap-4">
            <button onClick={() => setGameState('lobby')} className="flex-1 bg-slate-900 text-white py-6 rounded-full font-black text-xl hover:bg-indigo-600 shadow-xl">Play Again</button>
            <button onClick={onBack} className="flex-1 bg-white border-4 border-slate-100 text-slate-400 py-6 rounded-full font-black text-xl">Back to Hub</button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default FlashTapGame;
