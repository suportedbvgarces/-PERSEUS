import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge, StatCard, formatCurrency, formatDate } from '@/componentes/ui-kit';
import FormModal from '@/componentes/FormModal';
import { Plus, Megaphone, TrendingUp, Loader2 } from 'lucide-react';

const CANAIS = ['google_ads', 'facebook_ads', 'instagram', 'email', 'whatsapp', 'outros'];
const statusVariant = { planejada: 'default', ativa: 'success', concluida: 'info', cancelada: 'danger' };

function CampaignForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    campanha: item?.campanha || '', canal: item?.canal || 'instagram',
    investimento: item?.investimento || 0, resultado: item?.resultado || 0,
    data_inicio: item?.data_inicio || '', data_fim: item?.data_fim || '',
    status: item?.status || 'planejada', responsavel: 'Admin',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const roi = form.investimento > 0 ? ((form.resultado - form.investimento) / form.investimento * 100) : 0;

  return (
    <FormModal title={item ? 'Editar campanha' : 'Nova campanha'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave({ ...form, roi: Number(roi.toFixed(1)) }); }} className="space-y-4">
        <div><label className="block text-sm font-medium mb-1">Nome *</label><input value={form.campanha} onChange={e => set('campanha', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Canal</label>
            <select value={form.canal} onChange={e => set('canal', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              {CANAIS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-medium mb-1">Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
              <option value="planejada">Planejada</option>
              <option value="ativa">Ativa</option>
              <option value="concluida">Concluída</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Investimento</label><input type="number" step="0.01" value={form.investimento} onChange={e => set('investimento', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Resultado</label><input type="number" step="0.01" value={form.resultado} onChange={e => set('resultado', Number(e.target.value))} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="bg-slate-50 rounded-lg p-3 flex justify-between text-sm"><span>ROI calculado</span><span className={roi >= 0 ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>{roi.toFixed(1)}%</span></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Início</label><input type="date" value={form.data_inicio} onChange={e => set('data_inicio', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Fim</label><input type="date" value={form.data_fim} onChange={e => set('data_fim', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Marketing() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try { setItems(await base44.entities.MarketingCampaign.list('-created_date', 200)); }
    catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    if (editing) await base44.entities.MarketingCampaign.update(editing.id, data);
    else await base44.entities.MarketingCampaign.create(data);
    setModalOpen(false); setEditing(null); load();
  };

  const invTotal = items.reduce((s, i) => s + Number(i.investimento || 0), 0);
  const retTotal = items.reduce((s, i) => s + Number(i.resultado || 0), 0);
  const roiMedio = invTotal > 0 ? ((retTotal - invTotal) / invTotal * 100) : 0;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Marketing</h1><p className="text-sm text-slate-500 mt-0.5">Campanhas, investimentos e ROI</p></div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm"><Plus className="w-4 h-4" /> Novo</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard title="Investimento total" value={formatCurrency(invTotal)} icon={Megaphone} color="purple" />
        <StatCard title="Retorno total" value={formatCurrency(retTotal)} icon={TrendingUp} color="emerald" />
        <StatCard title="ROI médio" value={roiMedio.toFixed(1) + '%'} icon={TrendingUp} color="blue" />
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b"><h3 className="font-semibold">Campanhas</h3></div>
        {loading ? <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" /></div> : items.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-12">Nenhum registro</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-slate-50"><th className="text-left font-semibold px-5 py-3">Campanha</th><th className="text-left font-semibold px-4 py-3">Canal</th><th className="text-right font-semibold px-4 py-3">Investido</th><th className="text-right font-semibold px-4 py-3">Retorno</th><th className="text-right font-semibold px-4 py-3">ROI</th><th className="text-left font-semibold px-5 py-3">Status</th></tr></thead>
              <tbody>
                {items.map(c => (
                  <tr key={c.id} className="border-b hover:bg-slate-50/60 cursor-pointer" onClick={() => { setEditing(c); setModalOpen(true); }}>
                    <td className="px-5 py-3 font-medium">{c.campanha}</td>
                    <td className="px-4 py-3"><Badge>{c.canal}</Badge></td>
                    <td className="px-4 py-3 text-right">{formatCurrency(c.investimento)}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(c.resultado)}</td>
                    <td className={'px-4 py-3 text-right font-semibold ' + (Number(c.roi) >= 0 ? 'text-emerald-600' : 'text-red-600')}>{Number(c.roi || 0).toFixed(1)}%</td>
                    <td className="px-5 py-3"><Badge variant={statusVariant[c.status] || 'default'}>{c.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {modalOpen && <CampaignForm item={editing} onSave={handleSave} onClose={() => { setModalOpen(false); setEditing(null); }} />}
    </div>
  );
}