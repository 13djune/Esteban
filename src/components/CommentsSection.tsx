import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  subscribeToComments,
  addComment,
  CommentData,
} from '../firebase';
import confetti from 'canvas-confetti';

interface CommentsSectionProps {
  isTropicalMode: boolean;
  onToast: (msg: string) => void;
}

// Extensive categorized emoji options
const POPULAR_EMOJIS = [
  '💛', '☕', '🚀', '🌴', '💻', '🔥', '🪄', '🎉',
  '🥺', '🍻', '🛍️', '⭐', '❤️', '🥰', '😂', '😎',
  '🙌', '🤝', '🫡', '📱', '👓', '🎧', '📓', '🥂',
  '🎁', '✨', '🌋', '🌺', '🥐', '🍕', '🎯', '💡'
];

// 12+ Post-it card colors
const COLOR_OPTIONS = [
  { id: 'yellow', bg: '#fef08a', border: '#facc15', label: 'Amarillo Fnac' },
  { id: 'amber', bg: '#fde68a', border: '#fbbf24', label: 'Ámbar Cálido' },
  { id: 'peach', bg: '#fed7aa', border: '#fb923c', label: 'Melocotón Campaña' },
  { id: 'orange', bg: '#fdba74', border: '#f97316', label: 'Mandarina Tropical' },
  { id: 'pink_soft', bg: '#fbcfe8', border: '#f472b6', label: 'Rosa Recuerdos' },
  { id: 'pink_vivid', bg: '#f9a8d4', border: '#ec4899', label: 'Fucsia Creativo' },
  { id: 'mint', bg: '#a7f3d0', border: '#34d399', label: 'Menta Fresca' },
  { id: 'green', bg: '#bbf7d0', border: '#4ade80', label: 'Verde Salida 16:45' },
  { id: 'turquoise', bg: '#99f6e4', border: '#2dd4bf', label: 'Turquesa Mar' },
  { id: 'sky', bg: '#bae6fd', border: '#38bdf8', label: 'Azul Cielo' },
  { id: 'lavender', bg: '#ddd6fe', border: '#a78bfa', label: 'Lavanda Merchandising' },
  { id: 'cream', bg: '#fef3c7', border: '#f59e0b', label: 'Crema Papel Antiguo' },
];

