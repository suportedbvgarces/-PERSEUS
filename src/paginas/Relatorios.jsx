import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, StatCard, formatCurrency, formatDate } from '@/componentes/ui-kit';
import { FileText, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Relatorios() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { setOrders(await base44.entities.Order.list('-created_date', 300)); }
      catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const valid = orders.filter(o => o.status !== 'cancelado');
  const faturamento = valid.reduce((s, o) => s + Number(o.valor || 0), 0);

  const byMonth = {};
  orders.forEach(o => {
    const d = new Date(o.data || o.created_date);
    const key = (d.getMonth() + 1).toString().padStart(2, '0') + '/' + d.getFullYear();
    byMonth[key] = (byMonth[key] || 0) + Number(o.valor || 0);
  });
  const monthlyData = Object.entries(byMonth).map(([mes, vendas]) => ({ mes, vendas })).slice(-6);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Relatórios</h1><p className="text-sm text-slate-500 mt-0.5">Análise por período, produto, cliente e financeiro</p></div>
        <button onClick={() => window.print()} className="inline-flex items-center gap-1 px-4 py-2 border rounded-lg text-sm"><Download className="w-4 h-4" /> Exportar</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <StatCard title="Faturamento" value={formatCurrency(faturamento)} icon={FileText} color="emerald" />
        <StatCard title="Pedidos" value={orders.length} icon={FileText} color="blue" />
        <StatCard title="Ticket médio" value={formatCurrency(valid.length ? faturamento / valid.length : 0)} icon={FileText} color="purple" />
        <StatCard title="Válidos" value={valid.length} icon={FileText} color="cyan" />
      </div>

      <Card className="p-6 mb-6">
        <h3 className="font-semibold text-slate-900 mb-4">Vendas por mês</h3>
        {monthlyData.length ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="mes" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={formatCurrency} />
              <Line type="monotone" dataKey="vendas" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        ) : <p className="text-sm text-slate-400 text-center py-16">Sem dados</p>}
      </Card>

      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b"><h3 className="font-semibold">Pedidos do período</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-slate-50"><th className="text-left font-semibold px-5 py-3">Pedido</th><th className="text-left font-semibold px-4 py-3">Cliente</th><th className="text-left font-semibold px-4 py-3">Data</th><th className="text-right font-semibold px-5 py-3">Valor</th></tr></thead>
            <tbody>
              {orders.slice(0, 20).map(o => (
                <tr key={o.id} className="border-b">
                  <td className="px-5 py-3 font-medium">{o.numero}</td>
                  <td className="px-4 py-3">{o.cliente_nome}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(o.data || o.created_date)}</td>
                  <td className="px-5 py-3 text-right font-medium">{formatCurrency(o.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}