import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge, StatCard, formatCurrency, formatDate, EmptyState } from '@/componentes/ui-kit';
import FormModal from '@/componentes/FormModal';
import { Plus, Loader2, DollarSign, TrendingUp, TrendingDown, Wallet } from 'lucide-react';

const CATEGORIAS_ENTRADA = ['Vendas', 'Serviços', 'Investimentos', 'Outros'];
const CATEGORIAS_SAIDA = ['Fornecedores', 'Folha', 'Impostos', 'Marketing', 'Aluguel', 'Operacional', 'Outros'];
const FORMAS = ['pix', 'boleto', 'cartao', 'dinheiro', 'transferencia'];

function FinanceForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    tipo: item?.tipo || 'entrada', categoria: item?.categoria || '',
    descricao: item?.descricao || '', valor: item?.valor || 0,
    data: item?.data || new Date().toISOString().slice(0, 10),
    status: item?.status || 'realizado', forma_pagamento: item?.forma_pagamento || 'pix',
    responsavel: item?.responsavel || 'Admin',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const cats = form.tipo === 'entrada' ? CATEGORIAS_ENTRADA : CATEGORIAS_SAIDA;

  return (
    <FormModal title={item ? 'Editar lançamento' : 'Novo lançamento'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tipo</label>
            <select value={form.tipo} onChange={e => set('tipo', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              <option value="entrada">Entrada</option>
              <option value="saida">Saída</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium mb-1">Valor (R$)</label><input type="number" step="0.01" value={form.valor} onChange={e => set('valor', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Categoria</label>
          <select value={form.categoria} onChange={e => set('categoria', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm bg-white">
            <option value="">Selecione</option>
            {cats.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="block text-sm font-medium mb-1">Descrição</label><input value={form.descricao} onChange={e => set('descricao', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Data</label><input type="date" value={form.data} onChange={e => set('data', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div>
            <label className="block text-sm font-medium mb-1">Forma</label>
            <select value={form.forma_pagamento} onChange={e => set('forma_pagamento', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              {FORMAS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
            <option value="previsto">Previsto</option>
            <option value="realizado">Realizado</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Financeiro() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('todos');

  const load = async () => {
    setLoading(true);
    try { setEntries(await base44.entities.FinanceEntry.list('-data', 200)); }
    catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const real = entries.filter(e => e.status === 'realizado');
  const entradas = real.filter(e => e.tipo === 'entrada').reduce((s, e) => s + Number(e.valor), 0);
  const saidas = real.filter(e => e.tipo === 'saida').reduce((s, e) => s + Number(e.valor), 0);
  const lucro = entradas - saidas;

  const handleSave = async (data) => {
    if (editing) await base44.entities.FinanceEntry.update(editing.id, data);
    else await base44.entities.FinanceEntry.create(data);
    setModalOpen(false); setEditing(null); load();
  };

  const filtered = filter === 'todos' ? entries : entries.filter(e => e.tipo === filter);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Financeiro</h1><p className="text-sm text-slate-500 mt-0.5">Fluxo de caixa, contas e DRE</p></div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm"><Plus className="w-4 h-4" /> Novo</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <StatCard title="Entradas" value={formatCurrency(entradas)} icon={TrendingUp} color="emerald" />
        <StatCard title="Saídas" value={formatCurrency(saidas)} icon={TrendingDown} color="red" />
        <StatCard title="Lucro" value={formatCurrency(lucro)} icon={Wallet} color={lucro >= 0 ? 'blue' : 'red'} />
        <StatCard title="Saldo" value={formatCurrency(lucro)} icon={DollarSign} color="cyan" />
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b flex items-center justify-between">
          <h3 className="font-semibold">Lançamentos</h3>
          <select value={filter} onChange={e => setFilter(e.target.value)} className="border rounded-md px-3 py-1.5 text-sm bg-white">
            <option value="todos">Todos</option>
            <option value="entrada">Entradas</option>
            <option value="saida">Saídas</option>
          </select>
        </div>
        {loading ? <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" /></div> : filtered.length === 0 ? <EmptyState icon={Plus} title="Nenhum lançamento" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-slate-50"><th className="text-left font-semibold px-5 py-3">Data</th><th className="text-left font-semibold px-4 py-3">Descrição</th><th className="text-left font-semibold px-4 py-3">Categoria</th><th className="text-right font-semibold px-4 py-3">Valor</th><th className="text-left font-semibold px-5 py-3">Status</th></tr></thead>
              <tbody>
                {filtered.map(e => (
                  <tr key={e.id} className="border-b hover:bg-slate-50/60 cursor-pointer" onClick={() => { setEditing(e); setModalOpen(true); }}>
                    <td className="px-5 py-3 text-slate-500">{formatDate(e.data)}</td>
                    <td className="px-4 py-3 font-medium">{e.descricao || '—'}</td>
                    <td className="px-4 py-3"><Badge>{e.categoria}</Badge></td>
                    <td className={'px-4 py-3 text-right font-semibold ' + (e.tipo === 'entrada' ? 'text-emerald-600' : 'text-red-600')}>{e.tipo === 'entrada' ? '+' : '-'}{formatCurrency(e.valor)}</td>
                    <td className="px-5 py-3"><Badge variant={e.status === 'realizado' ? 'success' : e.status === 'previsto' ? 'warning' : 'default'}>{e.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {modalOpen && <FinanceForm item={editing} onSave={handleSave} onClose={() => { setModalOpen(false); setEditing(null); }} />}
    </div>
  );
}