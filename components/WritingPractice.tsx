
import React, { useState } from 'react';
import { PRACTICE_WRITING_DATA } from '../constants';
import { geminiService } from '../services/geminiService';

interface WritingPracticeProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const WritingPractice: React.FC<WritingPracticeProps> = ({ onBack, onUpdateScore }) => {
  const [selectedTopic, setSelectedTopic] = useState<typeof PRACTICE_WRITING_DATA[0] | null>(null);
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleAnalyze = async () => {
    if (!text.trim() || !selectedTopic) return;
    setIsAnalyzing(true);
    const result = await geminiService.analyzeWriting(text, selectedTopic.topic);
    setFeedback(result);
    setIsAnalyzing(false);
    onUpdateScore(25);
  };

  if (!selectedTopic) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 animate-in fade-in duration-700">
        <button onClick={onBack} className="mb-8 font-bold text-slate-400 hover:text-indigo-600 transition-colors">← Back to Practice</button>
        <h2 className="text-4xl font-black academic-font text-slate-800 mb-12 text-center">Writing prompts</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {PRACTICE_WRITING_DATA.map(topic => (
            <button key={topic.id} onClick={() => setSelectedTopic(topic)} className="bg-white p-10 rounded-[3.5rem] border border-slate-50 hover:border-indigo-400 shadow-xl transition-all text-center flex flex-col items-center group">
              <span className="text-6xl mb-6 transform group-hover:scale-110 transition-transform">✍️</span>
              <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">{topic.topic}</h3>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-16 px-4 animate-in slide-in-from-bottom-8 duration-500">
      <div className="flex justify-between items-center mb-12">
        <button onClick={() => { setSelectedTopic(null); setFeedback(''); setText(''); }} className="text-slate-400 font-bold">← Back to Prompts</button>
        <span className="text-xs font-black bg-indigo-600 text-white px-4 py-1 rounded-full uppercase tracking-widest">{selectedTopic.topic}</span>
      </div>

      <div className="bg-white p-12 rounded-[4rem] shadow-2xl border border-indigo-50">
        <div className="bg-amber-50 p-8 rounded-[3rem] border border-amber-100 border-dashed mb-10">
          <p className="text-amber-900 font-bold text-xl text-center leading-relaxed">
            "{selectedTopic.prompt}"
          </p>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full h-64 p-10 rounded-[3rem] bg-slate-50 border-2 border-slate-100 focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all text-lg font-medium resize-none shadow-inner mb-8"
          placeholder="Type your response here (1-3 sentences)..."
        />

        <div className="flex justify-between items-center mb-10 px-4">
           <span className="text-slate-300 font-black text-xs uppercase tracking-widest">{text.trim().split(/\s+/).filter(x => x).length} words</span>
           <button 
             onClick={handleAnalyze} 
             disabled={isAnalyzing || text.trim().length < 5}
             className="px-12 py-5 bg-slate-900 text-white rounded-full font-black text-xl hover:bg-indigo-600 transition-all shadow-2xl disabled:opacity-30 flex items-center gap-3"
           >
             {isAnalyzing ? (
               <><svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> AI Polishing...</>
             ) : 'Polish with AI ✨'}
           </button>
        </div>

        {feedback && (
          <div className="bg-indigo-50 p-10 rounded-[3rem] border border-indigo-100 animate-in zoom-in duration-500">
            <h4 className="font-black text-indigo-900 uppercase tracking-widest text-xs mb-6 flex items-center gap-2">
               <span className="w-8 h-8 bg-white rounded-full flex items-center justify-center">💡</span>
               AI Writing Support
            </h4>
            <div className="text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
              {feedback}
            </div>
            <button onClick={() => setFeedback('')} className="mt-8 text-indigo-400 font-bold text-xs uppercase hover:underline">Clear Feedback</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WritingPractice;
