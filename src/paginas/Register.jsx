import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '@/componentes/AuthLayout';
import { Button } from '@/componentes/ui/button';
import { Input } from '@/componentes/ui/input';
import { Label } from '@/componentes/ui/label';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const navigate = useNavigate();
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/login');
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Criar conta</h2>
      <p className="text-sm text-slate-500 mb-6">Cadastre-se no PERSEUS</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>Nome completo</Label>
          <Input value={form.name} onChange={e => set('name', e.target.value)} required />
        </div>
        <div>
          <Label>E-mail</Label>
          <Input type="email" value={form.email} onChange={e => set('email', e.target.value)} required />
        </div>
        <div>
          <Label>Senha</Label>
          <Input type="password" value={form.password} onChange={e => set('password', e.target.value)} required />
        </div>
        <Button type="submit" className="w-full">Criar conta</Button>
        <p className="text-sm text-center text-slate-500 mt-4">
          Já tem conta? <Link to="/login" className="text-blue-600 hover:underline">Entrar</Link>
        </p>
      </form>
    </AuthLayout>
  );
}