const DEFAULT_COMMENTS: CommentData[] = [
  {
    id: 'seed-1',
    author: 'Ana',
    emoji: '📱',
    color: '#fef08a',
    text: '¡Esteban! ¿Quién me va a solucionar ahora las 47 llamadas de proveedores y las promociones imposibles? Te vamos a extrañar muchísimo, gracias por estos 4 años increíbles.',
    createdAt: '2026-10-27T10:30:00.000Z',
  },
  {
    id: 'seed-2',
    author: 'Susana',
    emoji: '👓',
    color: '#fed7aa',
    text: 'Sin ti para revisar la letra pequeña de los contratos y las campañas... ¡la oficina no será lo mismo! Muchísima suerte en tu nueva aventura.',
    createdAt: '2026-10-27T11:15:00.000Z',
  },
  {
    id: 'seed-3',
    author: 'Laura',
    emoji: '🎧',
    color: '#ddd6fe',
    text: 'Me pongo los auriculares con cancelación de ruido pero tus risas se van a echar de menos por todo el open space. ¡Un abrazo enorme, Esteban!',
    createdAt: '2026-10-27T12:00:00.000Z',
  },
  {
    id: 'seed-4',
    author: 'María',
    emoji: '☕',
    color: '#fde68a',
    text: 'El café de las mañanas ya no sabrá igual sin tus anécdotas y tu buen humor en medio de las urgencias de última hora. ¡A por todas!',
    createdAt: '2026-10-27T12:45:00.000Z',
  },
  {
    id: 'seed-5',
    author: 'Belén',
    emoji: '📓',
    color: '#a7f3d0',
    text: 'Tengo en la agenda apuntado: "No dejar escapar a Esteban". Pero te deseamos lo mejor en esta nueva etapa. ¡Gracias por tanto equipo!',
    createdAt: '2026-10-27T13:20:00.000Z',
  },
  {
    id: 'seed-6',
    author: 'Henry',
    emoji: '💻',
    color: '#bae6fd',
    text: 'Un auténtico crack del merchandising y del soporte. Ha sido un honor compartir tantos cierres de campaña contigo. ¡Nos vemos en los bares!',
    createdAt: '2026-10-27T14:10:00.000Z',
  },
];

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  isTropicalMode,
  onToast,
}) => {
  const [comments, setComments] = useState<CommentData[]>(DEFAULT_COMMENTS);
  const [loading, setLoading] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('💛');
  const [customEmojiInput, setCustomEmojiInput] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);
  const [formError, setFormError] = useState('');
  const commentsGridRef = useRef<HTMLDivElement>(null);

  // Suscripción en tiempo real a Firebase Firestore (orden cronológico inverso)
  useEffect(() => {
    let isSubscribed = true;
    const unsubscribe = subscribeToComments(
      (data) => {
        if (!isSubscribed) return;
        setIsLiveConnected(true);
        if (data && data.length > 0) {
          // Merge user custom comments with default ones if needed
          const liveIds = new Set(data.map((c) => c.text));
          const remainingDefaults = DEFAULT_COMMENTS.filter((def) => !liveIds.has(def.text));
          setComments([...data, ...remainingDefaults]);
        } else {
          setComments(DEFAULT_COMMENTS);
        }
      },
      (err) => {
        console.warn('Conectando en modo local para comentarios:', err);
      }
    );

    return () => {
      isSubscribed = false;
      unsubscribe();
    };
  }, []);

  // Enviar comentario personalizado
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = commentText.trim();

    if (!cleanText || cleanText.length < 2) {
      setFormError('Por favor escribe un mensaje antes de publicar.');
      return;
    }
    if (cleanText.length > 1000) {
      setFormError('El comentario no puede exceder los 1000 caracteres.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    // Determine emoji to use
    const finalEmoji = customEmojiInput.trim() ? customEmojiInput.trim() : selectedEmoji;

    try {
      await addComment(cleanText, {
        author: authorName.trim() || undefined,
        emoji: finalEmoji,
        color: selectedColor.bg,
      });

      setCommentText('');
      setCustomEmojiInput('');
      onToast(
        isTropicalMode
          ? '¡Qué deacachimba! Comentario personalizado guardado en Firebase 🇳🇮.'
          : 'Comentario guardado en Firebase. ¡Muchas gracias por tus palabras!'
      );

      confetti({
        particleCount: 40,
        spread: 65,
        origin: { y: 0.8 },
      });
    } catch (err) {
      console.error('Error enviando comentario:', err);
      setFormError('No se pudo guardar el comentario en Firebase. Inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  // Exportar datos
  const exportAsJSON = () => {
    if (comments.length === 0) {
      onToast('Aún no hay comentarios guardados para exportar.');
      return;
    }
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(comments, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Comentarios_Firebase_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onToast('Datos exportados en formato JSON con éxito.');
  };

  const exportAsCSV = () => {
    if (comments.length === 0) {
      onToast('Aún no hay comentarios guardados para exportar.');
      return;
    }
    const headers = ['Autor', 'Emoji', 'Color', 'Mensaje', 'Fecha_Publicacion'];
    const rows = comments.map((c) => [
      `"${(c.author || 'Anónimo').replace(/"/g, '""')}"`,
      `"${c.emoji || '💛'}"`,
      `"${c.color || '#fef08a'}"`,
      `"${c.text.replace(/"/g, '""')}"`,
      `"${c.createdAt}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      encodeURIComponent([headers.join(','), ...rows.map((r) => r.join(','))].join('\n'));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', csvContent);
    downloadAnchor.setAttribute('download', `Comentarios_Firebase_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onToast('Datos exportados en formato CSV con éxito.');
  };

  const activeEmoji = customEmojiInput.trim() ? customEmojiInput.trim() : selectedEmoji;

  return (
    <section className="section guest-section py-20 bg-[#f7f5ef] border-t border-b border-[#dcdad1]" id="mensajes">
      <div className="wrap max-w-5xl mx-auto px-6">
        
        {/* Header & Export Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#191919] mb-2">
              10 / El libro de visitas de Fnac
            </div>
            <h2 className="font-['Barlow_Condensed'] text-6xl md:text-7xl font-black tracking-tight leading-none text-[#191919]">
              DEJA TU MENSAJE.
            </h2>
            <p className="text-sm text-gray-600 max-w-lg mt-2 leading-relaxed">
              {isTropicalMode
                ? 'Personalizá tu dedicatoria con el emoji y color de post-it que más te cuadre. Se guarda en vivo en Firebase.'
                : 'Elige tu propio emoji o escribe el que quieras, selecciona entre más de 12 colores de post-it y deja tu dedicatoria para Esteban.'}
            </p>
          </div>

          {/* Action buttons for Data Export */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={exportAsCSV}
              className="px-4 py-2 bg-white hover:bg-gray-100 text-[#191919] border border-gray-400 text-xs font-bold uppercase tracking-wider rounded-none shadow-sm transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
              title="Descargar todos los comentarios en formato CSV (Excel)"
            >
              <span>📊 Exportar CSV</span>
            </button>

            <button
              type="button"
              onClick={exportAsJSON}
              className="px-4 py-2 bg-[#191919] hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-none shadow-sm transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
              title="Descargar todos los comentarios en formato JSON"
            >
              <span>💾 Exportar JSON</span>
            </button>
          </div>
        </div>

        {/* Personalized Comment Creation Form */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-black/10 shadow-lg mb-16">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Top Row: Author Name & Quick Chips */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6 space-y-1.5">
                <label htmlFor="author-input" className="block text-xs font-bold uppercase tracking-wider text-gray-800">
                  Tu nombre o apodo <span className="text-gray-400 font-normal">(Opcional)</span>
                </label>
                <input
                  id="author-input"
                  type="text"
                  maxLength={60}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Ej: El de los cafés, el que nunca abre Teams..."
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 font-medium text-sm text-gray-900 bg-gray-50/50"
                />
              </div>

              {/* Quick suggestions (General & Humorísticas) */}
              <div className="md:col-span-6 space-y-1.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Sugerencias rápidas y divertidas:
                </span>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {[
                    'El de los briefs urgentes',
                    'Compañero de tuppers',
                    'El adicto al café',
                    'El que nunca abre Teams',
                    'El rey del Black Friday',
                    'El que te roba los bolis',
                    'El de "¿tienes 5 min?"',
                    'Colega de pasillo',
                    'Fan nº 1 de tus landings',
                    'Superviviente de los lunes'
                  ].map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setAuthorName(sug)}
                      className="px-2.5 py-1 text-[11px] font-medium bg-gray-100 hover:bg-yellow-200 text-gray-800 rounded-md transition-colors cursor-pointer"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Customization Row: More Emojis & Any Custom Emoji + 12 Post-it Colors */}
            <div className="space-y-4 pt-2 border-t border-gray-100">
              
              {/* Emojis Selector & Custom write-in */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    Elige tu emoji (o escribe el que tú quieras):
                  </label>
                  
                  {/* Custom emoji write-in */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-500 font-medium">Cualquier emoji:</span>
                    <input
                      type="text"
                      maxLength={4}
                      value={customEmojiInput}
                      onChange={(e) => setCustomEmojiInput(e.target.value)}
                      placeholder="Escribe aquí 🎯"
                      className="w-28 px-2.5 py-1 rounded-md border border-gray-300 text-center text-sm font-bold bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    />
                  </div>
                </div>

                {/* Pre-made Emoji Palette (32 options) */}
                <div className="flex flex-wrap gap-1.5 p-2 bg-gray-50 rounded-xl border border-gray-200">
                  {POPULAR_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        setSelectedEmoji(em);
                        setCustomEmojiInput('');
                      }}
                      className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition-all cursor-pointer ${
                        !customEmojiInput && selectedEmoji === em
                          ? 'bg-yellow-400 border-2 border-black scale-110 shadow'
                          : 'bg-white hover:bg-yellow-100 border border-gray-200'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              {/* 12+ Post-it Colors */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-800">
                  Color del post-it (12 tonalidades disponibles):
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {COLOR_OPTIONS.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setSelectedColor(col)}
                      style={{ backgroundColor: col.bg }}
                      className={`w-8 h-8 rounded-lg border-2 transition-all cursor-pointer flex items-center justify-center ${
                        selectedColor.id === col.id
                          ? 'border-black scale-115 shadow-md ring-2 ring-yellow-400'
                          : 'border-black/20 hover:scale-105'
                      }`}
                      title={col.label}
                    >
                      {selectedColor.id === col.id && <span className="text-xs text-black font-bold">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Comment Text Area */}
            <div className="space-y-1.5">
              <label htmlFor="comment-text" className="block text-xs font-bold uppercase tracking-wider text-gray-800">
                Tu dedicatoria o anécdota:
              </label>
              <textarea
                id="comment-text"
                rows={3}
                required
                maxLength={1000}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escribe aquí tu recuerdo, despedida o mensaje para Esteban..."
                className="w-full p-4 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 font-sans text-sm text-gray-900 bg-gray-50/50 leading-relaxed"
              />
            </div>

            {/* Live Post-It Preview */}
            {commentText.trim() && (
              <div className="pt-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Vista previa de tu tarjeta:
                </span>
                <div
                  style={{ backgroundColor: selectedColor.bg }}
                  className="p-5 rounded-xl border border-black/15 shadow-sm max-w-md transition-all -rotate-1"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{activeEmoji}</span>
                    <strong className="text-xs text-gray-800 font-bold">
                      {authorName.trim() || 'Compañero anónimo'}
                    </strong>
                  </div>
                  <p className="text-xs text-gray-900 whitespace-pre-wrap leading-relaxed">
                    {commentText}
                  </p>
                </div>
              </div>
            )}

            {formError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
                ⚠️ {formError}
              </div>
            )}

            {/* Submit Action */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-gray-500">
                Guardado instantáneo con Firebase Firestore.
              </span>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#191919] hover:bg-neutral-800 text-white font-['Barlow_Condensed'] text-lg font-black uppercase tracking-wider rounded-none shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-2"
              >
                <span>{submitting ? 'GUARDANDO...' : 'PUBLICAR MENSAJE'}</span>
                <span>✍️</span>
              </button>
            </div>
          </form>
        </div>

        {/* Displaying Live Comments (Reverse Chronological, Newest First) */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-gray-300 pb-3">
            <h3 className="font-['Barlow_Condensed'] text-2xl font-black uppercase tracking-tight text-gray-900 flex items-center gap-2">
              <span>💬 Mensajes del equipo</span>
              <span className="text-sm font-sans font-bold bg-yellow-400 text-black px-2 py-0.5 rounded-full">
                {comments.length}
              </span>
            </h3>
            <div className="flex items-center gap-2">
              {isLiveConnected && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  En directo
                </span>
              )}
              <span className="text-xs text-gray-500 font-medium">
                Orden cronológico inverso
              </span>
            </div>
          </div>

          {comments.length === 0 ? (
            <div className="py-12 text-center bg-white rounded-xl border border-dashed border-gray-300 p-8 space-y-2">
              <div className="text-3xl">💌</div>
              <h4 className="font-bold text-gray-800 text-sm">Aún no hay mensajes</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Sé el primero en dejar una dedicatoria para Esteban usando el formulario superior.
              </p>
            </div>
          ) : (
            <div ref={commentsGridRef} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {comments.map((c, idx) => {
                const dateStr = new Date(c.createdAt).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                const cardBg = c.color || '#fef08a';

                return (
                  <div
                    key={c.id || idx}
                    style={{ backgroundColor: cardBg }}
                    className="gsap-postit-card p-5 rounded-xl border border-black/10 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                  >
                    <div>
                      {/* Card Header with Emoji and Author */}
                      <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-2 mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xl">{c.emoji || '💛'}</span>
                          <strong className="text-xs font-bold text-gray-900 truncate max-w-[140px]">
                            {c.author || 'Compañero anónimo'}
                          </strong>
                        </div>
                        <span className="text-[10px] text-gray-500 font-mono">
                          #{comments.length - idx}
                        </span>
                      </div>

                      {/* Comment Body */}
                      <p className="text-xs text-gray-900 whitespace-pre-wrap leading-relaxed font-sans">
                        {c.text}
                      </p>
                    </div>

                    {/* Timestamp */}
                    <div className="text-[10px] text-gray-600 font-mono text-right pt-2 border-t border-black/5">
                      {dateStr}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </section>
  );
};
