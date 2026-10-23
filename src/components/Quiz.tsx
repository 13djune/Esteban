import React, { useState } from 'react';
import { QUIZ_DATA } from '../data/mockData';
import confetti from 'canvas-confetti';

interface QuizProps {
  isTropicalMode: boolean;
  onToast: (msg: string) => void;
}

export const Quiz: React.FC<QuizProps> = ({ isTropicalMode, onToast }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [completed, setCompleted] = useState(false);

  const currentQ = QUIZ_DATA[currentIndex];

  const handleSelectAnswer = (idx: number) => {
    if (isAnswered) return;
    setSelectedAnswer(idx);
    setIsAnswered(true);

    const isCorrect = idx === currentQ.correct;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < QUIZ_DATA.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setCompleted(true);
      const ratio = (score + (selectedAnswer === currentQ.correct ? 0 : 0)) / QUIZ_DATA.length;
      if (ratio >= 0.8) {
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.6 },
        });
        onToast('¡Nivel legendario en el Quiz!');
      }
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setCompleted(false);
  };

  const letters = ['A', 'B', 'C'];

  return (
    <section className="section play-section py-20 bg-[#c8c3ed] border-t border-b border-black/10" id="quiz">
      <div className="wrap max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Intro */}
          <div className="lg:col-span-5 space-y-4">
            <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#191919]">
              06 / El bonus track empieza aquí
            </div>
            <h2 className="font-['Barlow_Condensed'] text-6xl md:text-7xl font-black tracking-tight leading-none text-[#191919]">
              {isTropicalMode ? '¿QUÉ TANTO' : '¿CUÁNTO'}
              <br />
              <span className="text-white drop-shadow-sm">
                {isTropicalMode ? 'ME CONOCÉS, MAJE?' : 'ME CONOCES?'}
              </span>
            </h2>
            <p className="text-sm text-[#3b3a36] leading-relaxed max-w-sm">
              Cinco preguntas, tres opciones y una oportunidad para presumir de memoria en la próxima reunión o tertulia.
            </p>
            <p className="text-xs font-bold text-[#191919]/70 italic pt-2">
              Sin mirar el Excel de al lado. ↗
            </p>
          </div>

          {/* Right Column: Interactive Card */}
          <div className="lg:col-span-7">
            <div className="bg-[#fffefa] p-7 md:p-9 rounded-2xl border-2 border-[#191919] shadow-[8px_8px_0_#191919] min-h-[410px] flex flex-col justify-between">
              
              {!completed ? (
                <>
                  <div>
                    {/* Topline */}
                    <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-3">
                      <span>Pregunta {String(currentIndex + 1).padStart(2, '0')} / {String(QUIZ_DATA.length).padStart(2, '0')}</span>
                      <span className="bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full font-mono">
                        {score} punto{score === 1 ? '' : 's'}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden mb-6">
                      <div
                        className="h-full bg-[#191919] transition-all duration-300"
                        style={{ width: `${((currentIndex + 1) / QUIZ_DATA.length) * 100}%` }}
                      />
                    </div>

                    {/* Question text */}
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900 leading-snug mb-5">
                      {currentQ.question}
                    </h3>

                    {/* Options list */}
                    <div className="space-y-2.5">
                      {currentQ.answers.map((answer, idx) => {
                        let btnStyle = 'border-gray-300 bg-white hover:border-black text-gray-800';
                        if (isAnswered) {
                          if (idx === currentQ.correct) {
                            btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold';
                          } else if (idx === selectedAnswer) {
                            btnStyle = 'border-red-500 bg-red-50 text-red-900';
                          } else {
                            btnStyle = 'border-gray-200 bg-gray-50 text-gray-400 opacity-60';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectAnswer(idx)}
                            disabled={isAnswered}
                            className={`w-full p-3.5 text-left border rounded-xl flex items-center gap-3.5 text-sm transition-all cursor-pointer ${btnStyle}`}
                          >
                            <span className="w-6 h-6 rounded-lg bg-black/5 flex items-center justify-center text-xs font-bold font-mono">
                              {letters[idx]}
                            </span>
                            <span className="flex-1">{answer}</span>
                            {isAnswered && idx === currentQ.correct && (
                              <span className="text-emerald-600 font-bold">✓</span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation feedback */}
                    {isAnswered && (
                      <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 leading-relaxed animate-fadeIn">
                        💡 <strong>{selectedAnswer === currentQ.correct ? '¡Acertaste! ' : 'Casi: '}</strong>
                        {currentQ.feedback}
                      </div>
                    )}
                  </div>

                  {/* Footer actions */}
                  <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {isAnswered ? '¡Listo para continuar!' : 'Selecciona una respuesta.'}
                    </span>

                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={!isAnswered}
                      className="px-5 py-2.5 bg-[#191919] hover:bg-neutral-800 text-white text-xs font-bold rounded-lg transition-transform active:scale-95 disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
                    >
                      {currentIndex === QUIZ_DATA.length - 1 ? 'Ver Resultado Final 🏆' : 'Siguiente Pregunta ➔'}
                    </button>
                  </div>
                </>
              ) : (
                /* Completed result view */
                <div className="text-center py-6 space-y-5 my-auto">
                  <div className="font-['Barlow_Condensed'] text-7xl md:text-8xl font-black text-[#191919] leading-none">
                    {score}
                    <span className="text-3xl text-gray-400 font-normal"> / {QUIZ_DATA.length}</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {score === 5
                        ? '¡Formas parte del mobiliario oficial!'
                        : score >= 3
                        ? '¡Compañero premium con honores!'
                        : '¡Nos faltan más cafés por tomar!'}
                    </h3>
                    <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                      {score === 5
                        ? 'Te sabes este catálogo de memoria. Se nota que hemos compartido horas de campañas, risas y desvelos.'
                        : score >= 3
                        ? 'Has estado atento a la jugada. Lo que faltó lo repasamos con esa famosa cerveza pendiente.'
                        : 'No hace falta sabérselo todo para ser un gran colega. Lo mejor siempre ha sido compartir el camino.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRestart}
                    className="px-6 py-3 bg-[#191919] hover:bg-neutral-800 text-white text-sm font-bold rounded-lg transition-transform active:scale-95 cursor-pointer shadow-md inline-flex items-center gap-2"
                  >
                    🔄 Rejugar el Quiz
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
