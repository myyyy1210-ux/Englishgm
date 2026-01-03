
import React, { useState } from 'react';
import { LISTENING_TEST_1 } from '../constants';

interface ListeningTestProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const ListeningTest: React.FC<ListeningTestProps> = ({ onBack, onUpdateScore }) => {
  const [currentPartIdx, setCurrentPartIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showScript, setShowScript] = useState(false);

  const currentPart = LISTENING_TEST_1[currentPartIdx];

  const handlePlayAudio = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(currentPart.script);
    utterance.lang = 'en-GB';
    utterance.rate = 0.7; // Slower speed for exam practice
    utterance.onend = () => setIsPlaying(false);
    
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSelectOption = (qId: number, option: string) => {
    if (showResults) return;
    setAnswers(prev => ({ ...prev, [qId]: option }));
  };

  const calculateScore = () => {
    let score = 0;
    currentPart.questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) score++;
    });
    return score;
  };

  const submitTest = () => {
    const score = calculateScore();
    onUpdateScore(score * 10); // 10 XP per correct answer
    setShowResults(true);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-in fade-in zoom-in duration-500">
      <button 
        onClick={() => { window.speechSynthesis.cancel(); onBack(); }}
        className="mb-8 flex items-center px-6 py-2.5 bg-white rounded-full text-slate-500 hover:text-indigo-600 transition-all border border-indigo-50 cute-shadow font-bold text-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
        Finish Practice
      </button>

      <div className="bg-white rounded-[3rem] shadow-2xl shadow-indigo-100 overflow-hidden border border-indigo-50">
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-10 text-white relative">
          <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
            <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
            </svg>
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-white/20 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest backdrop-blur-sm">Listening Arena</span>
              <span className="bg-amber-400 text-amber-900 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest shadow-sm">B1 Level</span>
            </div>
            <h2 className="text-4xl font-black academic-font">{currentPart.title}</h2>
          </div>
        </div>

        <div className="p-10">
          <div className="bg-slate-50 p-8 rounded-[2.5rem] border-2 border-slate-100 mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-6">
              <button 
                onClick={handlePlayAudio}
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl shadow-indigo-200 transition-all duration-300 bouncy-hover ${
                  isPlaying ? 'bg-rose-500 shadow-rose-100' : 'bg-indigo-600'
                } text-white`}
              >
                {isPlaying ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <rect x="6" y="4" width="4" height="16" fill="currentColor" />
                    <rect x="14" y="4" width="4" height="16" fill="currentColor" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 ml-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>
              <div>
                <p className="text-xl font-black text-slate-800 tracking-tight">{isPlaying ? 'Listen Closely... 🤫' : 'Start the Audio 🎧'}</p>
                <p className="text-slate-400 font-medium">Academic Speech (UK Accent)</p>
              </div>
            </div>
            <button 
              onClick={() => setShowScript(!showScript)}
              className={`px-8 py-3 rounded-full text-sm font-black transition-all border-2 ${
                showScript ? 'bg-white border-indigo-600 text-indigo-600' : 'bg-indigo-50 border-transparent text-indigo-500 hover:bg-indigo-100'
              }`}
            >
              {showScript ? 'Hide Transcript' : 'View Transcript'}
            </button>
          </div>

          {showScript && (
            <div className="mb-10 p-8 bg-indigo-50/30 rounded-[2.5rem] border-2 border-indigo-100/50 italic text-slate-700 leading-relaxed text-base animate-in slide-in-from-top-4 duration-500">
              <h4 className="font-black mb-3 not-italic text-indigo-900 uppercase tracking-widest text-xs">Full Script</h4>
              "{currentPart.script}"
            </div>
          )}

          <div className="space-y-12">
            {currentPart.questions.map((q) => (
              <div key={q.id} className="relative group">
                <div className="flex items-start mb-6">
                  <span className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black text-lg mr-4 shadow-sm border border-indigo-100/30 group-hover:scale-110 transition-transform">
                    {q.id}
                  </span>
                  <p className="text-xl font-bold text-slate-800 pt-1 leading-snug">{q.text}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-0 md:ml-14">
                  {q.options.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const isSelected = answers[q.id] === letter;
                    const isCorrect = letter === q.correctAnswer;
                    
                    let btnClass = "flex items-center p-5 rounded-[2rem] border-3 transition-all text-left font-bold text-base ";
                    if (showResults) {
                      if (isCorrect) btnClass += "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-md";
                      else if (isSelected && !isCorrect) btnClass += "border-rose-500 bg-rose-50 text-rose-900 shadow-md";
                      else btnClass += "border-slate-50 text-slate-300 bg-slate-50 opacity-60";
                    } else {
                      btnClass += isSelected 
                        ? "border-indigo-600 bg-white text-indigo-900 shadow-xl shadow-indigo-100/50 scale-[1.02]" 
                        : "border-slate-50 hover:border-indigo-200 hover:bg-white text-slate-500 hover:shadow-lg transition-all";
                    }

                    return (
                      <button 
                        key={letter}
                        onClick={() => handleSelectOption(q.id, letter)}
                        className={btnClass}
                        disabled={showResults}
                      >
                        <span className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 text-sm font-black transition-all ${
                          isSelected ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {letter}
                        </span>
                        <span className="flex-grow">{opt}</span>
                        {showResults && isCorrect && (
                          <div className="ml-2 w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                          </div>
                        )}
                        {showResults && isSelected && !isCorrect && (
                          <div className="ml-2 w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-lg">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 pt-10 border-t-2 border-slate-50 flex flex-col md:flex-row gap-6 justify-between items-center">
            {showResults ? (
              <>
                <div className="flex flex-col items-center md:items-start">
                  <span className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Your Performance</span>
                  <div className="text-4xl font-black text-slate-900">
                    <span className="text-indigo-600">{calculateScore()}</span>
                    <span className="text-slate-200 mx-2">/</span>
                    <span className="text-slate-400">{currentPart.questions.length}</span>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                      setAnswers({});
                      setShowResults(false);
                      setShowScript(false);
                      window.speechSynthesis.cancel();
                    }}
                    className="px-8 py-4 bg-white border-2 border-indigo-100 text-indigo-600 rounded-full font-black hover:bg-indigo-50 transition-all shadow-md"
                  >
                    Try Again
                  </button>
                  <button 
                    onClick={() => {
                      if (currentPartIdx < LISTENING_TEST_1.length - 1) {
                        setCurrentPartIdx(currentPartIdx + 1);
                        setAnswers({});
                        setShowResults(false);
                        setShowScript(false);
                        window.scrollTo(0, 0);
                      } else {
                        onBack();
                      }
                    }}
                    className="bg-indigo-900 text-white px-10 py-4 rounded-full font-black hover:bg-slate-800 transition-all shadow-xl shadow-indigo-200"
                  >
                    {currentPartIdx < LISTENING_TEST_1.length - 1 ? 'Next Challenge ➔' : 'Back to Hub'}
                  </button>
                </div>
              </>
            ) : (
              <button 
                onClick={submitTest}
                disabled={Object.keys(answers).length < currentPart.questions.length}
                className="w-full md:w-auto bg-indigo-600 text-white px-16 py-5 rounded-full font-black text-xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 disabled:opacity-30 bouncy-hover disabled:cursor-not-allowed"
              >
                Grade My Answers
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListeningTest;
