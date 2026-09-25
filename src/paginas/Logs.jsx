import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge, formatDate } from '@/componentes/ui-kit';
import { ScrollText, Loader2 } from 'lucide-react';

const tipoVariant = { criacao: 'success', edicao: 'info', exclusao: 'danger', acesso: 'default', sistema: 'purple' };

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('todos');

  useEffect(() => {
    (async () => {
      try { setLogs(await base44.entities.ActivityLog.list('-created_date', 200)); }
      catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const filtered = filter === 'todos' ? logs : logs.filter(l => l.tipo === filter);

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Logs</h1><p className="text-sm text-slate-500 mt-0.5">Histórico de alterações e auditoria</p></div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="border rounded-md px-3 py-2 text-sm bg-white">
          <option value="todos">Todos</option>
          <option value="criacao">Criações</option>
          <option value="edicao">Edições</option>
          <option value="exclusao">Exclusões</option>
          <option value="acesso">Acessos</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        {loading ? <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" /></div> : filtered.length === 0 ? (
          <div className="text-center py-16"><ScrollText className="w-12 h-12 text-slate-300 mx-auto mb-3" /><p className="text-slate-500">Nenhum log encontrado</p></div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {filtered.map(log => (
              <div key={log.id} className="flex items-start gap-3 px-5 py-3 hover:bg-slate-50/60">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0"><ScrollText className="w-4 h-4 text-slate-400" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800">{log.acao}</p>
                  <p className="text-xs text-slate-400">Módulo: {log.modulo} • Usuário: {log.usuario} • {formatDate(log.created_date)}</p>
                </div>
                <Badge variant={tipoVariant[log.tipo] || 'default'}>{log.tipo}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}