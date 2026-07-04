// src/pages/doctor/DoctorAgenda.tsx
import { useEffect, useState } from 'react';
import api from '../../libs/axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Calendar, Clock, User, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const URGENCY_STYLES: Record<string, string> = {
  emergency: 'bg-red-100 text-red-600 border-red-200',
  high:      'bg-orange-100 text-orange-600 border-orange-200',
  medium:    'bg-yellow-100 text-yellow-600 border-yellow-200',
  low:       'bg-green-100 text-green-600 border-green-200',
};

export default function DoctorAgenda() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);
  const [tab, setTab]                   = useState<'today' | 'upcoming' | 'past'>('today');

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleConfirm = async (id: number) => {
    try {
      await api.patch(`/appointments/${id}/confirm`);
      toast.success('Rendez-vous confirmé');
      fetchAppointments();
    } catch { toast.error('Erreur'); }
  };

  const handleComplete = async (id: number) => {
    try {
      await api.patch(`/appointments/${id}/complete`);
      toast.success('Rendez-vous terminé');
      fetchAppointments();
    } catch { toast.error('Erreur'); }
  };

  const handleCancel = async (id: number) => {
    if (!confirm('Annuler ce rendez-vous ?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success('Rendez-vous annulé');
      fetchAppointments();
    } catch { toast.error('Erreur'); }
  };

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayAppts    = appointments.filter((a) => a.scheduled_at?.startsWith(todayStr));
  const upcomingAppts = appointments.filter((a) => a.scheduled_at > todayStr + 'T99' && ['pending','confirmed'].includes(a.status));
  const pastAppts     = appointments.filter((a) => ['completed','cancelled_by_patient','cancelled_by_doctor','no_show'].includes(a.status));

  const tabs = [
    { key: 'today',    label: `Aujourd'hui (${todayAppts.length})` },
    { key: 'upcoming', label: `À venir (${upcomingAppts.length})` },
    { key: 'past',     label: `Historique (${pastAppts.length})` },
  ] as const;

  const displayed = tab === 'today' ? todayAppts : tab === 'upcoming' ? upcomingAppts : pastAppts;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-5">Mon Agenda</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium border transition ${
              tab === key
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-20">Chargement...</div>
      ) : displayed.length === 0 ? (
        <div className="text-center text-gray-400 py-20">Aucun rendez-vous</div>
      ) : (
        <div className="space-y-4">
          {displayed.map((appt) => (
            <div key={appt.id} className="bg-white rounded-xl border border-gray-100 p-5">

              {/* Patient info */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                    {appt.patient?.user?.name?.[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{appt.patient?.user?.name}</p>
                    <p className="text-xs text-gray-400">{appt.patient?.user?.phone}</p>
                  </div>
                </div>

                {/* Triage badge */}
                {appt.triage && (
                  <span className={`text-xs px-2 py-1 rounded-full border font-medium ${URGENCY_STYLES[appt.triage.urgency_level]}`}>
                    🩺 {appt.triage.urgency_level}
                  </span>
                )}
              </div>

              {/* Date & mode */}
              <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-3">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {format(new Date(appt.scheduled_at), 'dd MMM yyyy')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {format(new Date(appt.scheduled_at), 'HH:mm')}
                </span>
                <span className="capitalize text-xs bg-gray-100 px-2 py-0.5 rounded-full">
                  {appt.mode === 'online' ? '💻 En ligne' : '🏥 En cabinet'}
                </span>
              </div>

              {/* Triage details */}
              {appt.triage && (
                <div className="bg-gray-50 rounded-lg p-3 mb-3 text-sm">
                  <p className="font-medium text-gray-700 mb-1">Résultat triage</p>
                  <p className="text-gray-600">{appt.triage.recommendation}</p>
                  <div className="mt-1.5 bg-gray-200 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${
                        appt.triage.risk_score >= 81 ? 'bg-red-500' :
                        appt.triage.risk_score >= 61 ? 'bg-orange-400' :
                        appt.triage.risk_score >= 31 ? 'bg-yellow-400' : 'bg-green-400'
                      }`}
                      style={{ width: `${appt.triage.risk_score}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Score: {appt.triage.risk_score}/100</p>
                </div>
              )}

              {/* Patient notes */}
              {appt.notes && (
                <div className="bg-blue-50 rounded-lg px-3 py-2 mb-3 text-sm text-blue-700">
                  📝 {appt.notes}
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-2 flex-wrap">
                {appt.status === 'pending' && (
                  <button
                    onClick={() => handleConfirm(appt.id)}
                    className="flex items-center gap-1.5 text-sm bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Confirmer
                  </button>
                )}
                {appt.status === 'confirmed' && (
                  <button
                    onClick={() => handleComplete(appt.id)}
                    className="flex items-center gap-1.5 text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Terminer
                  </button>
                )}
                {['pending','confirmed'].includes(appt.status) && (
                  <button
                    onClick={() => handleCancel(appt.id)}
                    className="flex items-center gap-1.5 text-sm text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Annuler
                  </button>
                )}
                {appt.status === 'completed' && (
                  <span className="text-sm text-green-600 font-medium">✅ Terminé</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}