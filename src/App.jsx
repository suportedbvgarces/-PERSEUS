import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/biblioteca/query-client';
import { AuthProvider } from '@/biblioteca/AuthContext';
import ProtectedRoute from '@/componentes/ProtectedRoute';
import ScrollToTop from '@/componentes/ScrollToTop';
import Layout from '@/componentes/Layout';
import PageNotFound from '@/biblioteca/PageNotFound';

import Dashboard from '@/paginas/Dashboard';
import Produtos from '@/paginas/Produtos';
import Pedidos from '@/paginas/Pedidos';
import Estoque from '@/paginas/Estoque';
import Clientes from '@/paginas/Clientes';
import Financeiro from '@/paginas/Financeiro';
import CalculadoraComerciante from '@/paginas/CalculadoraComerciante';
import Contabilidade from '@/paginas/Contabilidade';
import Marketing from '@/paginas/Marketing';
import Relatorios from '@/paginas/Relatorios';
import Indicadores from '@/paginas/Indicadores';
import Agenda from '@/paginas/Agenda';
import Checklists from '@/paginas/Checklists';
import Manual from '@/paginas/Manual';
import Organograma from '@/paginas/Organograma';
import Juridico from '@/paginas/Juridico';
import Documentos from '@/paginas/Documentos';
import IA from '@/paginas/IA';
import Usuarios from '@/paginas/Usuarios';
import Configuracoes from '@/paginas/Configuracoes';
import Logs from '@/paginas/Logs';
import Login from '@/paginas/Login';
import Register from '@/paginas/Register';
import ForgotPassword from '@/paginas/ForgotPassword';
import ResetPassword from '@/paginas/ResetPassword';
import OAuthConsent from '@/paginas/OAuthConsent';

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/oauth-consent" element={<OAuthConsent />} />
            <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/produtos" element={<Produtos />} />
                <Route path="/pedidos" element={<Pedidos />} />
                <Route path="/estoque" element={<Estoque />} />
                <Route path="/clientes" element={<Clientes />} />
                <Route path="/financeiro" element={<Financeiro />} />
                <Route path="/calculadora-comerciante" element={<CalculadoraComerciante />} />
                <Route path="/contabilidade" element={<Contabilidade />} />
                <Route path="/marketing" element={<Marketing />} />
                <Route path="/relatorios" element={<Relatorios />} />
                <Route path="/indicadores" element={<Indicadores />} />
                <Route path="/agenda" element={<Agenda />} />
                <Route path="/checklists" element={<Checklists />} />
                <Route path="/manual" element={<Manual />} />
                <Route path="/organograma" element={<Organograma />} />
                <Route path="/juridico" element={<Juridico />} />
                <Route path="/documentos" element={<Documentos />} />
                <Route path="/ia" element={<IA />} />
                <Route path="/usuarios" element={<Usuarios />} />
                <Route path="/configuracoes" element={<Configuracoes />} />
                <Route path="/logs" element={<Logs />} />
              </Route>
            </Route>
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Router>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;