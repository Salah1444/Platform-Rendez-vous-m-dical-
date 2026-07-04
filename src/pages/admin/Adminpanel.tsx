// src/pages/admin/AdminPanel.tsx
import { useEffect, useState } from 'react';
import api from '../../libs/axios';
import toast from 'react-hot-toast';
import { Users, Stethoscope, Star, CheckCircle, XCircle, Trash2 } from 'lucide-react';

type TabKey = 'stats' | 'users' | 'doctors' | 'reviews';

export default function AdminPanel() {
  const [tab, setTab]       = useState<TabKey>('stats');
  const [stats, setStats]   = useState<any>(null);
  const [users, setUsers]   = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/stats').then(({ data }) => setStats(data));
  }, []);

  useEffect(() => {
    if (tab === 'users')   api.get('/admin/users').then(({ data }) => setUsers(data.data ?? []));
    if (tab === 'doctors') api.get('/admin/users', { params: { role: 'doctor' } }).then(({ data }) => setDoctors(data.data ?? []));
    if (tab === 'reviews') api.get('/admin/reviews').then(({ data }) => setReviews(data.data ?? []));
  }, [tab]);

  const verifyDoctor = async (id: number) => {
    try {
      await api.patch(`/admin/doctors/${id}/verify`);
      toast.success('Médecin vérifié !');
      setDoctors((prev) => prev.map((u) => u.doctor?.id === id ? { ...u, doctor: { ...u.doctor, is_verified: true } } : u));
    } catch { toast.error('Erreur'); }
  };

  const publishReview = async (id: number) => {
    try {
      await api.patch(`/admin/reviews/${id}/publish`);
      toast.success('Avis publié !');
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch { toast.error('Erreur'); }
  };

  const deleteReview = async (id: number) => {
    if (!confirm('Supprimer cet avis ?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      toast.success('Avis supprimé');
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch { toast.error('Erreur'); }
  };

  const deleteUser = async (id: number) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('Utilisateur supprimé');
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch { toast.error('Erreur'); }
  };

  const tabs: { key: TabKey; label: string; icon: any }[] = [
    { key: 'stats',   label: 'Statistiques', icon: CheckCircle },
    { key: 'users',   label: 'Utilisateurs', icon: Users },
    { key: 'doctors', label: 'Médecins',     icon: Stethoscope },
    { key: 'reviews', label: 'Avis',         icon: Star },
  ];

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-6">Panneau d'administration</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition ${
              tab === key
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ── STATS ───────────────────────────────────── */}
      {tab === 'stats' && stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'Utilisateurs',       value: stats.total_users,        color: 'text-blue-600',   bg: 'bg-blue-50' },
            { label: 'Médecins',           value: stats.total_doctors,      color: 'text-purple-600', bg: 'bg-purple-50' },
            { label: 'Total RDV',          value: stats.total_appointments, color: 'text-gray-700',   bg: 'bg-gray-50' },
            { label: "RDV aujourd'hui",    value: stats.appointments_today, color: 'text-green-600',  bg: 'bg-green-50' },
            { label: 'RDV terminés',       value: stats.completed,          color: 'text-teal-600',   bg: 'bg-teal-50' },
            { label: 'Avis à modérer',     value: stats.pending_reviews,    color: 'text-yellow-600', bg: 'bg-yellow-50' },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-xl p-5`}>
              <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-sm text-gray-600 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── USERS ───────────────────────────────────── */}
      {tab === 'users' && (
        <div>
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
          />
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Nom</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Email</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Rôle</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Statut</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{u.name}</td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        u.role === 'admin'   ? 'bg-purple-100 text-purple-600' :
                        u.role === 'doctor'  ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        u.is_verified ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
                      }`}>
                        {u.is_verified ? 'Vérifié' : 'En attente'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deleteUser(u.id)}
                        className="text-gray-300 hover:text-red-500 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <p className="text-center text-gray-400 py-8">Aucun utilisateur trouvé</p>
            )}
          </div>
        </div>
      )}

      {/* ── DOCTORS ─────────────────────────────────── */}
      {tab === 'doctors' && (
        <div className="space-y-3">
          {doctors.length === 0 && (
            <p className="text-center text-gray-400 py-8">Aucun médecin</p>
          )}
          {doctors.map((u) => (
            <div key={u.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-800">{u.name}</p>
                <p className="text-sm text-gray-500">{u.email}</p>
                {u.doctor && (
                  <p className="text-xs text-gray-400 mt-0.5">Licence: {u.doctor.license_number}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                {u.doctor?.is_verified ? (
                  <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">✅ Vérifié</span>
                ) : (
                  <button
                    onClick={() => verifyDoctor(u.doctor?.id)}
                    className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition"
                  >
                    Vérifier
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── REVIEWS ─────────────────────────────────── */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 && (
            <p className="text-center text-gray-400 py-8">Aucun avis en attente</p>
          )}
          {reviews.map((r) => (
            <div key={r.id} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-medium text-gray-800">{r.patient?.user?.name ?? 'Patient'}</p>
                  <p className="text-sm text-gray-500">→ Dr. {r.doctor?.user?.name}</p>
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                  ))}
                </div>
              </div>
              {r.comment && <p className="text-sm text-gray-600 mb-3">{r.comment}</p>}
              <div className="flex gap-2">
                <button
                  onClick={() => publishReview(r.id)}
                  className="flex items-center gap-1.5 text-sm bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition"
                >
                  <CheckCircle className="w-3.5 h-3.5" /> Publier
                </button>
                <button
                  onClick={() => deleteReview(r.id)}
                  className="flex items-center gap-1.5 text-sm text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
                >
                  <XCircle className="w-3.5 h-3.5" /> Rejeter
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}