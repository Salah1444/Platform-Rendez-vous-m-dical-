// src/pages/doctors/DoctorsPage.tsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../libs/axios';
import { Star, MapPin, Clock, Search } from 'lucide-react';

export default function DoctorsPage() {
  const [doctors, setDoctors]   = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [city, setCity]         = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/doctors', { params: { city } });
      setDoctors(data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, [city]);

  const filtered = doctors.filter((d) =>
    d.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.specialties?.some((s: any) => s.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-blue-600 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-2">Trouvez votre médecin</h1>
          <p className="text-blue-100">Prenez rendez-vous en ligne, rapidement</p>

          {/* Search bar */}
          <div className="mt-6 flex gap-2 max-w-xl mx-auto">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Spécialité ou nom du médecin..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg text-gray-800 focus:outline-none"
              />
            </div>
            <input
              type="text"
              placeholder="Ville..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="px-4 py-2.5 rounded-lg text-gray-800 focus:outline-none w-32"
            />
          </div>
        </div>
      </div>

      {/* Doctors grid */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center text-gray-400 py-20">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-gray-400 py-20">Aucun médecin trouvé</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((doctor) => (
              <div key={doctor.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition">

                <div className="flex gap-4">
                  <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl flex-shrink-0">
                    {doctor.user?.name?.[0] ?? 'D'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">Dr. {doctor.user?.name}</h3>
                    <p className="text-sm text-blue-600">
                      {doctor.specialties?.map((s: any) => s.name).join(', ') || 'Généraliste'}
                    </p>

                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                        {doctor.rating_avg?.toFixed(1) || '—'} ({doctor.rating_count})
                      </span>
                      {doctor.clinic && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {doctor.clinic.city}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {doctor.consultation_fee} MAD
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Link
                    to={`/doctors/${doctor.id}`}
                    className="flex-1 text-center text-sm border border-blue-200 text-blue-600 py-2 rounded-lg hover:bg-blue-50 transition"
                  >
                    Voir profil
                  </Link>
                  <Link
                    to={`/book/${doctor.id}`}
                    className="flex-1 text-center text-sm bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Prendre RDV
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}