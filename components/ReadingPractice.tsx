
import React, { useState } from 'react';
import { PRACTICE_READING_DATA } from '../constants';

interface ReadingPracticeProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const ReadingPractice: React.FC<ReadingPracticeProps> = ({ onBack, onUpdateScore }) => {
  const [selectedChallenge, setSelectedChallenge] = useState<typeof PRACTICE_READING_DATA[0] | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);

  if (!selectedChallenge) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 animate-in fade-in duration-700">
        <button onClick={onBack} className="mb-8 font-bold text-slate-400 hover:text-indigo-600 transition-colors">← Back to Practice</button>
        <h2 className="text-4xl font-black academic-font text-slate-800 mb-12 text-center">Reading materials</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {PRACTICE_READING_DATA.map(item => (
            <button 
              key={item.id} 
              onClick={() => setSelectedChallenge(item)} 
              className="bg-white rounded-[3.5rem] border border-slate-50 hover:border-indigo-400 shadow-xl transition-all text-center flex flex-col items-center group overflow-hidden"
            >
              <div className="w-full h-32 overflow-hidden">
                <img 
                  src={item.imageUrl} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="p-8">
                <span className="text-4xl mb-2 block">📚</span>
                <h3 className="font-black text-slate-800 mb-1 uppercase tracking-tighter text-sm">{item.topic}</h3>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{item.title}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-16 px-4 animate-in zoom-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <button onClick={() => { setSelectedChallenge(null); setShowResults(false); setAnswers({}); }} className="text-slate-400 font-bold">← All Readings</button>
        <span className="text-xs font-black bg-indigo-600 text-white px-4 py-1 rounded-full uppercase tracking-widest">{selectedChallenge.topic}</span>
      </div>

      <div className="bg-white rounded-[4rem] shadow-2xl border border-indigo-50 overflow-hidden">
        {/* Featured Image */}
        <div className="w-full h-64 overflow-hidden relative">
          <img 
            src={selectedChallenge.imageUrl} 
            alt={selectedChallenge.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-12">
            <h2 className="text-4xl font-black academic-font text-white">{selectedChallenge.title}</h2>
          </div>
        </div>

        <div className="p-12">
          <div className="bg-slate-50 p-10 rounded-[3rem] text-xl text-slate-700 leading-loose mb-12 font-medium italic border border-slate-100">
            "{selectedChallenge.content}"
          </div>

          <div className="space-y-8">
            {selectedChallenge.questions.map((q, idx) => (
              <div key={q.id} className="relative">
                <p className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                   <span className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-sm">{idx+1}</span>
                   {q.text}
                </p>
                <div className="grid gap-3">
                  {q.options.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const isSelected = answers[q.id] === letter;
                    const isCorrect = letter === q.correctAnswer;
                    
                    let btnStyle = "w-full p-6 text-left rounded-3xl border-2 font-bold transition-all flex items-center gap-4 ";
                    if (showResults) {
                      if (isCorrect) btnStyle += "border-emerald-500 bg-emerald-50 text-emerald-700";
                      else if (isSelected) btnStyle += "border-rose-500 bg-rose-50 text-rose-700";
                      else btnStyle += "border-transparent opacity-40";
                    } else {
                      btnStyle += isSelected ? "border-indigo-600 bg-indigo-50 text-indigo-800" : "border-slate-50 hover:border-slate-200 text-slate-600";
                    }

                    return (
                      <button key={letter} disabled={showResults} onClick={() => setAnswers({...answers, [q.id]: letter})} className={btnStyle}>
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{letter}</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {!showResults ? (
            <button 
              onClick={() => { setShowResults(true); onUpdateScore(20); }} 
              disabled={Object.keys(answers).length < selectedChallenge.questions.length}
              className="w-full mt-16 py-6 bg-slate-900 text-white rounded-full font-black text-xl hover:bg-indigo-600 shadow-xl disabled:opacity-30 transition-all"
            >
              Check Reading Answers
            </button>
          ) : (
            <button onClick={() => setSelectedChallenge(null)} className="w-full mt-16 py-6 bg-indigo-50 text-indigo-600 rounded-full font-black text-xl hover:bg-indigo-100 transition-all">
              Finish & Continue
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReadingPractice;
