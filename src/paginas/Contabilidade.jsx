import React, { useEffect, useMemo, useState } from 'react';
import { PageHeader, Card, StatCard, formatCurrency } from '@/componentes/ui-kit';
import { base44 } from '@/API/base44Client';
import { Landmark, Building2, Percent, FileText, Save, Trash2, CheckCircle2, AlertTriangle, Download, FileSpreadsheet, FileJson, Printer } from 'lucide-react';

// Converte texto em formato brasileiro ("1.234,56") para número.
function parseBR(valor) {
  if (typeof valor !== 'string') return Number(valor) || 0;
  const limpo = valor.replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
  const n = parseFloat(limpo);
  return Number.isFinite(n) ? n : 0;
}
const fmtPct = (v) => (Number.isFinite(v) ? v : 0).toFixed(2).replace('.', ',') + '%';
const fmtData = (d) => (d ? new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');

function mascaraCNPJ(v) {
  const d = String(v || '').replace(/\D/g, '').slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}
function cnpjValido(v) {
  const d = String(v || '').replace(/\D/g, '');
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const calc = (base) => {
    let soma = 0; let peso = base.length - 7;
    for (let i = 0; i < base.length; i++) { soma += Number(base[i]) * peso--; if (peso < 2) peso = 9; }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return calc(d.slice(0, 12)) === Number(d[12]) && calc(d.slice(0, 13)) === Number(d[13]);
}

const AVISO = 'Estimativa para organização — não substitui contador nem a declaração oficial; confira as tabelas vigentes da Receita Federal.';

// Tabela progressiva anual de referência (editável na tela).
const FAIXAS_IR_PADRAO = [
  { limite: '28.467,20', aliquota: '0', deducao: '0' },
  { limite: '33.919,80', aliquota: '7,5', deducao: '2.135,04' },
  { limite: '45.012,60', aliquota: '15', deducao: '4.679,03' },
  { limite: '55.976,16', aliquota: '22,5', deducao: '7.052,97' },
  { limite: '', aliquota: '27,5', deducao: '10.852,78' },
];

const SIMPLES_REFERENCIA = [
  ['Até R$ 180 mil/ano', '4,00% a 6,00%'],
  ['R$ 180 mil a R$ 360 mil', '7,30% a 11,20%'],
  ['R$ 360 mil a R$ 720 mil', '9,50% a 14,70%'],
  ['R$ 720 mil a R$ 1,8 mi', '10,70% a 21,00%'],
  ['R$ 1,8 mi a R$ 3,6 mi', '14,30% a 30,30%'],
  ['R$ 3,6 mi a R$ 4,8 mi', '19,00% a 33,00%'],
];

export default function Contabilidade() {
  // Campos começam VAZIOS: quem preenche é o usuário. Nada salva sozinho.
  const [razaoSocial, setRazaoSocial] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [regime, setRegime] = useState('MEI');
  const [atividade, setAtividade] = useState('');
  const [fatMensal, setFatMensal] = useState('');
  const [fatAnual, setFatAnual] = useState('');

  // Alíquotas/valores de referência, editáveis pelo usuário.
  const [dasMei, setDasMei] = useState('76,90');
  const [aliquotaSimples, setAliquotaSimples] = useState('6');
  const [presuncaoIrpj, setPresuncaoIrpj] = useState('8');
  const [presuncaoCsll, setPresuncaoCsll] = useState('12');
  const [pis, setPis] = useState('0,65');
  const [cofins, setCofins] = useState('3');
  const [issIcms, setIssIcms] = useState('5');
  const [margemLucro, setMargemLucro] = useState('10');
  const [pisReal, setPisReal] = useState('1,65');
  const [cofinsReal, setCofinsReal] = useState('7,6');

  // Imposto de Renda Pessoa Física (organizador anual).
  const [rendTributaveis, setRendTributaveis] = useState('');
  const [rendIsentos, setRendIsentos] = useState('');
  const [dedInss, setDedInss] = useState('');
  const [qtdDependentes, setQtdDependentes] = useState('');
  const [valorDependente, setValorDependente] = useState('2.275,08');
  const [dedEducacao, setDedEducacao] = useState('');
  const [dedSaude, setDedSaude] = useState('');
  const [dedPrevidencia, setDedPrevidencia] = useState('');
  const [impostoRetido, setImpostoRetido] = useState('');
  const [faixasIr, setFaixasIr] = useState(FAIXAS_IR_PADRAO);

  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [salvos, setSalvos] = useState([]);

  const carregarSalvos = async () => {
    try {
      const lista = await base44.entities.ContabilidadeRegistro.list();
      setSalvos(Array.isArray(lista) ? lista : []);
    } catch { /* lista complementar */ }
  };
  useEffect(() => { carregarSalvos(); }, []);

  const cnpjOk = cnpj.replace(/\D/g, '').length === 0 ? null : cnpjValido(cnpj);

  const trib = useMemo(() => {
    const mensal = parseBR(fatMensal);
    const anual = parseBR(fatAnual) > 0 ? parseBR(fatAnual) : mensal * 12;
    const baseMensal = mensal > 0 ? mensal : anual / 12;
    let impostoMensal = 0;
    const detalhes = [];
    if (regime === 'MEI') {
      impostoMensal = parseBR(dasMei);
      detalhes.push(['DAS-MEI (valor fixo mensal editável)', impostoMensal]);
    } else if (regime === 'Simples Nacional') {
      impostoMensal = baseMensal * parseBR(aliquotaSimples) / 100;
      detalhes.push([`DAS Simples (${fmtPct(parseBR(aliquotaSimples))} do faturamento)`, impostoMensal]);
    } else if (regime === 'Lucro Presumido') {
      const irpj = baseMensal * parseBR(presuncaoIrpj) / 100 * 0.15;
      const csll = baseMensal * parseBR(presuncaoCsll) / 100 * 0.09;
      const p = baseMensal * parseBR(pis) / 100;
      const c = baseMensal * parseBR(cofins) / 100;
      const i = baseMensal * parseBR(issIcms) / 100;
      detalhes.push(['IRPJ (15% sobre a presunção)', irpj], ['CSLL (9% sobre a presunção)', csll], ['PIS', p], ['COFINS', c], ['ISS/ICMS', i]);
      impostoMensal = irpj + csll + p + c + i;
    } else if (regime === 'Lucro Real') {
      const lucro = baseMensal * parseBR(margemLucro) / 100;
      const irpj = lucro * 0.15;
      const csll = lucro * 0.09;
      const p = baseMensal * parseBR(pisReal) / 100;
      const c = baseMensal * parseBR(cofinsReal) / 100;
      detalhes.push(['IRPJ (15% sobre o lucro)', irpj], ['CSLL (9% sobre o lucro)', csll], ['PIS', p], ['COFINS', c]);
      impostoMensal = irpj + csll + p + c;
    }
    return {
      mensal: baseMensal, anual, impostoMensal,
      impostoAnual: impostoMensal * 12,
      carga: baseMensal > 0 ? (impostoMensal / baseMensal) * 100 : 0,
      detalhes,
    };
  }, [fatMensal, fatAnual, regime, dasMei, aliquotaSimples, presuncaoIrpj, presuncaoCsll, pis, cofins, issIcms, margemLucro, pisReal, cofinsReal]);

  const irpf = useMemo(() => {
    const rendimentos = parseBR(rendTributaveis);
    const deducoes = parseBR(dedInss)
      + Math.floor(parseBR(qtdDependentes)) * parseBR(valorDependente)
      + parseBR(dedEducacao) + parseBR(dedSaude) + parseBR(dedPrevidencia);
    const base = Math.max(rendimentos - deducoes, 0);
    const faixa = faixasIr.find((f) => parseBR(f.limite) === 0 || base <= parseBR(f.limite)) || faixasIr[faixasIr.length - 1];
    const imposto = Math.max(base * parseBR(faixa.aliquota) / 100 - parseBR(faixa.deducao), 0);
    const saldo = imposto - parseBR(impostoRetido);
    return { rendimentos, isentos: parseBR(rendIsentos), deducoes, base, aliquota: parseBR(faixa.aliquota), imposto, retido: parseBR(impostoRetido), saldo };
  }, [rendTributaveis, rendIsentos, dedInss, qtdDependentes, valorDependente, dedEducacao, dedSaude, dedPrevidencia, impostoRetido, faixasIr]);

  const dados = () => ({
    empresa: { razao_social: razaoSocial, cnpj, regime, atividade, faturamento_mensal: trib.mensal, faturamento_anual: trib.anual },
    tributacao_estimada: { imposto_mensal: trib.impostoMensal, imposto_anual: trib.impostoAnual, carga_percentual: Number(trib.carga.toFixed(2)), detalhes: trib.detalhes.map(([nome, valor]) => ({ nome, valor_mensal: valor })) },
    imposto_de_renda_pf: { rendimentos_tributaveis: irpf.rendimentos, rendimentos_isentos: irpf.isentos, deducoes: irpf.deducoes, base_calculo: irpf.base, aliquota_faixa: irpf.aliquota, imposto_estimado: irpf.imposto, imposto_retido_fonte: irpf.retido, saldo: irpf.saldo, resultado: irpf.saldo >= 0 ? 'a pagar' : 'a restituir' },
    aviso: AVISO,
    gerado_em: new Date().toISOString(),
  });

  const linhasExportacao = () => {
    const d = dados();
    const linhas = [['Seção', 'Campo', 'Valor']];
    const add = (secao, obj) => Object.entries(obj).forEach(([k, v]) => {
      if (Array.isArray(v)) v.forEach((item) => linhas.push([secao, item.nome, formatCurrency(item.valor_mensal)]));
      else linhas.push([secao, k, typeof v === 'number' ? formatCurrency(v) : String(v ?? '')]);
    });
    add('Empresa', d.empresa);
    add('Tributação estimada', d.tributacao_estimada);
    add('Imposto de Renda PF', d.imposto_de_renda_pf);
    linhas.push(['Aviso', '', AVISO]);
    return linhas;
  };

  const baixar = (nome, conteudo, tipo) => {
    const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    const a = document.createElement('a');
    a.href = url; a.download = nome; a.click();
    URL.revokeObjectURL(url);
  };
  const exportarCSV = () => baixar('contabilidade-perseus.csv',
    '﻿' + linhasExportacao().map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n'),
    'text/csv;charset=utf-8');
  const exportarExcel = () => baixar('contabilidade-perseus.xls',
    '﻿<html><head><meta charset="utf-8"></head><body><table border="1">' +
    linhasExportacao().map((l) => '<tr>' + l.map((c) => `<td>${String(c).replace(/</g, '&lt;')}</td>`).join('') + '</tr>').join('') +
    '</table></body></html>',
    'application/vnd.ms-excel;charset=utf-8');
  const exportarJSON = () => baixar('contabilidade-perseus.json', JSON.stringify(dados(), null, 2), 'application/json;charset=utf-8');
  const exportarPDF = () => {
    const linhas = linhasExportacao().slice(1)
      .map((l) => `<tr><td>${l[0]}</td><td>${l[1]}</td><td style="text-align:right">${l[2]}</td></tr>`).join('');
    const w = window.open('', '_blank');
    if (!w) { setErro('O navegador bloqueou a janela do PDF. Libere pop-ups e tente de novo.'); return; }
    w.document.write(`<html><head><title>Contabilidade — Perseus</title><meta charset="utf-8">
      <style>body{font-family:Arial,sans-serif;padding:32px;color:#0f172a}h1{font-size:20px}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{border:1px solid #cbd5e1;padding:8px;font-size:13px}th{background:#f1f5f9;text-align:left}.aviso{margin-top:20px;font-size:12px;color:#b45309}</style></head>
      <body><h1>Contabilidade — Perseus</h1><p>${razaoSocial || 'Empresa'} ${cnpj ? '· CNPJ ' + cnpj : ''} · ${regime}</p>
      <table><tr><th>Seção</th><th>Campo</th><th>Valor</th></tr>${linhas}</table>
      <p class="aviso">${AVISO}</p></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const salvar = async () => {
    setMensagem(''); setErro('');
    if (cnpjOk === false) { setErro('O CNPJ digitado não passou na validação dos dígitos verificadores. Confira e corrija.'); return; }
    setSalvando(true);
    try {
      await base44.entities.ContabilidadeRegistro.create(dados());
      setMensagem('Registro salvo no banco de dados. ✓');
      await carregarSalvos();
    } catch (e) {
      setErro(e?.message || 'Não foi possível salvar. Tente novamente.');
    } finally { setSalvando(false); }
  };
  const apagar = async (id) => {
    try {
      await base44.entities.ContabilidadeRegistro.delete(id);
      setSalvos((s) => s.filter((i) => i.id !== id));
    } catch (e) { setErro(e?.message || 'Não foi possível apagar.'); }
  };

  const campo = (label, valor, setValor, placeholder, inputMode = 'decimal') => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input value={valor} onChange={(e) => setValor(e.target.value)} inputMode={inputMode} placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500" />
    </div>
  );
  const titulo = (Icone, texto) => (
    <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
      <Icone className="w-5 h-5 text-cyan-600" /> {texto}
    </h2>
  );

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader title="Contabilidade"
        subtitle="Tributação, CNPJ e Imposto de Renda organizados num lugar só. Campos vazios para você preencher — nada salva sozinho." />

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800"><b>Aviso:</b> {AVISO}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card className="p-6">
          {titulo(Building2, 'Empresa e CNPJ')}
          <div className="space-y-4">
            {campo('Razão social / nome', razaoSocial, setRazaoSocial, 'Ex.: Minha Empresa LTDA', 'text')}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">CNPJ</label>
              <input value={cnpj} onChange={(e) => setCnpj(mascaraCNPJ(e.target.value))} inputMode="numeric"
                placeholder="00.000.000/0001-00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500" />
              {cnpjOk === true && <p className="text-xs text-emerald-700 mt-1 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> CNPJ válido.</p>}
              {cnpjOk === false && <p className="text-xs text-red-600 mt-1">CNPJ inválido — confira os dígitos.</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Regime tributário</label>
              <select value={regime} onChange={(e) => setRegime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500">
                {['MEI', 'Simples Nacional', 'Lucro Presumido', 'Lucro Real', 'Pessoa Física'].map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            {campo('Atividade (o que a empresa faz)', atividade, setAtividade, 'Ex.: comércio de bebidas', 'text')}
            <div className="grid grid-cols-2 gap-3">
              {campo('Faturamento mensal (R$)', fatMensal, setFatMensal, 'Ex.: 10.000')}
              {campo('Faturamento anual (R$, opcional)', fatAnual, setFatAnual, 'Ex.: 120.000')}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          {titulo(Percent, 'Simulador de tributação')}
          {regime === 'MEI' && <div className="space-y-4">{campo('DAS-MEI mensal (R$, editável)', dasMei, setDasMei, 'Ex.: 76,90')}
            <p className="text-xs text-slate-400">Valor fixo mensal de referência; ajuste conforme comércio/serviços e o salário mínimo vigente.</p></div>}
          {regime === 'Simples Nacional' && (
            <div className="space-y-4">
              {campo('Alíquota efetiva do Simples (%, editável)', aliquotaSimples, setAliquotaSimples, 'Ex.: 6')}
              <div className="overflow-x-auto"><table className="w-full text-sm">
                <thead><tr className="text-left text-slate-500"><th className="py-1">Faixa de faturamento anual</th><th>Alíquotas de referência</th></tr></thead>
                <tbody>{SIMPLES_REFERENCIA.map(([f, a]) => <tr key={f} className="border-t border-slate-100"><td className="py-1.5 text-slate-700">{f}</td><td className="text-slate-700">{a}</td></tr>)}</tbody>
              </table></div>
              <p className="text-xs text-slate-400">Referência geral dos anexos; a alíquota efetiva real depende do anexo da atividade e do faturamento dos últimos 12 meses.</p>
            </div>
          )}
          {regime === 'Lucro Presumido' && (
            <div className="grid grid-cols-2 gap-3">
              {campo('Presunção IRPJ (%)', presuncaoIrpj, setPresuncaoIrpj, '8')}
              {campo('Presunção CSLL (%)', presuncaoCsll, setPresuncaoCsll, '12')}
              {campo('PIS (%)', pis, setPis, '0,65')}
              {campo('COFINS (%)', cofins, setCofins, '3')}
              {campo('ISS/ICMS (%)', issIcms, setIssIcms, '5')}
            </div>
          )}
          {regime === 'Lucro Real' && (
            <div className="grid grid-cols-2 gap-3">
              {campo('Margem de lucro (%)', margemLucro, setMargemLucro, '10')}
              {campo('PIS (%)', pisReal, setPisReal, '1,65')}
              {campo('COFINS (%)', cofinsReal, setCofinsReal, '7,6')}
            </div>
          )}
          {regime === 'Pessoa Física' && (
            <p className="text-sm text-slate-600">Para Pessoa Física, use o organizador de Imposto de Renda abaixo — a estimativa sai pela tabela progressiva.</p>
          )}
          {trib.detalhes.length > 0 && (
            <div className="mt-5 space-y-1.5">
              {trib.detalhes.map(([nome, valor]) => (
                <div key={nome} className="flex justify-between text-sm"><span className="text-slate-600">{nome}</span><b className="text-slate-900">{formatCurrency(valor)}/mês</b></div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Imposto estimado / mês" value={formatCurrency(trib.impostoMensal)} icon={Landmark} color="amber" />
        <StatCard title="Imposto estimado / ano" value={formatCurrency(trib.impostoAnual)} icon={Landmark} color="red" />
        <StatCard title="Carga sobre o faturamento" value={fmtPct(trib.carga)} icon={Percent} color="cyan" />
        <StatCard title="Faturamento anual considerado" value={formatCurrency(trib.anual)} icon={Building2} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card className="p-6">
          {titulo(FileText, 'Imposto de Renda — Pessoa Física (organizador anual)')}
          <div className="grid grid-cols-2 gap-3">
            {campo('Rendimentos tributáveis (R$/ano)', rendTributaveis, setRendTributaveis, 'Ex.: 60.000')}
            {campo('Rendimentos isentos (R$/ano)', rendIsentos, setRendIsentos, 'Ex.: 5.000')}
            {campo('INSS pago (R$/ano)', dedInss, setDedInss, 'Ex.: 6.000')}
            {campo('Quantidade de dependentes', qtdDependentes, setQtdDependentes, 'Ex.: 2')}
            {campo('Valor por dependente (R$, editável)', valorDependente, setValorDependente, '2.275,08')}
            {campo('Educação (R$/ano)', dedEducacao, setDedEducacao, 'Ex.: 3.500')}
            {campo('Saúde (R$/ano)', dedSaude, setDedSaude, 'Ex.: 4.000')}
            {campo('Previdência privada (R$/ano)', dedPrevidencia, setDedPrevidencia, 'Ex.: 2.000')}
            {campo('Imposto retido na fonte (R$/ano)', impostoRetido, setImpostoRetido, 'Ex.: 3.000')}
          </div>
          <div className="mt-5 space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-slate-600">Total de deduções</span><b>{formatCurrency(irpf.deducoes)}</b></div>
            <div className="flex justify-between"><span className="text-slate-600">Base de cálculo</span><b>{formatCurrency(irpf.base)}</b></div>
            <div className="flex justify-between"><span className="text-slate-600">Faixa (alíquota)</span><b>{fmtPct(irpf.aliquota)}</b></div>
            <div className="flex justify-between"><span className="text-slate-600">Imposto estimado</span><b>{formatCurrency(irpf.imposto)}</b></div>
            <div className="flex justify-between text-base pt-2 border-t border-slate-100">
              <span className="font-medium text-slate-900">{irpf.saldo >= 0 ? 'Saldo a pagar' : 'Saldo a restituir'}</span>
              <b className={irpf.saldo >= 0 ? 'text-red-600' : 'text-emerald-700'}>{formatCurrency(Math.abs(irpf.saldo))}</b>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          {titulo(Percent, 'Tabela progressiva usada (editável)')}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-1">Base anual até (R$)</th><th>Alíquota %</th><th>Parcela a deduzir (R$)</th></tr></thead>
              <tbody>
                {faixasIr.map((f, i) => (
                  <tr key={i} className="border-t border-slate-100">
                    {['limite', 'aliquota', 'deducao'].map((chave) => (
                      <td key={chave} className="py-1.5 pr-2">
                        <input value={f[chave]} inputMode="decimal" placeholder={chave === 'limite' ? 'Acima' : ''}
                          onChange={(e) => setFaixasIr((atual) => atual.map((x, j) => (j === i ? { ...x, [chave]: e.target.value } : x)))}
                          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mt-3">Tabela anual de referência. Confira os valores vigentes da Receita Federal e ajuste aqui se mudarem.</p>

          <h3 className="text-sm font-semibold text-slate-900 mt-6 mb-3 flex items-center gap-2"><Download className="w-4 h-4 text-cyan-600" /> Exportar</h3>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={exportarPDF} className="rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-4 py-3 flex items-center justify-center gap-2"><Printer className="w-5 h-5" /> Exportar PDF</button>
            <button type="button" onClick={exportarExcel} className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-3 flex items-center justify-center gap-2"><FileSpreadsheet className="w-5 h-5" /> Excel</button>
            <button type="button" onClick={exportarCSV} className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium px-4 py-3 flex items-center justify-center gap-2"><FileText className="w-5 h-5" /> CSV</button>
            <button type="button" onClick={exportarJSON} className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium px-4 py-3 flex items-center justify-center gap-2"><FileJson className="w-5 h-5" /> JSON</button>
          </div>
          <button type="button" onClick={salvar} disabled={salvando}
            className="mt-3 w-full rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-medium px-4 py-3 flex items-center justify-center gap-2">
            <Save className="w-5 h-5" /> {salvando ? 'Salvando…' : 'Salvar no banco de dados'}
          </button>
          {mensagem && <p className="mt-3 text-sm text-emerald-700 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> {mensagem}</p>}
          {erro && <p className="mt-3 text-sm text-red-600">{erro}</p>}
          <p className="text-xs text-slate-400 mt-3">Nada é salvo automaticamente: só grava quando você apertar o botão acima.</p>
        </Card>
      </div>

      {salvos.length > 0 && (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Registros salvos</h2>
          <div className="space-y-3">
            {salvos.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3">
                <div className="text-sm text-slate-700">
                  <b className="text-slate-900">{s.empresa?.razao_social || 'Sem razão social'}</b>
                  {s.empresa?.cnpj ? ` · ${s.empresa.cnpj}` : ''} · {s.empresa?.regime || ''}
                  <span className="block text-xs text-slate-400 mt-0.5">
                    Imposto estimado {formatCurrency(s.tributacao_estimada?.imposto_mensal || 0)}/mês · {fmtData(s.created_date)}
                  </span>
                </div>
                <button type="button" onClick={() => apagar(s.id)} aria-label="Apagar registro salvo"
                  className="shrink-0 rounded-lg border border-slate-300 p-2 text-slate-500 hover:text-red-600 hover:border-red-300">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
