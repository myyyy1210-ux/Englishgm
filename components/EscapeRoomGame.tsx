
import React, { useState, useEffect, useRef } from 'react';
import { ESCAPE_ROOM_DATA } from '../constants';
import { EscapeChallenge } from '../types';
import { geminiService } from '../services/geminiService';

interface EscapeRoomGameProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const EscapeRoomGame: React.FC<EscapeRoomGameProps> = ({ onBack, onUpdateScore }) => {
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [challenges, setChallenges] = useState<EscapeChallenge[]>([]);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'escaped'>('lobby');
  const [score, setScore] = useState(0);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());

  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startEscape = (theme: string) => {
    setSelectedTheme(theme);
    setChallenges(ESCAPE_ROOM_DATA[theme]);
    setCurrentStep(0);
    setScore(0);
    setGameState('playing');
    setFeedback(null);
    setUserInput('');
    setMatchedIds(new Set());
  };

  const handleNextStep = () => {
    if (currentStep < challenges.length - 1) {
      setCurrentStep(prev => prev + 1);
      setUserInput('');
      setFeedback(null);
      setRecordedAudioBlob(null);
      setRecordedAudioUrl(null);
      setMatchedIds(new Set());
      setSelectedLeft(null);
      setSelectedRight(null);
    } else {
      setGameState('escaped');
    }
  };

  const playAudio = (text: string, isMatch: boolean = false) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    // Khi nối từ đúng, cho giọng đọc tự tin hơn (nhanh hơn chút)
    utterance.rate = isMatch ? 1.0 : 0.7; 
    window.speechSynthesis.speak(utterance);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedAudioBlob(blob);
        setRecordedAudioUrl(URL.createObjectURL(blob));
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Microphone access required for Speaking challenge.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  useEffect(() => {
    if (selectedLeft && selectedRight) {
      const currentChallenge = challenges[currentStep];
      if (currentChallenge?.type === 'match') {
        if (selectedLeft === selectedRight) {
          const pair = currentChallenge.pairs?.find(p => p.id === selectedLeft);
          // PHÁT ÂM THANH KHI NỐI ĐÚNG
          if (pair) playAudio(pair.left, true);
          
          setMatchedIds(prev => {
             const next = new Set(prev).add(selectedLeft);
             if (next.size === currentChallenge.pairs!.length) {
                setTimeout(() => {
                  setFeedback("🏆 UNIT COMPLETE! All items matched correctly.");
                  setScore(s => s + 20);
                  onUpdateScore(20);
                }, 800);
             }
             return next;
          });
          setSelectedLeft(null);
          setSelectedRight(null);
        } else {
          setTimeout(() => {
            setSelectedLeft(null);
            setSelectedRight(null);
          }, 500);
        }
      }
    }
  }, [selectedLeft, selectedRight, currentStep, challenges, onUpdateScore]);

  const checkAnswer = async (manualInput?: string) => {
    const currentChallenge = challenges[currentStep];
    setIsChecking(true);
    // Fixed: change 'userAnswer' to 'userInput' as it is the correct state variable.
    const input = manualInput || userInput;

    try {
      if (currentChallenge.type === 'speaking') {
        if (!recordedAudioBlob) {
          alert("Please record your voice first.");
          setIsChecking(false);
          return;
        }
        const base64 = await blobToBase64(recordedAudioBlob);
        const result = await geminiService.analyzeSpeaking(base64, 'audio/webm', currentChallenge.prompt!);
        if (result.score >= 5) {
          setFeedback(`🏆 CLEARANCE GRANTED! ${result.feedback}`);
          const points = result.score * 3;
          setScore(s => s + points);
          onUpdateScore(points);
        } else {
          setFeedback(`❌ ACCESS DENIED. ${result.feedback}. Re-calibrate and try again!`);
        }
      } else if (currentChallenge.type === 'choice') {
        const scenario = currentChallenge.scenarios!.find(s => s.text === input);
        if (scenario?.isCorrect) {
          setFeedback("🏆 PROTOCOLS ACTIVE! Correct action confirmed.");
          setScore(s => s + 20);
          onUpdateScore(20);
        } else {
          setFeedback("❌ SYSTEM REJECTION. That action is harmful to the environment.");
        }
      } else {
        if (input.toUpperCase() === currentChallenge.correctAnswer?.toUpperCase()) {
          setFeedback("🏆 UNIT VERIFIED! The lock clicks open.");
          setScore(s => s + 15);
          onUpdateScore(15);
        } else {
          setFeedback("❌ ERROR. Data mismatch. Verify your logic.");
        }
      }
    } catch (err) {
      console.error(err);
      setFeedback("❌ An internal system error occurred.");
    } finally {
      setIsChecking(false);
    }
  };

  if (gameState === 'lobby') {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center animate-in fade-in duration-700">
        <div className="mb-12">
          <span className="inline-block px-6 py-2 bg-slate-900 text-white rounded-full text-xs font-black uppercase tracking-[0.3em] mb-6 shadow-xl">Curriculum Challenge</span>
          <h2 className="text-6xl font-black academic-font text-slate-800 mb-6">Escape the Silent Chamber</h2>
          <p className="text-slate-400 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            Pass 6 academic trials representing all units to earn your freedom and bonus XP!
          </p>
        </div>

        <button
          onClick={() => startEscape('main')}
          className="p-12 rounded-[4rem] bg-gradient-to-br from-indigo-600 to-indigo-950 text-white shadow-2xl hover:scale-105 transition-all text-center group relative overflow-hidden max-w-lg mx-auto w-full"
        >
          <div className="relative z-10">
            <div className="text-8xl mb-8 group-hover:scale-110 transition-transform">🚪</div>
            <h3 className="text-4xl font-black tracking-tight mb-4">Start 6-Unit Escape</h3>
            <span className="text-indigo-300 font-black uppercase text-xs tracking-widest">ANIMALS • CULTURE • HISTORY • TRAVEL • ENVIRONMENT • REVIEW</span>
          </div>
          <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </button>

        <button onClick={onBack} className="mt-16 text-slate-400 font-bold hover:text-slate-600 transition-colors uppercase tracking-[0.2em] text-xs">
          ← Back to Games Hub
        </button>
      </div>
    );
  }

  if (gameState === 'escaped') {
    return (
      <div className="max-w-2xl mx-auto py-24 px-6 text-center animate-in zoom-in duration-500">
        <div className="bg-white p-20 rounded-[5rem] shadow-[0_40px_100px_rgba(0,0,0,0.1)] border-t-8 border-emerald-500 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-[4rem] -mr-10 -mt-10 opacity-40"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-white rounded-full flex items-center justify-center text-7xl shadow-2xl border-4 border-emerald-50 animate-bounce-slow">🎉</div>
          <h2 className="text-5xl font-black text-slate-800 mb-6 academic-font">Escape Success!</h2>
          <p className="text-slate-400 text-xl mb-12 font-medium">
            Splendid work! You've successfully applied knowledge from all 6 units to escape the chamber.
          </p>
          <div className="bg-emerald-50 p-10 rounded-[3rem] mb-12 border border-emerald-100 flex items-center justify-between px-16">
            <div className="text-left">
              <span className="block text-[10px] font-black text-emerald-300 uppercase tracking-widest mb-1">Total Points</span>
              <span className="text-5xl font-black text-emerald-600">{score} XP</span>
            </div>
            <div className="text-right">
              <span className="block text-[10px] font-black text-emerald-300 uppercase tracking-widest mb-1">Rank Status</span>
              <span className="text-3xl font-black text-slate-700">Escape Artist</span>
            </div>
          </div>
          <button 
            onClick={onBack}
            className="w-full bg-slate-900 text-white py-6 rounded-full font-black text-xl hover:bg-emerald-600 transition-all shadow-xl"
          >
            Claim Rewards & Return
          </button>
        </div>
      </div>
    );
  }

  const currentChallenge = challenges[currentStep];
  const progress = ((currentStep + (feedback && feedback.startsWith('🏆') ? 1 : 0)) / challenges.length) * 100;

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <div className="flex items-center justify-between mb-12 gap-8">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-3xl shadow-xl text-white">
            {currentStep + 1 === 1 ? '🐾' : currentStep + 1 === 2 ? '🏮' : currentStep + 1 === 3 ? '🏺' : currentStep + 1 === 4 ? '✈️' : currentStep + 1 === 5 ? '🌍' : '🎓'}
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 academic-font capitalize">{currentChallenge.title}</h2>
            <div className="flex items-center gap-4 mt-1">
              <span className="text-xs font-black text-slate-300 uppercase tracking-widest">CHALLENGE {currentStep + 1} OF {challenges.length}</span>
              <div className="w-48 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-700 shadow-[0_0_10px_rgba(79,70,229,0.5)]" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white px-8 py-4 rounded-3xl shadow-xl border border-indigo-50 text-center min-w-[140px]">
          <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Score</span>
          <span className="text-2xl font-black text-indigo-600">{score} XP</span>
        </div>
      </div>

      <div className="bg-white p-12 rounded-[4rem] shadow-2xl border border-indigo-50 animate-in slide-in-from-bottom-8 duration-500 min-h-[500px] flex flex-col relative overflow-hidden">
        <div className="flex items-center gap-4 mb-8">
          <span className="px-5 py-2 rounded-full text-[10px] font-black text-white uppercase tracking-[0.2em] shadow-md bg-slate-800">
            {currentChallenge.type.toUpperCase()} PROTOCOL
          </span>
        </div>

        <div className="flex-grow">
          <p className="text-slate-400 font-medium mb-10 italic leading-relaxed text-lg">"{currentChallenge.description}"</p>

          <div className="bg-slate-50 p-10 rounded-[3rem] border-2 border-slate-100 mb-10 relative">
            
            {currentChallenge.type === 'match' && (
              <div className="grid grid-cols-2 gap-10">
                <div className="space-y-4">
                  <span className="block text-center text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">Terms</span>
                  {currentChallenge.pairs!.map(p => (
                    <button
                      key={`left-${p.id}`}
                      disabled={matchedIds.has(p.id) || !!feedback}
                      onClick={() => setSelectedLeft(p.id)}
                      className={`w-full p-6 rounded-3xl border-3 font-black text-lg transition-all ${
                        matchedIds.has(p.id) ? 'bg-emerald-50 border-emerald-200 text-emerald-300 opacity-40' :
                        selectedLeft === p.id ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg -translate-y-1' : 'bg-white border-white hover:border-indigo-200 text-slate-700'
                      }`}
                    >
                      {p.left}
                    </button>
                  ))}
                </div>
                <div className="space-y-4">
                  <span className="block text-center text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">IPA Symbols</span>
                  {currentChallenge.pairs!.map(p => (
                    <button
                      key={`right-${p.id}`}
                      disabled={matchedIds.has(p.id) || !!feedback}
                      onClick={() => setSelectedRight(p.id)}
                      className={`w-full p-6 rounded-3xl border-3 font-mono text-base transition-all ${
                        matchedIds.has(p.id) ? 'bg-emerald-50 border-emerald-200 text-emerald-300 opacity-40' :
                        selectedRight === p.id ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg -translate-y-1' : 'bg-white border-white hover:border-indigo-200 text-slate-700'
                      }`}
                    >
                      {p.right}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentChallenge.type === 'choice' && (
              <div className="space-y-4">
                <p className="text-xl font-bold text-slate-800 mb-8 text-center">{currentChallenge.content}</p>
                {currentChallenge.scenarios!.map((s, i) => (
                  <button
                    key={i}
                    disabled={!!feedback}
                    onClick={() => checkAnswer(s.text)}
                    className="w-full p-6 bg-white border-2 border-slate-50 rounded-3xl font-bold text-slate-600 hover:border-emerald-400 hover:bg-emerald-50 transition-all flex items-center justify-center gap-4 group"
                  >
                    <span className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-xs group-hover:bg-emerald-400 group-hover:text-white transition-colors">{i+1}</span>
                    {s.text}
                  </button>
                ))}
              </div>
            )}

            {currentChallenge.type === 'listening' && (
              <div className="text-center py-6">
                <button 
                  onClick={() => playAudio(currentChallenge.content)}
                  className="w-24 h-24 bg-emerald-600 text-white rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-2xl mx-auto mb-10 group"
                >
                  <svg className="w-12 h-12 ml-1 group-hover:animate-pulse" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                </button>
                <p className="text-slate-400 text-sm font-medium">Click to hear the Unit dialogue clue</p>
                {currentChallenge.options && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-12 text-left">
                    {currentChallenge.options.map((opt, i) => {
                      const letter = String.fromCharCode(65 + i);
                      return (
                        <button
                          key={letter}
                          disabled={!!feedback}
                          onClick={() => setUserInput(letter)}
                          className={`p-6 rounded-3xl border-3 transition-all flex items-center gap-4 ${
                            userInput === letter ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-white bg-white hover:border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black ${userInput === letter ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{letter}</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            
            {(currentChallenge.type === 'reading' || currentChallenge.type === 'quiz') && (
              <div className="bg-white p-8 rounded-3xl shadow-inner border border-slate-100">
                <div className="text-2xl text-slate-700 font-medium leading-relaxed mb-8 text-center academic-font">
                  {currentChallenge.content}
                </div>
                {currentChallenge.options && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-8 border-t border-slate-100">
                    {currentChallenge.options.map((opt, i) => {
                      const letter = String.fromCharCode(65 + i);
                      return (
                        <button
                          key={letter}
                          disabled={!!feedback}
                          onClick={() => setUserInput(letter)}
                          className={`p-6 rounded-3xl border-3 text-left font-bold transition-all flex items-center gap-4 ${
                            userInput === letter ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-white bg-white hover:border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black ${userInput === letter ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{letter}</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {currentChallenge.type === 'speaking' && (
              <div className="text-center py-6">
                 <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-4">Read aloud to verify</p>
                 <p className="text-2xl font-black text-slate-800 mb-10 tracking-tight italic">"{currentChallenge.prompt}"</p>
                 <div className="relative inline-block">
                    {isRecording && <div className="absolute inset-0 bg-rose-500 rounded-full animate-ping opacity-20"></div>}
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`relative w-28 h-28 rounded-full flex items-center justify-center transition-all shadow-xl ${
                        isRecording ? 'bg-rose-500 scale-110' : 'bg-indigo-600 hover:scale-105'
                      } text-white mx-auto`}
                    >
                      <span className="text-4xl">{isRecording ? '⏹️' : '🎤'}</span>
                    </button>
                 </div>
                 {recordedAudioUrl && !isRecording && (
                   <div className="mt-10 flex flex-col items-center gap-4">
                     <audio src={recordedAudioUrl} controls className="h-10" />
                     <button onClick={() => {setRecordedAudioUrl(null); setRecordedAudioBlob(null);}} className="text-rose-500 font-black text-xs px-6 py-2 bg-rose-50 rounded-full hover:bg-rose-100 transition-colors uppercase">Re-record</button>
                   </div>
                 )}
              </div>
            )}
          </div>

          {!feedback ? (
            <button
              onClick={() => checkAnswer()}
              disabled={isChecking || isRecording || (currentChallenge.type !== 'speaking' && currentChallenge.type !== 'match' && currentChallenge.type !== 'choice' && !userInput)}
              className={`w-full bg-slate-900 text-white py-6 rounded-full font-black text-xl transition-all shadow-xl disabled:opacity-30 flex items-center justify-center gap-3 ${currentChallenge.type === 'match' ? 'hidden' : ''}`}
            >
              {isChecking ? (
                <>
                   <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                   Verifying Challenge...
                </>
              ) : 'Submit Solution'}
            </button>
          ) : (
            <div className={`p-8 rounded-[3rem] border flex flex-col items-center gap-6 animate-in zoom-in duration-300 ${feedback.startsWith('🏆') ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
              <div className="text-center">
                <p className={`font-black uppercase text-[10px] mb-2 tracking-widest ${feedback.startsWith('🏆') ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {feedback.startsWith('🏆') ? 'SUCCESS' : 'DENIED'}
                </p>
                <p className="text-slate-700 font-bold text-lg leading-relaxed">{feedback}</p>
              </div>
              {feedback.startsWith('🏆') ? (
                <button
                  onClick={handleNextStep}
                  className="bg-emerald-600 text-white px-12 py-4 rounded-full font-black hover:bg-emerald-700 transition-all shadow-lg flex items-center gap-2 group"
                >
                  Enter Next Door
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
              ) : (
                <button
                  onClick={() => { setFeedback(null); setUserInput(''); setRecordedAudioUrl(null); }}
                  className="bg-rose-600 text-white px-12 py-4 rounded-full font-black hover:bg-rose-700 transition-all shadow-lg"
                >
                  Retry Challenge
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EscapeRoomGame;
