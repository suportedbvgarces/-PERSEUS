import React, { useEffect, useMemo, useState } from 'react';
import { PageHeader, Card, StatCard, formatCurrency } from '@/componentes/ui-kit';
import { base44 } from '@/API/base44Client';
import { Calculator, Package, Boxes, DollarSign, TrendingUp, Percent, Target, Wallet, Save, Trash2, CheckCircle2, Download, Printer, FileSpreadsheet, FileText, FileJson, MessageCircle, Plus, X } from 'lucide-react';

// Converte texto em formato brasileiro ("1.234,56") para número.
function parseBR(valor) {
  if (typeof valor !== 'string') return Number(valor) || 0;
  const limpo = valor.replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
  const n = parseFloat(limpo);
  return Number.isFinite(n) ? n : 0;
}

const fmtNum = (v) => new Intl.NumberFormat('pt-BR').format(v || 0);
const fmtData = (d) => (d ? new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');

export default function CalculadoraComerciante() {
  // Campos começam VAZIOS: quem preenche é o usuário.
  // Fluxo: preencher → apertar "Calcular" → ver o resultado → só então decidir salvar.
  // Nada é salvo automaticamente; alterar qualquer campo marca o resultado como desatualizado.
  const [modo, setModo] = useState('valor'); // 'valor', 'quantidade' ou 'unidades'
  const [investimento, setInvestimento] = useState('');
  const [qtdFardos, setQtdFardos] = useState('');
  const [qtdUnidades, setQtdUnidades] = useState('');
  const [precoPacote, setPrecoPacote] = useState('');
  const [unidadesPacote, setUnidadesPacote] = useState('');
  const [precoVenda, setPrecoVenda] = useState('');
  // Custos adicionais nomeados: lista dinâmica (nome + valor). Ao adicionar,
  // aparece um novo espaço embaixo para outro custo, e assim sucessivamente.
  const [custosAdicionais, setCustosAdicionais] = useState([{ nome: '', valor: '' }]);

  const [resultado, setResultado] = useState(null); // foto do cálculo aprovado no botão Calcular
  const [desatualizado, setDesatualizado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [salvos, setSalvos] = useState([]);

  const carregarSalvos = async () => {
    try {
      const lista = await base44.entities.CalculoComerciante.list();
      setSalvos(Array.isArray(lista) ? lista : []);
    } catch {
      // Lista é complementar; se falhar, a calculadora continua funcionando.
    }
  };

  useEffect(() => { carregarSalvos(); }, []);

  const r = useMemo(() => {
    const inv = parseBR(investimento);
    const pp = parseBR(precoPacote);
    const up = Math.floor(parseBR(unidadesPacote));
    const pv = parseBR(precoVenda);
    const listaCustos = custosAdicionais
      .map((c) => ({ nome: (c.nome || '').trim() || 'Custo adicional', valor: parseBR(c.valor) }))
      .filter((c) => c.valor > 0);
    const oc = listaCustos.reduce((soma, c) => soma + c.valor, 0);

    const alvoUnidades = Math.max(Math.floor(parseBR(qtdUnidades)), 0);
    const pacotes = modo === 'quantidade'
      ? Math.max(Math.floor(parseBR(qtdFardos)), 0)
      : modo === 'unidades'
        ? (up > 0 && alvoUnidades > 0 ? Math.ceil(alvoUnidades / up) : 0)
        : (pp > 0 ? Math.floor(inv / pp) : 0);
    const unidades = pacotes * Math.max(up, 0);
    const custoMercadoria = pacotes * pp;
    const custoTotal = custoMercadoria + oc;
    const sobra = inv - custoMercadoria;
    const custoUnidade = unidades > 0 ? custoTotal / unidades : 0;
    const unidadesVendidas = modo === 'unidades' ? Math.min(alvoUnidades, unidades) : unidades;
    const sobraUnidades = Math.max(unidades - alvoUnidades, 0);
    const receita = unidadesVendidas * pv;
    const lucro = receita - custoTotal;
    const margem = receita > 0 ? (lucro / receita) * 100 : 0;
    const equilibrio = pv > 0 ? Math.ceil(custoTotal / pv) : 0;

    return { pacotes, unidades, unidadesVendidas, sobraUnidades, custoMercadoria, custoTotal, sobra, custoUnidade, receita, lucro, margem, equilibrio, listaCustos, totalCustosAdicionais: oc };
  }, [modo, investimento, qtdFardos, qtdUnidades, precoPacote, unidadesPacote, precoVenda, custosAdicionais]);

  const temConta = r.pacotes > 0 && parseBR(precoPacote) > 0 && parseBR(unidadesPacote) > 0 && parseBR(precoVenda) > 0;

  const calcular = () => {
    setMensagem(''); setErro('');
    if (!temConta) {
      setErro('Preencha os valores primeiro: valor, fardos ou unidades a vender, preço do fardo, unidades por pacote e preço de venda.');
      return;
    }
    setResultado({
      modo, investimento, qtdFardos, qtdUnidades, precoPacote, unidadesPacote, precoVenda, custosAdicionais: custosAdicionais.map((c) => ({ ...c })), r,
    });
    setDesatualizado(false);
  };

  const salvar = async () => {
    setMensagem(''); setErro('');
    if (!resultado || desatualizado) {
      setErro('Aperte Calcular primeiro e confira o resultado — só dá pra salvar o cálculo atual.');
      return;
    }
    const snap = resultado;
    const sr = snap.r;
    setSalvando(true);
    try {
      await base44.entities.CalculoComerciante.create({
        modo: snap.modo,
        investimento: snap.modo === 'valor' ? parseBR(snap.investimento) : null,
        quantidade_fardos: snap.modo === 'quantidade' ? Math.floor(parseBR(snap.qtdFardos)) : sr.pacotes,
        preco_fardo: parseBR(snap.precoPacote),
        unidades_por_pacote: Math.floor(parseBR(snap.unidadesPacote)),
        preco_venda: parseBR(snap.precoVenda),
        outros_custos: sr.totalCustosAdicionais,
        custos_adicionais: sr.listaCustos,
        pacotes: sr.pacotes,
        unidades: sr.unidades,
        custo_total: sr.custoTotal,
        receita: sr.receita,
        lucro: sr.lucro,
        margem: Number(sr.margem.toFixed(2)),
        ponto_equilibrio: sr.equilibrio,
      });
      setMensagem('Cálculo salvo no banco de dados. ✓');
      await carregarSalvos();
    } catch (e) {
      setErro(e?.message || 'Não foi possível salvar. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const apagar = async (id) => {
    try {
      await base44.entities.CalculoComerciante.delete(id);
      setSalvos((s) => s.filter((i) => i.id !== id));
    } catch (e) {
      setErro(e?.message || 'Não foi possível apagar.');
    }
  };

  // Exportação (mesmo padrão da Contabilidade): PDF por janela de impressão, Excel, CSV e JSON.
  const nomeModo = (m) => (m === 'quantidade' ? 'Pela quantidade de fardos' : m === 'unidades' ? 'Pelas unidades a vender' : 'Pelo valor que tenho');

  // Normaliza o resultado atual ou um cálculo salvo num objeto único de exportação.
  const dadosExportacao = (fonte) => {
    if (fonte && fonte.r) { // foto do botão Calcular
      const sr = fonte.r;
      return {
        titulo: 'Calculadora do Comerciante — Perseus',
        gerado_em: new Date().toLocaleString('pt-BR'),
        modo: nomeModo(fonte.modo),
        entradas: {
          investimento: fonte.modo === 'valor' ? parseBR(fonte.investimento) : null,
          quantidade_fardos: fonte.modo === 'quantidade' ? Math.floor(parseBR(fonte.qtdFardos)) : null,
          unidades_a_vender: fonte.modo === 'unidades' ? Math.floor(parseBR(fonte.qtdUnidades)) : null,
          preco_fardo: parseBR(fonte.precoPacote),
          unidades_por_pacote: Math.floor(parseBR(fonte.unidadesPacote)),
          preco_venda_unidade: parseBR(fonte.precoVenda),
          outros_custos: sr.totalCustosAdicionais,
          custos_adicionais: sr.listaCustos,
        },
        resultados: {
          fardos: sr.pacotes,
          total_unidades: sr.unidades,
          unidades_vendidas: sr.unidadesVendidas,
          sobra_unidades: sr.sobraUnidades,
          custo_mercadoria: sr.custoMercadoria,
          custo_total: sr.custoTotal,
          sobra_investimento: fonte.modo === 'valor' ? sr.sobra : null,
          custo_por_unidade: sr.custoUnidade,
          receita: sr.receita,
          lucro: sr.lucro,
          margem_percentual: Number(sr.margem.toFixed(2)),
          ponto_equilibrio_unidades: sr.equilibrio,
        },
      };
    }
    const s = fonte || {}; // cálculo salvo no banco
    return {
      titulo: 'Calculadora do Comerciante — Perseus',
      gerado_em: new Date().toLocaleString('pt-BR'),
      salvo_em: fmtData(s.created_date),
      modo: nomeModo(s.modo),
      entradas: {
        investimento: s.investimento ?? null,
        quantidade_fardos: s.quantidade_fardos ?? null,
        preco_fardo: s.preco_fardo ?? null,
        unidades_por_pacote: s.unidades_por_pacote ?? null,
        preco_venda_unidade: s.preco_venda ?? null,
        outros_custos: s.outros_custos ?? null,
        custos_adicionais: Array.isArray(s.custos_adicionais) ? s.custos_adicionais : [],
      },
      resultados: {
        fardos: s.pacotes ?? null,
        total_unidades: s.unidades ?? null,
        custo_total: s.custo_total ?? null,
        receita: s.receita ?? null,
        lucro: s.lucro ?? null,
        margem_percentual: s.margem ?? null,
        ponto_equilibrio_unidades: s.ponto_equilibrio ?? null,
      },
    };
  };

  const linhasExportacao = (d) => {
    const moeda = (v) => (v == null ? '' : formatCurrency(v));
    const num = (v) => (v == null ? '' : fmtNum(v));
    const linhas = [['Seção', 'Campo', 'Valor'], ['Cálculo', 'Modo', d.modo], ['Cálculo', 'Gerado em', d.gerado_em]];
    if (d.salvo_em) linhas.push(['Cálculo', 'Salvo em', d.salvo_em]);
    const e = d.entradas;
    if (e.investimento != null) linhas.push(['Entradas', 'Valor disponível para investir', moeda(e.investimento)]);
    if (e.quantidade_fardos != null) linhas.push(['Entradas', 'Quantidade de fardos', num(e.quantidade_fardos)]);
    if (e.unidades_a_vender != null) linhas.push(['Entradas', 'Unidades que quero vender', num(e.unidades_a_vender)]);
    linhas.push(['Entradas', 'Preço do fardo/pacote', moeda(e.preco_fardo)]);
    linhas.push(['Entradas', 'Unidades por pacote', num(e.unidades_por_pacote)]);
    linhas.push(['Entradas', 'Preço de venda por unidade', moeda(e.preco_venda_unidade)]);
    (e.custos_adicionais || []).forEach((c) => linhas.push(['Custos adicionais', c.nome || 'Custo adicional', moeda(c.valor)]));
    linhas.push(['Entradas', 'Total de custos adicionais', moeda(e.outros_custos)]);
    const r = d.resultados;
    linhas.push(['Resultados', 'Fardos', num(r.fardos)]);
    linhas.push(['Resultados', 'Total de unidades', num(r.total_unidades)]);
    if (r.unidades_vendidas != null) linhas.push(['Resultados', 'Unidades vendidas', num(r.unidades_vendidas)]);
    if (r.sobra_unidades != null) linhas.push(['Resultados', 'Sobra de unidades', num(r.sobra_unidades)]);
    if (r.custo_mercadoria != null) linhas.push(['Resultados', 'Custo da mercadoria', moeda(r.custo_mercadoria)]);
    linhas.push(['Resultados', 'Custo total', moeda(r.custo_total)]);
    if (r.sobra_investimento != null) linhas.push(['Resultados', 'Sobra do investimento', moeda(r.sobra_investimento)]);
    if (r.custo_por_unidade != null) linhas.push(['Resultados', 'Custo por unidade', moeda(r.custo_por_unidade)]);
    linhas.push(['Resultados', 'Receita', moeda(r.receita)]);
    linhas.push(['Resultados', 'Lucro', moeda(r.lucro)]);
    linhas.push(['Resultados', 'Margem de lucro', r.margem_percentual == null ? '' : String(r.margem_percentual).replace('.', ',') + '%']);
    linhas.push(['Resultados', 'Ponto de equilíbrio (unidades)', num(r.ponto_equilibrio_unidades)]);
    return linhas;
  };

  const baixar = (nome, conteudo, tipo) => {
    const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    const a = document.createElement('a');
    a.href = url; a.download = nome; a.click();
    URL.revokeObjectURL(url);
  };
  const exportarCSV = (fonte) => baixar('calculo-comerciante-perseus.csv',
    '﻿' + linhasExportacao(dadosExportacao(fonte)).map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n'),
    'text/csv;charset=utf-8');
  const exportarExcel = (fonte) => baixar('calculo-comerciante-perseus.xls',
    '﻿<html><head><meta charset="utf-8"></head><body><table border="1">' +
    linhasExportacao(dadosExportacao(fonte)).map((l) => '<tr>' + l.map((c) => `<td>${String(c).replace(/</g, '&lt;')}</td>`).join('') + '</tr>').join('') +
    '</table></body></html>',
    'application/vnd.ms-excel;charset=utf-8');
  const exportarJSON = (fonte) => baixar('calculo-comerciante-perseus.json', JSON.stringify(dadosExportacao(fonte), null, 2), 'application/json;charset=utf-8');
  const exportarPDF = (fonte) => {
    const d = dadosExportacao(fonte);
    const linhas = linhasExportacao(d).slice(1)
      .map((l) => `<tr><td>${l[0]}</td><td>${l[1]}</td><td style="text-align:right">${l[2]}</td></tr>`).join('');
    const w = window.open('', '_blank');
    if (!w) { setErro('O navegador bloqueou a janela do PDF. Libere pop-ups e tente de novo.'); return; }
    w.document.write(`<html><head><title>Calculadora do Comerciante — Perseus</title><meta charset="utf-8">
      <style>body{font-family:Arial,sans-serif;padding:32px;color:#0f172a}h1{font-size:20px}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{border:1px solid #cbd5e1;padding:8px;font-size:13px}th{background:#f1f5f9;text-align:left}</style></head>
      <body><h1>Calculadora do Comerciante — Perseus</h1><p>${d.modo} · ${d.gerado_em}</p>
      <table><tr><th>Seção</th><th>Campo</th><th>Valor</th></tr>${linhas}</table>
      </body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };


  // Enviar no WhatsApp: gera o arquivo e abre a folha de compartilhamento do celular
  // (Web Share API), onde ele escolhe o WhatsApp. Sem suporte, baixa o arquivo e avisa.
  const conteudoExcel = (fonte) =>
    '\ufeff<html><head><meta charset="utf-8"></head><body><table border="1">' +
    linhasExportacao(dadosExportacao(fonte)).map((l) => '<tr>' + l.map((c) => `<td>${String(c).replace(/</g, '&lt;')}</td>`).join('') + '</tr>').join('') +
    '</table></body></html>';
  const enviarWhatsApp = async (fonte) => {
    const nome = 'calculo-comerciante-perseus.xls';
    const conteudo = conteudoExcel(fonte);
    const arquivo = new File([conteudo], nome, { type: 'application/vnd.ms-excel' });
    if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo], title: 'Calculadora do Comerciante — Perseus', text: 'Cálculo do Perseus' });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return; // ele cancelou o compartilhamento
      }
    }
    baixar(nome, conteudo, 'application/vnd.ms-excel;charset=utf-8');
    setMensagem('Seu aparelho não abriu o compartilhamento — baixei o arquivo. No WhatsApp, anexe em Documentos (pasta Downloads).');
  };

  const botoesExportar = (fonte, compacto = false) => (
    <div>
      <button type="button" onClick={() => enviarWhatsApp(fonte)} className="w-full mb-2 rounded-lg bg-[#25D366] hover:bg-[#1eb856] text-white font-medium px-3 py-2.5 text-sm flex items-center justify-center gap-1.5"><MessageCircle className="w-4 h-4" /> Enviar no WhatsApp</button>
    <div className={`grid ${compacto ? 'grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'} gap-2`}>
      <button type="button" onClick={() => exportarPDF(fonte)} className="rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-3 py-2.5 text-sm flex items-center justify-center gap-1.5"><Printer className="w-4 h-4" /> PDF</button>
      <button type="button" onClick={() => exportarExcel(fonte)} className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-3 py-2.5 text-sm flex items-center justify-center gap-1.5"><FileSpreadsheet className="w-4 h-4" /> Excel</button>
      <button type="button" onClick={() => exportarCSV(fonte)} className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium px-3 py-2.5 text-sm flex items-center justify-center gap-1.5"><FileText className="w-4 h-4" /> CSV</button>
      <button type="button" onClick={() => exportarJSON(fonte)} className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium px-3 py-2.5 text-sm flex items-center justify-center gap-1.5"><FileJson className="w-4 h-4" /> JSON</button>
    </div>
    </div>
  );

  const alterar = (setValor) => (v) => {
    setValor(v);
    if (resultado) setDesatualizado(true);
    setMensagem('');
  };

  const campo = (label, valor, setValor, placeholder) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        value={valor}
        onChange={(e) => alterar(setValor)(e.target.value)}
        inputMode="decimal"
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
      />
    </div>
  );

  const alterarCustos = (novos) => {
    setCustosAdicionais(novos);
    if (resultado) setDesatualizado(true);
    setMensagem('');
  };
  const mudarCusto = (i, campoNome, valor) =>
    alterarCustos(custosAdicionais.map((c, j) => (j === i ? { ...c, [campoNome]: valor } : c)));
  const adicionarCusto = () => alterarCustos([...custosAdicionais, { nome: '', valor: '' }]);
  const removerCusto = (i) => {
    const novos = custosAdicionais.filter((_, j) => j !== i);
    alterarCustos(novos.length ? novos : [{ nome: '', valor: '' }]);
  };
  const totalCustosDigitados = custosAdicionais.reduce((soma, c) => soma + parseBR(c.valor), 0);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Calculadora do Comerciante"
        subtitle="Preencha os valores, aperte Calcular e veja o resultado. Se gostar, aí sim você salva — nada é salvo sozinho."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="p-6 lg:col-span-1">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-cyan-600" /> Sua compra
          </h2>
          <div className="grid grid-cols-3 gap-2 mb-4">
            <button type="button" onClick={() => alterar(setModo)('valor')}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium border ${modo === 'valor' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white text-slate-700 border-slate-300'}`}>
              Pelo valor que tenho
            </button>
            <button type="button" onClick={() => alterar(setModo)('quantidade')}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium border ${modo === 'quantidade' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white text-slate-700 border-slate-300'}`}>
              Pela quantidade de fardos
            </button>
            <button type="button" onClick={() => alterar(setModo)('unidades')}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium border ${modo === 'unidades' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white text-slate-700 border-slate-300'}`}>
              Pelas unidades a vender
            </button>
          </div>
          <div className="space-y-4">
            {modo === 'valor'
              ? campo('Valor disponível para investir (R$)', investimento, setInvestimento, 'Ex.: 700')
              : modo === 'quantidade'
                ? campo('Quantidade de fardos', qtdFardos, setQtdFardos, 'Ex.: 50')
                : campo('Unidades que quero vender', qtdUnidades, setQtdUnidades, 'Ex.: 600')}
            {campo('Preço do fardo/pacote (R$)', precoPacote, setPrecoPacote, 'Ex.: 9')}
            {campo('Unidades por pacote', unidadesPacote, setUnidadesPacote, 'Ex.: 12')}
            {campo('Preço de venda por unidade (R$)', precoVenda, setPrecoVenda, 'Ex.: 5')}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Custos adicionais (opcional)</label>
              <p className="text-xs text-slate-400 mb-2">Coloque o nome e o valor de cada custo — ex.: gelo, transporte, isopor. Ao adicionar, aparece um novo espaço embaixo para outro custo.</p>
              <div className="space-y-2">
                {custosAdicionais.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={c.nome}
                      onChange={(e) => mudarCusto(i, 'nome', e.target.value)}
                      placeholder="Nome do custo (ex.: gelo)"
                      className="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                    <input
                      value={c.valor}
                      onChange={(e) => mudarCusto(i, 'valor', e.target.value)}
                      inputMode="decimal"
                      placeholder="Valor (R$)"
                      className="w-28 shrink-0 rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                    {(custosAdicionais.length > 1 || c.nome || c.valor) && (
                      <button type="button" onClick={() => removerCusto(i)} aria-label="Remover este custo"
                        className="shrink-0 rounded-lg border border-slate-300 px-2 text-slate-500 hover:text-red-600 hover:border-red-300">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={adicionarCusto}
                className="mt-2 w-full rounded-lg border border-dashed border-cyan-400 text-cyan-700 hover:bg-cyan-50 font-medium px-3 py-2.5 text-sm flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" /> Confirmar e adicionar outro custo
              </button>
              {totalCustosDigitados > 0 && (
                <p className="text-sm text-slate-600 mt-2">Total de custos adicionais: <b className="text-slate-900">{formatCurrency(totalCustosDigitados)}</b></p>
              )}
            </div>
          </div>
          <button type="button" onClick={calcular}
            className="mt-5 w-full rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-4 py-3 flex items-center justify-center gap-2">
            <Calculator className="w-5 h-5" /> Calcular
          </button>
          {resultado && !desatualizado && (
            <button type="button" onClick={salvar} disabled={salvando}
              className="mt-3 w-full rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-medium px-4 py-3 flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> {salvando ? 'Salvando…' : 'Salvar'}
            </button>
          )}
          {resultado && desatualizado && (
            <p className="mt-3 text-sm text-amber-700 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
              Você alterou os valores — o resultado ficou desatualizado. Aperte <b>Calcular</b> de novo para atualizar e poder salvar.
            </p>
          )}
          {mensagem && (
            <p className="mt-3 text-sm text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {mensagem}
            </p>
          )}
          {erro && <p className="mt-3 text-sm text-red-600">{erro}</p>}
          <p className="text-xs text-slate-400 mt-4">
            Os campos começam vazios para você preencher. Primeiro aperte Calcular, confira o resultado e só depois, se gostar, aperte Salvar.
          </p>
        </Card>

        {!resultado ? (
          <Card className="p-6 lg:col-span-2 flex items-center justify-center text-center">
            <p className="text-sm text-slate-500">Preencha os valores ao lado e aperte <b className="text-slate-800">Calcular</b> para ver o resultado aqui.</p>
          </Card>
        ) : (
        <div className={`lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 ${desatualizado ? 'opacity-50' : ''}`}>
          <StatCard title={resultado.modo === 'quantidade' ? 'Fardos comprados' : resultado.modo === 'unidades' ? 'Fardos que precisa comprar' : 'Pacotes que dá pra comprar'} value={fmtNum(resultado.r.pacotes)} icon={Boxes} color="cyan" />
          <StatCard title="Total de unidades" value={fmtNum(resultado.r.unidades)} icon={Package} color="blue" />
          <StatCard title={resultado.modo === 'unidades' ? 'Custo total a investir' : 'Custo total'} value={formatCurrency(resultado.r.custoTotal)} icon={Wallet} color="amber" />
          {resultado.modo === 'quantidade'
            ? <StatCard title="Custo dos fardos" value={formatCurrency(resultado.r.custoMercadoria)} icon={DollarSign} color="purple" />
            : resultado.modo === 'unidades'
              ? <StatCard title="Sobra de unidades" value={fmtNum(resultado.r.sobraUnidades)} icon={Package} color="purple" />
              : <StatCard title="Sobra do investimento" value={formatCurrency(resultado.r.sobra)} icon={DollarSign} color="purple" />}
          <StatCard title="Custo por unidade" value={formatCurrency(resultado.r.custoUnidade)} icon={Package} color="blue" />
          <StatCard title={resultado.modo === 'unidades' ? 'Receita das unidades a vender' : 'Receita vendendo tudo'} value={formatCurrency(resultado.r.receita)} icon={TrendingUp} color="emerald" />
          <StatCard
            title="Lucro"
            value={formatCurrency(resultado.r.lucro)}
            icon={TrendingUp}
            color={resultado.r.lucro >= 0 ? 'emerald' : 'red'}
          />
          <StatCard title="Margem de lucro" value={resultado.r.margem.toFixed(1).replace('.', ',') + '%'} icon={Percent} color="cyan" />
        </div>
        )}
      </div>

      {resultado && resultado.r.listaCustos && resultado.r.listaCustos.length > 0 && (
        <Card className={`p-6 mb-6 ${desatualizado ? 'opacity-50' : ''}`}>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Custos adicionais</h3>
          <div className="space-y-1.5">
            {resultado.r.listaCustos.map((c, i) => (
              <div key={i} className="flex items-center justify-between text-sm text-slate-700">
                <span>{c.nome}</span>
                <b className="text-slate-900">{formatCurrency(c.valor)}</b>
              </div>
            ))}
            <div className="flex items-center justify-between text-sm border-t border-slate-200 pt-2 mt-2">
              <span className="font-medium text-slate-900">Total de custos adicionais</span>
              <b className="text-slate-900">{formatCurrency(resultado.r.totalCustosAdicionais)}</b>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6 mb-6">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Ponto de equilíbrio</p>
            <p className="text-base text-slate-900 mt-1">
              {resultado ? (
                <>
                  Você precisa vender <b>{fmtNum(resultado.r.equilibrio)} unidades</b> para pagar o custo total
                  {resultado.r.unidades > 0 && (
                    <> — de {fmtNum(resultado.r.unidades)} unidades compradas, as outras <b>{fmtNum(Math.max(resultado.r.unidades - resultado.r.equilibrio, 0))}</b> são lucro.</>
                  )}
                </>
              ) : 'Preencha os valores e aperte Calcular para ver quantas unidades precisa vender para empatar.'}
            </p>
          </div>
        </div>
      </Card>

      {resultado && !desatualizado && (
        <Card className="p-6 mb-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2"><Download className="w-4 h-4 text-cyan-600" /> Exportar este cálculo</h3>
          {botoesExportar(resultado)}
          <p className="text-xs text-slate-400 mt-3">No PDF, abre a janela de impressão — escolha “Salvar como PDF”.</p>
        </Card>
      )}

      {salvos.length > 0 && (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Cálculos salvos</h2>
          <div className="space-y-3">
            {salvos.map((s) => (
              <div key={s.id} className="rounded-lg border border-slate-200 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                <div className="text-sm text-slate-700">
                  <b className="text-slate-900">{fmtNum(s.pacotes)} fardos</b> · {fmtNum(s.unidades)} unidades · custo {formatCurrency(s.custo_total || 0)} · receita {formatCurrency(s.receita || 0)} ·{' '}
                  <b className={s.lucro >= 0 ? 'text-emerald-700' : 'text-red-600'}>lucro {formatCurrency(s.lucro || 0)}</b>
                  {Array.isArray(s.custos_adicionais) && s.custos_adicionais.length > 0 && (
                    <span className="block text-xs text-slate-500 mt-0.5">
                      Custos adicionais: {s.custos_adicionais.map((c) => `${c.nome} ${formatCurrency(c.valor || 0)}`).join(' · ')}
                    </span>
                  )}
                  <span className="block text-xs text-slate-400 mt-0.5">{fmtData(s.created_date)}</span>
                </div>
                <button type="button" onClick={() => apagar(s.id)} aria-label="Apagar cálculo salvo"
                  className="shrink-0 rounded-lg border border-slate-300 p-2 text-slate-500 hover:text-red-600 hover:border-red-300">
                  <Trash2 className="w-4 h-4" />
                </button>
                </div>
                <div className="mt-3">{botoesExportar(s, true)}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
