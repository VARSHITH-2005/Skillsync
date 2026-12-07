import React, { useState, useRef } from 'react';
import { Upload, FileText, X, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ResumeUploader({
  file,
  setFile,
  text,
  setText,
  onLoadSample,
  disabled
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [mode, setMode] = useState('file'); // 'file' or 'text'
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const validTypes = ['.pdf', '.docx', '.txt', '.doc'];
      const fileExt = '.' + droppedFile.name.split('.').pop().toLowerCase();
      
      if (validTypes.includes(fileExt) || droppedFile.type.includes('pdf') || droppedFile.type.includes('text')) {
        setFile(droppedFile);
        setText('');
      } else {
        alert('Please upload a PDF, DOCX, or TXT file.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setText('');
    }
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with Mode Toggle & Sample Loader */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">Step 1</span>
          <h3 className="text-base font-bold text-white">Your Resume</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={onLoadSample}
            disabled={disabled}
            className="inline-flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium text-brand-300 bg-brand-950/70 hover:bg-brand-900/80 border border-brand-800/60 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            title="Populate with high-quality sample Senior AI Engineer profile & job description"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>Load Sample</span>
          </button>
          
          <div className="bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/60 flex text-xs">
            <button
              type="button"
              onClick={() => setMode('file')}
              className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                mode === 'file' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Upload
            </button>
            <button
              type="button"
              onClick={() => setMode('text')}
              className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                mode === 'text' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Paste Text
            </button>
          </div>
        </div>
      </div>

      {mode === 'file' ? (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !file && fileInputRef.current?.click()}
          className={`relative flex-1 min-h-[220px] rounded-xl border-2 border-dashed p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-brand-400 bg-brand-950/30 scale-[1.01]'
              : file
              ? 'border-brand-500/50 bg-slate-900/60 cursor-default'
              : 'border-slate-700/80 hover:border-slate-600 bg-slate-900/40 hover:bg-slate-900/70'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            onChange={handleFileChange}
            className="hidden"
            disabled={disabled}
          />

          {file ? (
            <div className="flex flex-col items-center animate-fadeIn w-full max-w-sm">
              <div className="w-14 h-14 rounded-2xl bg-brand-900/40 border border-brand-500/40 flex items-center justify-center text-brand-400 mb-3 shadow-lg shadow-brand-500/10">
                <FileText className="w-7 h-7" />
              </div>
              <p className="font-semibold text-slate-100 text-sm truncate max-w-full px-2" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {(file.size / 1024).toFixed(1)} KB • In-Memory Processing
              </p>
              <div className="flex items-center space-x-2 mt-4">
                <span className="inline-flex items-center text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Ready
                </span>
                <button
                  type="button"
                  onClick={removeFile}
                  disabled={disabled}
                  className="inline-flex items-center space-x-1 text-xs text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-950/70 border border-rose-900/50 px-2.5 py-1 rounded-full transition-colors"
                >
                  <X className="w-3 h-3" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-400 mb-3 group-hover:text-brand-400 transition-colors">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-200">
                Drop your resume here, or <span className="text-brand-400 underline decoration-brand-500/50 underline-offset-2">browse</span>
              </p>
              <p className="text-xs text-slate-400 mt-1.5">
                Supports PDF, DOCX, and TXT (Max 10MB)
              </p>
              <div className="flex items-center gap-2 mt-4 text-[11px] text-slate-400">
                <span className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/50 font-mono">PDF</span>
                <span className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/50 font-mono">DOCX</span>
                <span className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/50 font-mono">TXT</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setFile(null);
            }}
            placeholder="Paste your plain text resume here... e.g., Senior Full-Stack Engineer with 5+ years experience building cloud applications with React, Python, and PostgreSQL..."
            disabled={disabled}
            className="w-full flex-1 min-h-[220px] p-3.5 bg-slate-900/50 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 resize-none font-mono leading-relaxed"
          />
          <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1.5 px-1">
            <span>{text ? `${text.trim().split(/\s+/).length} words` : 'Zero file storage — processed in-memory'}</span>
            {text && (
              <button
                type="button"
                onClick={() => setText('')}
                className="text-rose-400 hover:text-rose-300 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
