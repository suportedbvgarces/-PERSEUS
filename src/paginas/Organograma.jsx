import React, { useState } from 'react';
import { Card, Badge } from '@/componentes/ui-kit';
import { Network, X, Users } from 'lucide-react';

const ORG = [
  { cargo: 'Administrador', funcao: 'Controle total do sistema', nivel: 1,
    responsabilidades: ['Gerenciar usuários e permissões', 'Configurar sistema', 'Acesso a logs e backup', 'Decisões estratégicas'],
    kpis: ['Disponibilidade do sistema', 'Segurança de dados'],
    checklist: ['Revisar logs diários', 'Backup semanal', 'Auditar permissões'],
    treinamentos: ['Administração DBV OS', 'Segurança da informação', 'LGPD'] },
  { cargo: 'CEO', funcao: 'Liderança e estratégia', nivel: 2,
    responsabilidades: ['Definir metas e estratégias', 'Aprovar investimentos', 'Relações com stakeholders', 'Decisões finais'],
    kpis: ['Faturamento', 'Crescimento', 'Margem de lucro'],
    checklist: ['Revisar dashboard diário', 'Reunião semanal com coordenadores', 'Análise mensal de resultados'],
    treinamentos: ['Liderança executiva', 'Gestão financeira avançada', 'IA empresarial'] },
  { cargo: 'Coordenador', funcao: 'Gestão operacional de equipe', nivel: 3,
    responsabilidades: ['Coordenar equipe', 'Cumprir metas do setor', 'Relatar ao CEO', 'Processos internos'],
    kpis: ['Produtividade da equipe', 'Metas atingidas', 'SLA de processos'],
    checklist: ['Reunião diária com equipe', 'Acompanhar KPIs', 'Feedback semanal'],
    treinamentos: ['Gestão de equipe', 'Processos operacionais', 'Ferramentas DBV OS'] },
  { cargo: 'Funcionário', funcao: 'Execução de tarefas operacionais', nivel: 4,
    responsabilidades: ['Executar tarefas atribuídas', 'Registrar atividades', 'Cumprir prazos', 'Manter qualidade'],
    kpis: ['Tarefas concluídas', 'Qualidade', 'Pontualidade'],
    checklist: ['Checklist diário do setor', 'Registro de atividades', 'Comunicação com coordenação'],
    treinamentos: ['Onboarding DBV OS', 'Procedimentos do setor', 'Segurança no trabalho'] },
  { cargo: 'Visitante', funcao: 'Acesso restrito e visualização', nivel: 5,
    responsabilidades: ['Visualizar dados permitidos', 'Consulta limitada'], kpis: [],
    checklist: ['Solicitar acesso quando necessário'], treinamentos: ['Introdução ao DBV OS'] },
];

const colors = ['from-red-500 to-red-600', 'from-purple-500 to-purple-600', 'from-blue-500 to-blue-600', 'from-emerald-500 to-emerald-600', 'from-slate-400 to-slate-500'];

export default function Organograma() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-6"><h1 className="text-2xl font-bold">Organograma</h1><p className="text-sm text-slate-500 mt-0.5">Estrutura hierárquica — clique para detalhes</p></div>

      <div className="flex flex-col items-center gap-2 mb-8">
        {ORG.map((node, idx) => (
          <React.Fragment key={node.cargo}>
            <button onClick={() => setSelected(node)} className="group w-full max-w-xs">
              <div className={'bg-gradient-to-br ' + colors[idx] + ' rounded-xl px-6 py-4 text-white shadow-lg hover:shadow-xl transition-all hover:scale-[1.02]'}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center"><Network className="w-5 h-5" /></div>
                  <div className="text-left"><p className="font-bold">{node.cargo}</p><p className="text-xs text-white/80">{node.funcao}</p></div>
                </div>
              </div>
            </button>
            {idx < ORG.length - 1 && <div className="w-0.5 h-6 bg-slate-300" />}
          </React.Fragment>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
              <div className="flex items-center gap-3"><Users className="w-5 h-5 text-slate-400" /><h2 className="font-bold text-lg">{selected.cargo}</h2></div>
              <button onClick={() => setSelected(null)} className="h-8 w-8 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-5">
              <div><h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">Função</h3><p className="text-slate-700">{selected.funcao}</p></div>
              <div><h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">Responsabilidades</h3><ul className="space-y-1">{selected.responsabilidades.map((r, i) => <li key={i} className="text-sm text-slate-700">• {r}</li>)}</ul></div>
              <div><h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">KPIs</h3><div className="flex flex-wrap gap-2">{selected.kpis.length === 0 ? <p className="text-slate-400">—</p> : selected.kpis.map((k, i) => <Badge key={i} variant="info">{k}</Badge>)}</div></div>
              <div><h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">Checklist</h3><ul className="space-y-1">{selected.checklist.map((c, i) => <li key={i} className="text-sm text-slate-700">✓ {c}</li>)}</ul></div>
              <div><h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">Treinamentos</h3><div className="flex flex-wrap gap-2">{selected.treinamentos.map((t, i) => <Badge key={i} variant="purple">{t}</Badge>)}</div></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}