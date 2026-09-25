import React from 'react';
import { Link } from 'react-router-dom';

export default function PageNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-slate-300">404</h1>
        <p className="text-xl text-slate-600 mt-4">Página não encontrada</p>
        <Link to="/" className="mt-6 inline-block px-6 py-2 bg-slate-900 text-white rounded-lg">Voltar ao início</Link>
      </div>
    </div>
  );
}