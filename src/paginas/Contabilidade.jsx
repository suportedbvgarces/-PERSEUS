import React, { useEffect, useMemo, useState } from 'react';
import { PageHeader, Card, StatCard, formatCurrency } from '@/componentes/ui-kit';
import { base44 } from '@/API/base44Client';
import { Landmark, Building2, Percent, FileText, Save, Trash2, CheckCircle2, AlertTriangle, Download, FileSpreadsheet, FileJson, Printer, Scale, ClipboardList, Globe, TrendingUp, ShieldCheck, Trophy, MessageCircle } from 'lucide-react';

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
const AVISO_PLANEJAMENTO = 'Planejamento tributário é elisão fiscal legal: organizar-se dentro da lei para não pagar imposto a mais. Não é sonegação — nunca oculte receita nem use nota fria ou laranja. Estimativa para organização; não substitui contador, advogado tributarista nem a Receita Federal. Confira as tabelas e limites vigentes.';

// Tabela progressiva anual de referência (editável na tela).
const FAIXAS_IR_PADRAO = [
  { limite: '28.467,20', aliquota: '0', deducao: '0' },
  { limite: '33.919,80', aliquota: '7,5', deducao: '2.135,04' },
  { limite: '45.012,60', aliquota: '15', deducao: '4.679,03' },
  { limite: '55.976,16', aliquota: '22,5', deducao: '7.052,97' },
  { limite: '', aliquota: '27,5', deducao: '10.852,78' },
];

