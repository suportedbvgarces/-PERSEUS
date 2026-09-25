import React, { useState } from 'react';
import EntityTable from '@/componentes/EntityTable';
import FormModal from '@/componentes/FormModal';
import { Badge } from '@/componentes/ui-kit';

const CATEGORIAS = ['contrato', 'politica', 'manual', 'juridico', 'financeiro', 'rh', 'operacional'];

const catVariant = { contrato: 'info', politica: 'purple', manual: 'default', juridico: 'danger', financeiro: 'success', rh: 'warning', operacional: 'info' };

function DocForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    nome: item?.nome || '', categoria: item?.categoria || 'manual',
    arquivo: item?.arquivo || '', conteudo: item?.conteudo || '',
    responsavel: item?.responsavel || '', versao: item?.versao || '1.0',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <FormModal title={item ? 'Editar documento' : 'Novo documento'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <div><label className="block text-sm font-medium mb-1">Nome *</label><input value={form.nome} onChange={e => set('nome', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div>
          <label className="block text-sm font-medium mb-1">Categoria</label>
          <select value={form.categoria} onChange={e => set('categoria', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="block text-sm font-medium mb-1">Conteúdo</label><textarea rows={4} value={form.conteudo} onChange={e => set('conteudo', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">Arquivo (URL)</label><input value={form.arquivo} onChange={e => set('arquivo', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Responsável</label><input value={form.responsavel} onChange={e => set('responsavel', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Versão</label><input value={form.versao} onChange={e => set('versao', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Documentos() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <EntityTable
        entityName="Document"
        title="Documentos"
        subtitle="Gestão documental e arquivos da empresa"
        searchFields={['nome', 'categoria']}
        columns={[
          { key: 'nome', label: 'Documento', render: (v, item) => <div><p className="font-medium">{v}</p>{item.arquivo && <a href={item.arquivo} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">Abrir arquivo</a>}</div> },
          { key: 'categoria', label: 'Categoria', render: v => <Badge variant={catVariant[v] || 'default'}>{v}</Badge> },
          { key: 'responsavel', label: 'Responsável' },
          { key: 'versao', label: 'Versão', render: v => <Badge>v{v}</Badge> },
        ]}
        renderForm={props => <DocForm {...props} />}
      />
    </div>
  );
}