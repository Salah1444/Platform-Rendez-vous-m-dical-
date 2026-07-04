// src/pages/triage/TriagePage.tsx
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../libs/axios';
import toast from 'react-hot-toast';
import { AlertTriangle, CheckCircle, AlertCircle, XCircle } from 'lucide-react';

// ── Questions ─────────────────────────────────────────────
const QUESTIONS = [
  { id: 'chest_pain',            label: 'Douleur thoracique ou oppression dans la poitrine ?',     weight: 30 },
  { id: 'difficulty_breathing',  label: 'Difficulté à respirer ou essoufflement ?',                weight: 25 },
  { id: 'high_fever',            label: 'Fièvre élevée (> 39°C) ?',                               weight: 20 },
  { id: 'severe_headache',       label: 'Maux de tête sévères ou soudains ?',                      weight: 15 },
  { id: 'vomiting',              label: 'Vomissements répétés ou nausées intenses ?',              weight: 10 },
  { id: 'dizziness',             label: 'Vertiges ou perte d\'équilibre ?',                        weight: 10 },
  { id: 'fatigue',               label: 'Fatigue intense et inhabituelle ?',                       weight: 5  },
  { id: 'mild_pain',             label: 'Douleurs légères (corps, dos, articulations) ?',          weight: 5  },
];

// ── Urgency config ─────────────────────────────────────────
const URGENCY_CONFIG = {
  emergency: {
    label: 'URGENCE',
    color: 'text-red-600',
    bg:    'bg-red-50 border-red-200',
    icon:  XCircle,
    reco:  'Rendez-vous aux urgences immédiatement.',
  },
  high: {
    label: 'ÉLEVÉ',
    color: 'text-orange-600',
    bg:    'bg-orange-50 border-orange-200',
    icon:  AlertTriangle,
    reco:  'Consultez un médecin urgentement aujourd\'hui.',
  },
  medium: {
    label: 'MODÉRÉ',
    color: 'text-yellow-600',
    bg:    'bg-yellow-50 border-yellow-200',
    icon:  AlertCircle,
    reco:  'Prenez un rendez-vous dans les 48 heures.',
  },
  low: {
    label: 'FAIBLE',
    color: 'text-green-600',
    bg:    'bg-green-50 border-green-200',
    icon:  CheckCircle,
    reco:  'Une téléconsultation ou un RDV standard suffit.',
  },
};

export default function TriagePage() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  const [step, setStep]       = useState(0); // current question index
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [result, setResult]   = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const currentQ = QUESTIONS[step];
  const progress  = Math.round((step / QUESTIONS.length) * 100);

  // ── Answer a question ──────────────────────────────────
  const answer = (value: boolean) => {
    const newAnswers = { ...answers, [currentQ.id]: value };
    setAnswers(newAnswers);

    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      submitTriage(newAnswers);
    }
  };

  // ── Submit to API ──────────────────────────────────────
  const submitTriage = async (finalAnswers: Record<string, boolean>) => {
    setLoading(true);
    try {
      const { data } = await api.post('/triages', {
        appointment_id:  parseInt(appointmentId!),
        symptom_answers: finalAnswers,
      });
      setResult(data.triage);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors du triage');
    } finally {
      setLoading(false);
    }
  };

  // ── Result screen ──────────────────────────────────────
  if (result) {
    const config = URGENCY_CONFIG[result.urgency_level as keyof typeof URGENCY_CONFIG];
    const Icon   = config.icon;

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm w-full max-w-md p-8 text-center">

          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${config.bg} border mb-4`}>
            <Icon className={`w-8 h-8 ${config.color}`} />
          </div>

          <h2 className="text-lg font-bold text-gray-800 mb-1">Résultat du Triage</h2>
          <p className={`text-2xl font-extrabold mb-2 ${config.color}`}>{config.label}</p>

          <div className={`rounded-xl border px-4 py-3 mb-6 ${config.bg}`}>
            <p className="text-sm font-medium text-gray-700">{config.reco}</p>
          </div>

          <div className="text-left bg-gray-50 rounded-xl p-4 mb-6">
            <p className="text-xs text-gray-500 mb-2 font-medium">Détails</p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Score de risque</span>
              <span className="font-bold text-gray-800">{result.risk_score} / 100</span>
            </div>
            <div className="mt-2 bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  result.risk_score >= 81 ? 'bg-red-500' :
                  result.risk_score >= 61 ? 'bg-orange-400' :
                  result.risk_score >= 31 ? 'bg-yellow-400' : 'bg-green-400'
                }`}
                style={{ width: `${result.risk_score}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-gray-400 mb-6">
            ⚠️ Ce triage est indicatif. Il ne remplace pas l'avis d'un professionnel de santé.
          </p>

          <button
            onClick={() => navigate('/appointments')}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
          >
            Voir mes rendez-vous
          </button>
        </div>
      </div>
    );
  }

  // ── Loading screen ─────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Analyse en cours...</p>
        </div>
      </div>
    );
  }

  // ── Question screen ────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm w-full max-w-md p-8">

        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Question {step + 1} / {QUESTIONS.length}</span>
            <span>{progress}%</span>
          </div>
          <div className="bg-gray-100 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="mb-8">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-800 leading-snug">
            {currentQ.label}
          </h2>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => answer(false)}
            className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold hover:border-gray-300 hover:bg-gray-50 transition text-lg"
          >
            Non
          </button>
          <button
            onClick={() => answer(true)}
            className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition text-lg"
          >
            Oui
          </button>
        </div>

        {/* Back */}
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="w-full mt-3 text-sm text-gray-400 hover:text-gray-600 transition"
          >
            ← Question précédente
          </button>
        )}
      </div>
    </div>
  );
}