// ===== TABELAS DE REFERÊNCIA — atualizar valores e vigência SOMENTE aqui =====
// Não há API oficial da Receita consumível sem chave para estas tabelas; por isso
// os valores são de referência, editáveis na tela, com vigência e fonte oficial.
const TABELAS_REFERENCIA = {
  vigencia: '2026',
  ultimaRevisao: '30/12/2026',
  fonteNome: 'Receita Federal — gov.br',
  fonteUrl: 'https://www.gov.br/receitafederal/pt-br',
};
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

  // Planejamento Tributário — Roteiro do Auditor (campos vazios, premissas editáveis).
  const [folhaMensal, setFolhaMensal] = useState('');
  const [proLaboreMensal, setProLaboreMensal] = useState('');
  const [despesasDedutiveis, setDespesasDedutiveis] = useState('');
  const [tetoMei, setTetoMei] = useState('81.000');
  const [sujeitoFatorR, setSujeitoFatorR] = useState(false);
  const [aliquotaAnexoIII, setAliquotaAnexoIII] = useState('6');
  const [aliquotaAnexoV, setAliquotaAnexoV] = useState('15,5');
  const [rendExterior, setRendExterior] = useState('');
  const [doacoesPF, setDoacoesPF] = useState('');
  const [limiteDoacaoPF, setLimiteDoacaoPF] = useState('6');
  const [limiteDoacaoFundosAno, setLimiteDoacaoFundosAno] = useState('3');
  const [doacoesPJ, setDoacoesPJ] = useState('');
  const [limiteDoacaoPJ, setLimiteDoacaoPJ] = useState('2');
  const [vigenciaTabelas, setVigenciaTabelas] = useState(TABELAS_REFERENCIA.vigencia);

  const [calculado, setCalculado] = useState(false);
  const [desatualizado, setDesatualizado] = useState(false);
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


  const doacoes = useMemo(() => {
    const limitePF = irpf.imposto * parseBR(limiteDoacaoPF) / 100;
    const abatimentoPF = Math.min(parseBR(doacoesPF), limitePF);
    const lucroAnual = trib.anual * parseBR(margemLucro) / 100;
    const limitePJ = lucroAnual * parseBR(limiteDoacaoPJ) / 100;
    return { limitePF, abatimentoPF, saldoAposDoacao: irpf.saldo - abatimentoPF,
      limitePJ, abatimentoPJ: Math.min(parseBR(doacoesPJ), limitePJ) };
  }, [irpf, limiteDoacaoPF, doacoesPF, trib.anual, margemLucro, limiteDoacaoPJ, doacoesPJ]);

  const impostoProgressivo = (base) => {
    const b = Math.max(base, 0);
    const faixa = faixasIr.find((f) => parseBR(f.limite) === 0 || b <= parseBR(f.limite)) || faixasIr[faixasIr.length - 1];
    return Math.max(b * parseBR(faixa.aliquota) / 100 - parseBR(faixa.deducao), 0);
  };

  const comparador = useMemo(() => {
    const A = trib.anual; const M = trib.mensal;
    const folhaAnual = (parseBR(folhaMensal) + parseBR(proLaboreMensal)) * 12;
    const fatorR = A > 0 ? folhaAnual / A : 0;
    const aliquotaSimplesAplicavel = sujeitoFatorR
      ? (fatorR >= 0.28 ? parseBR(aliquotaAnexoIII) : parseBR(aliquotaAnexoV))
      : parseBR(aliquotaSimples);
    const adicional = (baseAnual) => Math.max(baseAnual - 240000, 0) * 0.10;
    const presuncaoAnual = A * parseBR(presuncaoIrpj) / 100;
    const lucroAnual = A * parseBR(margemLucro) / 100;
    const linhas = [
      { regime: 'Pessoa Física (carnê-leão)', elegivel: true,
        imposto: Math.max(impostoProgressivo(A - parseBR(despesasDedutiveis) - irpf.deducoes) - doacoes.abatimentoPF, 0),
        premissa: 'Tabela progressiva sobre faturamento menos despesas dedutíveis (livro-caixa) e deduções da PF, menos abatimento de doações incentivadas.' },
      { regime: 'MEI', elegivel: A > 0 && A <= parseBR(tetoMei),
        imposto: parseBR(dasMei) * 12,
        premissa: A > parseBR(tetoMei) && A > 0 ? `Faturamento acima do teto do MEI (${formatCurrency(parseBR(tetoMei))}/ano): desenquadramento necessário.` : 'DAS fixo mensal editável x 12, dentro do teto.' },
      { regime: 'Simples Nacional', elegivel: A > 0 && A <= 4800000,
        imposto: A * aliquotaSimplesAplicavel / 100,
        premissa: sujeitoFatorR
          ? `Fator R ${(fatorR * 100).toFixed(1).replace('.', ',')}% (folha+pró-labore 12m / receita 12m): ${fatorR >= 0.28 ? 'Anexo III' : 'Anexo V'} a ${fmtPct(aliquotaSimplesAplicavel)}.`
          : `Alíquota efetiva editável de ${fmtPct(aliquotaSimplesAplicavel)} sobre o faturamento.` },
      { regime: 'Lucro Presumido', elegivel: A > 0 && A <= 78000000,
        imposto: presuncaoAnual * 0.15 + adicional(presuncaoAnual)
          + A * parseBR(presuncaoCsll) / 100 * 0.09
          + A * (parseBR(pis) + parseBR(cofins) + parseBR(issIcms)) / 100,
        premissa: 'IRPJ/CSLL sobre presunções editáveis (+ adicional de 10% do IRPJ acima de R$ 240 mil/ano de base) + PIS/COFINS/ISS-ICMS editáveis.' },
      { regime: 'Lucro Real', elegivel: A > 0,
        imposto: lucroAnual * 0.15 + adicional(lucroAnual) + lucroAnual * 0.09
          + A * (parseBR(pisReal) + parseBR(cofinsReal) + parseBR(issIcms)) / 100,
        premissa: 'IRPJ/CSLL sobre a margem de lucro editável (+ adicional) + PIS/COFINS não cumulativos editáveis (sem créditos) + ISS/ICMS.' },
    ].map((l) => ({ ...l, carga: A > 0 ? (l.imposto / A) * 100 : 0 }));
    const elegiveis = linhas.filter((l) => l.elegivel && A > 0);
    const menor = elegiveis.length ? elegiveis.reduce((a, b) => (b.imposto < a.imposto ? b : a)) : null;
    const atual = linhas.find((l) => l.regime.startsWith(regime)) || null;
    return { linhas, menor, atual, fatorR, folhaAnual,
      economiaTroca: menor && atual && atual.elegivel ? Math.max(atual.imposto - menor.imposto, 0) : 0 };
  }, [trib, folhaMensal, proLaboreMensal, despesasDedutiveis, tetoMei, sujeitoFatorR, aliquotaAnexoIII, aliquotaAnexoV, aliquotaSimples, presuncaoIrpj, presuncaoCsll, pis, cofins, issIcms, margemLucro, pisReal, cofinsReal, dasMei, irpf.deducoes, faixasIr, regime, doacoes.abatimentoPF]);

  const roteiro = useMemo(() => {
    const A = trib.anual;
    const itens = [];
    const add = (titulo, fazer, porque, economia = null) => itens.push({ titulo, fazer, porque, economia });
    if (comparador.menor) add('1. Enquadramento no regime mais leve',
      `Compare os regimes acima todo ano (e a cada salto de faturamento). Pelos dados preenchidos, o menor imposto estimado é ${comparador.menor.regime}: ${formatCurrency(comparador.menor.imposto)}/ano (${fmtPct(comparador.menor.carga)} do faturamento). A troca de regime, quando vantajosa, vale para o ano-calendário seguinte (opção em janeiro, em regra).`,
      'O mesmo faturamento pode pagar o dobro só por estar no regime errado; auditor confere enquadramento antes de qualquer outra coisa.',
      comparador.economiaTroca > 0 ? comparador.economiaTroca : null);
    add('2. Teto do MEI e desenquadramento',
      A > 0 && A <= parseBR(tetoMei)
        ? `Seu faturamento anual (${formatCurrency(A)}) está dentro do teto do MEI (${formatCurrency(parseBR(tetoMei))}). Monitore mês a mês: passar do teto em até 20% desenquadra no ano seguinte; acima de 20%, o desenquadramento retroage a janeiro e o imposto é recalculado como ME.`
        : `Faturamento acima do teto do MEI (${formatCurrency(parseBR(tetoMei))}/ano) exige desenquadramento para ME no Simples (ou outro regime) — regularize antes que a Receita cruze os dados de cartão/PIX/notas.`,
      'Desenquadramento retroativo gera imposto, multa e juros de uma vez; planejar a saída do MEI custa menos que ser desenquadrado.');
    if (sujeitoFatorR) add('3. Fator R (Anexo III x V do Simples)',
      `Fator R atual: ${(comparador.fatorR * 100).toFixed(1).replace('.', ',')}% (folha + pró-labore dos últimos 12 meses ÷ receita dos últimos 12 meses). A partir de 28%, atividades do Anexo V migram para o Anexo III, bem mais leve. Avalie pró-labore e contratações formais para cruzar os 28% quando a conta fechar.`,
      'É a alavanca legal mais forte para prestadores de serviço no Simples.',
      comparador.fatorR < 0.28 && A > 0 ? A * (parseBR(aliquotaAnexoV) - parseBR(aliquotaAnexoIII)) / 100 : null);
    add('4. Pró-labore x distribuição de lucros',
      'Sócio que trabalha na empresa retira pró-labore (tributado: INSS e IRPF pela tabela) e o restante como distribuição de lucros, isenta de IR para a pessoa física quando há lucro contábil apurado e escrituração em dia. Dimensione o pró-labore no mínimo defensável (pelo menos um salário mínimo) e documente a distribuição em ata/contrato.',
      'Lucro distribuído com contabilidade regular não paga IR de novo; pró-labore alto demais paga INSS/IR sem necessidade.',
      parseBR(proLaboreMensal) > 0 ? parseBR(proLaboreMensal) * 12 * 0.11 : null);
    add('5. Deduções legais da Pessoa Física',
      'Use todas as deduções permitidas no modelo completo: saúde (sem teto, com recibos), educação (com teto anual por pessoa), dependentes, INSS e previdência privada PGBL até 12% da renda tributável. Compare sempre com o desconto simplificado de 20% (com teto) e escolha o menor imposto.',
      'Dedução esquecida é imposto pago a mais; o auditor cruza recibos e informes.',
      irpf.rendimentos > 0 ? Math.max(irpf.rendimentos * 0.12 - parseBR(dedPrevidencia), 0) * 0.275 : null);
    add('6. Livro-caixa do autônomo (PF)',
      'Profissional liberal/autônomo pode deduzir despesas necessárias à atividade (aluguel, material, cursos, deslocamento) no livro-caixa do carnê-leão, com comprovantes guardados.',
      'Reduz a base do carnê-leão mês a mês, dentro da lei.',
      parseBR(despesasDedutiveis) > 0 ? impostoProgressivo(A - irpf.deducoes) - impostoProgressivo(A - parseBR(despesasDedutiveis) - irpf.deducoes) : null);
    add('7. Pessoa Física x Pessoa Jurídica',
      'Acima de certo faturamento, a PJ (MEI/Simples/Presumido) costuma pagar menos que a PF na tabela progressiva de até 27,5%. Use o comparador acima com seus números reais antes de abrir ou fechar CNPJ — e lembre dos custos de manutenção (contador, taxas).',
      'A escolha PF x PJ é a decisão tributária mais cara de errar para quem presta serviço.',
      comparador.menor ? Math.max((comparador.linhas[0]?.imposto || 0) - comparador.menor.imposto, 0) || null : null);
    add('8. Retenções, antecipações e compensação',
      irpf.saldo < 0
        ? `Você tem saldo estimado a restituir de ${formatCurrency(Math.abs(irpf.saldo))}: confira se todo imposto retido na fonte foi informado com os informes de rendimentos — retenção não declarada é restituição perdida.`
        : 'Confira retenções na fonte (IRRF), carnê-leão pago e antecipações: tudo que foi retido/antecipado abate do imposto anual; saldo a pagar pode ser parcelado em quotas dentro do prazo.',
      'Auditor confere retenção por retenção; contribuinte que não confere paga duas vezes.');
    add('9. Doações incentivadas que abatem o imposto',
      `Pessoa Física (modelo completo): doações a Fundos da Criança e do Adolescente, Fundo do Idoso, cultura (Lei Rouanet), esporte e PRONON/PRONAS abatem direto do imposto devido, até o limite editável de ${fmtPct(parseBR(limiteDoacaoPF))} do imposto (fundos: até ${fmtPct(parseBR(limiteDoacaoFundosAno))} durante o ano, dentro do limite total — premissas editáveis, confira a regra vigente). Pelos seus números, o limite é ${formatCurrency(doacoes.limitePF)} e o abatimento calculado é ${formatCurrency(doacoes.abatimentoPF)}. Guarde os recibos das entidades e declare na ficha de doações. Pessoa Jurídica no Lucro Real: doações incentivadas têm limites próprios sobre o IRPJ/lucro (cultura, esporte, fundos, PRONON/PRONAS — premissa editável de ${fmtPct(parseBR(limiteDoacaoPJ))} do lucro; limite calculado ${formatCurrency(doacoes.limitePJ)}); no Simples e no Presumido, em regra não há esse abatimento.`,
      'Doar dentro do limite transforma imposto devido em projeto social escolhido por você, sem custo extra até o teto — é o planejamento que o auditor aprova.',
      doacoes.abatimentoPF > 0 ? doacoes.abatimentoPF : (doacoes.limitePF > 0 ? doacoes.limitePF : null));
    add('10. Documentos e prazos',
      'Guarde por pelo menos 5 anos: notas fiscais, recibos de saúde/educação, informes de rendimentos, extratos, contratos e comprovantes de despesas dedutíveis. Calendário mínimo: DAS mensal (MEI/Simples), carnê-leão mensal (PF), declaração anual do IRPF e do MEI (DASN-SIMEI), e opção de regime em janeiro.',
      'Sem documento, a dedução cai na malha fina; prazo perdido gera multa mesmo sem imposto devido.');
    add('11. Crescimento: ME, EPP e grande porte',
      'Limites de referência: MEI até o teto editável acima; Simples Nacional até R$ 4,8 milhões/ano (ME até R$ 360 mil, EPP até R$ 4,8 mi); Lucro Presumido até R$ 78 milhões/ano; acima disso, ou em atividades específicas (financeiras etc.), Lucro Real obrigatório. A cada salto, refaça o comparador: margem baixa favorece Lucro Real; margem alta, Presumido/Simples.',
      'Crescer sem trocar de regime na hora certa é o erro clássico de quem escala.');
    add('12. Internacional: rendimentos no exterior e residência fiscal',
      (parseBR(rendExterior) > 0 ? `Você informou ${formatCurrency(parseBR(rendExterior))}/ano do exterior. ` : '')
      + 'Residente fiscal no Brasil tributa renda mundial: rendimentos do exterior entram no carnê-leão/declaração anual, com compensação do imposto pago lá fora quando há tratado para evitar dupla tributação (ou reciprocidade). Quem sai em definitivo deve comunicar a saída à Receita e entregar a declaração de saída; sem isso, continua residente e tributado aqui. Investimentos no exterior têm regras próprias de apuração anual — confira a lei vigente.',
      'Dupla tributação se evita com tratado e compensação documentada, não com omissão: a Receita recebe dados de contas no exterior por acordos internacionais.');
    return itens;
  }, [trib, comparador, sujeitoFatorR, aliquotaAnexoIII, aliquotaAnexoV, proLaboreMensal, irpf, dedPrevidencia, despesasDedutiveis, tetoMei, rendExterior, faixasIr, doacoes, limiteDoacaoPF, limiteDoacaoFundosAno, limiteDoacaoPJ]);

  const dados = () => ({
    empresa: { razao_social: razaoSocial, cnpj, regime, atividade, faturamento_mensal: trib.mensal, faturamento_anual: trib.anual },
    tributacao_estimada: { imposto_mensal: trib.impostoMensal, imposto_anual: trib.impostoAnual, carga_percentual: Number(trib.carga.toFixed(2)), detalhes: trib.detalhes.map(([nome, valor]) => ({ nome, valor_mensal: valor })) },
    imposto_de_renda_pf: { rendimentos_tributaveis: irpf.rendimentos, rendimentos_isentos: irpf.isentos, deducoes: irpf.deducoes, base_calculo: irpf.base, aliquota_faixa: irpf.aliquota, imposto_estimado: irpf.imposto, imposto_retido_fonte: irpf.retido, saldo: irpf.saldo, resultado: irpf.saldo >= 0 ? 'a pagar' : 'a restituir' },
    planejamento_tributario: {
      comparador_regimes: comparador.linhas.map((l) => ({ regime: l.regime, elegivel: l.elegivel, imposto_anual_estimado: Math.round(l.imposto * 100) / 100, carga_percentual: Number(l.carga.toFixed(2)), premissa: l.premissa })),
      regime_menor_imposto: comparador.menor?.regime || null,
      economia_estimada_troca_regime: Math.round(comparador.economiaTroca * 100) / 100,
      fator_r_percentual: Number((comparador.fatorR * 100).toFixed(2)),
      roteiro_auditor: roteiro.map((i) => ({ titulo: i.titulo, o_que_fazer: i.fazer, por_que: i.porque, economia_estimada_anual: i.economia == null ? null : Math.round(i.economia * 100) / 100 })),
      doacoes_incentivadas: {
        pf_valor_doado: parseBR(doacoesPF), pf_limite_percentual_imposto: parseBR(limiteDoacaoPF),
        pf_limite_fundos_durante_ano_percentual: parseBR(limiteDoacaoFundosAno),
        pf_limite_valor: Math.round(doacoes.limitePF * 100) / 100,
        pf_abatimento: Math.round(doacoes.abatimentoPF * 100) / 100,
        pf_saldo_apos_doacao: Math.round(doacoes.saldoAposDoacao * 100) / 100,
        pj_lucro_real_valor_doado: parseBR(doacoesPJ), pj_limite_percentual_lucro: parseBR(limiteDoacaoPJ),
        pj_limite_valor: Math.round(doacoes.limitePJ * 100) / 100,
        pj_abatimento_estimado: Math.round(doacoes.abatimentoPJ * 100) / 100,
      },
      tabelas_referencia: { vigencia: vigenciaTabelas, ultima_revisao: TABELAS_REFERENCIA.ultimaRevisao, fonte: TABELAS_REFERENCIA.fonteNome, fonte_url: TABELAS_REFERENCIA.fonteUrl, observacao: 'Tabelas de referência revisadas e editáveis; não há atualização automática em tempo real com a Receita Federal.' },
      aviso: AVISO_PLANEJAMENTO,
    },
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
    d.planejamento_tributario.comparador_regimes.forEach((l) => linhas.push(['Comparador de regimes', `${l.regime}${l.elegivel ? '' : ' (não elegível)'} — ${l.premissa}`, `${formatCurrency(l.imposto_anual_estimado)}/ano (${fmtPct(l.carga_percentual)})`]));
    if (d.planejamento_tributario.regime_menor_imposto) linhas.push(['Comparador de regimes', 'Menor imposto estimado', d.planejamento_tributario.regime_menor_imposto]);
    d.planejamento_tributario.roteiro_auditor.forEach((i) => linhas.push(['Roteiro do Auditor', `${i.titulo} — Fazer: ${i.o_que_fazer} Por quê: ${i.por_que}`, i.economia_estimada_anual == null ? '' : `Economia estimada: ${formatCurrency(i.economia_estimada_anual)}/ano`]));
    linhas.push(['Aviso', '', AVISO]);
    linhas.push(['Doações incentivadas', `PF: limite ${fmtPct(d.planejamento_tributario.doacoes_incentivadas.pf_limite_percentual_imposto)} do imposto devido (fundos até ${fmtPct(d.planejamento_tributario.doacoes_incentivadas.pf_limite_fundos_durante_ano_percentual)} durante o ano)`, `Limite ${formatCurrency(d.planejamento_tributario.doacoes_incentivadas.pf_limite_valor)} · Abatimento ${formatCurrency(d.planejamento_tributario.doacoes_incentivadas.pf_abatimento)}`]);
    linhas.push(['Doações incentivadas', 'PJ Lucro Real: limite sobre o lucro (premissa editável)', `Limite ${formatCurrency(d.planejamento_tributario.doacoes_incentivadas.pj_limite_valor)} · Abatimento estimado ${formatCurrency(d.planejamento_tributario.doacoes_incentivadas.pj_abatimento_estimado)}`]);
    linhas.push(['Tabelas de referência', `Vigência ${d.planejamento_tributario.tabelas_referencia.vigencia} · Última revisão ${d.planejamento_tributario.tabelas_referencia.ultima_revisao} · Fonte: ${d.planejamento_tributario.tabelas_referencia.fonte} (${d.planejamento_tributario.tabelas_referencia.fonte_url})`, d.planejamento_tributario.tabelas_referencia.observacao]);
    linhas.push(['Aviso planejamento', '', AVISO_PLANEJAMENTO]);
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


  // Enviar no WhatsApp: gera o arquivo e abre a folha de compartilhamento do celular
  // (Web Share API), onde ele escolhe o WhatsApp. Sem suporte, baixa o arquivo e avisa.
  const conteudoExcel = () =>
    '\ufeff<html><head><meta charset="utf-8"></head><body><table border="1">' +
    linhasExportacao().map((l) => '<tr>' + l.map((c) => `<td>${String(c).replace(/</g, '&lt;')}</td>`).join('') + '</tr>').join('') +
    '</table></body></html>';
  const enviarWhatsApp = async () => {
    const nome = 'contabilidade-perseus.xls';
    const conteudo = conteudoExcel();
    const arquivo = new File([conteudo], nome, { type: 'application/vnd.ms-excel' });
    if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo], title: 'Contabilidade — Perseus', text: 'Contabilidade e planejamento tributário do Perseus' });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return; // ele cancelou o compartilhamento
      }
    }
    baixar(nome, conteudo, 'application/vnd.ms-excel;charset=utf-8');
    setMensagem('Seu aparelho não abriu o compartilhamento — baixei o arquivo. No WhatsApp, anexe em Documentos (pasta Downloads).');
  };

  const calcular = () => {
    setMensagem(''); setErro('');
    if (cnpjOk === false) { setErro('O CNPJ digitado não passou na validação dos dígitos verificadores. Confira e corrija.'); return; }
    setCalculado(true);
    setDesatualizado(false);
    setMensagem('Cálculo feito — confira os resultados. Se gostar, aperte Salvar.');
  };

  const salvar = async () => {
    setMensagem(''); setErro('');
    if (!calculado || desatualizado) { setErro('Aperte Calcular primeiro e confira o resultado — só dá pra salvar o cálculo atual.'); return; }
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
    <div className="p-6 lg:p-8 max-w-7xl mx-auto" onChangeCapture={() => { if (calculado) { setDesatualizado(true); setMensagem(''); } }}>
      <PageHeader title="Contabilidade"
        subtitle="Tributação, CNPJ e Imposto de Renda organizados num lugar só. Preencha, aperte Calcular, confira o resultado e só então salve — nada salva sozinho." />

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
          <button type="button" onClick={enviarWhatsApp} className="w-full mb-2 rounded-lg bg-[#25D366] hover:bg-[#1eb856] text-white font-medium px-4 py-3 flex items-center justify-center gap-2"><MessageCircle className="w-5 h-5" /> Enviar no WhatsApp</button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={exportarPDF} className="rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-4 py-3 flex items-center justify-center gap-2"><Printer className="w-5 h-5" /> Exportar PDF</button>
            <button type="button" onClick={exportarExcel} className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-3 flex items-center justify-center gap-2"><FileSpreadsheet className="w-5 h-5" /> Excel</button>
            <button type="button" onClick={exportarCSV} className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium px-4 py-3 flex items-center justify-center gap-2"><FileText className="w-5 h-5" /> CSV</button>
            <button type="button" onClick={exportarJSON} className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium px-4 py-3 flex items-center justify-center gap-2"><FileJson className="w-5 h-5" /> JSON</button>
          </div>
          <button type="button" onClick={calcular}
            className="mt-3 w-full rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-4 py-3 flex items-center justify-center gap-2">
            Calcular
          </button>
          {calculado && desatualizado && (
            <p className="mt-3 text-sm text-amber-700 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
              Você alterou os valores — o resultado ficou desatualizado. Aperte <b>Calcular</b> de novo para atualizar e poder salvar.
            </p>
          )}
          {calculado && !desatualizado && (
            <button type="button" onClick={salvar} disabled={salvando}
              className="mt-3 w-full rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-medium px-4 py-3 flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> {salvando ? 'Salvando…' : 'Salvar'}
            </button>
          )}
          {mensagem && <p className="mt-3 text-sm text-emerald-700 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> {mensagem}</p>}
          {erro && <p className="mt-3 text-sm text-red-600">{erro}</p>}
          <p className="text-xs text-slate-400 mt-3">Nada é salvo automaticamente: primeiro Calcular, confira o resultado e só depois Salvar.</p>
        </Card>
      </div>

      <Card className="p-6 mb-6">
        {titulo(Scale, 'Planejamento Tributário — Roteiro do Auditor')}
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <p className="text-sm text-emerald-900">{AVISO_PLANEJAMENTO}</p>
        </div>
        <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          <p><b>Tabelas de referência:</b> vigência <b>{vigenciaTabelas}</b> · última revisão das tabelas em <b>{TABELAS_REFERENCIA.ultimaRevisao}</b> · fonte oficial:{' '}
            <a href={TABELAS_REFERENCIA.fonteUrl} target="_blank" rel="noreferrer" className="text-cyan-700 underline">{TABELAS_REFERENCIA.fonteNome}</a>.
          </p>
          <p className="mt-1 text-slate-500">As tabelas são revisadas e todos os valores são editáveis nesta tela. Não há atualização automática em tempo real com a Receita Federal — quando a norma mudar, confira a fonte oficial e ajuste os valores aqui para continuar pagando só o imposto necessário.</p>
          <div className="mt-3 max-w-xs">{campo('Vigência das tabelas (editável)', vigenciaTabelas, setVigenciaTabelas, 'Ex.: 2026', 'text')}</div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {campo('Folha de pagamento mensal (R$)', folhaMensal, setFolhaMensal, 'Ex.: 5.000')}
          {campo('Pró-labore mensal (R$)', proLaboreMensal, setProLaboreMensal, 'Ex.: 2.000')}
          {campo('Despesas dedutíveis PF (R$/ano)', despesasDedutiveis, setDespesasDedutiveis, 'Ex.: 12.000')}
          {campo('Rendimentos do exterior (R$/ano)', rendExterior, setRendExterior, 'Ex.: 0')}
          {campo('Teto do MEI (R$/ano, editável)', tetoMei, setTetoMei, '81.000')}
          {campo('Alíquota Anexo III Simples (%, editável)', aliquotaAnexoIII, setAliquotaAnexoIII, '6')}
          {campo('Alíquota Anexo V Simples (%, editável)', aliquotaAnexoV, setAliquotaAnexoV, '15,5')}
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={sujeitoFatorR} onChange={(e) => setSujeitoFatorR(e.target.checked)} className="w-4 h-4 accent-cyan-600" />
              Atividade sujeita ao Fator R
            </label>
          </div>
        </div>

        <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-cyan-600" /> Comparador de regimes (imposto anual estimado)</h3>
        {trib.anual <= 0 ? (
          <p className="text-sm text-slate-500 mb-5">Preencha o faturamento mensal ou anual acima para o comparador calcular todos os regimes lado a lado.</p>
        ) : (
          <div className="overflow-x-auto mb-5">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-2 pr-2">Regime</th><th className="py-2 pr-2">Imposto / ano</th><th className="py-2 pr-2">Carga</th><th className="py-2">Premissas</th></tr></thead>
              <tbody>
                {comparador.linhas.map((l) => {
                  const ehMenor = comparador.menor && l.regime === comparador.menor.regime;
                  return (
                    <tr key={l.regime} className={`border-t border-slate-100 ${ehMenor ? 'bg-emerald-50 font-medium' : ''} ${!l.elegivel ? 'opacity-50' : ''}`}>
                      <td className="py-2.5 pr-2 text-slate-900">
                        {l.regime}
                        {ehMenor && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white text-xs px-2 py-0.5"><Trophy className="w-3 h-3" /> menor imposto</span>}
                        {!l.elegivel && <span className="ml-2 text-xs text-red-600">não elegível</span>}
                      </td>
                      <td className="py-2.5 pr-2 text-slate-900">{formatCurrency(l.imposto)}</td>
                      <td className="py-2.5 pr-2 text-slate-700">{fmtPct(l.carga)}</td>
                      <td className="py-2.5 text-slate-500 text-xs">{l.premissa}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {comparador.economiaTroca > 0 && (
              <p className="mt-3 text-sm text-emerald-800">Trocando do regime atual para <b>{comparador.menor.regime}</b>, a economia estimada é de <b>{formatCurrency(comparador.economiaTroca)}/ano</b> pelos dados preenchidos.</p>
            )}
          </div>
        )}

        <h3 className="text-sm font-semibold text-slate-900 mb-3">Doações incentivadas — abater imposto doando</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
          {campo('Doações incentivadas PF (R$/ano)', doacoesPF, setDoacoesPF, 'Ex.: 1.000')}
          {campo('Limite PF (% do imposto, editável)', limiteDoacaoPF, setLimiteDoacaoPF, '6')}
          {campo('Limite fundos no ano (%, editável)', limiteDoacaoFundosAno, setLimiteDoacaoFundosAno, '3')}
          {campo('Doações PJ Lucro Real (R$/ano)', doacoesPJ, setDoacoesPJ, 'Ex.: 2.000')}
          {campo('Limite PJ (% do lucro, editável)', limiteDoacaoPJ, setLimiteDoacaoPJ, '2')}
        </div>
        <div className="space-y-1.5 text-sm mb-5">
          <div className="flex justify-between"><span className="text-slate-600">Limite de doação PF ({fmtPct(parseBR(limiteDoacaoPF))} do imposto devido)</span><b>{formatCurrency(doacoes.limitePF)}</b></div>
          <div className="flex justify-between"><span className="text-slate-600">Abatimento calculado (PF)</span><b className="text-emerald-700">{formatCurrency(doacoes.abatimentoPF)}</b></div>
          <div className="flex justify-between"><span className="text-slate-600">{doacoes.saldoAposDoacao >= 0 ? 'Saldo PF a pagar após doação' : 'Saldo PF a restituir após doação'}</span><b>{formatCurrency(Math.abs(doacoes.saldoAposDoacao))}</b></div>
          <div className="flex justify-between"><span className="text-slate-600">Limite estimado PJ Lucro Real</span><b>{formatCurrency(doacoes.limitePJ)}</b></div>
          <p className="text-xs text-slate-400 pt-1">Fundos da Criança e do Adolescente, Fundo do Idoso, cultura (Lei Rouanet), esporte e PRONON/PRONAS. Limites como premissas editáveis — confira a regra vigente na fonte oficial e guarde os recibos.</p>
        </div>

        <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2"><ClipboardList className="w-4 h-4 text-cyan-600" /> Roteiro de auditoria passo a passo</h3>
        <div className="space-y-3 mb-5">
          {roteiro.map((item) => (
            <div key={item.titulo} className="rounded-xl border border-slate-200 px-4 py-3">
              <p className="font-medium text-slate-900 text-sm flex items-center gap-2">
                {item.titulo.startsWith('12.') ? <Globe className="w-4 h-4 text-cyan-600" /> : null}{item.titulo}
              </p>
              <p className="text-sm text-slate-700 mt-1"><b>O que fazer:</b> {item.fazer}</p>
              <p className="text-sm text-slate-500 mt-1"><b>Por quê:</b> {item.porque}</p>
              {item.economia != null && item.economia > 0 && (
                <p className="text-sm text-emerald-700 mt-1"><b>Economia estimada:</b> {formatCurrency(item.economia)}/ano</p>
              )}
            </div>
          ))}
        </div>

        <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2"><Download className="w-4 h-4 text-cyan-600" /> Exportar roteiro completo (com comparador e doações)</h3>
        <button type="button" onClick={enviarWhatsApp} className="w-full mb-2 rounded-lg bg-[#25D366] hover:bg-[#1eb856] text-white font-medium px-4 py-3 flex items-center justify-center gap-2"><MessageCircle className="w-5 h-5" /> Enviar no WhatsApp</button>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <button type="button" onClick={exportarPDF} className="rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-4 py-3 flex items-center justify-center gap-2"><Printer className="w-5 h-5" /> PDF</button>
          <button type="button" onClick={exportarExcel} className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-3 flex items-center justify-center gap-2"><FileSpreadsheet className="w-5 h-5" /> Excel</button>
          <button type="button" onClick={exportarCSV} className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium px-4 py-3 flex items-center justify-center gap-2"><FileText className="w-5 h-5" /> CSV</button>
          <button type="button" onClick={exportarJSON} className="rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium px-4 py-3 flex items-center justify-center gap-2"><FileJson className="w-5 h-5" /> JSON</button>
        </div>
        <p className="text-xs text-slate-400 mt-3">Nada é salvo automaticamente: o planejamento só grava no banco junto ao registro quando você apertar Calcular, conferir o resultado e depois Salvar.</p>
      </Card>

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
