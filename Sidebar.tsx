
import React from 'react';
import { VideoJob } from '../types';

interface SidebarProps {
  jobs: VideoJob[];
  activeJobId: string | null;
  onSelectJob: (id: string) => void;
  onNewJob: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ jobs, activeJobId, onSelectJob, onNewJob }) => {
  return (
    <div className="w-72 bg-gray-900/50 border-r border-white/5 h-full flex flex-col overflow-hidden shrink-0">
      <div className="p-6">
        <button
          onClick={onNewJob}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-all font-medium"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Generation
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 pb-6">
        <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold px-3 mb-4">Recent Projects</div>
        {jobs.length === 0 ? (
          <div className="px-3 text-sm text-gray-600 italic">No projects yet...</div>
        ) : (
          <div className="space-y-1">
            {jobs.map(job => (
              <button
                key={job.id}
                onClick={() => onSelectJob(job.id)}
                className={`w-full text-left p-3 rounded-lg transition-all flex items-center gap-3 group ${
                  activeJobId === job.id ? 'bg-blue-600/10 border border-blue-500/20 text-white' : 'text-gray-400 hover:bg-white/5'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${
                  job.status === 'pending' ? 'bg-yellow-400 animate-pulse' : 
                  job.status === 'completed' ? 'bg-green-400' : 'bg-red-400'
                }`} />
                <div className="flex-1 truncate">
                  <div className="text-sm font-medium truncate">{job.prompt || "Untitled Draft"}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">{new Date(job.createdAt).toLocaleTimeString()}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      
      <div className="p-4 border-t border-white/5 bg-gray-900/30">
        <div className="flex items-center gap-2 text-[10px] text-gray-500">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span>System Online</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
