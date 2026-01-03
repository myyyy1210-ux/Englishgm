
import React, { useState, useEffect, useRef } from 'react';
import { ROLE_PLAY_DATA } from '../constants';
import { RolePlayScenario } from '../types';
import { geminiService } from '../services/geminiService';

interface RolePlayGameProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const RolePlayGame: React.FC<RolePlayGameProps> = ({ onBack, onUpdateScore }) => {
  const [selectedScenario, setSelectedScenario] = useState<RolePlayScenario | null>(null);
  const [currentPromptIdx, setCurrentPromptIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [feedback, setFeedback] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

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
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      alert("Microphone access is required for role-play.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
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

  const handleSubmit = async () => {
    if (!selectedScenario) return;
    
    setIsAnalyzing(true);
    try {
      let result;
      const currentPrompt = selectedScenario.prompts[currentPromptIdx];
      
      if (recordedAudioBlob) {
        const base64 = await blobToBase64(recordedAudioBlob);
        result = await geminiService.analyzeSpeaking(base64, 'audio/webm', currentPrompt);
      } else if (textInput.trim()) {
        const analysis = await geminiService.analyzeWriting(textInput, `Role Play: ${selectedScenario.role} - Prompt: ${currentPrompt}`);
        // Mocking a speaking-like result for writing analysis in role play
        result = {
          score: 8.0, 
          rating: 'Good', 
          feedback: analysis,
          breakdown: { pronunciation: 2.0, vocabulary: 2.5, fluency: 1.5, content: 2.0 }
        };
      } else {
        alert("Please record your voice or type a response.");
        setIsAnalyzing(false);
        return;
      }

      setFeedback(result);
      onUpdateScore(Math.round(result.score * 5));
    } catch (err) {
      alert("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNextPrompt = () => {
    if (selectedScenario && currentPromptIdx < selectedScenario.prompts.length - 1) {
      setCurrentPromptIdx(prev => prev + 1);
      resetTurn();
    } else {
      // Completed all prompts
      alert("Mission Accomplished! You completed all parts of this Role Play.");
      setSelectedScenario(null);
      resetChallenge();
    }
  };

  const resetTurn = () => {
    setRecordedAudioBlob(null);
    setRecordedAudioUrl(null);
    setTextInput('');
    setFeedback(null);
    setRecordingTime(0);
  };

  const resetChallenge = () => {
    resetTurn();
    setCurrentPromptIdx(0);
  };

  if (!selectedScenario) {
    return (
      <div className="max-w-6xl mx-auto py-20 px-4 animate-in fade-in duration-700">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-black academic-font text-slate-800 mb-4 tracking-tight uppercase">Role-Play Story</h2>
          <p className="text-slate-400 text-xl font-medium max-w-2xl mx-auto italic">
            "Assume your academic persona and master the unit challenges."
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {ROLE_PLAY_DATA.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => setSelectedScenario(scenario)}
              className="bg-white p-10 rounded-[3.5rem] border-2 border-slate-50 hover:border-indigo-400 hover:shadow-2xl transition-all text-left group flex flex-col items-start bouncy-hover overflow-hidden relative h-full"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${scenario.color} opacity-5 -mr-10 -mt-10 rounded-full group-hover:scale-150 transition-transform duration-700`}></div>
              
              <div className={`w-20 h-20 bg-gradient-to-br ${scenario.color} rounded-3xl flex items-center justify-center text-5xl mb-8 shadow-xl text-white`}>
                {scenario.icon}
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">{scenario.role}</h3>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">{scenario.topic}</p>
              <p className="text-slate-500 text-sm mb-6 line-clamp-2">{scenario.situation}</p>
              
              <div className="mt-auto pt-8 flex items-center gap-2 text-indigo-600 font-black text-sm uppercase tracking-widest">
                Start Mission
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-20 text-center">
          <button onClick={onBack} className="text-slate-400 font-bold hover:text-indigo-600 transition-colors uppercase tracking-[0.2em] text-xs">
            ← Back to Games Hub
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 animate-in slide-in-from-bottom-8 duration-500">
      <div className="flex items-center gap-6 mb-12">
        <button 
          onClick={() => { setSelectedScenario(null); resetChallenge(); }}
          className="w-14 h-14 bg-white border-2 border-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-indigo-600 shadow-md hover:shadow-lg transition-all"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <div className="flex-1">
          <h2 className="text-3xl font-black text-slate-800 academic-font">Acting as: {selectedScenario.role}</h2>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Mission: {selectedScenario.topic}</span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[200px]">
              <div 
                className={`h-full bg-indigo-600 transition-all duration-500`}
                style={{ width: `${((currentPromptIdx + (feedback ? 1 : 0)) / selectedScenario.prompts.length) * 100}%` }}
              ></div>
            </div>
            <span className="text-[10px] font-black text-indigo-500 uppercase">{currentPromptIdx + 1}/{selectedScenario.prompts.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div className="space-y-8">
          <div className="bg-white p-10 rounded-[4rem] shadow-2xl border border-indigo-50 relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${selectedScenario.color} opacity-5 rounded-full -mr-20 -mt-20`}></div>
            
            <div className="relative z-10">
              <h3 className="text-xs font-black text-indigo-400 uppercase tracking-[0.3em] mb-6">The Situation 🎭</h3>
              <p className="text-xl font-medium text-slate-600 leading-loose italic mb-10">
                "{selectedScenario.situation}"
              </p>
              
              <div className="h-px bg-slate-100 w-full mb-10"></div>
              
              <h3 className="text-xs font-black text-indigo-400 uppercase tracking-[0.3em] mb-6">Current Task 🧠</h3>
              <p className="text-lg font-bold text-slate-800 leading-relaxed mb-8">
                {selectedScenario.task}
              </p>
              
              <div className="bg-amber-50 p-8 rounded-[2.5rem] border border-amber-100 flex items-start gap-4">
                 <div className="text-3xl">🗣️</div>
                 <div>
                    <p className="text-amber-900 font-black text-xs uppercase tracking-widest mb-1">Interaction {currentPromptIdx + 1}</p>
                    <p className="text-amber-800 font-black text-lg">"{selectedScenario.prompts[currentPromptIdx]}"</p>
                 </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-12 rounded-[4rem] shadow-2xl border border-indigo-50 flex flex-col items-center min-h-[500px]">
          {feedback ? (
            <div className="w-full animate-in zoom-in duration-500">
               <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-28 h-28 bg-indigo-50 text-indigo-600 rounded-full text-4xl font-black shadow-inner border-4 border-white mb-4">
                     {feedback.score}<span className="text-xs">/10</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-800">{feedback.rating}!</h3>
               </div>
               
               <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 text-center">
                    <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pronunciation</span>
                    <span className="text-lg font-black text-indigo-600">{feedback.breakdown?.pronunciation}/3.0</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 text-center">
                    <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Vocabulary</span>
                    <span className="text-lg font-black text-indigo-600">{feedback.breakdown?.vocabulary}/3.0</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 text-center">
                    <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fluency</span>
                    <span className="text-lg font-black text-indigo-600">{feedback.breakdown?.fluency}/2.0</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 text-center">
                    <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Content</span>
                    <span className="text-lg font-black text-indigo-600">{feedback.breakdown?.content}/2.0</span>
                  </div>
               </div>

               <div className="bg-slate-50 p-8 rounded-[3rem] border border-slate-100 mb-10">
                  <p className="text-slate-600 font-medium leading-relaxed italic whitespace-pre-wrap">"{feedback.feedback}"</p>
               </div>

               <button 
                 onClick={handleNextPrompt}
                 className="w-full bg-slate-900 text-white py-6 rounded-full font-black text-xl hover:bg-indigo-600 transition-all shadow-xl flex items-center justify-center gap-3 group"
               >
                 {currentPromptIdx < selectedScenario.prompts.length - 1 ? 'Next Question' : 'Complete Mission'}
                 <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
               </button>
            </div>
          ) : (
            <div className="w-full">
              <div className="text-center mb-12">
                <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-8">Response Terminal</span>
                
                <div className="flex justify-center gap-12 mb-12">
                  <div className="relative">
                    {isRecording && <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-20 scale-150"></div>}
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`relative w-28 h-28 rounded-full flex flex-col items-center justify-center transition-all shadow-2xl ${
                        isRecording ? 'bg-rose-500 scale-110' : 'bg-indigo-600 hover:scale-105'
                      } text-white`}
                    >
                      <span className="text-4xl mb-1">{isRecording ? '⏹️' : '🎤'}</span>
                      <span className="text-[10px] font-black uppercase tracking-widest">
                        {isRecording ? 'STOP' : 'VOICE'}
                      </span>
                    </button>
                  </div>
                </div>

                {isRecording && (
                   <div className="font-mono text-3xl font-black text-slate-700 animate-pulse">
                      {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
                   </div>
                )}
              </div>

              {recordedAudioUrl && !isRecording && (
                <div className="w-full animate-in slide-in-from-top-4 duration-300">
                   <div className="bg-indigo-50/50 p-6 rounded-[2.5rem] border border-indigo-100 mb-8 flex flex-col items-center gap-4">
                      <audio src={recordedAudioUrl} controls className="w-full h-10" />
                      <button onClick={resetTurn} className="text-rose-500 text-[10px] font-black uppercase hover:underline">Discard & Re-record</button>
                   </div>
                </div>
              )}

              {!isRecording && !recordedAudioUrl && (
                <div className="space-y-6">
                  <div className="relative">
                    <textarea 
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Or type your response here..."
                      className="w-full h-32 p-6 rounded-[2rem] bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-400 font-medium transition-all shadow-inner resize-none"
                    />
                  </div>
                  <p className="text-slate-400 font-medium italic text-center text-sm">
                    "Speak clearly for 30-60s or write a thoughtful response."
                  </p>
                </div>
              )}

              {(recordedAudioUrl || textInput.trim()) && !isRecording && (
                <button
                  onClick={handleSubmit}
                  disabled={isAnalyzing}
                  className="w-full mt-8 bg-slate-900 text-white py-6 rounded-full font-black text-xl hover:bg-emerald-600 transition-all shadow-xl flex items-center justify-center gap-3"
                >
                  {isAnalyzing ? (
                    <>
                      <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      AI ANALYZING...
                    </>
                  ) : 'Submit Response'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RolePlayGame;
