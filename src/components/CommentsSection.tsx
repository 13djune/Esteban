import React, { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, Lock } from 'lucide-react';
import { fetchComments, addComment, CommentData } from '../firebase';
import { downloadDedicationsWallImage } from '../utils/exportDedicationsWall';

interface CommentsSectionProps {
  onToast: (msg: string) => void;
}

const EMOJI_CHOICES = [
  '💛',
  '🎉',
  '🙌',
  '🍻',
  '✈️',
  '🏖️',
  '🌴',
  '🌋',
  '🎵',
  '🎧',
  '💿',
  '🎸',
  '📸',
  '📖',
  '💻',
  '🎮',
  '🚀',
  '🥳',
  '😎',
  '🤗',
  '🍀',
  '🔥',
  '🌟',
  '🏆',
];

const STICKY_COLORS = [
  { id: 'yellow', hex: '#FEF08A', label: 'Amarillo' },
  { id: 'gold', hex: '#FDE047', label: 'Amarillo intenso' },
  { id: 'peach', hex: '#FED7AA', label: 'Melocotón' },
  { id: 'apricot', hex: '#FDBA74', label: 'Naranja suave' },
  { id: 'coral', hex: '#FECACA', label: 'Coral suave' },
  { id: 'rose', hex: '#FDA4AF', label: 'Rosa vivo' },
  { id: 'pink', hex: '#FBCFE8', label: 'Rosa pastel' },
  { id: 'fuchsia', hex: '#F5D0FE', label: 'Fucsia suave' },
  { id: 'lilac', hex: '#E9D5FF', label: 'Lila' },
  { id: 'lavender', hex: '#C7D2FE', label: 'Lavanda' },
  { id: 'sky', hex: '#BAE6FD', label: 'Azul cielo' },
  { id: 'cyan', hex: '#A5F3FC', label: 'Cian' },
  { id: 'aqua', hex: '#99F6E4', label: 'Turquesa' },
  { id: 'mint', hex: '#BBF7D0', label: 'Menta' },
  { id: 'lime', hex: '#D9F99D', label: 'Lima suave' },
];

const FALLBACK_PASTELS = STICKY_COLORS.map((c) => c.hex);

const TILT_CLASSES = [
  '-rotate-[1.4deg]',
  'rotate-[1.2deg]',
  '-rotate-[0.9deg]',
  'rotate-[1.4deg]',
  '-rotate-[1.1deg]',
  'rotate-[0.9deg]',
];

