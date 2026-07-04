import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore";
import api from "../../libs/axios";
import { LogOut } from "lucide-react";

export default function  AdminDashboard() {
  const { logout } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
 
  useEffect(() => {
    api.get('/admin/stats').then(({ data }) => setStats(data));
  }, []);
 
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>
          <button onClick={logout} className="text-gray-400 hover:text-red-500 transition">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
 
        {stats && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Utilisateurs',      value: stats.total_users,        color: 'text-blue-600' },
              { label: 'Médecins',           value: stats.total_doctors,       color: 'text-purple-600' },
              { label: 'Total RDV',          value: stats.total_appointments,  color: 'text-gray-700' },
              { label: "RDV aujourd'hui",    value: stats.appointments_today,  color: 'text-green-600' },
              { label: 'RDV terminés',       value: stats.completed,           color: 'text-teal-600' },
              { label: 'Avis à modérer',     value: stats.pending_reviews,     color: 'text-yellow-600' },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-5">
                <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}