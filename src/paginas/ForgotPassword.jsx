import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '@/componentes/AuthLayout';
import { Button } from '@/componentes/ui/button';
import { Input } from '@/componentes/ui/input';
import { Label } from '@/componentes/ui/label';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Recuperar senha</h2>
      <p className="text-sm text-slate-500 mb-6">Enviaremos um link para redefinir sua senha</p>
      {sent ? (
        <div className="text-center py-4">
          <p className="text-sm text-emerald-600 mb-4">Link enviado para {email}</p>
          <Link to="/login" className="text-sm text-blue-600 hover:underline">Voltar ao login</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>E-mail</Label>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full">Enviar link</Button>
          <Link to="/login" className="block text-center text-sm text-slate-500 hover:text-slate-700 mt-4">Voltar ao login</Link>
        </form>
      )}
    </AuthLayout>
  );
}