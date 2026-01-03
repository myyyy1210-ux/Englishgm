
import React, { useState, useRef } from 'react';
import { PRACTICE_SPEAKING_DATA } from '../constants';
import { geminiService } from '../services/geminiService';

interface SpeakingPracticeProps {
  onBack: () => void;
  onUpdateScore: (points: number) => void;
}

const SpeakingPractice: React.FC<SpeakingPracticeProps> = ({ onBack, onUpdateScore }) => {
  const [selectedTopic, setSelectedTopic] = useState<typeof PRACTICE_SPEAKING_DATA[0] | null>(null);
  const [currentPromptIdx, setCurrentPromptIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };
      mediaRecorder.start();
      setIsRecording(true);
      setFeedback(null);
    } catch (err) {
      alert("Microphone access is required.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = async () => {
    if (!audioBlob || !selectedTopic) return;
    setIsAnalyzing(true);
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const result = await geminiService.analyzeSpeaking(
        base64, 
        'audio/webm', 
        selectedTopic.prompts[currentPromptIdx]
      );
      setFeedback(result);
      setIsAnalyzing(false);
      onUpdateScore(Math.round(result.score * 5));
    };
  };

  if (!selectedTopic) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 animate-in fade-in duration-700">
        <button onClick={onBack} className="mb-8 font-bold text-slate-400 hover:text-indigo-600 transition-colors">← Back to Practice</button>
        <h2 className="text-4xl font-black academic-font text-slate-800 mb-12 text-center">Speaking topics</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {PRACTICE_SPEAKING_DATA.map(topic => (
            <button key={topic.id} onClick={() => setSelectedTopic(topic)} className="bg-white p-8 rounded-[3rem] border border-slate-50 hover:border-indigo-400 transition-all shadow-xl group">
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">{topic.icon}</div>
              <span className="font-black uppercase tracking-widest text-sm text-slate-700">{topic.topic}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-16 px-4 animate-in slide-in-from-bottom-8 duration-500">
      <div className="flex justify-between items-center mb-12">
        <button onClick={() => { setSelectedTopic(null); setFeedback(null); setAudioUrl(null); }} className="text-slate-400 font-bold">← Select Topic</button>
        <div className="flex items-center gap-2">
           <span className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-black">{selectedTopic.icon}</span>
           <span className="font-black uppercase tracking-widest text-slate-800 text-xs">{selectedTopic.topic}</span>
        </div>
      </div>

      <div className="bg-white p-12 rounded-[4rem] shadow-2xl border border-indigo-50">
        <h3 className="text-2xl font-black text-slate-800 mb-8 text-center italic">
          "{selectedTopic.prompts[currentPromptIdx]}"
        </h3>

        <div className="flex flex-col items-center gap-8 py-8">
          <div className="relative">
            {isRecording && <div className="absolute inset-0 bg-rose-500 rounded-full animate-ping opacity-20"></div>}
            <button 
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all ${isRecording ? 'bg-rose-500 scale-110' : 'bg-indigo-600 hover:scale-105'} text-white`}
            >
              <span className="text-3xl">{isRecording ? '⏹️' : '🎤'}</span>
            </button>
          </div>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em]">{isRecording ? 'Release to stop' : 'Hold to record'}</p>

          {audioUrl && !isRecording && (
            <div className="w-full space-y-6 animate-in zoom-in duration-300">
              <div className="bg-slate-50 p-4 rounded-3xl flex items-center gap-4">
                <audio src={audioUrl} controls className="flex-grow h-10" />
              </div>
              <button 
                onClick={handleSubmit}
                disabled={isAnalyzing}
                className="w-full py-5 bg-slate-900 text-white rounded-full font-black text-xl hover:bg-emerald-600 transition-all shadow-xl disabled:opacity-30"
              >
                {isAnalyzing ? 'AI Phân tích...' : 'Gửi bài luyện nói'}
              </button>
            </div>
          )}
        </div>

        {feedback && (
          <div className="mt-8 p-8 bg-indigo-50 rounded-[3rem] border border-indigo-100 animate-in zoom-in duration-500">
            <div className="flex justify-between items-center mb-6">
               <span className="text-3xl font-black text-indigo-600">{feedback.score}/10</span>
               <span className="bg-white px-4 py-1 rounded-full text-[10px] font-black uppercase text-indigo-500">{feedback.rating}</span>
            </div>
            <p className="text-slate-700 font-medium italic mb-6 leading-relaxed">"{feedback.feedback}"</p>
            <button 
              onClick={() => {
                setFeedback(null);
                setAudioUrl(null);
                if (currentPromptIdx < selectedTopic.prompts.length - 1) setCurrentPromptIdx(currentPromptIdx + 1);
                else setCurrentPromptIdx(0);
              }}
              className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black shadow-sm border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all"
            >
              Luyện tập câu tiếp theo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpeakingPractice;
