import { GraduationCap } from 'lucide-react';

interface WindowsLoaderProps {
  appName?: string;
}

export default function WindowsLoader({ appName = "EduGuide Academic Platform" }: WindowsLoaderProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#0c1e4a] flex flex-col items-center justify-center text-white select-none px-4">
      <div className="flex flex-col items-center gap-6 animate-fade-in">
        {/* Education Hat Logo stays static with no movement */}
        <div className="relative flex items-center justify-center">
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-sky-500 to-sky-400 text-white flex items-center justify-center shadow-2xl shadow-sky-500/40 border border-sky-300/40">
            <GraduationCap size={36} className="text-white drop-shadow-md" />
          </div>
        </div>

        {/* Clean Title & Unchanged Content */}
        <div className="text-center space-y-2 max-w-sm">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">{appName}</h2>
          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping"></span>
            <span className="w-2 h-2 rounded-full bg-sky-300 animate-pulse"></span>
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"></span>
          </div>
          <p className="text-xs text-blue-200/80 font-normal">Starting academic analytics workspace...</p>
        </div>
      </div>
    </div>
  );
}
