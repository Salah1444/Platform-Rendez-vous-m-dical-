// src/pages/NotFound.tsx
import { Link } from 'react-router-dom';
import { Stethoscope } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Stethoscope className="w-10 h-10 text-blue-300" />
        </div>
        <h1 className="text-6xl font-extrabold text-gray-200 mb-2">404</h1>
        <h2 className="text-xl font-bold text-gray-700 mb-2">Page introuvable</h2>
        <p className="text-gray-400 mb-6">La page que vous cherchez n'existe pas.</p>
        <Link
          to="/doctors"
          className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition"
        >
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}