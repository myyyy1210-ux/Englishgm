
import React, { useState } from 'react';
import { ModuleData, VocabularyItem, Question } from '../types';
import { geminiService } from '../services/geminiService';
import SpeakingPractice from './SpeakingPractice';

interface ModuleDetailProps {
  module: ModuleData;
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const VocabularyCard: React.FC<{ item: VocabularyItem }> = ({ item }) => {
  const [tip, setTip] = useState<string | null>(null);
  const [loadingTip, setLoadingTip] = useState(false);

  const fetchTip = async () => {
    if (tip) return;
    setLoadingTip(true);
    const result = await geminiService.getPronunciationTip(item.word);
    setTip(result);
    setLoadingTip(false);
  };

  const speak = () => {
    const utterance = new SpeechSynthesisUtterance(item.word);
    utterance.lang = 'en-US';
    utterance.rate = 0.7;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-indigo-50 cute-shadow bouncy-hover transition-all">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h4 className="text-xl font-bold text-slate-800">{item.word}</h4>
          <div className="flex flex-col gap-1 mt-1">
             <div className="flex items-center gap-2">
                <span className="text-indigo-500 font-medium text-sm px-3 py-0.5 bg-indigo-50 rounded-full">{item.ipa}</span>
                <span className="text-slate-400 text-xs italic">({item.type})</span>
             </div>
             <p className="text-slate-600 font-medium text-sm mt-1">
                <span className="text-indigo-300 mr-2">/</span>
                {item.meaning}
             </p>
          </div>
        </div>
        <button 
          onClick={speak}
          className="p-3 bg-indigo-50 hover:bg-indigo-100 rounded-2xl transition-colors text-indigo-600"
          title="Play Audio"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>
        </button>
      </div>
      
      {tip ? (
        <div className="mt-4 p-4 bg-amber-50/50 rounded-2xl border border-amber-100/50 text-xs text-amber-800 italic">
          <span className="font-bold not-italic block mb-1 uppercase tracking-tighter opacity-60">AI Tip</span>
          {tip}
        </div>
      ) : (
        <button 
          onClick={fetchTip}
          disabled={loadingTip}
          className="w-full mt-4 py-2 px-4 rounded-xl text-xs font-bold text-indigo-500 bg-indigo-50/50 hover:bg-indigo-50 transition-all border border-indigo-100/30"
        >
          {loadingTip ? '✨ Asking AI Guru...' : '✨ Get Pronunciation Tip'}
        </button>
      )}
    </div>
  );
};

const ModuleDetail: React.FC<ModuleDetailProps> = ({ module, onBack, onUpdateScore }) => {
  const [writing, setWriting] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'vocab' | 'listen' | 'read' | 'speak' | 'write'>('vocab');
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  
  const [vocabList, setVocabList] = useState<VocabularyItem[]>(module.vocabulary);
  const [isAdding, setIsAdding] = useState(false);
  const [newWord, setNewWord] = useState({ word: '', ipa: '', type: '', meaning: '' });
  const [isSmartFilling, setIsSmartFilling] = useState(false);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    const result = await geminiService.analyzeWriting(writing, module.title);
    setAnalysis(result);
    setAnalyzing(false);
    onUpdateScore(50);
  };

  const handleSmartFill = async () => {
    if (!newWord.word) return;
    setIsSmartFilling(true);
    const details = await geminiService.getWordDetails(newWord.word, module.title);
    setNewWord(prev => ({
      ...prev,
      ipa: details.ipa || '',
      type: details.type || '',
      meaning: details.meaning || ''
    }));
    setIsSmartFilling(false);
  };

  const handleAddWord = () => {
    if (newWord.word && newWord.meaning) {
      setVocabList(prev => [...prev, { ...newWord, type: newWord.type || 'n' }]);
      setNewWord({ word: '', ipa: '', type: '', meaning: '' });
      setIsAdding(false);
      onUpdateScore(10);
    }
  };

