
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  role: 'user' | 'ai';
  text: string;
}

const AIChatbox: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'ai', 
      text: "Hello! I'm your Chatbox AI. I can help you with English grammar, vocabulary, and writing. / Xin chào! Tôi là Chatbox AI. Tôi có thể giúp bạn học ngữ pháp, từ vựng và kỹ năng viết tiếng Anh." 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      // Fix: Strictly follow the GoogleGenAI initialization guideline.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMsg,
        config: {
          systemInstruction: "You are a professional academic English tutor. You MUST respond in BOTH English and Vietnamese for every reply. Provide the English explanation first, followed by a clear Vietnamese translation or explanation. Your purpose is solely to help students with English language learning (grammar, vocabulary, pronunciation, etc.). If the user asks about anything other than English learning, politely decline in both languages and state your specialty.",
          temperature: 0.7,
        },
      });
      // Fix: Access response.text directly (property access).
      setMessages(prev => [...prev, { role: 'ai', text: response.text || "I'm sorry, I had an error. / Xin lỗi, tôi đã gặp lỗi." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "Sorry, I'm having trouble connecting right now. / Xin lỗi, tôi đang gặp sự cố kết nối." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-85 h-[500px] bg-white rounded-[3rem] shadow-[0_20px_60px_rgba(79,70,229,0.3)] border-2 border-indigo-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-12 duration-500">
          <div className="bg-indigo-600 p-6 text-white flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="relative">
                <span className="block w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></span>
                <span className="absolute inset-0 w-3 h-3 bg-emerald-400 rounded-full animate-ping opacity-75"></span>
              </div>
              <span className="font-black text-sm uppercase tracking-[0.2em] academic-font">Chatbox AI</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition-all active:scale-90"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <div ref={scrollRef} className="flex-grow p-5 overflow-y-auto space-y-6 bg-slate-50/50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-5 rounded-[2.2rem] text-[13px] font-medium leading-relaxed shadow-md ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-tr-none' 
                    : 'bg-white border border-indigo-50 text-slate-700 rounded-tl-none'
                }`}>
                  {msg.text.split('\n').map((line, idx) => (
                    <p key={idx} className={idx > 0 ? "mt-3" : ""}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-3 ml-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
                <span className="text-[11px] text-slate-400 font-black uppercase tracking-widest">Thinking...</span>
              </div>
            )}
          </div>

          <div className="p-4 bg-white border-t border-indigo-50 flex gap-3">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your question..."
              className="flex-grow px-6 py-4 bg-slate-100 rounded-full text-sm outline-none focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all font-medium placeholder:text-slate-400 shadow-inner"
            />
            <button 
              onClick={handleSendMessage} 
              disabled={!input.trim() || isLoading}
              className="bg-indigo-600 text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-indigo-700 hover:scale-110 active:scale-95 transition-all shadow-xl disabled:opacity-30 disabled:hover:scale-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7-7 7M21 12H3"/></svg>
            </button>
          </div>
        </div>
      )}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-500 ${isOpen ? 'bg-slate-900 rotate-90' : 'bg-indigo-600 hover:rotate-12'}`}
      >
        {isOpen ? (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
        ) : (
          <span className="text-3xl filter drop-shadow-md">🤖</span>
        )}
      </button>
    </div>
  );
};

export default AIChatbox;
