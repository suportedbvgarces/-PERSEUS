import React, { useEffect, useState } from 'react';
import { base44 } from '@/API/base44Client';
import { StatCard, Card, Badge, formatCurrency, formatDate } from '@/componentes/ui-kit';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingCart, Users, Package, TrendingUp, TrendingDown, AlertTriangle, Target, ArrowRight, Percent } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {

        // Migra dados antigos que estavam salvos so neste navegador (localStorage)
        try {
          const antigo = JSON.parse(localStorage.getItem('perseus_data') || 'null');
          if (antigo && !localStorage.getItem('perseus_migrado')) {
            const entidades = ['Client','Product','Order','FinanceEntry','Checklist','Manual','MarketingCampaign','StockMovement','Contract','Document','Employee','ActivityLog'];
            let totalAntigo = 0;
            for (const ent of entidades) totalAntigo += (antigo[ent] || []).length;
            if (totalAntigo > 0) {
              for (const ent of entidades) {
                for (const item of (antigo[ent] || [])) {
                  const { id, created_date, updated_date, ...dados } = item;
                  await base44.entities[ent].create(dados);
                }
              }
            }
            localStorage.setItem('perseus_migrado', '1');
          }
        } catch (e) { console.error('migracao', e); }
        const [orders, clients, products, finance] = await Promise.all([
          base44.entities.Order.list('-created_date', 200),
          base44.entities.Client.list('-created_date', 200),
          base44.entities.Product.list('-created_date', 200),
          base44.entities.FinanceEntry.list('-created_date', 200),
        ]);
        const entradas = finance.filter(f => f.tipo === 'entrada' && f.status === 'realizado').reduce((s, f) => s + (Number(f.valor) || 0), 0);
        const saidas = finance.filter(f => f.tipo === 'saida' && f.status === 'realizado').reduce((s, f) => s + (Number(f.valor) || 0), 0);
        const faturamento = orders.filter(o => o.status !== 'cancelado').reduce((s, o) => s + (Number(o.valor) || 0), 0);
        const lowStock = products.filter(p => Number(p.estoque) <= Number(p.estoque_minimo || 0));
        const statusMap = {};
        orders.forEach(o => { statusMap[o.status] = (statusMap[o.status] || 0) + 1; });
        const statusColors = { recebido:'#3b82f6', separacao:'#8b5cf6', embalagem:'#f59e0b', envio:'#06b6d4', entregue:'#10b981', cancelado:'#ef4444' };
        const ordersByStatus = Object.entries(statusMap).map(([name, value]) => ({ name, value, fill: statusColors[name] || '#94a3b8' }));
        const validos = orders.filter(o => o.status !== 'cancelado');
        const ticketMedio = validos.length ? faturamento / validos.length : 0;
        const estoqueParado = products.filter(p => Number(p.estoque) > Number(p.estoque_minimo || 0) * 3).length;
        const margem = faturamento > 0 ? ((entradas - saidas) / faturamento) * 100 : 0;
        setData({ ticketMedio, estoqueParado, margem, faturamento, lucro: entradas - saidas, entradas, saidas, totalPedidos: orders.length, totalClientes: clients.length, totalProdutos: products.length, pedidosEntregues: orders.filter(o => o.status === 'entregue').length, recentOrders: orders.slice(0, 5), lowStock, ordersByStatus });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center py-32"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" /></div>;
  const d = data || {};

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">DBV GARCÊS</p>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight mt-1">Dashboard</h1>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Link to="/financeiro" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"></Link>
        <StatCard title="Lucro" value={formatCurrency(d.lucro)} icon={d.lucro >= 0 ? TrendingUp : TrendingDown} color={d.lucro >= 0 ? 'blue' : 'red'} trend={'Entradas: ' + formatCurrency(d.entradas)} />
        <Link to="/pedidos" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"></Link>
        <Link to="/clientes" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"></Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link to="/produtos" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"></Link>
        <Link to="/financeiro" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"></Link>
        <Link to="/estoque" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"></Link>
        <Link to="/pedidos" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"></Link>
      </div>
      <h2 className="text-lg font-bold text-slate-900 mb-4">Indicadores (KPIs)</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link to="/pedidos" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"><StatCard title="Ticket Médio" value={formatCurrency(d.ticketMedio)} icon={DollarSign} color="emerald" /></Link>
        <Link to="/financeiro" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"><StatCard title="Margem Média" value={(d.margem || 0).toFixed(1) + '%'} icon={Percent} color="blue" /></Link>
        <Link to="/financeiro" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"><StatCard title="Faturamento Total" value={formatCurrency(d.faturamento)} icon={TrendingUp} color="purple" /></Link>
        <Link to="/estoque" className="block transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"><StatCard title="Estoque Parado" value={d.estoqueParado || 0} icon={Package} color="red" trend="Produtos com estoque muito acima do mínimo" /></Link>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2 p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Pedidos por status</h3>
          {d.ordersByStatus?.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={d.ordersByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50}>
                  {d.ordersByStatus.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-slate-400 text-center py-16">Sem dados de pedidos</p>}
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Últimos pedidos</h3>
            <Link to="/pedidos" className="text-xs text-blue-600 hover:underline flex items-center gap-1">Ver todos <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="space-y-2">
            {d.recentOrders?.length ? d.recentOrders.map(o => (
              <Link key={o.id} to="/pedidos" className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0 hover:bg-slate-50 rounded px-1 -mx-1">
                <div><p className="text-sm font-medium text-slate-800">{o.cliente_nome}</p><p className="text-xs text-slate-400">{formatDate(o.data || o.created_date)}</p></div>
                <div className="text-right"><p className="text-sm font-semibold">{formatCurrency(o.valor)}</p><Badge variant={o.status === 'entregue' ? 'success' : o.status === 'cancelado' ? 'danger' : 'info'}>{o.status}</Badge></div>
              </Link>
            )) : <p className="text-sm text-slate-400 text-center py-10">Nenhum pedido ainda</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}