  const handlePlayListening = (script: string) => {
    window.speechSynthesis.cancel();
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.lang = 'en-US';
    utterance.rate = 0.7;
    utterance.onend = () => setIsPlaying(false);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  const checkListeningAnswers = () => {
    setShowResults(true);
    let correct = 0;
    module.listeningParts?.[0]?.questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) correct++;
    });
    onUpdateScore(correct * 10);
  };

  const getModuleGradient = (id: string) => {
    switch(id) {
      case 'environment': return 'from-emerald-400 to-green-600';
      case 'travel': return 'from-sky-400 to-blue-600';
      case 'history': return 'from-amber-400 to-orange-600';
      case 'culture': return 'from-indigo-400 to-purple-600';
      case 'animals': return 'from-orange-400 to-amber-700';
      case 'review': return 'from-slate-500 to-slate-700';
      default: return 'from-indigo-500 to-indigo-700';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <button 
        onClick={() => { window.speechSynthesis.cancel(); onBack(); }}
        className="mb-8 flex items-center px-4 py-2 bg-white rounded-full text-slate-500 hover:text-indigo-600 transition-all cute-shadow text-sm font-medium border border-indigo-50"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Explore
      </button>

      <div className="bg-white rounded-[3rem] p-10 shadow-xl shadow-indigo-100/40 border border-indigo-50 mb-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[4rem] -mr-10 -mt-10 opacity-40"></div>
        
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8 mb-10 relative z-10">
          <div className="relative group">
            <div className={`absolute inset-0 bg-gradient-to-br ${getModuleGradient(module.id)} blur-2xl rounded-full opacity-30 animate-pulse`}></div>
            <div className={`relative w-28 h-28 bg-gradient-to-br ${getModuleGradient(module.id)} rounded-[2.5rem] flex items-center justify-center text-6xl shadow-xl shadow-indigo-100 border border-white/20 animate-float`}>
              {module.icon}
            </div>
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">{module.title}</h1>
            <p className="text-slate-400 mt-1 font-medium italic text-lg mb-4">"{module.description}"</p>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              {module.objectives.map((obj, i) => (
                <span key={i} className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold border border-indigo-100 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                  {obj}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex bg-slate-50 p-2 rounded-[2rem] mb-10 w-full overflow-x-auto no-scrollbar">
          {[
            { id: 'vocab', label: 'Vocab', icon: '📖' },
            { id: 'listen', label: 'Listen', icon: '🎧' },
            { id: 'read', label: 'Read', icon: '📚' },
            { id: 'speak', label: 'Speak', icon: '🎤' },
            { id: 'write', label: 'Write', icon: '✍️' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-grow min-w-[80px] px-6 py-3 rounded-full font-bold text-sm transition-all duration-500 flex items-center justify-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-white text-indigo-600 shadow-md' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="min-h-[400px]">
          {activeTab === 'vocab' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {!isAdding ? (
                <button 
                  onClick={() => setIsAdding(true)}
                  className="w-full py-6 border-2 border-dashed border-indigo-200 rounded-[2rem] text-indigo-500 font-black hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 group"
                >
                  <span className="text-2xl group-hover:rotate-90 transition-transform">➕</span>
                  Add new word to my library
                </button>
              ) : (
                <div className="bg-indigo-50/50 p-8 rounded-[3rem] border border-indigo-100 animate-in zoom-in duration-300">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-black text-indigo-900 uppercase tracking-widest text-xs">AI Smart Word Collector</h3>
                    <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="Enter English word..."
                        value={newWord.word}
                        onChange={(e) => setNewWord({...newWord, word: e.target.value})}
                        className="w-full px-6 py-4 rounded-2xl bg-white border border-indigo-100 focus:ring-4 focus:ring-indigo-100 transition-all font-bold placeholder:text-slate-300"
                      />
                      <button 
                        onClick={handleSmartFill}
                        disabled={!newWord.word || isSmartFilling}
                        className="absolute right-2 top-2 bottom-2 bg-indigo-600 text-white px-4 rounded-xl text-[10px] font-black uppercase tracking-widest disabled:opacity-30 hover:bg-indigo-700 transition-all"
                      >
                        {isSmartFilling ? '✨ Magic...' : '✨ Smart Fill'}
                      </button>
                    </div>
                    <input 
                      type="text" 
                      placeholder="Phonetics /IPA/..."
                      value={newWord.ipa}
                      onChange={(e) => setNewWord({...newWord, ipa: e.target.value})}
                      className="px-6 py-4 rounded-2xl bg-white border border-indigo-100 focus:ring-4 focus:ring-indigo-100 transition-all font-mono"
                    />
                    <input 
                      type="text" 
                      placeholder="Meaning in Vietnamese..."
                      value={newWord.meaning}
                      onChange={(e) => setNewWord({...newWord, meaning: e.target.value})}
                      className="px-6 py-4 rounded-2xl bg-white border border-indigo-100 focus:ring-4 focus:ring-indigo-100 transition-all"
                    />
                    <select 
                      value={newWord.type}
                      onChange={(e) => setNewWord({...newWord, type: e.target.value})}
                      className="px-6 py-4 rounded-2xl bg-white border border-indigo-100 focus:ring-4 focus:ring-indigo-100 transition-all appearance-none"
                    >
                      <option value="">Select Type</option>
                      <option value="n">Noun (Danh từ)</option>
                      <option value="v">Verb (Động từ)</option>
                      <option value="adj">Adj (Tính từ)</option>
                      <option value="adv">Adv (Trạng từ)</option>
                    </select>
                  </div>
                  <button 
                    onClick={handleAddWord}
                    disabled={!newWord.word || !newWord.meaning}
                    className="w-full mt-6 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-30"
                  >
                    Add Word to Study Set
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vocabList.map((item, idx) => (
                  <VocabularyCard key={idx} item={item} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'listen' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {module.listeningParts?.[0] ? (
                <>
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-8 rounded-[2.5rem] text-white flex items-center justify-between shadow-lg shadow-indigo-200">
                    <div>
                      <h3 className="text-2xl font-bold mb-1">{module.listeningParts[0].title}</h3>
                      <p className="opacity-80 font-medium">Topic: Engaging with {module.title}</p>
                    </div>
                    <button 
                      onClick={() => handlePlayListening(module.listeningParts![0].script)}
                      className={`bg-white text-indigo-600 w-16 h-16 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-xl ${isPlaying ? 'animate-pulse' : ''}`}
                    >
                      {isPlaying ? (
                        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                      ) : (
                        <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                      )}
                    </button>
                  </div>
                  
                  <div className="bg-slate-50 p-10 rounded-[2.5rem] border border-slate-200">
                    <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <span className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-sm shadow-sm">❓</span>
                      Question
                    </h4>
                    <div className="space-y-8">
                      {module.listeningParts[0].questions.map((q, idx) => (
                        <div key={q.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                          <p className="font-bold text-lg mb-6 text-slate-700">{idx + 1}. {q.text}</p>
                          <div className="grid gap-3">
                            {q.options.map((opt, optIdx) => {
                              const letter = String.fromCharCode(65 + optIdx);
                              const isCorrect = letter === q.correctAnswer;
                              const isSelected = answers[q.id] === letter;
                              
                              let btnStyle = "text-left px-6 py-4 bg-slate-50 border-2 rounded-2xl transition-all font-medium ";
                              if (showResults) {
                                if (isCorrect) btnStyle += "border-emerald-500 bg-emerald-50 text-emerald-700";
                                else if (isSelected) btnStyle += "border-rose-500 bg-rose-50 text-rose-700";
                                else btnStyle += "border-transparent text-slate-400 opacity-60";
                              } else {
                                btnStyle += isSelected 
                                  ? "border-indigo-600 bg-indigo-50 text-indigo-700" 
                                  : "border-transparent text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/30";
                              }

                              return (
                                <button 
                                  key={letter}
                                  disabled={showResults}
                                  onClick={() => setAnswers({...answers, [q.id]: letter})}
                                  className={btnStyle}
                                >
                                  <span className="mr-3 opacity-60">{letter}.</span>
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                      {!showResults ? (
                        <button 
                          onClick={checkListeningAnswers}
                          disabled={Object.keys(answers).length < module.listeningParts[0].questions.length}
                          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-30"
                        >
                          Grade Answers
                        </button>
                      ) : (
                        <button 
                          onClick={() => { setShowResults(false); setAnswers({}); }}
                          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black shadow-lg hover:bg-slate-800 transition-all"
                        >
                          Try Again
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                  <p className="text-slate-400 font-bold">Listening materials are coming soon for this unit.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'read' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white p-10 rounded-[3rem] border border-indigo-50 cute-shadow">
                <h3 className="text-2xl font-black text-slate-800 mb-6">{module.readingPart?.title || 'Academic Reading'}</h3>
                <div className="bg-slate-50 p-10 rounded-[2.5rem] text-xl text-slate-700 leading-loose italic border border-slate-100 mb-8">
                  "{module.readingPart?.content || 'Sample text coming soon.'}"
                </div>
                <div className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100 flex items-center gap-4">
                  <span className="text-3xl">💡</span>
                  <p className="text-indigo-800 font-medium text-sm">Read the passage carefully and try to translate it in your head using the vocabulary learned in the Vocab tab.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'speak' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-amber-50 p-8 rounded-[3rem] border border-amber-100 border-dashed mb-10 text-center">
                <p className="text-amber-900 font-bold text-xl leading-relaxed">
                  "{module.speakingPrompt || 'Tell us what you learned today!'}"
                </p>
              </div>
              <div className="flex justify-center">
                <button 
                  onClick={() => alert('Please use the Speaking skill in the Practice section for full AI analysis.')}
                  className="px-10 py-5 bg-indigo-600 text-white rounded-full font-black hover:bg-indigo-700 shadow-xl"
                >
                  Unlock Recording System 🎤
                </button>
              </div>
            </div>
          )}

          {activeTab === 'write' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-indigo-50 p-8 rounded-[2.5rem] border border-indigo-100 border-dashed">
                <h3 className="text-xl font-bold text-indigo-900 mb-2">Writing 🚀</h3>
                <p className="text-indigo-700 font-medium">Describe your perspective on "{module.title.toLowerCase()}". Try to use the vocabulary learned today. Aim for 60-100 words.</p>
              </div>
              <div className="relative">
                <textarea
                  value={writing}
                  onChange={(e) => setWriting(e.target.value)}
                  className="w-full h-56 p-8 rounded-[2.5rem] border-2 border-slate-100 bg-slate-50 focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all resize-none font-medium placeholder:text-slate-300 shadow-inner"
                  placeholder="Once upon a time..."
                />
                <div className="absolute bottom-6 right-8 text-slate-400 text-sm font-bold">
                  {writing.trim() ? writing.trim().split(/\s+/).length : 0} words
                </div>
              </div>
              <div className="flex justify-center">
                <button 
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="bg-indigo-600 text-white px-12 py-4 rounded-full text-lg font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-xl shadow-indigo-100 bouncy-hover"
                >
                  {analyzing ? 'Reviewing...' : 'Submit Writing for Review'}
                </button>
              </div>
              {analysis && (
                <div className="mt-8 p-10 bg-gradient-to-br from-indigo-50 to-white rounded-[3rem] border border-indigo-100 shadow-inner animate-in zoom-in duration-500">
                  <h4 className="flex items-center text-indigo-900 font-black text-xl mb-6">
                    <span className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center mr-3 shadow-lg">✨</span>
                    Academic Feedback
                  </h4>
                  <div className="text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
                    {analysis}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Suggested Games Section */}
        {module.suggestedGames && (
          <div className="mt-16 pt-12 border-t border-slate-100">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-8 text-center">Recommended Games for this Module</h3>
            <div className="flex flex-wrap justify-center gap-4">
              {module.suggestedGames.map((game, i) => (
                <div key={i} className="px-8 py-4 bg-white border border-indigo-50 rounded-3xl text-indigo-600 font-black text-sm shadow-sm hover:shadow-md transition-all flex items-center gap-2">
                  <span className="text-xl">🎮</span>
                  {game}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModuleDetail;
