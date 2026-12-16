import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { QUIZ_DATA } from '../data/mockData';
import { playItemCollectSound, playCrashSound, playVictorySound } from '../utils/audio';

interface QuizProps {
  onToast: (msg: string) => void;
}

export const Quiz: React.FC<QuizProps> = ({ onToast }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentQuestion = QUIZ_DATA[currentIdx];

  const handleSelect = (idx: number) => {
    if (selectedAns !== null) return;
    setSelectedAns(idx);

    if (idx === currentQuestion.correct) {
      setScore((prev) => prev + 1);
      playItemCollectSound();
    } else {
      playCrashSound();
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUIZ_DATA.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedAns(null);
    } else {
      setIsFinished(true);
      if (score >= 4) {
        playVictorySound();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.65 },
          colors: ['#FFCC00', '#111111', '#FFFFFF', '#C9C0EC'],
        });
        onToast('Aprobado con nota en la historia de estos cuatro años.');
      }
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedAns(null);
    setScore(0);
    setIsFinished(false);
  };

  const getResultMessage = () => {
    if (score === QUIZ_DATA.length) {
      return 'Pleno absoluto. Te sabes de memoria hasta las carpetas con versiones finales y mereces postal directa desde Nicaragua.';
    }
    if (score >= 3) {
      return 'Muy buen nivel de complicidad. Se nota que hemos compartido cafés, cierres y buenas conversaciones.';
    }
    return 'Hace falta una videollamada pendiente desde Nicaragua para ponernos al día y repasar las mejores anécdotas.';
  };

  return (
    <section id="quiz" className="bg-[#C9C0EC] text-[#111111] py-20 md:py-28">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left column: Giant headline & intro */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] uppercase leading-[0.94] text-[#111111]">
              ¿Cuánto me conoces?
            </h2>
            <p className="text-base sm:text-lg text-[#111111]/90 mt-5 leading-relaxed max-w-md">
              Cinco preguntas rápidas para comprobar cuánto has prestado atención entre campaña y campaña durante estos cuatro años juntos.
            </p>

            <div className="mt-8 pt-6 border-t border-[#111111]/20 flex items-center justify-between max-w-sm">
              <div>
                <p className="font-mono-tabular text-xs uppercase tracking-wider text-[#111111]/75">
                  Progreso del test
                </p>
                <p className="font-display text-2xl uppercase mt-0.5">
                  {isFinished ? 'Completado' : `Pregunta ${currentIdx + 1} de ${QUIZ_DATA.length}`}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono-tabular text-xs uppercase tracking-wider text-[#111111]/75">
                  Aciertos
                </p>
                <p className="font-mono-tabular text-2xl font-bold mt-0.5">
                  {score}/{QUIZ_DATA.length}
                </p>
              </div>
            </div>
          </div>

          {/* Right column: Interactive quiz box */}
          <div className="lg:col-span-7">
            <div className="bg-white border-2 border-[#111111] p-6 sm:p-8 md:p-10">
              {!isFinished ? (
                <div>
                  <div className="w-full h-2 bg-[#F4F4F5] mb-6 overflow-hidden">
                    <div
                      className="h-full bg-[#111111] transition-all duration-300"
                      style={{
                        width: `${((currentIdx + (selectedAns !== null ? 1 : 0)) / QUIZ_DATA.length) * 100}%`,
                      }}
                    />
                  </div>

                  <p className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#52525B] mb-2">
                    Pregunta {currentIdx + 1} de {QUIZ_DATA.length}
                  </p>

                  <h3 className="font-display text-2xl sm:text-3xl uppercase leading-[1.08] text-[#111111] mb-6">
                    {currentQuestion.question}
                  </h3>

                  <div className="space-y-3">
                    {currentQuestion.answers.map((ans, idx) => {
                      const isSelected = selectedAns === idx;
                      const isCorrect = idx === currentQuestion.correct;
                      const letters = ['A', 'B', 'C'];

                      let buttonStyle =
                        'bg-white border-[#111111]/25 text-[#111111] hover:border-[#111111] hover:bg-[#F4F4F5]';
                      if (selectedAns !== null) {
                        if (isCorrect) {
                          buttonStyle = 'bg-[#FFCC00] border-[#111111] text-[#111111] font-bold';
                        } else if (isSelected) {
                          buttonStyle = 'bg-[#111111] border-[#111111] text-white';
                        } else {
                          buttonStyle = 'bg-[#F4F4F5] border-[#E4E4E7] text-[#52525B] opacity-65';
                        }
                      }

                      return (
                        <button
                          key={ans}
                          type="button"
                          onClick={() => handleSelect(idx)}
                          disabled={selectedAns !== null}
                          className={`w-full text-left px-4 py-3.5 border-2 transition-colors flex items-center gap-3.5 cursor-pointer disabled:cursor-default ${buttonStyle}`}
                        >
                          <span className="font-mono-tabular text-xs font-bold w-6 h-6 flex items-center justify-center border border-current shrink-0">
                            {letters[idx]}
                          </span>
                          <span className="text-sm sm:text-base leading-snug">{ans}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedAns !== null && (
                    <div className="mt-6 pt-5 border-t border-[#E4E4E7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-sm text-[#111111] leading-relaxed">
                        <strong className="uppercase font-mono-tabular text-xs mr-2">
                          {selectedAns === currentQuestion.correct ? 'Correcto:' : 'Casi:'}
                        </strong>
                        {currentQuestion.feedback}
                      </p>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="bg-[#111111] text-white hover:bg-[#FFCC00] hover:text-[#111111] px-6 py-3 text-sm font-bold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {currentIdx + 1 < QUIZ_DATA.length ? 'Siguiente pregunta' : 'Ver resultado'}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-4">
                  <p className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#52525B]">
                    Resultado final
                  </p>
                  <p className="font-display text-5xl sm:text-6xl uppercase text-[#111111] mt-2">
                    {score} de {QUIZ_DATA.length} aciertos
                  </p>
                  <p className="text-base sm:text-lg text-[#111111] leading-relaxed mt-4 max-w-lg">
                    {getResultMessage()}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="bg-[#111111] text-white hover:bg-[#FFCC00] hover:text-[#111111] px-6 py-3 text-sm font-bold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Volver a jugar
                    </button>
                    <a
                      href="#mensajes"
                      className="border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#F4F4F5] px-6 py-3 text-sm font-bold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0"
                    >
                      Dejar un mensaje
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
