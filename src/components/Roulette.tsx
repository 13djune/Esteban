import React, { useState } from 'react';
import { ANECDOTES_DATA } from '../data/mockData';
import { playMarimbaNote } from '../utils/audio';

interface RouletteProps {
  isTropicalMode: boolean;
}

export const Roulette: React.FC<RouletteProps> = ({ isTropicalMode }) => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hasSpun, setHasSpun] = useState(false);

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);

    const count = ANECDOTES_DATA.length;
    // Pick random index
    const nextIndex = Math.floor(Math.random() * count);
    const sliceAngle = 360 / count;
    // The target angle aligns with top pointer
    const targetSectorAngle = (360 - (nextIndex + 0.5) * sliceAngle) % 360;
    const currentNormalized = ((rotation % 360) + 360) % 360;
    const extraSpins = 360 * 5;
    const addedRotation = extraSpins + ((targetSectorAngle - currentNormalized + 360) % 360);

    setRotation((prev) => prev + addedRotation);

    // Audio tick pulses
    for (let i = 1; i <= 6; i++) {
      setTimeout(() => {
        playMarimbaNote(520 + i * 40, 0.1);
      }, i * 400);
    }

    setTimeout(() => {
      setSelectedIndex(nextIndex);
      setSpinning(false);
      setHasSpun(true);
      playMarimbaNote(784, 0.4);
    }, 3200);
  };

  const anecdote = ANECDOTES_DATA[selectedIndex];
  const displayTitle = isTropicalMode && anecdote.tropicalTitle ? anecdote.tropicalTitle : anecdote.title;
  const displayText = isTropicalMode && anecdote.tropicalText ? anecdote.tropicalText : anecdote.text;

  return (
    <section className="section roulette-section py-20 bg-white border-b border-[#dcdad1]" id="ruleta">
      <div className="wrap max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Wheel Stage (Left) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center relative min-h-[380px]">
            {/* Top Pointer */}
            <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-[#191919] z-20 -mb-3 drop-shadow-md" />

            {/* Wheel Disc */}
            <div
              className="w-[290px] h-[290px] sm:w-[350px] sm:h-[350px] rounded-full border-[10px] border-[#191919] relative shadow-2xl transition-transform duration-[3200ms] cubic-bezier(0.12, 0.65, 0.08, 1) flex items-center justify-center overflow-hidden"
              style={{
                transform: `rotate(${rotation}deg)`,
                background: isTropicalMode
                  ? 'conic-gradient(#0067c6 0deg 36deg, #ffffff 36deg 72deg, #0067c6 72deg 108deg, #ffffff 108deg 144deg, #0067c6 144deg 180deg, #ffffff 180deg 216deg, #0067c6 216deg 252deg, #ffffff 252deg 288deg, #0067c6 288deg 324deg, #ffffff 324deg 360deg)'
                  : 'conic-gradient(#ffd500 0deg 36deg, #f7f5ef 36deg 72deg, #ffd500 72deg 108deg, #f7f5ef 108deg 144deg, #ffd500 144deg 180deg, #f7f5ef 180deg 216deg, #ffd500 216deg 252deg, #f7f5ef 252deg 288deg, #ffd500 288deg 324deg, #f7f5ef 324deg 360deg)',
              }}
            >
              {ANECDOTES_DATA.map((_, i) => (
                <div
                  key={i}
                  className="absolute left-1/2 top-1/2 w-0 h-0"
                  style={{
                    transform: `rotate(${i * 36 + 18}deg)`,
                  }}
                >
                  <span className="absolute -left-3 -top-[128px] sm:-top-[150px] w-6 text-center font-['Barlow_Condensed'] text-base sm:text-lg font-black text-[#191919]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
              ))}

              {/* Center Hub */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#191919] text-white border-4 border-[#f7f5ef] z-10 flex flex-col items-center justify-center font-['Barlow_Condensed'] text-lg sm:text-xl font-black leading-tight text-center shadow-lg pointer-events-none">
                <span>PLOT</span>
                <span className="text-amber-400">TWIST</span>
              </div>
            </div>

            <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 mt-4">
              10 Historias · Cero reuniones adicionales
            </span>
          </div>

          {/* Copy & Result (Right) */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#191919] mb-2">
                07 / Esto daría para un libro
              </div>
              <h2 className="font-['Barlow_Condensed'] text-5xl md:text-6xl font-black tracking-tight leading-none text-[#191919]">
                {isTropicalMode ? 'LA RULETA DEL' : 'LA RULETA'}
                <br />
                <span className={isTropicalMode ? 'text-blue-600' : 'text-amber-500'}>
                  {isTropicalMode ? '«¿TE ACORDÁS, MAJE?»' : 'DEL «¿TE ACUERDAS?»'}
                </span>
              </h2>
              <p className="mt-3 text-sm text-[#68675f] leading-relaxed max-w-md">
                Gira y descubre una de esas pequeñas grandes historias de la vida entre banners, briefs de última hora y risas de oficina.
              </p>
            </div>

            {/* Anecdote Box */}
            <div className="p-6 rounded-xl bg-[#f7f5ef] border border-[#dcdad1] min-h-[160px] flex flex-col justify-center space-y-2.5 transition-all shadow-sm">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 font-bold">
                {hasSpun
                  ? `ANÉCDOTA ${String(selectedIndex + 1).padStart(2, '0')} / 10`
                  : 'PULSA EL BOTÓN PARA EMPEZAR'}
              </span>
              <h3 className="text-xl font-bold text-gray-900 leading-snug m-0">
                {hasSpun ? displayTitle : 'Hay marrones que acaban siendo los mejores recuerdos.'}
              </h3>
              <p className="text-xs md:text-sm text-gray-600 leading-relaxed m-0">
                {hasSpun
                  ? displayText
                  : 'Gira la ruleta para desbloquear una anécdota real o ficticia de estos 4 años en el carrito.'}
              </p>
            </div>

            {/* Action button */}
            <div className="flex items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleSpin}
                disabled={spinning}
                className="px-7 py-3.5 bg-[#191919] hover:bg-neutral-800 text-white font-bold rounded-lg text-sm tracking-wide transition-transform active:scale-95 disabled:opacity-50 cursor-pointer shadow-md flex items-center gap-2"
              >
                <span>🔄</span>
                <span>{spinning ? 'Girando la ruleta...' : 'Girar la ruleta'}</span>
              </button>
              <span className="text-xs text-gray-400">Una historia en cada giro.</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
