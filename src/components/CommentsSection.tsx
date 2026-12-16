import React, { useState, useEffect } from 'react';
import { subscribeToComments, addComment, CommentData } from '../firebase';

interface CommentsSectionProps {
  onToast: (msg: string) => void;
}

const EMOJI_CHOICES = [
  '💛',
  '☕',
  '🎉',
  '🙌',
  '🍻',
  '💻',
  '📖',
  '🎧',
  '📸',
  '🏖️',
  '🚀',
  '🥳',
  '❤️',
  '🌟',
];

const STICKY_COLORS = [
  { id: 'yellow', hex: '#FEF08A', label: 'Amarillo' },
  { id: 'peach', hex: '#FED7AA', label: 'Melocotón' },
  { id: 'lilac', hex: '#E9D5FF', label: 'Lila' },
  { id: 'mint', hex: '#BBF7D0', label: 'Menta' },
  { id: 'sky', hex: '#BAE6FD', label: 'Azul cielo' },
  { id: 'pink', hex: '#FBCFE8', label: 'Rosa pastel' },
  { id: 'lime', hex: '#D9F99D', label: 'Lima suave' },
  { id: 'coral', hex: '#FECACA', label: 'Coral suave' },
];

const FALLBACK_PASTELS = [
  '#FEF08A',
  '#FED7AA',
  '#E9D5FF',
  '#BBF7D0',
  '#BAE6FD',
  '#FBCFE8',
  '#D9F99D',
  '#FECACA',
];

const TILT_CLASSES = ['-rotate-1', 'rotate-1', '-rotate-[0.6deg]', 'rotate-[0.8deg]'];

const INITIAL_NOTES: CommentData[] = [
  {
    id: 'seed-1',
    author: 'Ana',
    text: 'Gracias por salvar tantas campañas conmigo y por mantener siempre la sonrisa incluso cuando sonaban tres teléfonos a la vez.',
    emoji: '💛',
    color: '#FEF08A',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'seed-2',
    author: 'Susana',
    text: 'Se va el mejor compañero de revisiones de última hora. Te deseo todo lo mejor en esta etapa nueva y prometo seguir vigilando las comas.',
    emoji: '🙌',
    color: '#E9D5FF',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'seed-3',
    author: 'Laura',
    text: 'La oficina no va a sonar igual sin tus comentarios a media tarde. Nos vemos muy pronto para celebrar con música de fondo.',
    emoji: '🎉',
    color: '#FED7AA',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'seed-4',
    author: 'María',
    text: 'Esos cafés de diez minutos arreglaban cualquier lunes. Muchísima suerte en todo lo que viene, que te lo mereces de sobra.',
    emoji: '☕',
    color: '#BBF7D0',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: 'seed-5',
    author: 'Belén',
    text: 'Cuatro años pasan volando al lado de gente tan buena. Ya sabes que esta mesa siempre tendrá un sitio guardado para ti.',
    emoji: '🍻',
    color: '#BAE6FD',
    createdAt: new Date(Date.now() - 21600000).toISOString(),
  },
];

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

  useEffect(() => {
    const unsubscribe = subscribeToComments(
      (list) => {
        setComments(list);
        setIsLoaded(true);
      },
      () => {
        setIsLoaded(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const displayedComments = comments.length > 0 ? comments : isLoaded ? INITIAL_NOTES : INITIAL_NOTES;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAuthor = author.trim();
    const trimmedText = text.trim();

    if (!trimmedAuthor || !trimmedText) {
      onToast('Escribe tu nombre y tu mensaje antes de publicar.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addComment(trimmedText.slice(0, 420), {
        author: trimmedAuthor.slice(0, 60),
        emoji,
        color,
      });
      setAuthor('');
      setText('');
      onToast('Tu nota ya está pegada en el muro de despedida.');
    } catch {
      onToast('No se pudo guardar ahora mismo. Inténtalo otra vez.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Autor', 'Emoji', 'Mensaje', 'Fecha'],
      ...displayedComments.map((c) => [
        `"${(c.author || '').replace(/"/g, '""')}"`,
        `"${c.emoji || ''}"`,
        `"${(c.text || '').replace(/"/g, '""')}"`,
        `"${c.createdAt ? new Date(c.createdAt).toLocaleDateString('es-ES') : ''}"`,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mensajes-despedida-esteban.csv';
    link.click();
    URL.revokeObjectURL(url);
    onToast('Archivo de dedicatorias descargado.');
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
              Pega tu nota en el tablón de despedida. Todas las dedicatorias quedan guardadas para leerlas con calma cuando toque nostalgia.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#111111] hover:text-white px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer self-start md:self-end whitespace-nowrap shrink-0"
          >
            Descargar dedicatorias
          </button>
        </div>

        {/* Signing form */}
        <form
          onSubmit={handleSubmit}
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
                <div className="flex items-center gap-2 flex-wrap">
                  {EMOJI_CHOICES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setEmoji(item)}
                      className={`w-10 h-10 text-lg flex items-center justify-center border-2 transition-colors cursor-pointer ${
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
                <div className="flex items-center gap-2.5 flex-wrap">
                  {STICKY_COLORS.map((swatch) => (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setColor(swatch.hex)}
                      title={swatch.label}
                      aria-label={`Color ${swatch.label}`}
                      className={`w-9 h-9 border-2 transition-transform cursor-pointer ${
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
                  maxLength={420}
                  placeholder="Escribe un recuerdo, un deseo para esta nueva etapa o esa anécdota que no se olvida..."
                  className="w-full bg-white border-2 border-[#111111]/25 focus:border-[#111111] p-4 text-sm sm:text-base text-[#111111] outline-none resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono-tabular text-xs text-[#52525B]">
                  {text.length}/420 caracteres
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

        {/* Pastel Sticky Notes Mosaic */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {displayedComments.map((note, idx) => {
            const bgHex = resolvePastelColor(note.color, idx);
            const tiltClass = TILT_CLASSES[idx % TILT_CLASSES.length];

            return (
              <article
                key={note.id || `${note.author}-${idx}`}
                className={`relative p-6 pt-8 text-[#111111] transition-transform hover:rotate-0 ${tiltClass}`}
                style={{
                  backgroundColor: bgHex,
                  boxShadow: '0 8px 20px rgba(17, 17, 17, 0.08)',
                }}
              >
                {/* Translucent masking tape accent on top */}
                <div
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 bg-white/65 border border-[#111111]/10"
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

                <p className="text-sm sm:text-base text-[#111111] leading-relaxed whitespace-pre-line">
                  {note.text}
                </p>

                <div className="mt-6 pt-3 border-t border-[#111111]/15 flex items-center justify-between">
                  <p className="font-display text-xl uppercase tracking-wide text-[#111111]">
                    {note.author}
                  </p>
                  <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#111111]/60">
                    Equipo Fnac
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
