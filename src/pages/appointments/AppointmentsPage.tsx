// src/pages/appointments/AppointmentsPage.tsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../libs/axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Calendar, Clock, MapPin, Video, Star } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  pending:              'bg-yellow-100 text-yellow-700',
  confirmed:            'bg-green-100 text-green-700',
  completed:            'bg-blue-100 text-blue-700',
  cancelled_by_patient: 'bg-red-100 text-red-600',
  cancelled_by_doctor:  'bg-red-100 text-red-600',
  no_show:              'bg-gray-100 text-gray-500',
};
const STATUS_LABELS: Record<string, string> = {
  pending:              'En attente',
  confirmed:            'Confirmé',
  completed:            'Terminé',
  cancelled_by_patient: 'Annulé',
  cancelled_by_doctor:  'Annulé par médecin',
  no_show:              'Non présenté',
};

function ReviewModal({ appointment, onClose, onSubmit }: any) {
  const [rating, setRating]   = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.post('/reviews', { appointment_id: appointment.id, rating, comment });
      toast.success('Avis soumis, merci !');
      onSubmit();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6">
        <h3 className="font-bold text-gray-800 mb-1">Donner un avis</h3>
        <p className="text-sm text-gray-500 mb-4">Dr. {appointment.doctor?.user?.name}</p>
        <div className="flex gap-1 mb-4 justify-center">
          {[1,2,3,4,5].map((s) => (
            <button key={s} onClick={() => setRating(s)}>
              <Star className={`w-8 h-8 transition ${s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Votre commentaire (optionnel)..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-4"
        />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Annuler</button>
          <button onClick={handleSubmit} disabled={loading} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Envoi...' : 'Envoyer'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);
  const [reviewAppt, setReviewAppt]     = useState<any>(null);
  const [tab, setTab]                   = useState<'upcoming'|'past'>('upcoming');

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleCancel = async (id: number) => {
    if (!confirm('Annuler ce rendez-vous ?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success('Rendez-vous annulé');
      fetchAppointments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const now      = new Date();
  const upcoming = appointments.filter((a) =>
    new Date(a.scheduled_at) >= now && !['cancelled_by_patient','cancelled_by_doctor'].includes(a.status)
  );
  const past = appointments.filter((a) =>
    new Date(a.scheduled_at) < now || ['cancelled_by_patient','cancelled_by_doctor','completed','no_show'].includes(a.status)
  );
  const displayed = tab === 'upcoming' ? upcoming : past;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Mes rendez-vous</h2>

        <div className="flex gap-2 mb-5">
          {(['upcoming','past'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                tab === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
              }`}>
              {t === 'upcoming' ? `À venir (${upcoming.length})` : `Passés (${past.length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center text-gray-400 py-20">Chargement...</div>
        ) : displayed.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 mb-4">Aucun rendez-vous</p>
            <Link to="/doctors" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-blue-700 transition">
              Trouver un médecin
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayed.map((appt) => (
              <div key={appt.id} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">Dr. {appt.doctor?.user?.name}</h3>
                    <p className="text-sm text-blue-600">{appt.doctor?.specialties?.[0]?.name}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>
                    {STATUS_LABELS[appt.status]}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {format(new Date(appt.scheduled_at), 'dd MMM yyyy')}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {format(new Date(appt.scheduled_at), 'HH:mm')}
                  </span>
                  <span className="flex items-center gap-1">
                    {appt.mode === 'online'
                      ? <><Video className="w-3.5 h-3.5" />En ligne</>
                      : <><MapPin className="w-3.5 h-3.5" />En cabinet</>}
                  </span>
                </div>

                {appt.triage && (
                  <div className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium mb-3 ${
                    appt.triage.urgency_level === 'emergency' ? 'bg-red-100 text-red-600' :
                    appt.triage.urgency_level === 'high'      ? 'bg-orange-100 text-orange-600' :
                    appt.triage.urgency_level === 'medium'    ? 'bg-yellow-100 text-yellow-600' :
                    'bg-green-100 text-green-600'
                  }`}>
                    🩺 Triage : {appt.triage.urgency_level}
                  </div>
                )}

                <div className="flex gap-2 flex-wrap">
                  {['pending','confirmed'].includes(appt.status) && !appt.triage && (
                    <Link to={`/triage/${appt.id}`}
                      className="text-sm bg-purple-50 text-purple-600 border border-purple-200 px-3 py-1.5 rounded-lg hover:bg-purple-100 transition">
                      🩺 Faire le triage
                    </Link>
                  )}
                  {['pending','confirmed'].includes(appt.status) && (
                    <button onClick={() => handleCancel(appt.id)}
                      className="text-sm text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
                      Annuler
                    </button>
                  )}
                  {appt.status === 'completed' && !appt.review && (
                    <button onClick={() => setReviewAppt(appt)}
                      className="text-sm bg-yellow-50 text-yellow-600 border border-yellow-200 px-3 py-1.5 rounded-lg hover:bg-yellow-100 transition">
                      ⭐ Donner un avis
                    </button>
                  )}
                  {appt.review && (
                    <span className="text-sm text-gray-400 px-3 py-1.5">✅ Avis soumis</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {reviewAppt && (
        <ReviewModal
          appointment={reviewAppt}
          onClose={() => setReviewAppt(null)}
          onSubmit={fetchAppointments}
        />
      )}
    </div>
  );
}