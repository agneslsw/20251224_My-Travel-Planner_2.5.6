
import React, { useState, useRef } from 'react';
import { GeminiService } from '../services/geminiService';
import { GenerationMode, VideoJob } from '../types';

interface CreatorProps {
  onJobCreated: (job: VideoJob) => void;
  onJobUpdated: (id: string, updates: Partial<VideoJob>) => void;
}

const Creator: React.FC<CreatorProps> = ({ onJobCreated, onJobUpdated }) => {
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<GenerationMode>(GenerationMode.TEXT_TO_VIDEO);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [isGenerating, setIsGenerating] = useState(false);
  const [startImage, setStartImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [endImage, setEndImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [refImages, setRefImages] = useState<Array<{ data: string; mimeType: string }>>([]);

  const startInputRef = useRef<HTMLInputElement>(null);
  const endInputRef = useRef<HTMLInputElement>(null);
  const refInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>, type: 'start' | 'end' | 'ref') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const data = reader.result as string;
      if (type === 'start') setStartImage({ data, mimeType: file.type });
      else if (type === 'end') setEndImage({ data, mimeType: file.type });
      else setRefImages(prev => [...prev, { data, mimeType: file.type }].slice(0, 3));
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!prompt && mode !== GenerationMode.REFERENCE_IMAGE) return;

    const jobId = Math.random().toString(36).substring(7);
    const newJob: VideoJob = {
      id: jobId,
      prompt,
      mode,
      status: 'pending',
      createdAt: Date.now(),
      progressMessage: 'Initializing studio engines...'
    };

    onJobCreated(newJob);
    setIsGenerating(true);

    try {
      const videoUrl = await GeminiService.getInstance().generateVideo({
        prompt,
        aspectRatio,
        startImage: startImage || undefined,
        endImage: endImage || undefined,
        referenceImages: mode === GenerationMode.REFERENCE_IMAGE ? refImages : undefined,
        onProgress: (msg) => onJobUpdated(jobId, { progressMessage: msg })
      });

      onJobUpdated(jobId, { status: 'completed', videoUrl, progressMessage: 'Generation complete!' });
    } catch (error: any) {
      console.error(error);
      onJobUpdated(jobId, { 
        status: 'failed', 
        error: error.message === 'REAUTH_NEEDED' ? 'Key re-authentication required.' : 'Generation failed. Please try again.' 
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in duration-700">
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-bold mb-4 tracking-tight">Create your vision.</h2>
        <p className="text-gray-400 max-w-lg mx-auto">Select a creation mode and describe the scene. Gemini and Veo will handle the cinematic magic.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {(Object.keys(GenerationMode) as Array<keyof typeof GenerationMode>).map((m) => (
          <button
            key={m}
            onClick={() => setMode(GenerationMode[m])}
            className={`p-6 rounded-2xl border transition-all text-left group ${
              mode === GenerationMode[m] 
                ? 'bg-blue-600/10 border-blue-500/50 ring-1 ring-blue-500/30' 
                : 'bg-white/5 border-white/5 hover:bg-white/10'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl mb-4 flex items-center justify-center ${
              mode === GenerationMode[m] ? 'bg-blue-500 text-white' : 'bg-gray-800 text-gray-400 group-hover:text-white'
            }`}>
              {m === 'TEXT_TO_VIDEO' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16m-7 6h7" /></svg>}
              {m === 'IMAGE_TO_VIDEO' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
              {m === 'REFERENCE_IMAGE' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
            </div>
            <div className="font-bold text-sm mb-1">{m.replace(/_/g, ' ')}</div>
            <div className="text-xs text-gray-500 leading-relaxed">
              {m === 'TEXT_TO_VIDEO' && "Generate from pure text description."}
              {m === 'IMAGE_TO_VIDEO' && "Bring your static images to life."}
              {m === 'REFERENCE_IMAGE' && "Multi-reference character & environment control."}
            </div>
          </button>
        ))}
      </div>

      <div className="glass p-8 rounded-3xl shadow-xl space-y-8">
        {mode === GenerationMode.IMAGE_TO_VIDEO && (
          <div className="grid grid-cols-2 gap-4">
            <div 
              onClick={() => startInputRef.current?.click()}
              className="aspect-video bg-white/5 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/10 transition-colors relative overflow-hidden"
            >
              {startImage ? (
                <img src={startImage.data} className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <>
                  <svg className="w-8 h-8 text-gray-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" /></svg>
                  <span className="text-xs text-gray-500">Start Frame</span>
                </>
              )}
              <input type="file" hidden ref={startInputRef} onChange={(e) => handleFile(e, 'start')} accept="image/*" />
            </div>
            <div 
              onClick={() => endInputRef.current?.click()}
              className="aspect-video bg-white/5 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/10 transition-colors relative overflow-hidden"
            >
              {endImage ? (
                <img src={endImage.data} className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <>
                  <svg className="w-8 h-8 text-gray-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" /></svg>
                  <span className="text-xs text-gray-500">End Frame (Optional)</span>
                </>
              )}
              <input type="file" hidden ref={endInputRef} onChange={(e) => handleFile(e, 'end')} accept="image/*" />
            </div>
          </div>
        )}

        {mode === GenerationMode.REFERENCE_IMAGE && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-400">Reference Assets (Max 3)</span>
              <button 
                onClick={() => refInputRef.current?.click()}
                disabled={refImages.length >= 3}
                className="text-xs text-blue-400 hover:text-blue-300 disabled:text-gray-600"
              >
                Add Image
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="aspect-square bg-white/5 border-2 border-dashed border-white/10 rounded-2xl overflow-hidden flex items-center justify-center">
                  {refImages[i] ? (
                    <img src={refImages[i].data} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-700 text-sm">Slot {i+1}</span>
                  )}
                </div>
              ))}
            </div>
            <input type="file" hidden ref={refInputRef} onChange={(e) => handleFile(e, 'ref')} accept="image/*" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Production Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A cinematic drone shot of a neon-lit cyberpunk city in the rain..."
            className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 min-h-[120px] transition-all"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-4">
            <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
              <button 
                onClick={() => setAspectRatio('16:9')}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${aspectRatio === '16:9' ? 'bg-white/10 text-white' : 'text-gray-500'}`}
              >
                16:9
              </button>
              <button 
                onClick={() => setAspectRatio('9:16')}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${aspectRatio === '9:16' ? 'bg-white/10 text-white' : 'text-gray-500'}`}
              >
                9:16
              </button>
            </div>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={isGenerating || (!prompt && mode !== GenerationMode.REFERENCE_IMAGE)}
            className={`px-10 py-4 rounded-2xl font-bold transition-all shadow-lg ${
              isGenerating 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20 active:scale-95'
            }`}
          >
            {isGenerating ? 'Synthesizing...' : 'Generate Masterpiece'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Creator;
