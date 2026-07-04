
import { useEffect, useState } from 'react';
import api from '../../libs/axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';
import { User, Heart, Shield } from 'lucide-react';

const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const INSURANCE   = [
  { value: 'cnops',   label: 'CNOPS' },
  { value: 'cnss',    label: 'CNSS' },
  { value: 'ramed',   label: 'RAMED' },
  { value: 'private', label: 'Assurance privée' },
  { value: 'none',    label: 'Aucune' },
];

export default function PatientProfile() {
  const { user, fetchMe } = useAuthStore();
  const [loading, setLoading]   = useState(false);
  const [form, setForm] = useState({
    name:                '',
    date_of_birth:       '',
    gender:              '',
    blood_type:          '',
    allergies:           '',
    chronic_conditions:  '',
    insurance_provider:  'none',
    insurance_number:    '',
    cin:                 '',
  });

  useEffect(() => {
    api.get('/patient/profile').then(({ data }) => {
      const p = data.patient;
      setForm({
        name:               user?.name ?? '',
        date_of_birth:      p.date_of_birth ?? '',
        gender:             p.gender ?? '',
        blood_type:         p.blood_type ?? '',
        allergies:          p.allergies ?? '',
        chronic_conditions: p.chronic_conditions ?? '',
        insurance_provider: p.insurance_provider ?? 'none',
        insurance_number:   p.insurance_number ?? '',
        cin:                p.cin ?? '',
      });
    });
  }, []);

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/patient/profile', form);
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
      <h1 className="text-xl font-bold text-gray-800 mb-6">Mon profil</h1>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Personal info */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-blue-500" />
            <h2 className="font-semibold text-gray-700">Informations personnelles</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Nom complet</label>
              <input
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">CIN</label>
              <input
                value={form.cin}
                onChange={(e) => set('cin', e.target.value)}
                placeholder="AB123456"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Date de naissance</label>
              <input
                type="date"
                value={form.date_of_birth}
                onChange={(e) => set('date_of_birth', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Genre</label>
              <select
                value={form.gender}
                onChange={(e) => set('gender', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sélectionner</option>
                <option value="male">Homme</option>
                <option value="female">Femme</option>
                <option value="other">Autre</option>
              </select>
            </div>
          </div>
        </div>

        {/* Medical info */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-4 h-4 text-red-500" />
            <h2 className="font-semibold text-gray-700">Informations médicales</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Groupe sanguin</label>
              <select
                value={form.blood_type}
                onChange={(e) => set('blood_type', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sélectionner</option>
                {BLOOD_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 mb-1 block">Allergies</label>
              <textarea
                rows={2}
                value={form.allergies}
                onChange={(e) => set('allergies', e.target.value)}
                placeholder="Pénicilline, arachides..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 mb-1 block">Maladies chroniques</label>
              <textarea
                rows={2}
                value={form.chronic_conditions}
                onChange={(e) => set('chronic_conditions', e.target.value)}
                placeholder="Diabète, hypertension..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Insurance */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-green-500" />
            <h2 className="font-semibold text-gray-700">Assurance</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Couverture</label>
              <select
                value={form.insurance_provider}
                onChange={(e) => set('insurance_provider', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {INSURANCE.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
              </select>
            </div>
            {form.insurance_provider !== 'none' && (
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Numéro d'assuré</label>
                <input
                  value={form.insurance_number}
                  onChange={(e) => set('insurance_number', e.target.value)}
                  placeholder="N° CNSS / CNOPS..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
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