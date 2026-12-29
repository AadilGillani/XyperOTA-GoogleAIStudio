import { useEffect } from 'react';
import { BrandWordmark, LogoMark } from './ui/Primitives';

export function LaunchIntro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1400);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <button
      type="button"
      onClick={onDone}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070f] text-white cursor-pointer"
    >
      <div className="xyper-hero-glow absolute inset-0 pointer-events-none" />
      <div className="relative flex flex-col items-center gap-4 animate-fade-in">
        <LogoMark size={64} />
        <BrandWordmark size="xl" />
        <span className="text-xs text-slate-400">Tap anywhere to skip</span>
      </div>
    </button>
  );
}
