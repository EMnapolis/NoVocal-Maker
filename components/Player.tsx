import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Download, Volume2, Mic2 } from 'lucide-react';
import { vocalRemover } from '../services/audioService';

interface PlayerProps {
  audioUrl: string;
  onDownload: (format: 'mp3' | 'wav') => void;
  isProcessing: boolean;
}

const Player: React.FC<PlayerProps> = ({ audioUrl, onDownload, isProcessing }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      // Initialize the Web Audio API context on first load/interaction
      // We do this to set up the vocal removal graph immediately for playback
      const initAudio = () => {
        if (audioRef.current) {
           vocalRemover.init(audioRef.current);
        }
        document.removeEventListener('click', initAudio);
      };
      document.addEventListener('click', initAudio);
    }
  }, [audioUrl]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        vocalRemover.resume();
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700 w-full">
      <audio 
        ref={audioRef} 
        src={audioUrl} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setIsPlaying(false)}
        crossOrigin="anonymous"
      />

      <div className="flex flex-col gap-4">
        {/* Progress Bar */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-mono w-10 text-right">{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <span className="text-xs text-slate-400 font-mono w-10">{formatTime(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={togglePlay}
              className="w-12 h-12 flex items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-lg shadow-indigo-900/20"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
            </button>
            
            <div className="flex items-center gap-2 group">
              <Volume2 className="w-5 h-5 text-slate-400" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  if(audioRef.current) audioRef.current.volume = parseFloat(e.target.value);
                }}
                className="w-20 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full flex items-center gap-2">
               <Mic2 className="w-3 h-3 text-green-400" />
               <span className="text-xs text-green-400 font-medium tracking-wide uppercase">Instrumental Mode Active</span>
            </div>
          </div>
        </div>

        {/* Downloads */}
        <div className="border-t border-slate-700 pt-4 mt-2">
            <p className="text-sm text-slate-400 mb-3">Download Instrumental Track:</p>
            <div className="flex gap-3">
                <button 
                    onClick={() => onDownload('mp3')}
                    disabled={isProcessing}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-medium text-sm disabled:opacity-50"
                >
                    <Download className="w-4 h-4" />
                    Download .MP3
                </button>
                <button 
                    onClick={() => onDownload('wav')}
                    disabled={isProcessing}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-medium text-sm disabled:opacity-50"
                >
                    <Download className="w-4 h-4" />
                    Download .WAV
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Player;