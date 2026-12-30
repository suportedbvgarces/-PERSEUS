import React, { useEffect, useMemo, useState } from 'react';
import { PageHeader, Card, StatCard, formatCurrency } from '@/componentes/ui-kit';
import { base44 } from '@/API/base44Client';
import { Calculator, Package, Boxes, DollarSign, TrendingUp, Percent, Target, Wallet, Save, Trash2, CheckCircle2 } from 'lucide-react';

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
  const [outrosCustos, setOutrosCustos] = useState('');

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
    const oc = parseBR(outrosCustos);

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

    return { pacotes, unidades, unidadesVendidas, sobraUnidades, custoMercadoria, custoTotal, sobra, custoUnidade, receita, lucro, margem, equilibrio };
  }, [modo, investimento, qtdFardos, qtdUnidades, precoPacote, unidadesPacote, precoVenda, outrosCustos]);

  const temConta = r.pacotes > 0 && parseBR(precoPacote) > 0 && parseBR(unidadesPacote) > 0 && parseBR(precoVenda) > 0;

  const calcular = () => {
    setMensagem(''); setErro('');
    if (!temConta) {
      setErro('Preencha os valores primeiro: valor, fardos ou unidades a vender, preço do fardo, unidades por pacote e preço de venda.');
      return;
    }
    setResultado({
      modo, investimento, qtdFardos, qtdUnidades, precoPacote, unidadesPacote, precoVenda, outrosCustos, r,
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
        outros_custos: parseBR(snap.outrosCustos),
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
            {campo('Outros custos (R$, opcional)', outrosCustos, setOutrosCustos, 'Ex.: 30')}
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

      {salvos.length > 0 && (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Cálculos salvos</h2>
          <div className="space-y-3">
            {salvos.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3">
                <div className="text-sm text-slate-700">
                  <b className="text-slate-900">{fmtNum(s.pacotes)} fardos</b> · {fmtNum(s.unidades)} unidades · custo {formatCurrency(s.custo_total || 0)} · receita {formatCurrency(s.receita || 0)} ·{' '}
                  <b className={s.lucro >= 0 ? 'text-emerald-700' : 'text-red-600'}>lucro {formatCurrency(s.lucro || 0)}</b>
                  <span className="block text-xs text-slate-400 mt-0.5">{fmtData(s.created_date)}</span>
                </div>
                <button type="button" onClick={() => apagar(s.id)} aria-label="Apagar cálculo salvo"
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
