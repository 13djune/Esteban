import React from 'react';
import { playNicaraguaMarimbaTune } from '../utils/audio';

interface TropicalEasterEggProps {
  isTropicalMode: boolean;
  onToggleTropical: () => void;
  onOpenRunner: () => void;
}

export const TropicalEasterEgg: React.FC<TropicalEasterEggProps> = ({
  isTropicalMode,
  onToggleTropical,
  onOpenRunner,
}) => {
  if (!isTropicalMode) return null;

  return (
    <>
      {/* Floating subtle tropical petals animation across screen */}
      <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden" aria-hidden="true">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute text-lg sm:text-2xl animate-petal"
            style={{
              left: `${(i * 13) % 95}%`,
              animationDelay: `${i * 1.1}s`,
              animationDuration: `${7 + (i % 4)}s`,
            }}
          >
            {i % 2 === 0 ? '🌸' : '🍃'}
          </div>
        ))}
      </div>

      {/* Floating bottom-left Easter Egg Widget (Discreet, does NOT touch the header) */}
      <div className="fixed bottom-5 left-5 z-40 flex items-center gap-2 bg-[#191919]/90 backdrop-blur-md text-white p-2 sm:p-2.5 rounded-full border-2 border-yellow-400 shadow-2xl animate-slideUp">
        <span className="text-xl pl-1">🇳🇮</span>
        <div className="hidden sm:block text-left pr-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-yellow-300 block leading-tight">
            Modo Tropical Nica
          </span>
          <span className="text-[9px] text-gray-300 block leading-tight">
            Tierra de lagos y volcanes
          </span>
        </div>

        <button
          type="button"
          onClick={playNicaraguaMarimbaTune}
          className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-yellow-300 rounded-full text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
          title="Tocar son de marimba nicaragüense"
        >
          <span>🎶</span>
          <span className="hidden md:inline">Marimba</span>
        </button>

        <button
          type="button"
          onClick={onOpenRunner}
          className="px-2.5 py-1 bg-yellow-400 hover:bg-yellow-300 text-black rounded-full text-xs font-black uppercase transition-transform active:scale-95 cursor-pointer flex items-center gap-1 shadow"
          title="Jugar carrera"
        >
          <span>🏃</span>
          <span className="hidden md:inline">Fuga</span>
        </button>

        <button
          type="button"
          onClick={onToggleTropical}
          className="w-6 h-6 rounded-full bg-white/20 hover:bg-red-600 text-white text-xs font-bold flex items-center justify-center transition-colors cursor-pointer ml-1"
          title="Cerrar Modo Tropical"
          aria-label="Cerrar Modo Tropical"
        >
          ✕
        </button>
      </div>
    </>
  );
};
