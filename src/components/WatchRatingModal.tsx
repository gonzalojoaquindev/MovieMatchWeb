import { useState } from 'react';
import { X, Star } from 'lucide-react';

interface WatchRatingModalProps {
  title: string;
  posterUrl: string | null;
  releaseYear: number | null;
  existingRating?: number;
  existingComment?: string;
  onClose: () => void;
  onSave: (rating: number | undefined, comment: string) => void;
}

export default function WatchRatingModal({
  title,
  posterUrl,
  releaseYear,
  existingRating,
  existingComment,
  onClose,
  onSave,
}: WatchRatingModalProps) {
  const [rating, setRating] = useState<number | undefined>(existingRating);
  const [hovered, setHovered] = useState<number | null>(null);
  const [comment, setComment] = useState(existingComment ?? '');

  const activeValue = hovered ?? rating ?? 0;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 px-6 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              {existingRating !== undefined ? 'Editar valoración' : 'Marcar como vista'}
            </h2>
            <p className="text-emerald-100 text-xs mt-0.5">Añade tu nota y comentario</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
          >
            <X size={18} className="text-white" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-start gap-4 mb-6">
            {posterUrl ? (
              <img
                src={posterUrl}
                alt={title}
                className="w-16 h-24 object-cover rounded-xl shadow-md flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-24 bg-gray-100 rounded-xl flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0 pt-1">
              <h3 className="font-bold text-gray-900 leading-tight line-clamp-2">{title}</h3>
              {releaseYear && (
                <p className="text-gray-500 text-sm mt-1">{releaseYear}</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-gray-700">Tu nota</label>
                {rating !== undefined ? (
                  <span className="text-lg font-bold text-amber-500">{rating}<span className="text-sm text-gray-400 font-normal">/10</span></span>
                ) : (
                  <span className="text-sm text-gray-400">Sin puntuar</span>
                )}
              </div>
              <div className="flex gap-0.5 justify-between">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star === rating ? undefined : star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(null)}
                    className="transition-transform hover:scale-110 active:scale-95 flex-1"
                  >
                    <Star
                      size={26}
                      className={
                        star <= activeValue
                          ? 'fill-amber-400 text-amber-400 transition-colors'
                          : 'text-gray-200 transition-colors'
                      }
                    />
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-1 px-0.5">
                <span className="text-xs text-gray-400">Pésima</span>
                <span className="text-xs text-gray-400">Obra maestra</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Comentario <span className="font-normal text-gray-400">(opcional)</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="¿Qué te pareció?"
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-transparent resize-none text-sm"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors font-semibold text-sm"
            >
              Cancelar
            </button>
            <button
              onClick={() => onSave(rating, comment)}
              className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl transition-colors font-semibold text-sm shadow-lg"
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
