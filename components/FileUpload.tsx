import React, { useRef } from 'react';
import { Upload, Music } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndPass(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndPass(e.target.files[0]);
    }
  };

  const validateAndPass = (file: File) => {
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp3'];
    if (validTypes.includes(file.type) || file.name.endsWith('.mp3') || file.name.endsWith('.wav')) {
      onFileSelect(file);
    } else {
      alert('Please upload a valid .mp3 or .wav file');
    }
  };

  return (
    <div 
      className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 group
        ${disabled ? 'border-slate-700 bg-slate-800/50 cursor-not-allowed' : 'border-slate-600 hover:border-indigo-500 hover:bg-slate-800 cursor-pointer'}
      `}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={inputRef} 
        onChange={handleChange} 
        accept=".mp3,.wav" 
        className="hidden" 
        disabled={disabled}
      />
      
      <div className="flex flex-col items-center justify-center gap-4">
        <div className={`p-4 rounded-full transition-colors ${disabled ? 'bg-slate-700' : 'bg-slate-800 group-hover:bg-indigo-500/20'}`}>
          <Upload className={`w-8 h-8 ${disabled ? 'text-slate-500' : 'text-indigo-400 group-hover:text-indigo-300'}`} />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-slate-200">Upload your song</h3>
          <p className="text-sm text-slate-400">Drag & drop or click to select</p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="px-2 py-1 text-xs font-medium bg-slate-700 rounded text-slate-300">MP3</span>
            <span className="px-2 py-1 text-xs font-medium bg-slate-700 rounded text-slate-300">WAV</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;