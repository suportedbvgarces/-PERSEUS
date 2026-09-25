import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge, PageHeader, EmptyState, formatDate } from '@/componentes/ui-kit';
import FormModal from '@/componentes/FormModal';
import { Plus, CheckSquare, Trash2, Loader2 } from 'lucide-react';

function ChecklistForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    titulo: item?.titulo || '',
    setor: item?.setor || '',
    itens: item?.itens || [{ descricao: '', concluido: false }],
    status: item?.status || 'pendente',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <FormModal title={item ? 'Editar checklist' : 'Novo checklist'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <div><label className="block text-sm font-medium mb-1">Título *</label><input value={form.titulo} onChange={e => set('titulo', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">Setor</label><input value={form.setor} onChange={e => set('setor', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div>
          <label className="block text-sm font-medium mb-1">Itens</label>
          <div className="space-y-2">
            {form.itens.map((it, idx) => (
              <div key={idx} className="flex gap-2">
                <input value={it.descricao} onChange={e => set('itens', form.itens.map((i, i2) => i2 === idx ? { ...i, descricao: e.target.value } : i))} placeholder="Descrição" className="flex-1 border rounded-md px-3 py-2 text-sm" />
                <button type="button" onClick={() => set('itens', form.itens.filter((_, i2) => i2 !== idx))} className="text-red-400 hover:text-red-600 px-2"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => set('itens', [...form.itens, { descricao: '', concluido: false }])} className="mt-2 text-sm text-blue-600 hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Adicionar item</button>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Checklists() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try { setItems(await base44.entities.Checklist.list('-created_date', 100)); }
    catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    if (editing) await base44.entities.Checklist.update(editing.id, data);
    else await base44.entities.Checklist.create({ ...data, responsavel: 'Admin' });
    setModalOpen(false); setEditing(null); load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir checklist?')) return;
    await base44.entities.Checklist.delete(id);
    load();
  };

  const toggleItem = async (c, idx) => {
    const newItens = c.itens.map((it, i) => i === idx ? { ...it, concluido: !it.concluido } : it);
    const allDone = newItens.every(it => it.concluido);
    await base44.entities.Checklist.update(c.id, { itens: newItens, status: allDone ? 'concluido' : 'em_andamento' });
    load();
  };

  if (loading) return <div className="flex justify-center py-32"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Checklists</h1><p className="text-sm text-slate-500 mt-0.5">Processos internos e controle de tarefas</p></div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm"><Plus className="w-4 h-4" /> Novo</button>
      </div>

      {items.length === 0 ? (
        <Card className="p-12 text-center"><CheckSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" /><p className="text-slate-700 font-medium">Nenhum checklist ainda</p></Card>
      ) : (
        <div className="space-y-4">
          {items.map(c => {
            const done = (c.itens || []).filter(i => i.concluido).length;
            const total = (c.itens || []).length;
            const pct = total ? (done / total * 100) : 0;
            return (
              <Card key={c.id} className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">{c.titulo}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      {c.setor && <Badge>{c.setor}</Badge>}
                      <Badge variant={c.status === 'concluido' ? 'success' : c.status === 'em_andamento' ? 'info' : 'default'}>{c.status?.replace('_', ' ')}</Badge>
                      <span className="text-xs text-slate-400">{done}/{total} concluídos</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditing(c); setModalOpen(true); }} className="h-8 w-8 flex items-center justify-center text-slate-400 hover:text-blue-600">✎</button>
                    <button onClick={() => handleDelete(c.id)} className="h-8 w-8 flex items-center justify-center text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mb-4"><div className="bg-emerald-500 h-1.5 rounded-full transition-all" style={{ width: pct + '%' }} /></div>
                <div className="space-y-1.5">
                  {(c.itens || []).map((item, idx) => (
                    <button key={idx} onClick={() => toggleItem(c, idx)} className="flex items-center gap-3 w-full text-left py-1.5 hover:bg-slate-50 rounded-md px-2">
                      <div className={'w-4 h-4 rounded border flex items-center justify-center ' + (item.concluido ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300')}>
                        {item.concluido && <CheckSquare className="w-3 h-3 text-white" />}
                      </div>
                      <span className={'text-sm ' + (item.concluido ? 'line-through text-slate-400' : 'text-slate-700')}>{item.descricao}</span>
                    </button>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {modalOpen && <ChecklistForm item={editing} onSave={handleSave} onClose={() => { setModalOpen(false); setEditing(null); }} />}
    </div>
  );
}