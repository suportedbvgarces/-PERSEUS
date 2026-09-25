import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/biblioteca/AuthContext';
import AuthLayout from '@/componentes/AuthLayout';
import { Button } from '@/componentes/ui/button';
import { Input } from '@/componentes/ui/input';
import { Label } from '@/componentes/ui/label';
import GoogleIcon from '@/componentes/GoogleIcon';

export default function Login() {
  const [email, setEmail] = useState('admin@perseus.com');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email === 'admin@perseus.com' && password === 'admin') {
      login({ full_name: 'Administrador PERSEUS', email, role: 'administrador' });
      navigate('/dashboard');
    } else {
      setError('Credenciais inválidas. Use admin@perseus.com / admin');
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Entrar</h2>
      <p className="text-sm text-slate-500 mb-6">Acesse sua conta PERSEUS</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>E-mail</Label>
          <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div>
          <Label>Senha</Label>
          <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <Button type="submit" className="w-full">Entrar</Button>
        <button type="button" className="w-full flex items-center justify-center gap-2 border rounded-lg py-2 text-sm hover:bg-slate-50">
          <GoogleIcon /> Entrar com Google
        </button>
        <p className="text-xs text-center text-slate-400 mt-4">Use admin@perseus.com / admin</p>
      </form>
    </AuthLayout>
  );
}