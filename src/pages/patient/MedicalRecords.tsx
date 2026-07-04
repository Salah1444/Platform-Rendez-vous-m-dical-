// src/pages/patient/MedicalRecords.tsx
import { useEffect, useState } from 'react';
import api from '../../libs/axios';
import { format } from 'date-fns';
import { FileText, Download, Stethoscope } from 'lucide-react';

export default function MedicalRecords() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    api.get('/patient/medical-records')
      .then(({ data }) => setRecords(data.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-1">Dossier médical</h1>
      <p className="text-sm text-gray-500 mb-6">Historique de vos consultations et prescriptions</p>

      {loading ? (
        <div className="text-center text-gray-400 py-20">Chargement...</div>
      ) : records.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">Aucun dossier médical pour l'instant</p>
          <p className="text-sm text-gray-300 mt-1">Vos comptes-rendus apparaîtront ici après vos consultations</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <div key={record.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">

              {/* Header */}
              <button
                onClick={() => setExpanded(expanded === record.id ? null : record.id)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                    <Stethoscope className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Dr. {record.doctor?.user?.name}</p>
                    <p className="text-xs text-gray-400">
                      {record.created_at
                        ? format(new Date(record.created_at), 'dd MMM yyyy')
                        : '—'}
                    </p>
                  </div>
                </div>
                <span className="text-gray-300 text-lg">{expanded === record.id ? '▲' : '▼'}</span>
              </button>

              {/* Expanded content */}
              {expanded === record.id && (
                <div className="border-t border-gray-50 p-4 space-y-3">

                  {record.diagnosis && (
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Diagnostic</p>
                      <p className="text-sm text-gray-700 bg-gray-50 rounded-lg px-3 py-2">{record.diagnosis}</p>
                    </div>
                  )}

                  {record.prescription && (
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Ordonnance</p>
                      <p className="text-sm text-gray-700 bg-blue-50 rounded-lg px-3 py-2 whitespace-pre-line">
                        {record.prescription}
                      </p>
                    </div>
                  )}

                  {record.file_path && (
                    <a
                      href={`http://localhost:8000/storage/${record.file_path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Télécharger le document
                    </a>
                  )}

                  {!record.diagnosis && !record.prescription && !record.file_path && (
                    <p className="text-sm text-gray-400 text-center py-2">Aucun détail disponible</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}