import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/biblioteca/AuthContext';
import { LayoutDashboard, Users, Package, ShoppingCart, Warehouse, UserCircle, DollarSign, Megaphone, BarChart3, Calendar, CheckSquare, BookOpen, Scale, FolderOpen, BrainCircuit, Settings, ScrollText, ChevronDown, Boxes, TrendingUp, Network, LogOut, Menu, Calculator, Landmark } from 'lucide-react';

const modules = [
  { label: 'Operações', icon: Boxes, items: [
    { label: 'Produtos', path: '/produtos', icon: Package },
    { label: 'Estoque', path: '/estoque', icon: Warehouse },
    { label: 'Pedidos', path: '/pedidos', icon: ShoppingCart },
    { label: 'Checklists', path: '/checklists', icon: CheckSquare },
  ]},
  { label: 'Gestão', icon: TrendingUp, items: [
    { label: 'Financeiro', path: '/financeiro', icon: DollarSign },
    { label: 'Calculadora do Comerciante', path: '/calculadora-comerciante', icon: Calculator },
    { label: 'Contabilidade', path: '/contabilidade', icon: Landmark },
    { label: 'Relatórios', path: '/relatorios', icon: BarChart3 },
    { label: 'Indicadores', path: '/indicadores', icon: TrendingUp },
    { label: 'Agenda', path: '/agenda', icon: Calendar },
  ]},
  { label: 'Relacionamento', icon: UserCircle, items: [
    { label: 'Clientes', path: '/clientes', icon: Users },
    { label: 'Marketing', path: '/marketing', icon: Megaphone },
  ]},
  { label: 'Governança', icon: Network, items: [
    { label: 'Jurídico', path: '/juridico', icon: Scale },
    { label: 'Documentos', path: '/documentos', icon: FolderOpen },
    { label: 'Manual Operacional', path: '/manual', icon: BookOpen },
    { label: 'Organograma', path: '/organograma', icon: Network },
  ]},
  { label: 'Inteligência', icon: BrainCircuit, items: [
    { label: 'IA Empresarial', path: '/ia', icon: BrainCircuit },
  ]},
  { label: 'Sistema', icon: Settings, items: [
    { label: 'Usuários', path: '/usuarios', icon: Users },
    { label: 'Configurações', path: '/configuracoes', icon: Settings },
    { label: 'Logs', path: '/logs', icon: ScrollText },
  ]},
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(() => modules.map((_, i) => i < 2));
  const { user, logout } = useAuth();

  const handleLogout = () => { logout(); window.location.href = '/login'; };

  const initials = (user?.full_name || user?.email || 'DBV').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
  const roleLabel = { administrador: 'Administrador', ceo: 'CEO', coordenador: 'Coordenador', funcionario: 'Funcionário', financeiro: 'Financeiro', marketing: 'Marketing', estoque: 'Estoque', visitante: 'Visitante' }[user?.role || 'funcionario'];

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      <div className="flex items-center gap-3 px-6 h-16 border-b border-slate-800/80 shrink-0">
        <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-xl">P</span>
        </div>
        <div>
          <p className="text-white font-bold text-sm tracking-wide">PERSEUS</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">DBV GARCÊS</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <NavLink to="/dashboard" onClick={() => setOpen(false)}
          className={({ isActive }) => 'flex items-center gap-2.5 px-3 py-2.5 mb-2 rounded-lg text-sm font-semibold transition-all ' + (isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-900 text-white hover:bg-slate-800')}>
          <LayoutDashboard className="w-5 h-5 shrink-0" />
          Dashboard
        </NavLink>
        {modules.map((mod, idx) => {
          const ModIcon = mod.icon;
          const isExpanded = expanded[idx];
          const hasActive = mod.items.some(i => location.pathname === i.path);
          return (
            <div key={mod.label}>
              <button onClick={() => setExpanded(prev => prev.map((v, i) => i === idx ? !v : v))}
                className={'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ' + (hasActive ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-300')}>
                <ModIcon className="w-4 h-4" />
                <span className="flex-1 text-left">{mod.label}</span>
                <ChevronDown className={'w-3.5 h-3.5 transition-transform ' + (isExpanded ? 'rotate-180' : '')} />
              </button>
              {isExpanded && (
                <div className="ml-3 pl-3 border-l border-slate-800 space-y-0.5 mt-0.5">
                  {mod.items.map(item => {
                    const Icon = item.icon;
                    return (
                      <NavLink key={item.path} to={item.path} onClick={() => setOpen(false)}
                        className={({ isActive }) => 'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-all ' + (isActive ? 'bg-slate-800/80 text-white font-medium' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200')}>
                        <Icon className="w-4 h-4 shrink-0" />
                        {item.label}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-3 shrink-0">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-slate-800 text-cyan-400 flex items-center justify-center text-xs font-semibold">{initials}</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white truncate font-medium">{user?.full_name || user?.email || 'Usuário'}</p>
            <p className="text-[11px] text-slate-500">{roleLabel}</p>
          </div>
          <button onClick={handleLogout} className="h-8 w-8 flex items-center justify-center text-slate-500 hover:text-red-400">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen flex bg-slate-50">
      <aside className="hidden lg:block w-64 shrink-0"><SidebarContent /></aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative w-64 z-10"><SidebarContent /></div>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between h-14 px-4 bg-slate-950 text-white shrink-0">
          <button onClick={() => setOpen(true)}><Menu className="w-5 h-5" /></button>
          <span className="font-bold text-sm">PERSEUS</span>
          <div className="w-9" />
        </header>
        <main className="flex-1 overflow-y-auto"><Outlet /></main>
      </div>
    </div>
  );
}