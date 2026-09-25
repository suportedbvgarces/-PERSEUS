import React, { useState } from 'react';
import EntityTable from '@/componentes/EntityTable';
import FormModal from '@/componentes/FormModal';
import { Badge, formatDate } from '@/componentes/ui-kit';

const TIPOS = ['contrato_social', 'acordo_socios', 'lgpd', 'politica_interna', 'termos', 'contrato', 'assinatura'];
const statusVariant = { rascunho: 'default', ativo: 'success', expirado: 'danger', cancelado: 'danger' };

function ContractForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    titulo: item?.titulo || '', tipo: item?.tipo || 'contrato',
    parte_envolvida: item?.parte_envolvida || '', conteudo: item?.conteudo || '',
    responsavel: item?.responsavel || '', data_assinatura: item?.data_assinatura || '',
    validade: item?.validade || '', status: item?.status || 'rascunho',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <FormModal title={item ? 'Editar documento jurídico' : 'Novo documento jurídico'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <div><label className="block text-sm font-medium mb-1">Título *</label><input value={form.titulo} onChange={e => set('titulo', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Tipo</label>
            <select value={form.tipo} onChange={e => set('tipo', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-medium mb-1">Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              <option value="rascunho">Rascunho</option>
              <option value="ativo">Ativo</option>
              <option value="expirado">Expirado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
        </div>
        <div><label className="block text-sm font-medium mb-1">Parte envolvida</label><input value={form.parte_envolvida} onChange={e => set('parte_envolvida', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">Conteúdo</label><textarea rows={4} value={form.conteudo} onChange={e => set('conteudo', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Assinatura</label><input type="date" value={form.data_assinatura} onChange={e => set('data_assinatura', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Validade</label><input type="date" value={form.validade} onChange={e => set('validade', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div><label className="block text-sm font-medium mb-1">Responsável</label><input value={form.responsavel} onChange={e => set('responsavel', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Juridico() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <EntityTable
        entityName="Contract"
        title="Jurídico"
        subtitle="Contratos, políticas, LGPD e documentos legais"
        searchFields={['titulo', 'tipo', 'parte_envolvida']}
        columns={[
          { key: 'titulo', label: 'Documento', render: (v, i) => <div><p className="font-medium">{v}</p><p className="text-xs text-slate-400">{i.tipo}</p></div> },
          { key: 'parte_envolvida', label: 'Parte' },
          { key: 'data_assinatura', label: 'Assinatura', render: formatDate },
          { key: 'validade', label: 'Validade', render: formatDate },
          { key: 'status', label: 'Status', render: v => <Badge variant={statusVariant[v] || 'default'}>{v}</Badge> },
        ]}
        renderForm={props => <ContractForm {...props} />}
      />
    </div>
  );
}