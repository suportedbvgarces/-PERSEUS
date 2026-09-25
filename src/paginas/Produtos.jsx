import React, { useState } from 'react';
import EntityTable from '@/componentes/EntityTable';
import FormModal from '@/componentes/FormModal';
import { Badge, formatCurrency } from '@/componentes/ui-kit';

function ProductForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    nome: item?.nome || '', sku: item?.sku || '', categoria: item?.categoria || 'Outros',
    preco: item?.preco || 0, custo: item?.custo || 0, estoque: item?.estoque || 0,
    estoque_minimo: item?.estoque_minimo || 0, peso: item?.peso || 0,
    descricao: item?.descricao || '', seo: item?.seo || '', ativo: item?.ativo !== false,
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <FormModal title={item ? 'Editar produto' : 'Novo produto'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <div><label className="block text-sm font-medium mb-1">Nome *</label><input value={form.nome} onChange={e => set('nome', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">SKU *</label><input value={form.sku} onChange={e => set('sku', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Categoria</label><input value={form.categoria} onChange={e => set('categoria', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Preço (R$)</label><input type="number" step="0.01" value={form.preco} onChange={e => set('preco', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Custo (R$)</label><input type="number" step="0.01" value={form.custo} onChange={e => set('custo', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Estoque</label><input type="number" value={form.estoque} onChange={e => set('estoque', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Estoque mínimo</label><input type="number" value={form.estoque_minimo} onChange={e => set('estoque_minimo', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Peso (kg)</label><input type="number" step="0.01" value={form.peso} onChange={e => set('peso', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select value={form.ativo ? 'true' : 'false'} onChange={e => set('ativo', e.target.value === 'true')} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              <option value="true">Ativo</option><option value="false">Inativo</option>
            </select>
          </div>
        </div>
        <div><label className="block text-sm font-medium mb-1">Descrição</label><textarea rows={3} value={form.descricao} onChange={e => set('descricao', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">Palavras-chave SEO</label><input value={form.seo} onChange={e => set('seo', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Produtos() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <EntityTable
        entityName="Product"
        title="Produtos"
        subtitle="Gerencie seu catálogo completo"
        searchFields={['nome', 'sku', 'categoria']}
        columns={[
          { key: 'nome', label: 'Produto', render: (v, i) => <div><p className="font-medium">{v}</p><p className="text-xs text-slate-400">{i.sku}</p></div> },
          { key: 'categoria', label: 'Categoria', render: v => <Badge>{v}</Badge> },
          { key: 'preco', label: 'Preço', render: formatCurrency },
          { key: 'custo', label: 'Custo', render: formatCurrency },
          { key: 'estoque', label: 'Estoque', render: (v, i) => <span className={Number(v) <= Number(i.estoque_minimo) ? 'text-amber-600 font-semibold' : ''}>{v}</span> },
          { key: 'ativo', label: 'Status', render: v => <Badge variant={v ? 'success' : 'default'}>{v ? 'Ativo' : 'Inativo'}</Badge> },
        ]}
        renderForm={props => <ProductForm {...props} />}
      />
    </div>
  );
}