import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge, PageHeader, EmptyState, formatDate } from '@/componentes/ui-kit';
import { Calendar as CalIcon, Clock, Plus, Loader2, Filter } from 'lucide-react';

export default function Agenda() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await base44.entities.ActivityLog.list('-created_date', 100);
        setLogs(data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center py-32"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <PageHeader title="Agenda" subtitle="Compromissos e atividades recentes" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-500 flex items-center justify-center">
            <CalIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Hoje</p>
            <p className="text-2xl font-bold">{new Date().toLocaleDateString('pt-BR')}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-500 flex items-center justify-center">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Atividades</p>
            <p className="text-2xl font-bold">{logs.length}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-500 flex items-center justify-center">
            <Filter className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Filtro</p>
            <p className="text-sm font-medium">Todas</p>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b flex items-center gap-2">
          <CalIcon className="w-4 h-4 text-slate-400" />
          <h3 className="font-semibold">Atividades recentes</h3>
        </div>
        {logs.length === 0 ? (
          <EmptyState icon={CalIcon} title="Nenhuma atividade registrada" description="As ações do sistema aparecerão aqui." />
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.map(log => (
              <div key={log.id} className="flex items-start gap-3 px-5 py-3 hover:bg-slate-50/60">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800">{log.acao}</p>
                  <p className="text-xs text-slate-400">Módulo: {log.modulo} • {formatDate(log.created_date)}</p>
                </div>
                <Badge variant={log.tipo === 'criacao' ? 'success' : log.tipo === 'exclusao' ? 'danger' : 'info'}>{log.tipo}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}