import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/biblioteca/AuthContext';
import AuthLayout from '@/componentes/AuthLayout';
import { Button } from '@/componentes/ui/button';
import { Input } from '@/componentes/ui/input';
import { Label } from '@/componentes/ui/label';
import { authApi } from '@/API/base44Client';

export default function Login() {
  const [needsSetup, setNeedsSetup] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { authApi.status().then((s) => setNeedsSetup(!!s.needsSetup)).catch(() => {}); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const data = needsSetup
        ? await authApi.setup({ full_name: fullName, email, password })
        : await authApi.login({ email, password });
      login(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Não foi possível entrar.');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">{needsSetup ? 'Criar administrador' : 'Entrar'}</h2>
      <p className="text-sm text-slate-500 mb-6">{needsSetup ? 'Primeiro acesso: crie a conta de administrador do PERSEUS' : 'Acesse sua conta PERSEUS'}</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        {needsSetup && (
          <div>
            <Label>Nome completo</Label>
            <Input value={fullName} onChange={e => setFullName(e.target.value)} required />
          </div>
        )}
        <div>
          <Label>E-mail</Label>
          <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div>
          <Label>Senha</Label>
          <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Aguarde...' : needsSetup ? 'Criar e entrar' : 'Entrar'}</Button>
      </form>
    </AuthLayout>
  );
}
