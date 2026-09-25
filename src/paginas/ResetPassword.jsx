import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '@/componentes/AuthLayout';
import { Button } from '@/componentes/ui/button';
import { Input } from '@/componentes/ui/input';
import { Label } from '@/componentes/ui/label';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirm) return;
    setDone(true);
    setTimeout(() => navigate('/login'), 1500);
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Nova senha</h2>
      <p className="text-sm text-slate-500 mb-6">Defina sua nova senha</p>
      {done ? (
        <p className="text-sm text-emerald-600 text-center py-4">Senha alterada! Redirecionando...</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Nova senha</Label>
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <div>
            <Label>Confirmar senha</Label>
            <Input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full">Alterar senha</Button>
          <Link to="/login" className="block text-center text-sm text-slate-500 hover:text-slate-700 mt-4">Voltar ao login</Link>
        </form>
      )}
    </AuthLayout>
  );
}