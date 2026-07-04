// src/pages/booking/BookingPage.tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../libs/axios';
import toast from 'react-hot-toast';
import { format, addDays } from 'date-fns';

export default function BookingPage() {
  const { doctorId } = useParams();
  const navigate     = useNavigate();
  const [doctor, setDoctor]     = useState<any>(null);
  const [slots, setSlots]       = useState<any[]>([]);
  const [selectedDate, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedTime, setTime] = useState('');
  const [mode, setMode]         = useState<'in_person' | 'online'>('in_person');
  const [notes, setNotes]       = useState('');
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    api.get(`/doctors/${doctorId}`).then(({ data }) => setDoctor(data.doctor));
  }, [doctorId]);

  useEffect(() => {
    if (selectedDate) {
      api.get(`/doctors/${doctorId}/slots`, { params: { date: selectedDate } })
        .then(({ data }) => setSlots(data.slots))
        .catch(() => setSlots([]));
    }
  }, [selectedDate, doctorId]);

  const handleBook = async () => {
    if (!selectedTime) return toast.error('Please select a time slot');
    setLoading(true);
    try {
      await api.post('/appointments', {
        doctor_id:    parseInt(doctorId!),
        scheduled_at: `${selectedDate} ${selectedTime}:00`,
        mode,
        notes,
      });
      toast.success('Appointment booked!');
      navigate('/appointments');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  // Generate next 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i);
    return { value: format(d, 'yyyy-MM-dd'), label: format(d, 'EEE dd') };
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-lg mx-auto">

        <h2 className="text-xl font-bold text-gray-800 mb-1">Prendre un rendez-vous</h2>
        {doctor && (
          <p className="text-gray-500 mb-6">Dr. {doctor.user?.name} — {doctor.specialties?.[0]?.name}</p>
        )}

        {/* Date picker */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
          <h3 className="font-medium text-gray-700 mb-3">Choisir une date</h3>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {days.map((d) => (
              <button
                key={d.value}
                onClick={() => { setDate(d.value); setTime(''); }}
                className={`flex-shrink-0 px-3 py-2 rounded-lg text-sm font-medium border transition ${
                  selectedDate === d.value
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Time slots */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
          <h3 className="font-medium text-gray-700 mb-3">Choisir un créneau</h3>
          {slots.length === 0 ? (
            <p className="text-sm text-gray-400">Aucun créneau disponible ce jour</p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.time}
                  disabled={!slot.available}
                  onClick={() => setTime(slot.time)}
                  className={`py-2 rounded-lg text-sm font-medium border transition ${
                    !slot.available
                      ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed'
                      : selectedTime === slot.time
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Mode */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
          <h3 className="font-medium text-gray-700 mb-3">Mode de consultation</h3>
          <div className="flex gap-2">
            {(['in_person', 'online'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border transition ${
                  mode === m
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}
              >
                {m === 'in_person' ? '🏥 En cabinet' : '💻 En ligne'}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
          <h3 className="font-medium text-gray-700 mb-3">Notes (optionnel)</h3>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Décrivez brièvement votre motif de consultation..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <button
          onClick={handleBook}
          disabled={loading || !selectedTime}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? 'Réservation...' : 'Confirmer le rendez-vous'}
        </button>
      </div>
    </div>
  );
}