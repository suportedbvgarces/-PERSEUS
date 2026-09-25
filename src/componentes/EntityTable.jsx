import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/API/base44Client';
import { Card, EmptyState } from '@/componentes/ui-kit';
import { Plus, Search, Pencil, Trash2, Loader2, Copy } from 'lucide-react';

export default function EntityTable({ entityName, columns, renderForm, title, subtitle, searchFields = [], defaultSort = '-created_date', limit = 50, extraActions }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await base44.entities[entityName].list(defaultSort, limit)); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [entityName, defaultSort, limit]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data) => {
    if (editing) await base44.entities[entityName].update(editing.id, data);
    else await base44.entities[entityName].create(data);
    setModalOpen(false); setEditing(null); load();
  };

  const handleDelete = async (item) => {
    if (!confirm('Tem certeza que deseja excluir?')) return;
    await base44.entities[entityName].delete(item.id);
    load();
  };

  const handleDuplicate = async (item) => {
    const { id, created_date, updated_date, ...rest } = item;
    await base44.entities[entityName].create({ ...rest });
    load();
  };

  const filtered = items.filter(item => {
    if (!search) return true;
    return searchFields.some(f => {
      const val = item[f];
      return val && String(val).toLowerCase().includes(search.toLowerCase());
    });
  });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium">
          <Plus className="w-4 h-4" /> Novo
        </button>
      </div>

      {searchFields.length > 0 && (
        <div className="relative mb-4 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm" />
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-slate-400 animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Plus} title="Nenhum registro encontrado" description="Comece criando seu primeiro registro." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  {columns.map(col => <th key={col.key} className="text-left font-semibold text-slate-600 px-4 py-3 whitespace-nowrap">{col.label}</th>)}
                  <th className="text-right font-semibold text-slate-600 px-4 py-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50/60">
                    {columns.map(col => (
                      <td key={col.key} className="px-4 py-3 text-slate-700">
                        {col.render ? col.render(item[col.key], item) : String(item[col.key] ?? '—')}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {extraActions?.(item, load)}
                        <button onClick={() => { setEditing(item); setModalOpen(true); }} className="h-8 w-8 flex items-center justify-center text-slate-400 hover:text-blue-600 rounded"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDuplicate(item)} className="h-8 w-8 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded"><Copy className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDelete(item)} className="h-8 w-8 flex items-center justify-center text-slate-400 hover:text-red-600 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {modalOpen && renderForm({ item: editing, onSave: handleSave, onClose: () => { setModalOpen(false); setEditing(null); } })}
    </div>
  );
}