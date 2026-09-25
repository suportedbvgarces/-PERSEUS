import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge } from '@/componentes/ui-kit';
import { Loader2 } from 'lucide-react';

const roleVariant = { administrador: 'danger', ceo: 'purple', coordenador: 'info', funcionario: 'default', financeiro: 'success', marketing: 'warning', estoque: 'info', visitante: 'default' };

export default function Usuarios() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { setUsers(await base44.entities.User.list('-created_date', 200)); }
      catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const getInitials = (n) => (n || '?').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6"><h1 className="text-2xl font-bold">Usuários</h1><p className="text-sm text-slate-500 mt-0.5">Gestão de usuários, cargos e permissões</p></div>

      <Card className="overflow-hidden">
        {loading ? <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-slate-50"><th className="text-left font-semibold px-5 py-3">Usuário</th><th className="text-left font-semibold px-4 py-3">Cargo</th><th className="text-left font-semibold px-4 py-3">Status</th><th className="text-left font-semibold px-5 py-3">Cadastro</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 text-cyan-400 flex items-center justify-center text-xs font-semibold">{getInitials(u.full_name)}</div>
                        <div><p className="font-medium">{u.full_name}</p><p className="text-xs text-slate-400">{u.email}</p></div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Badge variant={roleVariant[u.role] || 'default'}>{u.role}</Badge></td>
                    <td className="px-4 py-3"><Badge variant="success">Ativo</Badge></td>
                    <td className="px-5 py-3 text-slate-500">{new Date(u.created_date).toLocaleDateString('pt-BR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}