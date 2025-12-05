import React, { useEffect } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  useEffect(() => {
    // Simulate initial load check
    const timer = setTimeout(() => {
      onFinish();
    }, 2000);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 bg-slate-50 flex flex-col items-center justify-center z-50">
      <div className="animate-bounce mb-4">
        <div className="w-24 h-24 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/30">
          <span className="text-5xl font-bold text-white">T</span>
        </div>
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2 animate-pulse">Tinko</h1>
      <p className="text-slate-500 tracking-wider text-sm">RECOVER PAYMENTS INTELLIGENTLY</p>
      
      <div className="mt-12 w-48 h-1 bg-slate-200 rounded-full overflow-hidden">
        <div className="h-full bg-primary animate-[loading_1.5s_ease-in-out_infinite]" style={{ width: '50%' }}></div>
      </div>
      
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};