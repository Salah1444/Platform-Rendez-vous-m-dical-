// src/pages/doctor/DoctorAvailability.tsx
import { useEffect, useState } from 'react';
import api from '../../libs/axios';
import toast from 'react-hot-toast';

const DAYS = [
  { key: 'monday',    label: 'Lundi' },
  { key: 'tuesday',   label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday',  label: 'Jeudi' },
  { key: 'friday',    label: 'Vendredi' },
  { key: 'saturday',  label: 'Samedi' },
  { key: 'sunday',    label: 'Dimanche' },
];

const DURATIONS = [15, 20, 30, 45, 60];

interface DaySlot {
  enabled:           boolean;
  start_time:        string;
  end_time:          string;
  slot_duration_min: number;
}

type Schedule = Record<string, DaySlot>;

const defaultSlot = (): DaySlot => ({
  enabled: false, start_time: '09:00', end_time: '17:00', slot_duration_min: 30,
});

export default function DoctorAvailability() {
  const [schedule, setSchedule] = useState<Schedule>(
    Object.fromEntries(DAYS.map((d) => [d.key, defaultSlot()]))
  );
  const [loading, setSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => {
      const avails = data.user?.doctor?.availabilities ?? [];
      if (avails.length > 0) {
        const updated = { ...Object.fromEntries(DAYS.map((d) => [d.key, defaultSlot()])) };
        avails.forEach((a: any) => {
          updated[a.day_of_week] = {
            enabled:           true,
            start_time:        a.start_time.slice(0, 5),
            end_time:          a.end_time.slice(0, 5),
            slot_duration_min: a.slot_duration_min,
          };
        });
        setSchedule(updated);
      }
    });
  }, []);

  const toggle = (day: string) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], enabled: !prev[day].enabled },
    }));
  };

  const update = (day: string, field: keyof DaySlot, value: any) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const availabilities = DAYS
      .filter((d) => schedule[d.key].enabled)
      .map((d) => ({ day_of_week: d.key, ...schedule[d.key], enabled: undefined }));

    try {
      await api.post('/doctor/availabilities', { availabilities });
      toast.success('Disponibilités enregistrées !');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-1">Mes disponibilités</h1>
      <p className="text-sm text-gray-500 mb-6">Définissez vos horaires de consultation par jour</p>

      <div className="space-y-3 mb-6">
        {DAYS.map(({ key, label }) => {
          const slot = schedule[key];
          return (
            <div key={key} className={`bg-white rounded-xl border p-4 transition ${
              slot.enabled ? 'border-blue-200' : 'border-gray-100'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className={`font-medium text-sm ${slot.enabled ? 'text-gray-800' : 'text-gray-400'}`}>
                  {label}
                </span>
                {/* Toggle */}
                <button
                  onClick={() => toggle(key)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    slot.enabled ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    slot.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {slot.enabled && (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Début</label>
                    <input
                      type="time"
                      value={slot.start_time}
                      onChange={(e) => update(key, 'start_time', e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Fin</label>
                    <input
                      type="time"
                      value={slot.end_time}
                      onChange={(e) => update(key, 'end_time', e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Durée slot</label>
                    <select
                      value={slot.slot_duration_min}
                      onChange={(e) => update(key, 'slot_duration_min', parseInt(e.target.value))}
                      className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {DURATIONS.map((d) => (
                        <option key={d} value={d}>{d} min</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
      >
        {loading ? 'Enregistrement...' : 'Enregistrer les disponibilités'}
      </button>
    </div>
  );
}