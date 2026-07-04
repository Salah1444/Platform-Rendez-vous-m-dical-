// src/pages/doctor/DoctorProfileEditor.tsx
import { useEffect, useState } from 'react';
import api from '../../libs/axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';
import { Stethoscope, Globe, CreditCard, FileText } from 'lucide-react';

const LANGUAGES = [
  { value: 'ar', label: 'العربية' },
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
];

export default function DoctorProfileEditor() {
  const { fetchMe } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [form, setForm] = useState({
    name:               '',
    bio:                '',
    consultation_fee:   '',
    consultation_mode:  'in_person',
    languages:          [] as string[],
    license_number:     '',
  });
  const [selectedSpecialties, setSelectedSpecialties] = useState<number[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/auth/me'),
      api.get('/specialties'),
    ]).then(([meRes, specRes]) => {
      const u = meRes.data.user;
      const d = u.doctor;
      setForm({
        name:              u.name ?? '',
        bio:               d?.bio ?? '',
        consultation_fee:  d?.consultation_fee ?? '',
        consultation_mode: d?.consultation_mode ?? 'in_person',
        languages:         d?.languages ?? [],
        license_number:    d?.license_number ?? '',
      });
      setSelectedSpecialties(d?.specialties?.map((s: any) => s.id) ?? []);
      setSpecialties(specRes.data.data ?? specRes.data ?? []);
    });
  }, []);

  const toggleLanguage = (val: string) => {
    setForm((prev) => ({
      ...prev,
      languages: prev.languages.includes(val)
        ? prev.languages.filter((l) => l !== val)
        : [...prev.languages, val],
    }));
  };

  const toggleSpecialty = (id: number) => {
    setSelectedSpecialties((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/doctor/profile', {
        ...form,
        specialty_ids: selectedSpecialties,
      });
      await fetchMe();
      toast.success('Profil mis à jour !');
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors) Object.values(errors).flat().forEach((m: any) => toast.error(m));
      else toast.error('Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-6">Mon profil médecin</h1>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Identity */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Stethoscope className="w-4 h-4 text-blue-500" />
            <h2 className="font-semibold text-gray-700">Identité professionnelle</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Nom complet</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">N° de licence</label>
              <input
                value={form.license_number}
                onChange={(e) => setForm({ ...form, license_number: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 mb-1 block">Bio / Présentation</label>
              <textarea
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Décrivez votre expérience, spécialisation..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Consultation */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-4 h-4 text-green-500" />
            <h2 className="font-semibold text-gray-700">Consultation</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Tarif (MAD)</label>
              <input
                type="number"
                value={form.consultation_fee}
                onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })}
                placeholder="150"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Mode</label>
              <select
                value={form.consultation_mode}
                onChange={(e) => setForm({ ...form, consultation_mode: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="in_person">🏥 En cabinet uniquement</option>
                <option value="online">💻 En ligne uniquement</option>
                <option value="both">🏥💻 Les deux</option>
              </select>
            </div>
          </div>
        </div>

        {/* Specialties */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-purple-500" />
            <h2 className="font-semibold text-gray-700">Spécialités</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {specialties.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSpecialty(s.id)}
                className={`px-3 py-1.5 rounded-full text-sm border transition ${
                  selectedSpecialties.includes(s.id)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}
              >
                {s.name_fr || s.name}
              </button>
            ))}
          </div>
        </div>

        {/* Languages */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-orange-500" />
            <h2 className="font-semibold text-gray-700">Langues parlées</h2>
          </div>
          <div className="flex gap-2 flex-wrap">
            {LANGUAGES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => toggleLanguage(value)}
                className={`px-4 py-2 rounded-full text-sm border transition ${
                  form.languages.includes(value)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? 'Enregistrement...' : 'Sauvegarder le profil'}
        </button>
      </form>
    </div>
  );
}