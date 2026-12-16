import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { gsap } from 'gsap';
import { playVictorySound, playDuckSound } from '../utils/audio';

interface CheckoutSectionProps {
  isTropicalMode: boolean;
  onToast: (msg: string) => void;
  onOpenModal: (content: { title: string; body: React.ReactNode }) => void;
}

const EVASIVE_QUOTES = [
  '¡Uy, casi me pillas! 💨',
  '¡Más rápido que un cambio de banner a las 18:59! 🏃‍♂️',
  '¡Ni Microsoft Teams me retiene a las 16:45! ⏰',
  '¡Por los pelos! Pero sigo corriendo... ⚡',
  '¡Que soy un Web Merchandiser escurridizo! 🪄',
  '¡Demasiado lento con el ratón! 🖱️',
  '¡A las 16:45 salgo pitando! 🏃💨',
  '¡Caaasi! ¡Un intento más! 🎯',
];

export const CheckoutSection: React.FC<CheckoutSectionProps> = ({
  isTropicalMode,
  onToast,
  onOpenModal,
}) => {
  const [quoteIndex, setQuoteIndex] = useState<number | null>(null);
  const [caughtSuccessfully, setCaughtSuccessfully] = useState(false);
  const lastDodgeTimeRef = useRef(0);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const quoteBubbleRef = useRef<HTMLSpanElement | null>(null);
  const currentPosRef = useRef({ x: 0, y: 0 });

  // Evasive Dodge Logic: GSAP-driven agile dodge with arcade spring
  const handleProximityDodge = (e: React.MouseEvent | React.TouchEvent) => {
    if (caughtSuccessfully) return;

    const now = Date.now();
    // Allow a small 280ms window where a super-fast click can land (tricky but not impossible!)
    if (now - lastDodgeTimeRef.current < 280) {
      return;
    }
    lastDodgeTimeRef.current = now;

    playDuckSound();

    // Random quote
    setQuoteIndex((prev) => ((prev ?? 0) + 1) % EVASIVE_QUOTES.length);

    // Wide, erratic evasive leap away from current position
    const arenaX = 220;
    const arenaY = 55;

    let newX = (Math.random() * 2 - 1) * arenaX;
    let newY = (Math.random() * 2 - 1) * arenaY;

    if (Math.abs(newX - currentPosRef.current.x) < 80) {
      newX = newX > 0 ? -arenaX * 0.8 : arenaX * 0.8;
    }

    currentPosRef.current = { x: newX, y: newY };

    if (buttonRef.current) {
      gsap.to(buttonRef.current, {
        x: newX,
        y: newY,
        rotation: (Math.random() - 0.5) * 22,
        duration: 0.24,
        ease: 'back.out(2)',
      });
    }

    if (quoteBubbleRef.current) {
      gsap.fromTo(
        quoteBubbleRef.current,
        { scale: 0.7, opacity: 0, y: 10 },
        { scale: 1, opacity: 1, y: 0, duration: 0.28, ease: 'back.out(2)' }
      );
    }
  };

  const handleCatchClick = () => {
    setCaughtSuccessfully(true);
    playVictorySound();
    confetti({
      particleCount: 110,
      spread: 90,
      origin: { y: 0.6 },
      colors: ['#ffd500', '#ef4444', '#10b981', '#3b82f6', '#ffffff'],
    });

    onOpenModal({
      title: '¡HAS ATRAPADO A ESTEBAN!',
      body: (
        <div className="text-center space-y-4 py-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-yellow-400 text-3xl flex items-center justify-center shadow-lg animate-bounce">
            🤝
          </div>

          <div className="text-xs font-mono font-bold tracking-widest text-amber-800 uppercase">
            RETO DEL EQUIPO SUPERADO: ESTEBAN NO SE VA SIN SU DESPEDIDA
          </div>

          <h3 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-black text-gray-900 leading-tight">
            «¡VALE, ME RINDO! ME QUEDARÍA MIL AÑOS CON VOSOTROS...»
          </h3>

          <p className="text-sm md:text-base text-gray-700 leading-relaxed max-w-md mx-auto">
            {isTropicalMode
              ? 'Maje, me habéis tocado el corazón. Pero la próxima ronda de cafecito de Matagalpa o cervezas bien frías la pago yo con todo el cariño de estos 4 años.'
              : 'Habéis conseguido lo imposible: frenar a un Web Merchandiser antes de salir. No hay catálogo ni campaña que iguale a las personas de este equipo. ¡La próxima ronda corre de mi cuenta!'}
          </p>

          <div className="p-3.5 bg-yellow-50 rounded-xl border border-yellow-300 text-xs text-yellow-900 font-bold">
            ❤️ Cuatro años inolvidables con los mejores compañeros de Fnac.
          </div>
        </div>
      ),
    });
  };

  const handleFinalCheckout = () => {
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.5 },
      colors: isTropicalMode
        ? ['#0067c6', '#ffffff', '#ffd500', '#10b981', '#f97316']
        : ['#ffd500', '#191919', '#f5b7c4', '#c8c3ed', '#ffffff'],
    });

    onOpenModal({
      title: '¡GRACIAS POR TODO!',
      body: (
        <div className="text-center space-y-4 py-2">
          <div className="text-xs font-mono font-bold tracking-widest text-amber-800 uppercase">
            PEDIDO ENTREGADO EN EL DEPARTAMENTO DE RECUERDOS
          </div>
          <p className="text-sm md:text-base text-gray-800 leading-relaxed max-w-md mx-auto">
            {isTropicalMode
              ? 'El mejor producto que me llevo de estos cuatro años son las personas. ¡Nos vemos en la próxima campaña o con un buen cafecito pinolero!'
              : 'El mejor producto que me llevo de estos cuatro años son las personas. Gracias por cada café, cada risa entre urgencias y cada proyecto compartido.'}
          </p>
          <p className="font-['Barlow_Condensed'] text-2xl font-black text-gray-900 pt-2">
            Nos vemos en la próxima campaña.<br />
            O en la próxima cerveza.
          </p>
          <div className="pt-2">
            <a
              href="#inicio"
              className="inline-block px-6 py-2.5 bg-[#191919] hover:bg-neutral-800 text-white text-xs font-bold rounded-lg transition-transform active:scale-95 shadow"
            >
              Volver al inicio ➔
            </a>
          </div>
        </div>
      ),
    });
  };

  return (
    <section
      className={`section checkout-section py-24 text-center relative overflow-hidden transition-colors duration-500 ${
        isTropicalMode ? 'bg-[#0067c6] text-white' : 'bg-[#ffd500] text-[#191919]'
      }`}
      id="checkout"
    >
      <div className="wrap max-w-4xl mx-auto px-6 relative z-10">
        <div className="eyebrow inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest opacity-80 mb-4">
          11 / El último checkout
        </div>

        <h2 className="font-['Barlow_Condensed'] text-6xl sm:text-8xl md:text-9xl font-black tracking-tight leading-[0.88] m-0">
          TODO LO BUENO.
          <br />
          <span
            className="block text-transparent"
            style={{
              WebkitTextStroke: isTropicalMode ? '2px white' : '2px #191919',
            }}
          >
            ME LO LLEVO.
          </span>
        </h2>

        <p className="mt-6 text-sm md:text-base leading-relaxed max-w-lg mx-auto opacity-90">
          Gracias por las personas que he conocido, por las experiencias, por las risas entre urgencias y por todo lo aprendido. Me voy con mucho más de lo que traje.
        </p>

        {/* Paper Receipt Card */}
        <div className="w-full max-w-xs bg-white text-[#191919] mx-auto mt-10 mb-8 p-6 rounded-lg shadow-xl -rotate-2 relative border border-black/10">
          <div className="text-center font-['Barlow_Condensed'] text-2xl font-black tracking-tight leading-tight">
            RESUMEN DEL CARRITO
          </div>
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider text-center mt-1">
            ESTEBAN DAUDÉN · FNAC ESPAÑA · 2022—2026
          </p>

          <div className="my-4 py-3 border-y border-dashed border-gray-400 space-y-2 font-mono text-xs text-left">
            <div className="flex justify-between">
              <span>4 años de experiencias</span>
              <span className="font-bold">✓</span>
            </div>
            <div className="flex justify-between">
              <span>Risas entre campañas</span>
              <span className="font-bold">✓</span>
            </div>
            <div className="flex justify-between">
              <span>Aprendizajes para siempre</span>
              <span className="font-bold">∞</span>
            </div>
            <div className="flex justify-between">
              <span>Personas increíbles</span>
              <span className="font-bold">♥</span>
            </div>
          </div>

          <div className="flex items-center justify-between font-['Barlow_Condensed'] text-2xl font-black pt-1">
            <span>TOTAL</span>
            <span className="text-emerald-700">IMPAGABLE.</span>
          </div>

          <p className="text-[10px] text-gray-500 text-center mt-3 font-sans leading-tight">
            Este ticket no se tira.<br />Y a esta gente no se la olvida.
          </p>
        </div>

        {/* Final checkout button */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleFinalCheckout}
            className={`px-10 py-4 font-['Barlow_Condensed'] text-xl font-black tracking-wider uppercase rounded-xl transition-transform active:scale-95 cursor-pointer shadow-xl inline-flex items-center gap-2 ${
              isTropicalMode
                ? 'bg-yellow-400 text-black hover:bg-yellow-300'
                : 'bg-[#191919] text-white hover:bg-neutral-800'
            }`}
          >
            <span>FINALIZAR COMPRA</span>
            <span>🛍️</span>
          </button>
          <p className="text-xs opacity-75 font-medium m-0">
            Último clic. Prometo que no hay gastos de envío ni devoluciones.
          </p>
        </div>

        {/* PROMINENT & HILARIOUS "NO TE VAYAS" RUNAWAY BUTTON (SIN CONTADOR, MÁS DIFÍCIL) */}
        <div className="mt-12 pt-6 border-t border-black/15">
          <div className="inline-block relative w-full max-w-lg">
            <span className="text-xs font-black uppercase tracking-wider block mb-2 opacity-80">
              🕹️ RETO HUMORÍSTICO: ¿ERES CAPAZ DE RETENER A ESTEBAN?
            </span>

            {/* Runaway Interactive Arena */}
            <div
              className="h-32 flex items-center justify-center relative overflow-visible"
              onMouseMove={(e) => {
                if (!buttonRef.current || caughtSuccessfully) return;
                const rect = buttonRef.current.getBoundingClientRect();
                const dist = Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
                if (dist < 90) {
                  handleProximityDodge(e);
                }
              }}
            >
              <button
                ref={buttonRef}
                type="button"
                onMouseEnter={handleProximityDodge}
                onTouchStart={handleProximityDodge}
                onClick={handleCatchClick}
                className={`px-7 py-3.5 rounded-full font-black text-sm uppercase tracking-wider flex items-center gap-2 shadow-2xl cursor-pointer select-none transition-all ${
                  caughtSuccessfully
                    ? 'bg-emerald-600 text-white scale-110 ring-4 ring-white animate-bounce'
                    : 'bg-[#191919] text-white hover:bg-neutral-800 border-2 border-white/70 active:scale-95'
                }`}
                title="Intenta hacer clic si puedes"
              >
                <span>{caughtSuccessfully ? '🎉' : '🏃‍♂️💨'}</span>
                <span>
                  {caughtSuccessfully ? '¡ATRAPADO! ❤️' : '¡NO TE VAYAS, QUÉDATE! 🥺'}
                </span>
              </button>
            </div>

            {/* Reactive Speech Bubble (Funny quotes, no numerical counter) */}
            <div className="min-h-[26px] mt-1 flex items-center justify-center">
              {quoteIndex !== null && !caughtSuccessfully && (
                <span
                  ref={quoteBubbleRef}
                  className="inline-block bg-white/95 text-black px-4 py-1 rounded-full shadow-md border border-black/10 text-xs font-bold"
                >
                  {EVASIVE_QUOTES[quoteIndex]}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Back to top */}
        <div className="mt-8">
          <a
            href="#inicio"
            className="text-[10px] uppercase font-bold tracking-widest opacity-60 hover:opacity-100 inline-flex items-center gap-1"
          >
            Volver al principio ↑
          </a>
        </div>
      </div>
    </section>
  );
};
