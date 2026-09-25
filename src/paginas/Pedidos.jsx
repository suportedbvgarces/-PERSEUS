import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge, formatCurrency, formatDate, EmptyState } from '@/componentes/ui-kit';
import { Plus, Loader2, Trash2, Search } from 'lucide-react';
import FormModal from '@/componentes/FormModal';

const STATUS = ['recebido', 'separacao', 'embalagem', 'envio', 'entregue', 'cancelado'];
const statusVariant = { recebido: 'info', separacao: 'purple', embalagem: 'warning', envio: 'info', entregue: 'success', cancelado: 'danger' };

function OrderForm({ item, onSave, onClose, clients, products }) {
  const [form, setForm] = useState({
    numero: item?.numero || 'PED-' + Date.now().toString().slice(-6),
    cliente_id: item?.cliente_id || '', cliente_nome: item?.cliente_nome || '',
    valor: item?.valor || 0, data: item?.data || new Date().toISOString().slice(0, 10),
    status: item?.status || 'recebido', pagamento: item?.pagamento || 'pix',
    transportadora: item?.transportadora || '', rastreio: item?.rastreio || '',
    responsavel: item?.responsavel || 'Admin',
    itens: item?.itens || [],
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const selectClient = (id) => {
    const c = clients.find(c => c.id === Number(id));
    setForm(p => ({ ...p, cliente_id: Number(id), cliente_nome: c?.nome || '' }));
  };

  const addProduct = (productId) => {
    const p = products.find(prod => prod.id === Number(productId));
    if (!p) return;
    setForm(prev => ({
      ...prev,
      itens: [...prev.itens, { produto_id: p.id, nome: p.nome, qtd: 1, preco: p.preco }],
      valor: Number(prev.valor) + Number(p.preco)
    }));
  };

  const removeProduct = (index) => {
    const item = form.itens[index];
    setForm(prev => ({
      ...prev,
      itens: prev.itens.filter((_, i) => i !== index),
      valor: Number(prev.valor) - Number(item.preco)
    }));
  };

  return (
    <FormModal title={item ? 'Editar pedido' : 'Novo pedido'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Número</label><input value={form.numero} onChange={e => set('numero', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Data</label><input type="date" value={form.data} onChange={e => set('data', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Cliente *</label>
          <select value={form.cliente_id} onChange={e => selectClient(e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm bg-white">
            <option value="">Selecione</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium">Produtos</label>
          <select onChange={e => addProduct(e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
            <option value="">Adicionar Produto...</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.nome} (R$ {p.preco})</option>)}
          </select>
          <div className="max-h-40 overflow-y-auto space-y-2">
            {form.itens.map((it, idx) => (
              <div key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded-md text-xs">
                <span>{it.nome} - 1x R$ {it.preco}</span>
                <button type="button" onClick={() => removeProduct(idx)} className="text-red-500 hover:text-red-700">Remover</button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Valor Total (R$)</label><input type="number" step="0.01" value={form.valor} onChange={e => set('valor', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm font-bold" /></div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Pagamento</label>
            <select value={form.pagamento} onChange={e => set('pagamento', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              <option value="pix">PIX</option><option value="boleto">Boleto</option><option value="cartao_credito">Cartão Crédito</option><option value="cartao_debito">Cartão Débito</option><option value="dinheiro">Dinheiro</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium mb-1">Responsável</label><input value={form.responsavel} onChange={e => set('responsavel', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Transportadora</label><input value={form.transportadora} onChange={e => set('transportadora', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Rastreio</label><input value={form.rastreio} onChange={e => set('rastreio', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Pedidos() {
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [o, c, p] = await Promise.all([
        base44.entities.Order.list('-created_date', 200),
        base44.entities.Client.list('-created_date', 200),
        base44.entities.Product.list('-created_date', 200),
      ]);
      setOrders(o); setClients(c); setProducts(p);
    } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    if (editing) await base44.entities.Order.update(editing.id, data);
    else {
      await base44.entities.Order.create(data);
      if (data.status !== 'cancelado' && data.valor > 0) {
        await base44.entities.FinanceEntry.create({
          tipo: 'entrada', categoria: 'Vendas', descricao: 'Pedido ' + data.numero,
          valor: data.valor, data: data.data, status: 'realizado',
          forma_pagamento: 'pix', responsavel: data.responsavel,
        });
      }
    }

    if (data.status === 'envio' || data.status === 'entregue') {
      for (const item of data.itens) {
        const prod = products.find(p => p.id === item.produto_id);
        if (prod) {
          const newStock = Math.max(0, Number(prod.estoque) - 1);
          await base44.entities.Product.update(prod.id, { estoque: newStock });
          await base44.entities.StockMovement.create({
            produto_id: prod.id, produto_nome: prod.nome, tipo: 'saida',
            quantidade: 1, saldo: newStock, motivo: 'Pedido ' + data.numero,
            responsavel: data.responsavel, data: new Date().toISOString(),
          });
        }
      }
    }

    setModalOpen(false); setEditing(null); load();
  };

  const filtered = orders.filter(o => !search || String(o.numero || '').toLowerCase().includes(search.toLowerCase()) || String(o.cliente_nome || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Pedidos</h1><p className="text-sm text-slate-500 mt-0.5">Fluxo: Recebido → Separação → Embalagem → Envio → Entregue</p></div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm"><Plus className="w-4 h-4" /> Novo</button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm" />
      </div>

      <Card className="overflow-hidden">
        {loading ? <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" /></div> : filtered.length === 0 ? <EmptyState icon={Plus} title="Nenhum pedido" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-slate-50"><th className="text-left font-semibold px-5 py-3">Pedido</th><th className="text-left font-semibold px-4 py-3">Cliente</th><th className="text-left font-semibold px-4 py-3">Data</th><th className="text-right font-semibold px-4 py-3">Valor</th><th className="text-left font-semibold px-5 py-3">Status</th></tr></thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.id} className="border-b hover:bg-slate-50/60 cursor-pointer" onClick={() => { setEditing(o); setModalOpen(true); }}>
                    <td className="px-5 py-3 font-medium">{o.numero}</td>
                    <td className="px-4 py-3">{o.cliente_nome}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(o.data || o.created_date)}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(o.valor)}</td>
                    <td className="px-5 py-3"><Badge variant={statusVariant[o.status] || 'default'}>{o.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {modalOpen && <OrderForm item={editing} clients={clients} products={products} onSave={handleSave} onClose={() => { setModalOpen(false); setEditing(null); }} />}
    </div>
  );
}