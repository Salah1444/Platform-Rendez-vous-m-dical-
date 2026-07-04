import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import api from '../../libs/axios';
import {  LogOut } from 'lucide-react';
import { format } from 'date-fns';
export default function DoctorDashboard() {
  const { user, logout } = useAuthStore();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [stats, setStats] = useState({ today: 0, pending: 0, completed: 0 });
 
  useEffect(() => {
    api.get('/appointments').then(({ data }) => {
      const list = data.data ?? [];
      setAppointments(list.slice(0, 5));
      setStats({
        today:     list.filter((a: any) => a.scheduled_at?.startsWith(new Date().toISOString().slice(0, 10))).length,
        pending:   list.filter((a: any) => a.status === 'pending').length,
        completed: list.filter((a: any) => a.status === 'completed').length,
      });
    });
  }, []);
 
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
 
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Dr. {user?.name}</h1>
            <p className="text-sm text-gray-500">Tableau de bord médecin</p>
          </div>
          <button onClick={logout} className="text-gray-400 hover:text-red-500 transition">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
 
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Aujourd'hui", value: stats.today, color: 'text-blue-600' },
            { label: 'En attente',  value: stats.pending, color: 'text-yellow-600' },
            { label: 'Terminés',   value: stats.completed, color: 'text-green-600' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
 
        {/* Appointments */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Agenda du jour</h2>
          {appointments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Aucun rendez-vous</p>
          ) : appointments.map((appt) => (
            <div key={appt.id} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
              <div>
                <p className="font-medium text-sm">{appt.patient?.user?.name}</p>
                {appt.triage && (
                  <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                    appt.triage.urgency_level === 'emergency' ? 'bg-red-100 text-red-600' :
                    appt.triage.urgency_level === 'high'      ? 'bg-orange-100 text-orange-600' :
                    appt.triage.urgency_level === 'medium'    ? 'bg-yellow-100 text-yellow-600' :
                    'bg-green-100 text-green-600'
                  }`}>
                    {appt.triage.urgency_level}
                  </span>
                )}
              </div>
              <p className="text-sm text-blue-600 font-medium">
                {format(new Date(appt.scheduled_at), 'HH:mm')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
 