function useMasonryCols(): number {
  const [cols, setCols] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  });

  useEffect(() => {
    const updateCols = () => {
      if (window.innerWidth >= 1024) setCols(3);
      else if (window.innerWidth >= 640) setCols(2);
      else setCols(1);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  return cols;
}

function estimateNoteWeight(text: string): number {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  let lines = 0;
  for (const p of paragraphs) {
    lines += Math.max(1, Math.ceil(p.trim().length / 36));
  }
  return 165 + lines * 26;
}

function resolvePastelColor(color: string | undefined, index: number): string {
  if (!color) return FALLBACK_PASTELS[index % FALLBACK_PASTELS.length];
  const normalized = color.toUpperCase();
  if (
    normalized === '#111111' ||
    normalized === '#FFFFFF' ||
    normalized === '#F4F4F4' ||
    normalized === '#FFCC00'
  ) {
    return FALLBACK_PASTELS[index % FALLBACK_PASTELS.length];
  }
  return color;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({ onToast }) => {
  const [comments, setComments] = useState<CommentData[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [emoji, setEmoji] = useState('💛');
  const [color, setColor] = useState('#FEF08A');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const masonryCols = useMasonryCols();

  const noteColumns = useMemo(() => {
    const activeCols = Math.max(1, Math.min(masonryCols, comments.length || 1));
    const columns: Array<Array<{ note: CommentData; idx: number }>> = Array.from(
      { length: activeCols },
      () => []
    );
    const colHeights = new Array<number>(activeCols).fill(0);
    const PINNED_TOP_COUNT = 6;

    comments.forEach((note, idx) => {
      let targetCol = 0;

      if (idx < PINNED_TOP_COUNT) {
        // Keep the first 6 chronological dedications strictly at the top rows
        const requiredRow = Math.floor(idx / activeCols);
        let bestHeight = Infinity;
        for (let c = 0; c < activeCols; c++) {
          if (columns[c].length === requiredRow && colHeights[c] < bestHeight) {
            bestHeight = colHeights[c];
            targetCol = c;
          }
        }
      } else {
        // Pack all remaining notes organically into the shortest column underneath
        for (let c = 1; c < activeCols; c++) {
          if (colHeights[c] < colHeights[targetCol]) {
            targetCol = c;
          }
        }
      }

      columns[targetCol].push({ note, idx });
      colHeights[targetCol] += estimateNoteWeight(note.text || '');
    });

    return columns;
  }, [comments, masonryCols]);

  useEffect(() => {
    let active = true;
    fetchComments()
      .then((list) => {
        if (!active) return;
        setComments(list);
        setIsLoaded(true);
      })
      .catch(() => {
        if (active) setIsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!showConfirmModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        setShowConfirmModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfirmModal, isSubmitting]);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAuthor = author.trim();
    const trimmedText = text.trim();

    if (!trimmedAuthor || !trimmedText) {
      onToast('Escribe tu nombre y tu mensaje antes de publicar.');
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirmPublish = async () => {
    const trimmedAuthor = author.trim();
    const trimmedText = text.trim();

    if (!trimmedAuthor || !trimmedText) {
      setShowConfirmModal(false);
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await addComment(trimmedText.slice(0, 600), {
        author: trimmedAuthor.slice(0, 60),
        emoji,
        color,
      });
      setComments((prev) => [...prev, created]);
      setAuthor('');
      setText('');
      setShowConfirmModal(false);
      onToast('Tu dedicatoria ya está guardada en el muro de despedida.');
    } catch {
      onToast('No se pudo guardar ahora mismo. Inténtalo otra vez.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportWallImage = async () => {
    if (comments.length === 0 || isExporting) return;
    setIsExporting(true);
    try {
      await downloadDedicationsWallImage(comments, resolvePastelColor);
      onToast('Imagen del muro de dedicatorias descargada.');
    } catch {
      onToast('No se pudo generar la imagen ahora mismo. Inténtalo de nuevo.');
    } finally {
      setIsExporting(false);
    }
  };

  const formatDate = (ts?: string) => {
    if (!ts) return 'Reciente';
    const parsed = new Date(ts);
    if (Number.isNaN(parsed.getTime())) return 'Reciente';
    return parsed.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
    });
  };

  return (
    <section id="mensajes" className="bg-white text-[#111111] py-20 md:py-28">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#E4E4E7]">
          <div className="max-w-2xl">
            <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.94] text-[#111111]">
              Deja tu mensaje.
            </h2>
            <p className="text-base sm:text-lg text-[#52525B] mt-3 leading-relaxed">
              Pega tu nota en el tablón de despedida. Todas las dedicatorias se guardan en la base de datos para que Esteban las lea siempre que quiera desde Nicaragua.
            </p>
          </div>
          {comments.length > 0 && (
            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportWallImage}
              className="border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#111111] hover:text-white px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer self-start md:self-end whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {isExporting ? 'Generando imagen...' : 'Descargar muro en imagen'}
            </button>
          )}
        </div>

        {/* Signing form */}
        <form
          onSubmit={handleRequestSubmit}
          onKeyDown={(e) => {
            if (e.key !== 'Escape') {
              e.nativeEvent.stopPropagation();
            }
          }}
          onKeyUp={(e) => {
            e.nativeEvent.stopPropagation();
          }}
          className="mt-10 bg-[#F4F4F5] border border-[#E4E4E7] p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-5">
              <div>
                <label
                  htmlFor="msg-author"
                  className="block font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#111111] mb-2"
                >
                  Tu nombre
                </label>
                <input
                  id="msg-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  maxLength={60}
                  placeholder="Ej. Ana, Susana, Laura..."
                  className="w-full bg-white border-2 border-[#111111]/25 focus:border-[#111111] px-4 py-3 text-sm text-[#111111] outline-none"
                />
              </div>

              <div>
                <span className="block font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Elige un emoji
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {EMOJI_CHOICES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setEmoji(item)}
                      className={`w-9 h-9 text-base flex items-center justify-center border-2 transition-colors cursor-pointer ${
                        emoji === item
                          ? 'bg-[#FFCC00] border-[#111111]'
                          : 'bg-white border-[#E4E4E7] hover:border-[#111111]'
                      }`}
                      aria-label={`Seleccionar emoji ${item}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Color del post-it
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {STICKY_COLORS.map((swatch) => (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setColor(swatch.hex)}
                      title={swatch.label}
                      aria-label={`Color ${swatch.label}`}
                      className={`w-8 h-8 border-2 transition-transform cursor-pointer ${
                        color === swatch.hex
                          ? 'border-[#111111] scale-110'
                          : 'border-[#111111]/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col justify-between h-full space-y-4">
              <div>
                <label
                  htmlFor="msg-body"
                  className="block font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#111111] mb-2"
                >
                  Tu dedicatoria para Esteban
                </label>
                <textarea
                  id="msg-body"
                  rows={5}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={600}
                  placeholder="Escribe un recuerdo, un deseo para esta nueva etapa o esa anécdota que no se olvida..."
                  className="w-full bg-white border-2 border-[#111111]/25 focus:border-[#111111] p-4 text-sm sm:text-base text-[#111111] outline-none resize-none"
                />
              </div>

              {/* Permanent publish notice */}
              <div className="flex items-start gap-2.5 bg-white border-2 border-[#111111] px-4 py-3 text-xs sm:text-sm text-[#111111]">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#111111]" aria-hidden="true" />
                <p className="leading-snug">
                  <strong>Aviso antes de enviar:</strong> una vez publicada, tu dedicatoria quedará guardada para siempre y{' '}
                  <strong>no se podrá editar ni eliminar</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono-tabular text-xs text-[#52525B]">
                  {text.length}/600 caracteres
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#111111] text-white hover:bg-[#FFCC00] hover:text-[#111111] px-7 py-3.5 text-sm font-bold uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {isSubmitting ? 'Publicando...' : 'Pegar nota en el muro'}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Dedications Mosaic or Clean Empty State */}
        {!isLoaded ? (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-44 bg-[#F4F4F5] border border-[#E4E4E7]"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : comments.length === 0 ? (
          <div className="mt-12 bg-[#F4F4F5] border-2 border-dashed border-[#111111]/30 p-10 sm:p-14 text-center">
            <p className="font-display text-3xl sm:text-4xl uppercase text-[#111111]">
              El muro está esperando la primera nota.
            </p>
            <p className="text-sm sm:text-base text-[#52525B] mt-2 max-w-md mx-auto">
              Escribe arriba tu dedicatoria para estrenar el tablón de despedida de Esteban.
            </p>
          </div>
        ) : (
          <div className="mt-12 flex items-start gap-6 sm:gap-7">
            {noteColumns.map((colNotes, colIdx) => (
              <div key={colIdx} className="flex-1 min-w-0 flex flex-col gap-6 sm:gap-7">
                {colNotes.map(({ note, idx }) => {
                  const bgHex = resolvePastelColor(note.color, idx);
                  const tiltClass = TILT_CLASSES[idx % TILT_CLASSES.length];
                  const tapeTilt = idx % 2 === 0 ? '-rotate-1' : 'rotate-1';

                  return (
                    <article
                      key={note.id || `${note.author}-${idx}`}
                      className={`relative p-6 pt-8 text-[#111111] border border-[#111111]/10 transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 hover:z-10 ${tiltClass}`}
                      style={{
                        backgroundColor: bgHex,
                        boxShadow: '0 10px 22px rgba(17, 17, 17, 0.10)',
                      }}
                    >
                      <div
                        className={`absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 bg-[#FFFDF5]/80 border border-[#111111]/10 ${tapeTilt}`}
                        aria-hidden="true"
                      />

                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="text-2xl leading-none" aria-hidden="true">
                          {note.emoji || '💛'}
                        </span>
                        <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#111111]/65">
                          {formatDate(note.createdAt)}
                        </span>
                      </div>

                      <p className="text-sm sm:text-base text-[#111111] leading-relaxed whitespace-pre-line break-words">
                        {note.text}
                      </p>

                      <div className="mt-5 pt-3 border-t border-[#111111]/15 flex items-center justify-between gap-2">
                        <p className="font-display text-xl uppercase tracking-wide text-[#111111]">
                          {note.author}
                        </p>
                        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#111111]/60 shrink-0">
                          Equipo Fnac
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pre-publish confirmation modal warning that dedications cannot be deleted */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 sm:p-6"
          onClick={() => !isSubmitting && setShowConfirmModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dedication-title"
        >
          <div
            className="bg-white text-[#111111] max-w-2xl w-full max-h-[90vh] border-2 border-[#111111] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 p-5 sm:p-6 pb-4 border-b border-[#E4E4E7] flex items-start gap-3">
              <div className="w-10 h-10 bg-[#FFCC00] border-2 border-[#111111] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-[#111111]" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="confirm-dedication-title"
                  className="font-display text-3xl uppercase text-[#111111] leading-none"
                >
                  ¿Publicar dedicatoria?
                </h3>
                <p className="text-sm text-[#52525B] mt-1.5 leading-snug">
                  Una vez enviada quedará guardada en el muro y <strong>no se podrá eliminar ni editar</strong>. Revisa tu nota antes de confirmar:
                </p>
              </div>
            </div>

            {/* Scrollable live preview of the post-it so action buttons always stay visible */}
            <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6">
              <div
                className="p-5 sm:p-6 border border-[#111111]/15 text-[#111111]"
                style={{ backgroundColor: color }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl leading-none" aria-hidden="true">
                    {emoji}
                  </span>
                  <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#111111]/65">
                    Vista previa
                  </span>
                </div>
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line break-words">
                  {text.trim()}
                </p>
                <p className="font-display text-xl uppercase mt-4 pt-2 border-t border-[#111111]/15">
                  {author.trim()}
                </p>
              </div>
            </div>

            <div className="shrink-0 p-5 sm:px-6 sm:py-4 border-t border-[#E4E4E7] bg-white flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowConfirmModal(false)}
                className="border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#F4F4F5] px-5 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                Revisar antes
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmPublish}
                className="bg-[#111111] text-white hover:bg-[#FFCC00] hover:text-[#111111] border-2 border-[#111111] px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? 'Guardando...' : 'Sí, publicar definitivamente'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
