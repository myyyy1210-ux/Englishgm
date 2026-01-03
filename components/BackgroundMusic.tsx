
import React, { useState, useRef, useEffect } from 'react';

const PLAYLIST = [
  {
    title: "Deep Focus Lo-fi",
    url: "https://cdn.pixabay.com/audio/2022/05/27/audio_1808f3030c.mp3"
  },
  {
    title: "Midnight Study",
    url: "https://cdn.pixabay.com/audio/2022/03/15/audio_73147879e6.mp3"
  }
];

const BackgroundMusic: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play().catch(() => {});
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="fixed bottom-8 left-8 z-[100]">
      <audio ref={audioRef} src={PLAYLIST[0].url} loop />
      <button
        onClick={togglePlay}
        className={`flex items-center gap-3 px-6 py-3 rounded-full backdrop-blur-xl border transition-all duration-500 shadow-2xl ${
          isPlaying ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white/90 border-slate-200 text-slate-500'
        }`}
      >
        <div className="flex items-end gap-[2px] h-4 w-5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`w-1 rounded-full transition-all duration-300 ${
                isPlaying ? 'bg-white animate-music-bar' : 'bg-slate-300 h-1'
              }`}
              style={{ animationDelay: `${i * 0.15}s` }}
            ></div>
          ))}
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest">{isPlaying ? 'Lo-fi ON' : 'Focus Music'}</span>
      </button>
    </div>
  );
};

export default BackgroundMusic;
