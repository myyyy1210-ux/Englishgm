
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { VOCAB_MATCH_DATA } from '../constants';
import { VocabMatchPair } from '../types';

interface VocabMatchingGameProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

type GameMode = 'ipa' | 'icon';

const VocabMatchingGame: React.FC<VocabMatchingGameProps> = ({ onBack, onUpdateScore }) => {
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [gameMode, setGameMode] = useState<GameMode>('icon');
  const [items, setItems] = useState<VocabMatchPair[]>([]);
  const [leftCol, setLeftCol] = useState<VocabMatchPair[]>([]);
  const [rightCol, setRightCol] = useState<VocabMatchPair[]>([]);
  
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrongId, setWrongId] = useState<string | null>(null);
  
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'finished'>('lobby');
  const [level, setLevel] = useState(1);

  const startGame = (theme: string, mode: GameMode, selectedLevel: number = 1) => {
    const allData = [...VOCAB_MATCH_DATA[theme]];
    const pairCount = selectedLevel === 1 ? 4 : selectedLevel === 2 ? 6 : 8;
    const shuffledData = allData.sort(() => Math.random() - 0.5).slice(0, pairCount);
    
    setItems(shuffledData);
    setLeftCol([...shuffledData].sort(() => Math.random() - 0.5));
    setRightCol([...shuffledData].sort(() => Math.random() - 0.5));
    
    setSelectedTheme(theme);
    setGameMode(mode);
    setLevel(selectedLevel);
    setMatchedIds(new Set());
    setScore(0);
    setTimeLeft(60);
    setGameState('playing');
    setWrongId(null);
  };

  const playWord = (word: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    let timer: number;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('finished');
      onUpdateScore(score); // Add session score to total
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft, score]);

  useEffect(() => {
    if (selectedLeft && selectedRight) {
      if (selectedLeft === selectedRight) {
        setMatchedIds((prev) => {
          const next = new Set(prev).add(selectedLeft);
          const matchedItem = items.find(i => i.id === selectedLeft);
          if (matchedItem) playWord(matchedItem.word);
          
          if (next.size === items.length) {
            setTimeout(() => {
              setGameState('finished');
              onUpdateScore(score + 10); // Finish bonus
            }, 800);
          }
          return next;
        });
        setScore((s) => s + 10);
        setSelectedLeft(null);
        setSelectedRight(null);
      } else {
        setScore((s) => Math.max(0, s - 2));
        setWrongId(selectedLeft);
        
        setTimeout(() => {
          setSelectedLeft(null);
          setSelectedRight(null);
          setWrongId(null);
        }, 600);
      }
    }
  }, [selectedLeft, selectedRight, items, score]);

  if (gameState === 'lobby') {
    return (
      <div className="max-w-5xl mx-auto py-20 px-4 text-center animate-in fade-in duration-700">
        <h2 className="text-5xl font-black academic-font text-slate-800 mb-4">Vocab Matcher Arena</h2>
        <p className="text-slate-400 text-xl mb-12 font-medium italic">Master pronunciation and visual recognition through academic matching.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
          {Object.keys(VOCAB_MATCH_DATA).map(theme => (
            <div key={theme} className="bg-white p-10 rounded-[4rem] border-2 border-slate-50 shadow-2xl shadow-indigo-100/30 flex flex-col items-center group hover:-translate-y-2 transition-transform duration-500">
              <div className="text-7xl mb-6 transform group-hover:scale-110 transition-transform duration-500">
                {theme === 'animals' ? '🐾' : theme === 'culture' ? '🎎' : theme === 'travel' ? '✈️' : '🌍'}
              </div>
              <h3 className="text-2xl font-black text-slate-700 uppercase tracking-widest mb-8">{theme}</h3>
              
              <div className="w-full space-y-6">
                <div className="flex flex-col gap-3">
                   <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest text-left ml-4">Select Difficulty</span>
                   <div className="flex gap-2">
                     {[1, 2, 3].map(l => (
                       <button 
                         key={l}
                         onClick={() => startGame(theme, 'icon', l)}
                         className={`flex-1 py-3 rounded-2xl font-black text-xs transition-all border-2 ${
                           l === 1 ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-600 hover:text-white' :
                           l === 2 ? 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-600 hover:text-white' :
                           'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-600 hover:text-white'
                         }`}
                       >
                         Lvl {l} {l === 1 ? '(Basic)' : l === 2 ? '(Pro)' : '(Master)'}
                       </button>
                     ))}
                   </div>
                </div>

                <div className="h-px bg-slate-100 w-full"></div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => startGame(theme, 'ipa', 2)}
                    className="flex-1 bg-indigo-50 text-indigo-600 py-4 rounded-3xl font-black text-sm hover:bg-indigo-600 hover:text-white transition-all shadow-sm border border-indigo-100"
                  >
                    Match IPA symbols
                  </button>
                  <button 
                    onClick={() => startGame(theme, 'icon', 2)}
                    className="flex-1 bg-slate-900 text-white py-4 rounded-3xl font-black text-sm hover:bg-indigo-600 transition-all shadow-xl"
                  >
                    Match Icons
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <button onClick={onBack} className="mt-16 text-slate-400 font-bold hover:text-indigo-600 transition-colors uppercase tracking-[0.2em] text-xs">
          ← Back to Games Hub
        </button>
      </div>
    );
  }

  if (gameState === 'finished') {
    return (
      <div className="max-w-3xl mx-auto py-20 px-6 text-center animate-in zoom-in duration-500">
        <div className="bg-white p-16 rounded-[5rem] shadow-2xl border-4 border-indigo-50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500"></div>
          
          <div className="text-9xl mb-8 animate-bounce-slow">
            {timeLeft === 0 ? '⏰' : '🏅'}
          </div>
          
          <h2 className="text-5xl font-black text-slate-800 mb-4 academic-font">
            {timeLeft === 0 ? "Time's Up!" : "Vocabulary Master!"}
          </h2>
          
          <p className="text-slate-400 text-xl mb-12 font-medium">
            {timeLeft === 0 
              ? `You matched ${matchedIds.size} pairs. Don't give up, try again!` 
              : `Splendid! You successfully mastered the ${selectedTheme} lexicon at Level ${level}.`}
          </p>
          
          <div className="grid grid-cols-2 gap-8 mb-16 max-w-md mx-auto">
            <div className="bg-indigo-50 p-8 rounded-[3rem] border border-indigo-100">
              <span className="block text-xs font-black text-indigo-300 uppercase tracking-[0.2em] mb-2">Final Score</span>
              <span className="text-5xl font-black text-indigo-600">{score}</span>
            </div>
            <div className="bg-emerald-50 p-8 rounded-[3rem] border border-emerald-100">
              <span className="block text-xs font-black text-emerald-300 uppercase tracking-[0.2em] mb-2">Time Left</span>
              <span className="text-5xl font-black text-emerald-500">{timeLeft}s</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button 
              onClick={() => startGame(selectedTheme!, gameMode, level)}
              className="px-12 py-6 bg-indigo-600 text-white rounded-full font-black text-xl shadow-2xl shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              Try Again
            </button>
            <button 
              onClick={() => setGameState('lobby')}
              className="px-12 py-6 bg-white border-3 border-slate-100 text-slate-500 rounded-full font-black text-xl hover:bg-slate-50 transition-all"
            >
              Other Themes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-8">
        <div className="flex items-center gap-6">
          <button onClick={() => setGameState('lobby')} className="w-14 h-14 rounded-full bg-white border-2 border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all shadow-md hover:shadow-lg">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h2 className="text-4xl font-black text-slate-800 academic-font capitalize flex items-center gap-3">
              {selectedTheme} Challenge
              <span className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-full uppercase tracking-widest font-black">Level {level}</span>
            </h2>
            <p className="text-slate-400 font-medium">Mode: {gameMode === 'ipa' ? 'Linguistic (IPA)' : 'Visual (Icons)'}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-12 bg-white px-12 py-6 rounded-[3rem] shadow-2xl border border-indigo-50 text-center min-w-[140px]">
          <div className="text-center">
             <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Time Limit</span>
             <span className={`text-3xl font-black transition-all ${timeLeft < 10 ? 'text-rose-500 animate-pulse scale-110' : 'text-slate-700'}`}>{timeLeft}s</span>
          </div>
          <div className="w-px h-12 bg-slate-100"></div>
          <div className="text-center">
             <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Total Points</span>
             <span className="text-3xl font-black text-indigo-600">{score}</span>
          </div>
        </div>
      </div>

      <div className="mb-14 h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner border border-white">
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 transition-all duration-700 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
          style={{ width: `${(matchedIds.size / items.length) * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-12 md:gap-32 max-w-5xl mx-auto items-start">
        <div className="space-y-5">
          <span className="block text-center text-xs font-black text-slate-300 uppercase tracking-[0.4em] mb-8">Academic Terminology</span>
          {leftCol.map((item) => {
            const isMatched = matchedIds.has(item.id);
            const isSelected = selectedLeft === item.id;
            const isWrong = wrongId === item.id;
            
            return (
              <button
                key={item.id}
                disabled={isMatched || isWrong}
                onClick={() => setSelectedLeft(item.id)}
                className={`w-full p-8 rounded-[2.5rem] border-4 transition-all font-black text-xl text-left flex items-center justify-between group relative overflow-hidden ${
                  isMatched ? 'bg-emerald-50 border-emerald-200 text-emerald-400 opacity-40 translate-x-4 shadow-none' :
                  isWrong ? 'bg-rose-50 border-rose-400 text-rose-500 animate-shake' :
                  isSelected ? 'bg-indigo-600 border-indigo-400 text-white shadow-2xl -translate-y-1 scale-105' :
                  'bg-white border-slate-50 hover:border-indigo-200 text-slate-700 hover:shadow-2xl hover:-translate-y-1'
                }`}
              >
                <div className="flex items-center gap-4">
                  {isMatched && <div className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center text-sm shadow-md">✓</div>}
                  {item.word}
                </div>
                {!isMatched && (
                  <div className={`w-3 h-3 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-100 group-hover:bg-indigo-300'} transition-colors`}></div>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-5">
          <span className="block text-center text-xs font-black text-slate-300 uppercase tracking-[0.4em] mb-8">
            {gameMode === 'ipa' ? 'Phonetic Mapping' : 'Visual Mapping'}
          </span>
          {rightCol.map((item) => {
            const isMatched = matchedIds.has(item.id);
            const isSelected = selectedRight === item.id;
            
            return (
              <button
                key={item.id}
                disabled={isMatched}
                onClick={() => setSelectedRight(item.id)}
                className={`w-full p-8 rounded-[2.5rem] border-4 transition-all font-bold text-center group relative overflow-hidden ${
                  isMatched ? 'bg-emerald-50 border-emerald-200 text-emerald-400 opacity-40 -translate-x-4 shadow-none' :
                  isSelected ? 'bg-indigo-600 border-indigo-400 text-white shadow-2xl -translate-y-1 scale-105' :
                  'bg-white border-slate-50 hover:border-indigo-200 text-slate-700 hover:shadow-2xl hover:-translate-y-1'
                }`}
              >
                <div className={`${gameMode === 'icon' ? 'text-6xl py-1' : 'text-2xl py-3'} transition-transform group-hover:scale-110 duration-500 font-mono`}>
                  {gameMode === 'ipa' ? item.ipa : item.icon}
                </div>
                {isMatched && (
                   <div className="absolute top-2 right-4 text-xs font-black text-emerald-400 opacity-50 uppercase tracking-widest">Matched</div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default VocabMatchingGame;
