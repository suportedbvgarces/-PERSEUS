import React, { useState } from 'react';
import EntityTable from '@/componentes/EntityTable';
import FormModal from '@/componentes/FormModal';
import { Badge } from '@/componentes/ui-kit';

const STATUS_OPTIONS = [
  { value: 'lead', label: 'Lead' },
  { value: 'prospecto', label: 'Prospecto' },
  { value: 'cliente', label: 'Cliente' },
  { value: 'recorrente', label: 'Recorrente' },
  { value: 'inativo', label: 'Inativo' },
];

const statusVariant = { lead: 'default', prospecto: 'info', cliente: 'success', recorrente: 'purple', inativo: 'danger' };

function ClientForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    nome: item?.nome || '', telefone: item?.telefone || '', email: item?.email || '',
    cpf: item?.cpf || '', cidade: item?.cidade || '', estado: item?.estado || '',
    endereco: item?.endereco || '', status: item?.status || 'lead',
    observacoes: item?.observacoes || '', responsavel: item?.responsavel || '',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <FormModal title={item ? 'Editar cliente' : 'Novo cliente'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <div><label className="block text-sm font-medium mb-1">Nome / Razão social *</label><input value={form.nome} onChange={e => set('nome', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Telefone</label><input value={form.telefone} onChange={e => set('telefone', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">E-mail</label><input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">CPF / CNPJ</label><input value={form.cpf} onChange={e => set('cpf', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div>
            <label className="block text-sm font-medium mb-1">Status CRM</label>
            <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Cidade</label><input value={form.cidade} onChange={e => set('cidade', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Estado</label><input value={form.estado} onChange={e => set('estado', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div><label className="block text-sm font-medium mb-1">Endereço</label><input value={form.endereco} onChange={e => set('endereco', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">Responsável</label><input value={form.responsavel} onChange={e => set('responsavel', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">Observações</label><textarea rows={3} value={form.observacoes} onChange={e => set('observacoes', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Clientes() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <EntityTable
        entityName="Client"
        title="Clientes"
        subtitle="Gestão de clientes e CRM"
        searchFields={['nome', 'telefone', 'email', 'cpf']}
        columns={[
          { key: 'nome', label: 'Cliente', render: (v, item) => <div><p className="font-medium text-slate-800">{v}</p><p className="text-xs text-slate-400">{item.email}</p></div> },
          { key: 'telefone', label: 'Telefone' },
          { key: 'cidade', label: 'Cidade', render: (v, item) => (v || '—') + (item.estado ? '/' + item.estado : '') },
          { key: 'status', label: 'Status', render: (v) => <Badge variant={statusVariant[v] || 'default'}>{v}</Badge> },
          { key: 'responsavel', label: 'Responsável' },
        ]}
        renderForm={(props) => <ClientForm {...props} />}
      />
    </div>
  );
}