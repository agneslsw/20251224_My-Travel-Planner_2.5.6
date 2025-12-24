
import React from 'react';
import { VideoJob } from '../types';

interface GalleryProps {
  job?: VideoJob;
}

const Gallery: React.FC<GalleryProps> = ({ job }) => {
  if (!job) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-wider border border-blue-500/20">
              {job.mode.replace(/_/g, ' ')}
            </span>
            <span className="text-xs text-gray-500">{new Date(job.createdAt).toLocaleString()}</span>
          </div>
          <h2 className="text-2xl font-bold truncate leading-tight">{job.prompt || "Visual Generation"}</h2>
        </div>
        
        {job.status === 'completed' && job.videoUrl && (
          <a 
            href={job.videoUrl} 
            download="VividMotion_Gen.mp4"
            className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-sm font-medium flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download MP4
          </a>
        )}
      </div>

      <div className="relative aspect-video rounded-3xl overflow-hidden bg-black/50 border border-white/10 shadow-2xl flex items-center justify-center">
        {job.status === 'pending' && (
          <div className="text-center p-8 space-y-6 max-w-sm">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 bg-blue-500/10 rounded-full animate-ping" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Synthesizing Pixels</h3>
              <p className="text-gray-400 text-sm italic">"{job.progressMessage}"</p>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 animate-[loading_20s_ease-in-out_infinite]" />
            </div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Estimated wait: 2-3 minutes</p>
          </div>
        )}

        {job.status === 'completed' && job.videoUrl ? (
          <video 
            src={job.videoUrl} 
            controls 
            autoPlay 
            loop 
            className="w-full h-full object-contain"
          />
        ) : job.status === 'failed' ? (
          <div className="text-center p-8 text-red-400">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="font-bold mb-1">Production Terminated</p>
            <p className="text-xs text-red-400/60">{job.error}</p>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
        <div className="glass p-6 rounded-2xl">
          <h4 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Project Details</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm py-2 border-b border-white/5">
              <span className="text-gray-500">Model Engine</span>
              <span className="text-gray-300">Veo 3.1 Pro Preview</span>
            </div>
            <div className="flex justify-between items-center text-sm py-2 border-b border-white/5">
              <span className="text-gray-500">Resolution</span>
              <span className="text-gray-300">1080p Cinematic</span>
            </div>
            <div className="flex justify-between items-center text-sm py-2">
              <span className="text-gray-500">Duration</span>
              <span className="text-gray-300">5.0 seconds base</span>
            </div>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl">
          <h4 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Cinematic Insights</h4>
          <p className="text-sm text-gray-400 leading-relaxed italic">
            "The model utilizes spatio-temporal transformers to maintain consistency across frames. Lighting is dynamically recalculated based on the prompt's atmospheric keywords."
          </p>
        </div>
      </div>

      <style>{`
        @keyframes loading {
          0% { width: 0%; }
          10% { width: 30%; }
          50% { width: 70%; }
          90% { width: 95%; }
          100% { width: 98%; }
        }
      `}</style>
    </div>
  );
};

export default Gallery;
