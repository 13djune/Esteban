import React, { useState } from 'react';
import confetti from 'canvas-confetti';

interface CheckoutSectionProps {
  isTropicalMode: boolean;
  onToast: (msg: string) => void;
  onOpenModal: (content: { title: string; body: React.ReactNode }) => void;
}

export const CheckoutSection: React.FC<CheckoutSectionProps> = ({
  isTropicalMode,
  onToast,
  onOpenModal,
}) => {
  const [escapeOffset, setEscapeOffset] = useState({ x: 0, y: 0 });
  const [escapeCount, setEscapeCount] = useState(0);

  const handleRunaway = () => {
    const randomX = (Math.random() - 0.5) * 160;
    const randomY = (Math.random() - 0.5) * 60;
    setEscapeOffset({ x: randomX, y: randomY });
    const count = escapeCount + 1;
    setEscapeCount(count);

    if (count === 3) {
      onToast('No es un bug, ¡es que las despedidas se resisten! También puedes hacer clic si logras atraparlo.');
    }
  };

  const handleRunawayClick = () => {
    onToast('Me quedaría por vosotros. Pero el siguiente capítulo también promete. ¡La cerveza sigue pendiente!');
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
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
          {/* Sawtooth bottom effect */}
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

        {/* Runaway button zone */}
        <div className="h-20 flex items-center justify-center mt-4">
          <button
            type="button"
            onMouseEnter={handleRunaway}
            onTouchStart={handleRunaway}
            onClick={handleRunawayClick}
            style={{
              transform: `translate(${escapeOffset.x}px, ${escapeOffset.y}px)`,
              transition: 'transform 0.18s cubic-bezier(0.2, 0.75, 0.2, 1)',
            }}
            className="text-xs font-bold underline underline-offset-4 opacity-75 hover:opacity-100 flex items-center gap-1.5 cursor-pointer select-none"
            title="Intenta atraparme"
          >
            <span>No te vayas</span>
            <span>🤍</span>
          </button>
        </div>

        {/* Back to top */}
        <a
          href="#inicio"
          className="text-[10px] uppercase font-bold tracking-widest opacity-60 hover:opacity-100 inline-flex items-center gap-1"
        >
          Volver al principio ↑
        </a>
      </div>
    </section>
  );
};
