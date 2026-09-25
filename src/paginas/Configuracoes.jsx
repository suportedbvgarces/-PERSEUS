import React from 'react';
import { Card, PageHeader } from '@/componentes/ui-kit';
import { Building2, Users, Shield, Database, ScrollText, Plug } from 'lucide-react';

export default function Configuracoes() {
  const settings = [
    { icon: Building2, title: 'Empresa', description: 'Dados da PERSEUS, logo e identidade visual', action: 'Editar' },
    { icon: Users, title: 'Usuários e Permissões', description: 'Gerencie usuários, cargos e níveis de acesso', action: 'Gerenciar' },
    { icon: Shield, title: 'Segurança', description: 'Controle de acesso e proteção de dados', action: 'Ativo' },
    { icon: Plug, title: 'Integrações', description: 'Gateways de pagamento e serviços externos', action: 'Configurar' },
    { icon: Database, title: 'Backup', description: 'Backup automático dos dados', action: 'Automático' },
    { icon: ScrollText, title: 'Logs do sistema', description: 'Histórico de alterações e auditoria', action: 'Ver logs' },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <PageHeader title="Configurações" subtitle="Configurações gerais da PERSEUS" />
      <div className="grid grid-cols-1 gap-4">
        {settings.map((item, i) => {
          const Icon = item.icon;
          return (
            <Card key={i} className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center">
                  <Icon className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">{item.title}</h3>
                  <p className="text-sm text-slate-500">{item.description}</p>
                </div>
              </div>
              <button className="text-sm text-blue-500 hover:text-blue-700">{item.action}</button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}