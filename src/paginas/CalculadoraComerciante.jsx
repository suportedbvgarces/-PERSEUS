import React, { useMemo, useState } from 'react';
import { PageHeader, Card, StatCard, formatCurrency } from '@/componentes/ui-kit';
import { Calculator, Package, Boxes, DollarSign, TrendingUp, Percent, Target, Wallet } from 'lucide-react';

// Converte texto em formato brasileiro ("1.234,56") para número.
function parseBR(valor) {
  if (typeof valor !== 'string') return Number(valor) || 0;
  const limpo = valor.replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
  const n = parseFloat(limpo);
  return Number.isFinite(n) ? n : 0;
}

const fmtNum = (v) => new Intl.NumberFormat('pt-BR').format(v);

export default function CalculadoraComerciante() {
  // Pré-preenchido com o exemplo da água: R$ 700, fardo de 12 por R$ 8, venda a R$ 5.
  const [modo, setModo] = useState('valor'); // 'valor' ou 'quantidade'
  const [investimento, setInvestimento] = useState('700');
  const [qtdFardos, setQtdFardos] = useState('50');
  const [precoPacote, setPrecoPacote] = useState('8');
  const [unidadesPacote, setUnidadesPacote] = useState('12');
  const [precoVenda, setPrecoVenda] = useState('5');
  const [outrosCustos, setOutrosCustos] = useState('0');

  const r = useMemo(() => {
    const inv = parseBR(investimento);
    const pp = parseBR(precoPacote);
    const up = Math.floor(parseBR(unidadesPacote));
    const pv = parseBR(precoVenda);
    const oc = parseBR(outrosCustos);

    const pacotes = modo === 'quantidade'
      ? Math.max(Math.floor(parseBR(qtdFardos)), 0)
      : (pp > 0 ? Math.floor(inv / pp) : 0);
    const unidades = pacotes * Math.max(up, 0);
    const custoMercadoria = pacotes * pp;
    const custoTotal = custoMercadoria + oc;
    const sobra = inv - custoMercadoria;
    const custoUnidade = unidades > 0 ? custoTotal / unidades : 0;
    const receita = unidades * pv;
    const lucro = receita - custoTotal;
    const margem = receita > 0 ? (lucro / receita) * 100 : 0;
    const equilibrio = pv > 0 ? Math.ceil(custoTotal / pv) : 0;

    return { pacotes, unidades, custoTotal, sobra, custoUnidade, receita, lucro, margem, equilibrio };
  }, [modo, investimento, qtdFardos, precoPacote, unidadesPacote, precoVenda, outrosCustos]);

  const campo = (label, valor, setValor, placeholder) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        value={valor}
        onChange={(e) => setValor(e.target.value)}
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
        subtitle="Quanto dá pra comprar, quanto fatura e quanto lucra — conta ao vivo, sem apertar botão."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="p-6 lg:col-span-1">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-cyan-600" /> Sua compra
          </h2>
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button type="button" onClick={() => setModo('valor')}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium border ${modo === 'valor' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white text-slate-700 border-slate-300'}`}>
              Pelo valor que tenho
            </button>
            <button type="button" onClick={() => setModo('quantidade')}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium border ${modo === 'quantidade' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white text-slate-700 border-slate-300'}`}>
              Pela quantidade de fardos
            </button>
          </div>
          <div className="space-y-4">
            {modo === 'valor'
              ? campo('Valor disponível para investir (R$)', investimento, setInvestimento, 'Ex.: 700')
              : campo('Quantidade de fardos', qtdFardos, setQtdFardos, 'Ex.: 50')}
            {campo('Preço do fardo/pacote (R$)', precoPacote, setPrecoPacote, 'Ex.: 8')}
            {campo('Unidades por pacote', unidadesPacote, setUnidadesPacote, 'Ex.: 12')}
            {campo('Preço de venda por unidade (R$)', precoVenda, setPrecoVenda, 'Ex.: 5')}
            {campo('Outros custos (R$, opcional)', outrosCustos, setOutrosCustos, 'Ex.: 0')}
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Exemplo já preenchido: garrafa de água 500 mL, fardo com 12 por R$ 8, vendendo a R$ 5.
            Troque os valores pelos seus.
          </p>
        </Card>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard title={modo === 'quantidade' ? 'Fardos comprados' : 'Pacotes que dá pra comprar'} value={fmtNum(r.pacotes)} icon={Boxes} color="cyan" />
          <StatCard title="Total de unidades" value={fmtNum(r.unidades)} icon={Package} color="blue" />
          <StatCard title="Custo total" value={formatCurrency(r.custoTotal)} icon={Wallet} color="amber" />
          {modo === 'quantidade'
            ? <StatCard title="Custo dos fardos" value={formatCurrency(r.custoTotal - parseBR(outrosCustos))} icon={DollarSign} color="purple" />
            : <StatCard title="Sobra do investimento" value={formatCurrency(r.sobra)} icon={DollarSign} color="purple" />}
          <StatCard title="Custo por unidade" value={formatCurrency(r.custoUnidade)} icon={Package} color="blue" />
          <StatCard title="Receita vendendo tudo" value={formatCurrency(r.receita)} icon={TrendingUp} color="emerald" />
          <StatCard
            title="Lucro"
            value={formatCurrency(r.lucro)}
            icon={TrendingUp}
            color={r.lucro >= 0 ? 'emerald' : 'red'}
          />
          <StatCard title="Margem de lucro" value={r.margem.toFixed(1).replace('.', ',') + '%'} icon={Percent} color="cyan" />
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Ponto de equilíbrio</p>
            <p className="text-base text-slate-900 mt-1">
              Você precisa vender <b>{fmtNum(r.equilibrio)} unidades</b> para pagar o custo total
              {r.unidades > 0 && (
                <> — de {fmtNum(r.unidades)} unidades compradas, as outras <b>{fmtNum(Math.max(r.unidades - r.equilibrio, 0))}</b> são lucro.</>
              )}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
