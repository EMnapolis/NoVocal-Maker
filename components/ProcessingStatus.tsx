import React, { useEffect, useState } from 'react';
import { Loader2, MicOff, Music, Sparkles } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, Cell } from 'recharts';
import { ProcessingStep } from '../types';

interface ProcessingStatusProps {
  step: ProcessingStep;
}

const ProcessingStatus: React.FC<ProcessingStatusProps> = ({ step }) => {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);

  // Simulate frequency visualization during processing
  useEffect(() => {
    if (step === ProcessingStep.IDLE || step === ProcessingStep.COMPLETED || step === ProcessingStep.ERROR) return;

    const interval = setInterval(() => {
      const newData = Array.from({ length: 20 }, (_, i) => ({
        name: i.toString(),
        value: Math.random() * 100
      }));
      setData(newData);
    }, 100);

    return () => clearInterval(interval);
  }, [step]);

  const getStatusText = () => {
    switch (step) {
      case ProcessingStep.UPLOADING: return "Uploading audio...";
      case ProcessingStep.ANALYZING_LYRICS: return "AI Analyzing Lyrics (Gemini 2.5)...";
      case ProcessingStep.REMOVING_VOCALS: return "Isolating Vocals (Phase Cancellation)...";
      default: return "Processing...";
    }
  };

  const getIcon = () => {
    switch (step) {
      case ProcessingStep.ANALYZING_LYRICS: return <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />;
      case ProcessingStep.REMOVING_VOCALS: return <MicOff className="w-6 h-6 text-red-400 animate-pulse" />;
      default: return <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-slate-800/80 rounded-xl border border-indigo-500/30 backdrop-blur-sm">
      <div className="flex items-center justify-center gap-3 mb-6">
        {getIcon()}
        <span className="text-lg font-medium text-slate-200">{getStatusText()}</span>
      </div>

      <div className="h-32 w-full mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <Bar dataKey="value" radius={[2, 2, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={`hsl(${240 + index * 5}, 70%, 60%)`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <p className="text-xs text-center text-slate-500">
        AI-powered by Google Gemini & Web Audio API
      </p>
    </div>
  );
};

export default ProcessingStatus;