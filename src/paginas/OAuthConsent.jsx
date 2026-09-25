import React from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '@/componentes/AuthLayout';
import { Button } from '@/componentes/ui/button';

export default function OAuthConsent() {
  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Autorizar acesso</h2>
      <p className="text-sm text-slate-500 mb-6">Um aplicativo externo quer acessar sua conta PERSEUS</p>
      <div className="space-y-4">
        <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
          Permissões solicitadas:
          <ul className="list-disc list-inside mt-2">
            <li>Ler seus dados</li>
            <li>Enviar notificações</li>
          </ul>
        </div>
        <div className="flex gap-2">
          <Link to="/" className="flex-1"><Button className="w-full">Autorizar</Button></Link>
          <Link to="/" className="flex-1"><Button variant="outline" className="w-full">Cancelar</Button></Link>
        </div>
      </div>
    </AuthLayout>
  );
}