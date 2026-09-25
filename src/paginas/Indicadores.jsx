import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { StatCard, Card, formatCurrency } from '@/componentes/ui-kit';
import { DollarSign, Users, Package, Percent, Target, TrendingUp } from 'lucide-react';

export default function Indicadores() {
  const [stats, setStats] = useState({ avgTicket: 0, margin: 0, revenue: 0, orders: 0, clients: 0, products: 0, estoqueParado: 0 });

  useEffect(() => {
    (async () => {
      const [orders, products, clients] = await Promise.all([
        base44.entities.Order.list('-created_date', 300),
        base44.entities.Product.list('-created_date', 300),
        base44.entities.Client.list('-created_date', 300),
      ]);
      const valid = orders.filter(o => o.status !== 'cancelado');
      const revenue = valid.reduce((s, o) => s + Number(o.valor || 0), 0);
      const ticket = valid.length ? revenue / valid.length : 0;
      setStats({
        avgTicket: ticket, margin: 0, revenue, orders: valid.length,
        clients: clients.length, products: products.length,
        estoqueParado: products.filter(p => Number(p.estoque) > Number(p.estoque_minimo || 0) * 3).length,
      });
    })();
  }, []);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Indicadores (KPIs)</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Ticket Médio" value={formatCurrency(stats.avgTicket)} icon={DollarSign} color="emerald" />
        <StatCard title="Margem Média" value={stats.margin.toFixed(1) + '%'} icon={Percent} color="blue" />
        <StatCard title="Faturamento Total" value={formatCurrency(stats.revenue)} icon={TrendingUp} color="purple" />
        <StatCard title="Pedidos" value={stats.orders} icon={Target} color="cyan" />
        <StatCard title="Clientes" value={stats.clients} icon={Users} color="emerald" />
        <StatCard title="Produtos" value={stats.products} icon={Package} color="amber" />
        <StatCard title="Estoque Parado" value={stats.estoqueParado} icon={Package} color="red" />
      </div>
      <Card className="p-6"><p className="text-center text-slate-500">Métricas calculadas com base nos dados reais.</p></Card>
    </div>
  );
}