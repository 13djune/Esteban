import React, { useState, useEffect } from 'react';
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

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  isTropicalMode,
  onToast,
}) => {
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [formError, setFormError] = useState('');

  // Suscripción en tiempo real a Firebase Firestore (orden cronológico inverso)
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToComments(
      (data) => {
        setComments(data);
        setLoading(false);
      },
      (err) => {
        console.error('Error cargando comentarios:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Enviar comentario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = commentText.trim();

    if (!cleanText || cleanText.length < 2) {
      setFormError('Por favor escribe un comentario antes de enviar.');
      return;
    }
    if (cleanText.length > 1000) {
      setFormError('El comentario no puede exceder los 1000 caracteres.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await addComment(cleanText);
      setCommentText('');
      onToast(
        isTropicalMode
          ? '¡Qué deacachimba! Comentario guardado automáticamente en Firebase 🇳🇮.'
          : 'Comentario guardado automáticamente en Firebase. ¡Gracias!'
      );

      confetti({
        particleCount: 35,
        spread: 60,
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
    onToast('Datos exportados en formato JSON.');
  };

  const exportAsCSV = () => {
    if (comments.length === 0) {
      onToast('Aún no hay comentarios guardados para exportar.');
      return;
    }
    const headers = ['Texto_del_Comentario', 'Fecha_Publicacion'];
    const rows = comments.map((c) => [
      `"${c.text.replace(/"/g, '""')}"`,
      `"${c.createdAt}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent([headers.join(','), ...rows.map((r) => r.join(','))].join('\n'));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', csvContent);
    downloadAnchor.setAttribute('download', `Comentarios_Firebase_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onToast('Datos exportados en formato CSV.');
  };

  return (
    <section className="section guest-section py-20 bg-[#f7f5ef] border-t border-b border-[#dcdad1]" id="mensajes">
      <div className="wrap max-w-4xl mx-auto px-6">
        
        {/* Section Heading */}
        <div className="text-center space-y-3 mb-12">
          <div className="eyebrow inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-amber-700">
            Comentarios en Firebase
          </div>
          <h2 className="font-['Barlow_Condensed'] text-5xl md:text-6xl font-black tracking-tight leading-none text-[#191919]">
            {isTropicalMode ? 'DEJÁ TU COMENTARIO PINOLERO' : 'DEJA TU COMENTARIO'}
          </h2>
          <p className="text-sm text-[#68675f] max-w-lg mx-auto leading-relaxed">
            Sin necesidad de registro ni cuenta de usuario. Los mensajes se guardan automáticamente en la base de datos de Firebase y se muestran en orden cronológico inverso.
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-2xl border border-[#dcdad1] shadow-sm space-y-4 mb-10">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="comment-text-input" className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Escribe tu comentario:
              </label>
              <span className="text-[11px] text-gray-400 font-mono">
                {commentText.length} / 1000
              </span>
            </div>
            <textarea
              id="comment-text-input"
              rows={4}
              maxLength={1000}
              required
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                isTropicalMode
                  ? '¡Ideay Esteban! Que te vaya deacachimba. ¡Un fuerte abrazo desde la tierra de lagos y volcanes!'
                  : 'Escribe aquí tu comentario, recuerdo o felicitación...'
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white resize-y"
            />
          </div>

          {formError && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
              ⚠️ {formError}
            </p>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <span className="text-xs text-gray-500">
              ⚡ Guardado automático en Firebase Firestore
            </span>

            <button
              type="submit"
              disabled={submitting}
              className="py-3 px-7 bg-[#191919] hover:bg-neutral-800 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50 cursor-pointer shadow-md"
            >
              {submitting ? 'Guardando en Firebase...' : 'Enviar comentario ➔'}
            </button>
          </div>
        </form>

        {/* Export Data Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white/70 rounded-xl border border-gray-200 mb-8 text-xs">
          <div className="flex items-center gap-2 text-gray-700 font-semibold">
            <span>💾 Total de comentarios guardados:</span>
            <span className="bg-yellow-400 text-black px-2 py-0.5 rounded-full font-bold">
              {comments.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportAsJSON}
              className="px-3 py-1.5 bg-white hover:bg-gray-100 text-gray-800 font-bold rounded-lg border border-gray-300 shadow-sm transition-colors cursor-pointer"
            >
              Exportar JSON 📥
            </button>
            <button
              type="button"
              onClick={exportAsCSV}
              className="px-3 py-1.5 bg-white hover:bg-gray-100 text-gray-800 font-bold rounded-lg border border-gray-300 shadow-sm transition-colors cursor-pointer"
            >
              Exportar CSV 📊
            </button>
          </div>
        </div>

        {/* Comments Feed (Only comment text, reverse chronological order) */}
        <div className="space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-gray-500">
            Comentarios Recientes (El más reciente primero)
          </h3>

          {loading ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-300 space-y-3">
              <div className="w-7 h-7 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs font-semibold text-gray-500">Cargando comentarios desde Firebase...</p>
            </div>
          ) : comments.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-300 space-y-2">
              <span className="text-4xl block mb-2">💬</span>
              <p className="text-base font-bold text-gray-800">Todavía no hay comentarios en Firebase.</p>
              <p className="text-xs text-gray-500">¡Sé la primera persona en escribir uno!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {comments.map((comment, idx) => (
                <div
                  key={comment.id || idx}
                  className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow transition-shadow"
                >
                  {/* Displays only the comment text */}
                  <p className="text-sm md:text-base text-gray-900 leading-relaxed font-sans m-0 whitespace-pre-wrap break-words">
                    {comment.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </section>
  );
};
