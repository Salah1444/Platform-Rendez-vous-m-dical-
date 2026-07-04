import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import api from '../../libs/axios';
import { Calendar, FileText, Search, LogOut } from 'lucide-react';
import { format } from 'date-fns';
 
export default function PatientDashboard() {
  const { user, logout } = useAuthStore();
  const [appointments, setAppointments] = useState<any[]>([]);
 
  useEffect(() => {
    api.get('/appointments').then(({ data }) => setAppointments(data.data?.slice(0, 3) ?? []));
  }, []);
 
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
 
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Bonjour, {user?.name} 👋</h1>
            <p className="text-sm text-gray-500">Votre espace santé</p>
          </div>
          <button onClick={logout} className="text-gray-400 hover:text-red-500 transition">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
 
        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Link to="/doctors" className="bg-blue-600 text-white rounded-xl p-4 text-center hover:bg-blue-700 transition">
            <Search className="w-6 h-6 mx-auto mb-1" />
            <p className="text-xs font-medium">Trouver médecin</p>
          </Link>
          <Link to="/appointments" className="bg-white border border-gray-100 text-gray-700 rounded-xl p-4 text-center hover:shadow-sm transition">
            <Calendar className="w-6 h-6 mx-auto mb-1 text-blue-500" />
            <p className="text-xs font-medium">Mes RDV</p>
          </Link>
          <Link to="/medical-records" className="bg-white border border-gray-100 text-gray-700 rounded-xl p-4 text-center hover:shadow-sm transition">
            <FileText className="w-6 h-6 mx-auto mb-1 text-green-500" />
            <p className="text-xs font-medium">Dossier médical</p>
          </Link>
        </div>
 
        {/* Upcoming appointments */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-800">Prochains rendez-vous</h2>
            <Link to="/appointments" className="text-sm text-blue-600 hover:underline">Voir tout</Link>
          </div>
          {appointments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Aucun rendez-vous à venir</p>
          ) : appointments.map((appt) => (
            <div key={appt.id} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
              <div>
                <p className="font-medium text-sm text-gray-800">Dr. {appt.doctor?.user?.name}</p>
                <p className="text-xs text-gray-500">{appt.doctor?.specialties?.[0]?.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-blue-600">
                  {format(new Date(appt.scheduled_at), 'dd MMM')}
                </p>
                <p className="text-xs text-gray-400">
                  {format(new Date(appt.scheduled_at), 'HH:mm')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}