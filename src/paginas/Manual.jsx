import React, { useState, useEffect } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, Badge, formatCurrency } from '@/componentes/ui-kit';
import FormModal from '@/componentes/FormModal';
import { Plus, Loader2, Trash2, BookOpen } from 'lucide-react';

const AREAS = ['ceo', 'marketing', 'financeiro', 'estoque', 'pedidos', 'tecnologia', 'operacoes', 'rh', 'juridico'];

function ManualForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    titulo: item?.titulo || '',
    area: item?.area || 'operacoes',
    conteudo: item?.conteudo || '',
    video_url: item?.video_url || '',
    versao: item?.versao || '1.0',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <FormModal title={item ? 'Editar manual' : 'Novo manual'} onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <div><label className="block text-sm font-medium mb-1">Título *</label><input value={form.titulo} onChange={e => set('titulo', e.target.value)} required className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div>
          <label className="block text-sm font-medium mb-1">Área</label>
          <select value={form.area} onChange={e => set('area', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
            {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div><label className="block text-sm font-medium mb-1">Conteúdo</label><textarea rows={6} value={form.conteudo} onChange={e => set('conteudo', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">URL do vídeo</label><input value={form.video_url} onChange={e => set('video_url', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">Versão</label><input value={form.versao} onChange={e => set('versao', e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" /></div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm">Salvar</button>
        </div>
      </form>
    </FormModal>
  );
}

export default function Manual() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [areaFilter, setAreaFilter] = useState('todos');

  const load = async () => {
    setLoading(true);
    try { setItems(await base44.entities.Manual.list('-created_date', 200)); }
    catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    if (editing) await base44.entities.Manual.update(editing.id, data);
    else await base44.entities.Manual.create(data);
    setModalOpen(false); setEditing(null); load();
  };
  const handleDelete = async (id) => { if (!confirm('Excluir?')) return; await base44.entities.Manual.delete(id); load(); };

  const filtered = areaFilter === 'todos' ? items : items.filter(m => m.area === areaFilter);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Manual Operacional</h1><p className="text-sm text-slate-500 mt-0.5">Treinamentos, processos e documentação interna</p></div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm"><Plus className="w-4 h-4" /> Novo</button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setAreaFilter('todos')} className={'px-3 py-1.5 rounded-md text-sm ' + (areaFilter === 'todos' ? 'bg-slate-900 text-white' : 'bg-white border text-slate-600')}>Todos</button>
        {AREAS.map(a => (
          <button key={a} onClick={() => setAreaFilter(a)} className={'px-3 py-1.5 rounded-md text-sm ' + (areaFilter === a ? 'bg-slate-900 text-white' : 'bg-white border text-slate-600')}>{a}</button>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin" /></div> : filtered.length === 0 ? (
        <Card className="p-12 text-center"><BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" /><p className="text-slate-700 font-medium">Nenhum manual nesta área</p></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(m => (
            <Card key={m.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <Badge variant="info">{m.area}</Badge>
                <Badge>v{m.versao}</Badge>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{m.titulo}</h3>
              <p className="text-sm text-slate-500 line-clamp-3">{m.conteudo || 'Sem conteúdo'}</p>
              {m.video_url && <a href={m.video_url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline mt-2 inline-block">Ver vídeo</a>}
              <div className="flex justify-end gap-1 mt-3 pt-3 border-t">
                <button onClick={() => { setEditing(m); setModalOpen(true); }} className="h-7 w-7 flex items-center justify-center text-slate-400 hover:text-blue-600">✎</button>
                <button onClick={() => handleDelete(m.id)} className="h-7 w-7 flex items-center justify-center text-slate-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {modalOpen && <ManualForm item={editing} onSave={handleSave} onClose={() => { setModalOpen(false); setEditing(null); }} />}
    </div>
  );
}