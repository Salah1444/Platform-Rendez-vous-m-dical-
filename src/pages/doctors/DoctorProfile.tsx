// src/pages/doctors/DoctorProfile.tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../libs/axios';
import { Star, MapPin, Globe, CreditCard, Video, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export default function DoctorProfile() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { user }     = useAuthStore();
  const [doctor, setDoctor]   = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/doctors/${id}`),
      api.get(`/doctors/${id}/reviews`),
    ]).then(([doctorRes, reviewsRes]) => {
      setDoctor(doctorRes.data.doctor);
      setReviews(reviewsRes.data.data ?? []);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!doctor) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">
      Médecin introuvable
    </div>
  );

  const modeLabel = {
    in_person: '🏥 En cabinet uniquement',
    online:    '💻 En ligne uniquement',
    both:      '🏥 En cabinet & 💻 En ligne',
  }[doctor.consultation_mode] ?? '';

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Back button */}
      <div className="max-w-2xl mx-auto px-4 pt-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>
      </div>

      {/* Header card */}
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-4">
          <div className="flex gap-5">

            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-3xl flex-shrink-0">
              {doctor.user?.name?.[0]}
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-gray-800">Dr. {doctor.user?.name}</h1>
              <p className="text-blue-600 font-medium text-sm mt-0.5">
                {doctor.specialties?.map((s: any) => s.name_fr || s.name).join(' • ')}
              </p>

              {/* Rating */}
              <div className="flex items-center gap-1 mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.round(doctor.rating_avg) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                  />
                ))}
                <span className="text-sm text-gray-500 ml-1">
                  {doctor.rating_avg?.toFixed(1)} ({doctor.rating_count} avis)
                </span>
              </div>
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3 mt-5">
            {doctor.clinic && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>{doctor.clinic.name}, {doctor.clinic.city}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CreditCard className="w-4 h-4 text-green-400 flex-shrink-0" />
              <span>{doctor.consultation_fee} MAD / consultation</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Video className="w-4 h-4 text-purple-400 flex-shrink-0" />
              <span>{modeLabel}</span>
            </div>
            {doctor.languages?.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Globe className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span>{doctor.languages.map((l: string) => l.toUpperCase()).join(', ')}</span>
              </div>
            )}
          </div>

          {/* Bio */}
          {doctor.bio && (
            <p className="mt-4 text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-4">
              {doctor.bio}
            </p>
          )}

          {/* Book button */}
          {user ? (
            <Link
              to={`/book/${doctor.id}`}
              className="mt-5 w-full block text-center bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Prendre rendez-vous
            </Link>
          ) : (
            <Link
              to="/login"
              className="mt-5 w-full block text-center bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Se connecter pour prendre RDV
            </Link>
          )}
        </div>

        {/* Reviews */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-8">
          <h2 className="font-semibold text-gray-800 mb-4">
            Avis patients ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Aucun avis pour l'instant</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-50 last:border-0 pb-4 last:pb-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-700">
                      {review.patient?.user?.name ?? 'Patient anonyme'}
                    </span>
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-gray-500">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}