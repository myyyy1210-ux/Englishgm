
import React, { useState, useEffect, useRef } from 'react';
import { GameCategory, GameQuestion } from '../types';
import { LUCKY_WHEEL_DATA } from '../constants';
import { geminiService } from '../services/geminiService';

const SECTIONS: { label: GameCategory; color: string; icon: string }[] = [
  { label: 'Vocabulary', color: '#6366f1', icon: '📖' },
  { label: 'Listening', color: '#10b981', icon: '🎧' },
  { label: 'Speaking', color: '#f59e0b', icon: '🎤' },
  { label: 'Reading', color: '#3b82f6', icon: '📚' },
  { label: 'Writing', color: '#f43f5e', icon: '✍️' },
  { label: 'Lucky Bonus', color: '#8b5cf6', icon: '🎁' }
];

interface LuckyWheelGameProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const LuckyWheelGame: React.FC<LuckyWheelGameProps> = ({ onBack, onUpdateScore }) => {
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<GameQuestion | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [speakingResult, setSpeakingResult] = useState<any>(null);
  
  // Listening/Speaking States
  const [activeSubIdx, setActiveSubIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const spin = () => {
    if (isSpinning || !!currentQuestion) return;
    setIsSpinning(true);
    setFeedback(null);
    setUserAnswer('');
    setActiveSubIdx(0);
    setAudioUrl(null);
    setAudioBlob(null);
    setSpeakingResult(null);

    const randomOffset = Math.floor(Math.random() * 360);
    const newRotation = rotation + 1440 + randomOffset;
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const normalized = (newRotation % 360);
      const sectionAngle = 360 / SECTIONS.length;
      const index = Math.floor(((360 - (normalized % 360)) % 360) / sectionAngle);
      pickQuestion(SECTIONS[index].label);
    }, 4000);
  };

  const pickQuestion = (category: GameCategory) => {
    if (!selectedTheme) return;
    const pool = LUCKY_WHEEL_DATA[selectedTheme]?.filter(q => q.category === category) || [];
    if (pool.length > 0) {
      setCurrentQuestion(pool[Math.floor(Math.random() * pool.length)]);
    } else if (category === 'Lucky Bonus') {
      setCurrentQuestion({ category: 'Lucky Bonus', question: '🎁 Lucky Bonus! You get 10 bonus points!' });
    } else {
      pickQuestion('Vocabulary'); // Fallback
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };
      recorder.start();
      setIsRecording(true);
    } catch (e) { alert("Microphone blocked or not supported."); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = async () => {
    if (!currentQuestion) return;
    setIsChecking(true);

    try {
      if (currentQuestion.category === 'Speaking' && audioBlob) {
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          const res = await geminiService.analyzeSpeaking(base64, 'audio/webm', currentQuestion.prompt || currentQuestion.question);
          setSpeakingResult(res);
          setFeedback(res.feedback);
          onUpdateScore(Math.round(res.score * 10));
        };
      } else if (currentQuestion.category === 'Listening' && currentQuestion.multiQuestions) {
        const correct = userAnswer === currentQuestion.multiQuestions[activeSubIdx].correctAnswer;
        if (correct) {
          if (activeSubIdx < currentQuestion.multiQuestions.length - 1) {
            setFeedback("✅ Chính xác! Hãy sang câu tiếp theo...");
            setTimeout(() => { setActiveSubIdx(v => v + 1); setUserAnswer(''); setFeedback(null); }, 1500);
          } else {
            setFeedback("🏆 Tuyệt vời! Bạn đã hoàn thành bài nghe xuất sắc. +20 XP");
            onUpdateScore(20);
          }
        } else {
          setFeedback(`❌ Chưa chính xác. Hãy nghe lại nhé!`);
        }
      } else if (currentQuestion.category === 'Lucky Bonus') {
        setFeedback("🎉 Bạn đã nhận được 10 điểm thưởng!");
        onUpdateScore(10);
      } else {
        const correct = userAnswer === currentQuestion.correctAnswer;
        setFeedback(correct ? "✅ Chính xác! +10 XP" : `❌ Chưa đúng. Đáp án là ${currentQuestion.correctAnswer}.`);
        if (correct) onUpdateScore(10);
      }
    } catch (e) { 
      setFeedback("Lỗi hệ thống khi phân tích. Vui lòng thử lại."); 
    }
    finally { setIsChecking(false); }
  };

  if (!selectedTheme) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center animate-in fade-in duration-700">
        <h2 className="text-5xl font-black mb-12 academic-font uppercase tracking-tighter">Lucky Wheel Arena</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {['animals', 'culture', 'history', 'transport', 'environment', 'health', 'review'].map(theme => (
            <button key={theme} onClick={() => setSelectedTheme(theme)} className="p-10 bg-white rounded-[3rem] border-2 border-slate-50 hover:border-indigo-400 transition-all shadow-sm hover:shadow-xl group">
               <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">
                {theme === 'animals' ? '🐾' : theme === 'culture' ? '🏮' : theme === 'history' ? '🏺' : theme === 'transport' ? '✈️' : theme === 'environment' ? '🌍' : theme === 'health' ? '💪' : '🔄'}
               </div>
               <span className="font-bold uppercase tracking-widest text-sm">{theme}</span>
            </button>
          ))}
        </div>
        <button onClick={onBack} className="mt-16 text-slate-400 font-bold hover:text-indigo-600 transition-colors uppercase tracking-[0.2em] text-xs">
          ← Back to Games Hub
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 flex flex-col lg:flex-row gap-16 items-center">
      {/* Wheel Section */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20">
          <div className="w-8 h-12 bg-slate-900 shadow-xl" style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }}></div>
        </div>
        <div 
          className="w-80 h-80 md:w-[450px] md:h-[450px] rounded-full border-[12px] border-slate-900 shadow-2xl relative overflow-hidden transition-transform duration-[4000ms] cubic-bezier(0.1, 0, 0.1, 1)"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {SECTIONS.map((s, i) => {
              const angle = 360 / SECTIONS.length;
              const start = i * angle;
              const x1 = 50 + 50 * Math.cos((Math.PI * (start - 90)) / 180);
              const y1 = 50 + 50 * Math.sin((Math.PI * (start - 90)) / 180);
              const x2 = 50 + 50 * Math.cos((Math.PI * (start + angle - 90)) / 180);
              const y2 = 50 + 50 * Math.sin((Math.PI * (start + angle - 90)) / 180);
              return (
                <g key={i}>
                  <path d={`M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`} fill={s.color} stroke="white" strokeWidth="0.5" />
                  <text x="50" y="20" transform={`rotate(${start + angle/2}, 50, 50)`} fill="white" fontSize="3" fontWeight="900" textAnchor="middle" className="uppercase tracking-tighter">
                    {s.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <button 
          onClick={spin} 
          disabled={isSpinning || !!currentQuestion}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white border-8 border-slate-900 rounded-full font-black text-indigo-600 shadow-2xl disabled:bg-slate-100 disabled:text-slate-400"
        >
          {isSpinning ? 'SPINNING' : 'SPIN'}
        </button>
      </div>

      {/* Content Section */}
      <div className="flex-1 w-full max-w-xl">
        {currentQuestion ? (
          <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border-2 border-indigo-50 animate-in slide-in-from-right-8 duration-500">
            <div className="flex items-center justify-between mb-8">
              <span className="px-5 py-2 rounded-full text-[10px] font-black text-white uppercase tracking-[0.2em] shadow-md" style={{ backgroundColor: SECTIONS.find(s => s.label === currentQuestion.category)?.color }}>
                {currentQuestion.category}
              </span>
              <button onClick={() => { setCurrentQuestion(null); setSelectedTheme(null); }} className="text-slate-300 text-xs font-bold hover:text-indigo-500">BACK TO THEMES</button>
            </div>

            <div className="space-y-6">
              <h3 className="text-2xl font-black text-slate-800 leading-tight">
                {currentQuestion.category === 'Listening' && currentQuestion.multiQuestions 
                  ? currentQuestion.multiQuestions[activeSubIdx].text 
                  : (currentQuestion.prompt || currentQuestion.question)}
              </h3>

              {currentQuestion.dialogue && (
                <button onClick={() => {
                  window.speechSynthesis.cancel();
                  const ut = new SpeechSynthesisUtterance(currentQuestion.dialogue!);
                  ut.lang = 'en-US';
                  ut.rate = 0.8;
                  window.speechSynthesis.speak(ut);
                }} className="w-full py-4 bg-emerald-50 text-emerald-700 rounded-2xl font-bold flex items-center justify-center gap-3 border border-emerald-100 hover:bg-emerald-100 transition-all">
                  <span className="text-2xl">🎧</span> Play Audio Dialogue
                </button>
              )}

              {currentQuestion.category === 'Speaking' && (
                <div className="flex flex-col items-center gap-6 p-8 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                  <div className="flex gap-4">
                    <button 
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-rose-500 animate-pulse' : 'bg-indigo-600 shadow-lg'} text-white hover:scale-105 active:scale-95`}
                    >
                      <span className="text-2xl">{isRecording ? '⏹️' : '🎤'}</span>
                    </button>
                    {audioUrl && (
                      <button 
                        onClick={() => { const a = new Audio(audioUrl); a.play(); }}
                        className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg hover:bg-emerald-600 hover:scale-105 active:scale-95"
                      >
                        <span className="text-2xl">▶️</span>
                      </button>
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">
                      {isRecording ? 'Đang thu âm...' : audioUrl ? 'Hãy nghe lại trước khi nộp' : 'Nhấn 🎤 để bắt đầu (30-60s)'}
                    </p>
                    {audioUrl && (
                      <button onClick={() => {setAudioUrl(null); setAudioBlob(null);}} className="text-indigo-600 text-[10px] font-black uppercase hover:underline">Thu âm lại</button>
                    )}
                  </div>
                </div>
              )}

              {(currentQuestion.options || (currentQuestion.multiQuestions?.[activeSubIdx].options)) && (
                <div className="grid gap-3">
                  {(currentQuestion.options || currentQuestion.multiQuestions?.[activeSubIdx].options)?.map((opt, i) => (
                    <button key={i} onClick={() => setUserAnswer(String.fromCharCode(65 + i))} className={`p-5 rounded-2xl border-2 text-left font-bold transition-all flex items-center gap-4 ${userAnswer === String.fromCharCode(65 + i) ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'bg-white border-slate-50 hover:border-slate-200'}`}>
                      <span className={`w-10 h-10 rounded-full flex items-center justify-center ${userAnswer === String.fromCharCode(65 + i) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{String.fromCharCode(65 + i)}</span>
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {currentQuestion.category === 'Writing' && (
                <textarea 
                  value={userAnswer} 
                  onChange={(e) => setUserAnswer(e.target.value)} 
                  className="w-full h-40 p-6 rounded-3xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-400 font-medium shadow-inner" 
                  placeholder="Type your response here..." 
                />
              )}

              {feedback ? (
                <div className="p-8 bg-indigo-50 rounded-[3rem] border border-indigo-100 animate-in zoom-in duration-300">
                  {speakingResult && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-center flex-1">
                          <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Total Score</span>
                          <span className="text-4xl font-black text-indigo-600">{speakingResult.score}/10</span>
                        </div>
                        <div className="px-4 py-2 bg-white rounded-full text-indigo-600 font-black text-xs shadow-sm uppercase">
                          {speakingResult.rating}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 bg-white p-5 rounded-3xl border border-indigo-50">
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-slate-400">Pronunciation:</span>
                          <span className="text-indigo-600">{speakingResult.breakdown?.pronunciation}/3.0</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-slate-400">Vocabulary:</span>
                          <span className="text-indigo-600">{speakingResult.breakdown?.vocabulary}/3.0</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-slate-400">Fluency:</span>
                          <span className="text-indigo-600">{speakingResult.breakdown?.fluency}/2.0</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-slate-400">Content:</span>
                          <span className="text-indigo-600">{speakingResult.breakdown?.content}/2.0</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <p className="text-slate-700 font-medium italic leading-relaxed text-center text-sm whitespace-pre-wrap">"{feedback}"</p>
                  <button onClick={() => { setCurrentQuestion(null); setFeedback(null); }} className="w-full mt-8 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:bg-indigo-700 transition-all">TIẾP TỤC</button>
                </div>
              ) : (
                <button 
                  onClick={handleSubmit} 
                  disabled={isChecking || (!userAnswer && !audioBlob && currentQuestion.category !== 'Lucky Bonus')} 
                  className="w-full py-6 bg-slate-900 text-white rounded-full font-black text-xl hover:bg-indigo-600 shadow-xl disabled:opacity-30 flex items-center justify-center gap-3 transition-all"
                >
                  {isChecking ? (
                    <>
                      <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      AI ANALYZING...
                    </>
                  ) : 'NỘP BÀI'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center p-16 border-4 border-dashed border-slate-200 rounded-[4rem]">
            <div className="text-8xl mb-8 opacity-20 animate-bounce-slow">🎡</div>
            <h3 className="text-3xl font-black text-slate-800 mb-4 academic-font">Spin the wheel!</h3>
            <p className="text-slate-400 font-medium text-lg leading-relaxed max-w-sm mx-auto">Kiểm tra kiến thức chủ đề <strong>{selectedTheme}</strong> và nhận điểm thưởng AI.</p>
            <button onClick={() => setSelectedTheme(null)} className="mt-8 text-indigo-500 font-black hover:underline uppercase text-xs tracking-widest">Đổi chủ đề</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LuckyWheelGame;
