import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge, formatCurrency, formatDate } from '@/componentes/ui-kit';
import { Warehouse, AlertTriangle, Loader2, ArrowDownToLine, ArrowUpFromLine, Plus } from 'lucide-react';
import FormModal from '@/componentes/FormModal';

export default function Estoque() {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ produto_id: '', tipo: 'entrada', quantidade: 1, motivo: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [p, m] = await Promise.all([
        base44.entities.Product.list('-created_date', 200),
        base44.entities.StockMovement.list('-created_date', 50),
      ]);
      setProducts(p); setMovements(m);
    } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const product = products.find(p => p.id === form.produto_id);
    if (!product) return;
    const delta = form.tipo === 'saida' ? -Number(form.quantidade) : Number(form.quantidade);
    const newStock = Math.max(0, Number(product.estoque) + delta);
    await base44.entities.Product.update(product.id, { estoque: newStock });
    await base44.entities.StockMovement.create({
      produto_id: product.id, produto_nome: product.nome, tipo: form.tipo,
      quantidade: Number(form.quantidade), saldo: newStock, motivo: form.motivo,
      responsavel: 'Admin', data: new Date().toISOString(),
    });
    setModalOpen(false);
    setForm({ produto_id: '', tipo: 'entrada', quantidade: 1, motivo: '' });
    load();
  };

  const lowStock = products.filter(p => Number(p.estoque) <= Number(p.estoque_minimo || 0));
  const totalValue = products.reduce((s, p) => s + Number(p.estoque) * Number(p.preco), 0);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Estoque</h1><p className="text-sm text-slate-500 mt-0.5">Controle de entradas, saídas e inventário</p></div>
        <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm"><Plus className="w-4 h-4" /> Movimentação</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-5 flex items-center gap-4"><div className="w-11 h-11 rounded-xl bg-blue-500 flex items-center justify-center"><Warehouse className="w-5 h-5 text-white" /></div><div><p className="text-sm text-slate-500">Total de itens</p><p className="text-2xl font-bold">{products.reduce((s, p) => s + Number(p.estoque), 0)}</p></div></Card>
        <Card className="p-5 flex items-center gap-4"><div className="w-11 h-11 rounded-xl bg-emerald-500 flex items-center justify-center"><span className="text-white font-bold">R$</span></div><div><p className="text-sm text-slate-500">Valor em estoque</p><p className="text-2xl font-bold">{formatCurrency(totalValue)}</p></div></Card>
        <Card className="p-5 flex items-center gap-4"><div className="w-11 h-11 rounded-xl bg-amber-500 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-white" /></div><div><p className="text-sm text-slate-500">Estoque baixo</p><p className="text-2xl font-bold">{lowStock.length}</p></div></Card>
      </div>

      <Card className="overflow-hidden mb-6">
        <div className="px-5 py-3 border-b"><h3 className="font-semibold">Inventário atual</h3></div>
        {loading ? <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-slate-50"><th className="text-left font-semibold px-5 py-3">Produto</th><th className="text-left font-semibold px-4 py-3">SKU</th><th className="text-right font-semibold px-4 py-3">Estoque</th><th className="text-right font-semibold px-4 py-3">Mínimo</th><th className="text-right font-semibold px-5 py-3">Valor</th></tr></thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className="border-b hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-medium">{p.nome}</td>
                    <td className="px-4 py-3 text-slate-500">{p.sku}</td>
                    <td className="px-4 py-3 text-right"><span className={Number(p.estoque) <= Number(p.estoque_minimo) ? 'text-amber-600 font-semibold' : ''}>{p.estoque}</span></td>
                    <td className="px-4 py-3 text-right text-slate-500">{p.estoque_minimo || 0}</td>
                    <td className="px-5 py-3 text-right font-medium">{formatCurrency(Number(p.estoque) * Number(p.preco))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b"><h3 className="font-semibold">Últimas movimentações</h3></div>
        {movements.length === 0 ? <p className="text-sm text-slate-400 text-center py-12">Nenhuma movimentação registrada</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-slate-50"><th className="text-left font-semibold px-5 py-3">Produto</th><th className="text-left font-semibold px-4 py-3">Tipo</th><th className="text-right font-semibold px-4 py-3">Qtd</th><th className="text-right font-semibold px-4 py-3">Saldo</th><th className="text-left font-semibold px-5 py-3">Data</th></tr></thead>
              <tbody>
                {movements.map(m => (
                  <tr key={m.id} className="border-b">
                    <td className="px-5 py-3 font-medium">{m.produto_nome}</td>
                    <td className="px-4 py-3"><Badge variant={m.tipo === 'entrada' ? 'success' : m.tipo === 'saida' ? 'danger' : 'info'}>{m.tipo}</Badge></td>
                    <td className="px-4 py-3 text-right">{m.quantidade}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{m.saldo}</td>
                    <td className="px-5 py-3 text-slate-500">{formatDate(m.data)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {modalOpen && (
        <FormModal title="Nova movimentação" onClose={() => setModalOpen(false)}>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Produto</label>
              <select value={form.produto_id} onChange={e => setForm(p => ({ ...p, produto_id: Number(e.target.value) }))} required className="w-full border rounded-md px-3 py-2 text-sm bg-white">
                <option value="">Selecione</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.nome} (atual: {p.estoque})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Tipo</label>
                <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
                  <option value="entrada">Entrada</option>
                  <option value="saida">Saída</option>
                  <option value="ajuste">Ajuste</option>
                </select>
              </div>
              <div><label className="block text-sm font-medium mb-1">Quantidade</label><input type="number" min="1" value={form.quantidade} onChange={e => setForm(p => ({ ...p, quantidade: Number(e.target.value) }))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Motivo</label><input value={form.motivo} onChange={e => setForm(p => ({ ...p, motivo: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
              <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Registrar</button>
            </div>
          </form>
        </FormModal>
      )}
    </div>
  );
}