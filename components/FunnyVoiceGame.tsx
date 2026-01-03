
import React, { useState, useRef, useEffect } from 'react';
import { VOICE_PERSONAS, FUNNY_TOPICS } from '../constants';
import { VoicePersona } from '../types';
import { geminiService } from '../services/geminiService';

interface FunnyVoiceGameProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const FunnyVoiceGame: React.FC<FunnyVoiceGameProps> = ({ onBack, onUpdateScore }) => {
  const [gameState, setGameState] = useState<'topic' | 'persona' | 'recording' | 'results'>('topic');
  const [selectedTopic, setSelectedTopic] = useState<typeof FUNNY_TOPICS[0] | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<VoicePersona | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<{ score: number; feedback: string } | null>(null);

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
      alert("Please allow microphone access to participate in the Funny Voice Challenge!");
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

  const handleAnalyze = async () => {
    if (!recordedAudioBlob || !selectedTopic || !selectedPersona) return;
    setIsAnalyzing(true);
    try {
      const base64 = await blobToBase64(recordedAudioBlob);
      const analysisTask = `Task: ${selectedTopic.prompt}. Speaker Persona: ${selectedPersona.name}. The student must act like this character while speaking.`;
      const result = await geminiService.analyzeSpeaking(base64, 'audio/webm', analysisTask);
      setFeedback(result);
      onUpdateScore(result.score * 15); // High reward for speaking games
      setGameState('results');
    } catch (err) {
      alert("Analysis failed. Let's try recording again!");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetGame = () => {
    setGameState('topic');
    setSelectedTopic(null);
    setSelectedPersona(null);
    setRecordedAudioBlob(null);
    setRecordedAudioUrl(null);
    setFeedback(null);
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-12">
        <button 
          onClick={gameState === 'topic' ? onBack : resetGame}
          className="flex items-center gap-2 px-6 py-2 bg-white rounded-full text-slate-500 hover:text-indigo-600 transition-all border border-indigo-50 shadow-sm font-bold"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"/></svg>
          {gameState === 'topic' ? 'Back to Games' : 'Restart Challenge'}
        </button>
        <div className="text-right">
          <h2 className="text-4xl font-black academic-font text-slate-800">Funny Voice Challenge</h2>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">AI Speaking Sandbox</p>
        </div>
      </div>

      {/* Step 1: Select Topic */}
      {gameState === 'topic' && (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-black text-slate-800 mb-4">Choose Your Scene</h3>
            <p className="text-slate-500 font-medium">What funny story will you tell today?</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FUNNY_TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => { setSelectedTopic(topic); setGameState('persona'); }}
                className="group bg-white p-10 rounded-[3.5rem] border-2 border-slate-50 hover:border-indigo-400 hover:shadow-2xl transition-all text-center flex flex-col items-center bouncy-hover"
              >
                <div className="text-7xl mb-6 group-hover:scale-110 transition-transform">{topic.icon}</div>
                <h4 className="text-xl font-black text-slate-800 mb-2">{topic.name}</h4>
                <p className="text-slate-400 text-xs font-medium italic">"{topic.prompt}"</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Select Persona */}
      {gameState === 'persona' && (
        <div className="animate-in fade-in slide-in-from-right-8 duration-500">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-black text-slate-800 mb-4">Select Your Character</h3>
            <p className="text-slate-500 font-medium">Pick a voice persona to master.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {VOICE_PERSONAS.map((persona) => (
              <button
                key={persona.id}
                onClick={() => { setSelectedPersona(persona); setGameState('recording'); }}
                className={`bg-white p-10 rounded-[4rem] border-4 transition-all text-center flex flex-col items-center hover:shadow-2xl ${
                  selectedPersona?.id === persona.id ? 'border-indigo-600 scale-105' : 'border-slate-50 hover:border-indigo-200'
                }`}
              >
                <div className={`w-24 h-24 bg-gradient-to-br ${persona.color} rounded-[2rem] flex items-center justify-center text-5xl mb-6 shadow-xl text-white`}>
                  {persona.icon}
                </div>
                <h4 className="text-2xl font-black text-slate-800 mb-2">{persona.name}</h4>
                <p className="text-indigo-500 text-[10px] font-black uppercase tracking-widest mb-4">{persona.accentNote}</p>
                <p className="text-slate-400 text-xs font-medium leading-relaxed">{persona.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Recording */}
      {gameState === 'recording' && selectedTopic && selectedPersona && (
        <div className="animate-in zoom-in duration-500 max-w-4xl mx-auto">
          <div className={`bg-white rounded-[5rem] shadow-2xl border-b-[12px] overflow-hidden ${
            selectedPersona.id === 'robot' ? 'border-slate-500' : 
            selectedPersona.id === 'squirrel' ? 'border-orange-500' :
            selectedPersona.id === 'giant' ? 'border-stone-800' : 'border-purple-600'
          }`}>
            <div className={`p-10 text-white flex items-center justify-between bg-gradient-to-r ${selectedPersona.color}`}>
              <div className="flex items-center gap-6">
                <div className="text-7xl">{selectedPersona.icon}</div>
                <div>
                  <h3 className="text-3xl font-black">Recording as {selectedPersona.name}</h3>
                  <p className="opacity-80 font-bold uppercase text-[10px] tracking-widest">Topic: {selectedTopic.name}</p>
                </div>
              </div>
              {isRecording && (
                <div className="flex items-center gap-3 bg-white/20 px-6 py-2 rounded-full backdrop-blur-md">
                   <div className="w-3 h-3 bg-rose-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.8)]"></div>
                   <span className="font-mono text-xl font-black">{Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}</span>
                </div>
              )}
            </div>

            <div className="p-16 text-center">
              <div className="bg-slate-50 p-10 rounded-[3rem] border-2 border-slate-100 mb-12 shadow-inner">
                <p className="text-xs font-black text-indigo-400 uppercase tracking-[0.4em] mb-4">Your Script</p>
                <p className="text-3xl font-black text-slate-800 leading-relaxed italic">
                  "{selectedTopic.prompt}"
                </p>
                <div className="mt-8 flex items-center justify-center gap-2 text-slate-400 font-bold text-sm">
                  <span>Acting Hint:</span>
                  <span className="text-indigo-600">{selectedPersona.description}</span>
                </div>
              </div>

              <div className="flex flex-col items-center">
                {!recordedAudioUrl ? (
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`w-40 h-40 rounded-full flex flex-col items-center justify-center transition-all shadow-2xl ${
                      isRecording ? 'bg-rose-500 scale-110 animate-pulse' : 'bg-indigo-600 hover:scale-110'
                    } text-white`}
                  >
                    <span className="text-6xl mb-1">{isRecording ? '⏹️' : '🎤'}</span>
                    <span className="text-[11px] font-black uppercase tracking-widest">
                      {isRecording ? 'Finish' : 'Record Now'}
                    </span>
                  </button>
                ) : (
                  <div className="w-full space-y-8">
                    <div className="flex items-center justify-center gap-6 bg-slate-50 p-8 rounded-[3rem] border-2 border-indigo-100 max-w-xl mx-auto">
                      <audio src={recordedAudioUrl} controls className="h-12" />
                      <button 
                        onClick={() => { setRecordedAudioUrl(null); setRecordedAudioBlob(null); }}
                        className="p-4 bg-white text-rose-500 rounded-2xl hover:bg-rose-50 transition-all border border-rose-100"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>

                    <button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="px-16 py-6 bg-slate-900 text-white rounded-full font-black text-2xl hover:bg-emerald-600 transition-all shadow-2xl flex items-center justify-center gap-4 mx-auto disabled:opacity-30"
                    >
                      {isAnalyzing ? (
                        <>
                          <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          Analyzing Voice Patterns...
                        </>
                      ) : (
                        <>
                          Analyze Performance
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Results */}
      {gameState === 'results' && feedback && selectedPersona && (
        <div className="animate-in zoom-in duration-500 max-w-3xl mx-auto">
          <div className="bg-white p-16 rounded-[5rem] shadow-2xl border-t-8 border-indigo-600 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 opacity-50"></div>
            
            <div className="mb-10 flex flex-col items-center">
              <div className="w-32 h-32 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-5xl font-black shadow-inner border-4 border-white mb-6 animate-bounce-slow">
                {feedback.score}
              </div>
              <h3 className="text-4xl font-black text-slate-800">Performance Review</h3>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Character:</span>
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{selectedPersona.name}</span>
              </div>
            </div>

            <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100 text-left mb-12 relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl">✨</span>
                <h4 className="font-black text-indigo-950 uppercase tracking-widest text-xs">AI Academic Feedback</h4>
              </div>
              <p className="text-slate-700 font-medium leading-loose italic whitespace-pre-wrap">
                "{feedback.feedback}"
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={resetGame}
                className="flex-1 py-5 bg-indigo-600 text-white rounded-full font-black text-xl hover:bg-indigo-700 transition-all shadow-xl"
              >
                Try Another Persona
              </button>
              <button 
                onClick={onBack}
                className="flex-1 py-5 bg-white border-2 border-slate-100 text-slate-500 rounded-full font-black text-xl hover:bg-slate-50 transition-all"
              >
                Exit to Games
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FunnyVoiceGame;
