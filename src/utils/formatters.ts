import { AppSettings, CalculatedConciliacao, ConciliacaoRecord, AuditSummary } from '../types';

/**
 * Formata um número no padrão monetário Brasileiro (R$ 1.234,56)
 */
export function formatBRL(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return 'R$ 0,00';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formata um número apenas com decimais pt-BR sem o símbolo R$ (1.234,56)
 */
export function formatNumberBR(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0,00';
  }
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Converte string digitada ou formatada para número float seguro
 */
export function parseBRLInput(value: string | number): number {
  if (typeof value === 'number') {
    return isNaN(value) ? 0 : value;
  }
  if (!value || typeof value !== 'string') {
    return 0;
  }
  // Remove R$, espaços, e converte formato pt-BR (ex: 1.250,50 -> 1250.50)
  const cleaned = value
    .replace(/[R$\s]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : Math.round(num * 100) / 100;
}

/**
 * Formata data ISO (YYYY-MM-DD) para exibição brasileira (DD/MM/YYYY)
 */
export function formatDateBR(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
  }
  return dateStr;
}

/**
 * Retorna data atual no formato YYYY-MM-DD
 */
export function getTodayISO(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Recalcula toda a esteira de lançamentos em ordem cronológica
 * Garante que a alteração de qualquer linha recalcule o saldo acumulado de todas as subsequentes
 */
export function recalculateConciliacoes(
  records: ConciliacaoRecord[],
  saldoInicialAnterior: number
): CalculatedConciliacao[] {
  // Ordena cronologicamente por data crescente e depois por createdAt
  const sorted = [...records].sort((a, b) => {
    const dateComp = a.data.localeCompare(b.data);
    if (dateComp !== 0) return dateComp;
    return (a.createdAt || '').localeCompare(b.createdAt || '');
  });

  let runningBalance = Number(saldoInicialAnterior) || 0;

  return sorted.map((item, index) => {
    const sangrias = Number(item.sangrias) || 0;
    const depositos = Number(item.depositos) || 0;
    // Cálculo: DEPÓSITOS MENOS SANGRIAS
    const diferenca_dia = Math.round((depositos - sangrias) * 100) / 100;
    
    // Saldo acumulado = Saldo Anterior + (Depósitos - Sangrias)
    runningBalance = Math.round((runningBalance + diferenca_dia) * 100) / 100;

    let status: 'conciliado' | 'pendente' | 'compensacao' = 'conciliado';
    if (diferenca_dia < -0.005) {
      status = 'pendente'; // Depósitos < Sangrias (diferença negativa, valor a menor)
    } else if (diferenca_dia > 0.005) {
      status = 'compensacao'; // Depósitos > Sangrias (diferença positiva, depósito a maior)
    } else {
      status = 'conciliado'; // 100% zerado
    }

    return {
      ...item,
      diferenca_dia,
      saldo_resultado: runningBalance,
      linha_index: index + 1,
      status,
    };
  });
}

/**
 * Calcula os indicadores e KPIs consolidados para o Dashboard de Auditoria
 */
export function calculateAuditSummary(
  calculatedList: CalculatedConciliacao[],
  saldoInicial: number
): AuditSummary {
  const initial = Number(saldoInicial) || 0;
  
  let total_sangrias = 0;
  let total_depositos = 0;
  let dias_pendentes = 0;
  let dias_zerados = 0;
  let dias_compensados = 0;
  let maxPendencia: { data: string; valor: number; historico: string } | null = null;

  for (const item of calculatedList) {
    total_sangrias += item.sangrias;
    total_depositos += item.depositos;

    if (item.diferenca_dia < -0.005) {
      dias_pendentes += 1;
      if (!maxPendencia || Math.abs(item.diferenca_dia) > maxPendencia.valor) {
        maxPendencia = {
          data: item.data,
          valor: Math.abs(item.diferenca_dia),
          historico: item.historico || 'Sem histórico',
        };
      }
    } else if (item.diferenca_dia > 0.005) {
      dias_compensados += 1;
    } else {
      dias_zerados += 1;
    }
  }

  total_sangrias = Math.round(total_sangrias * 100) / 100;
  total_depositos = Math.round(total_depositos * 100) / 100;
  // Diferença Líquida: Depósitos - Sangrias
  const diferenca_liquida = Math.round((total_depositos - total_sangrias) * 100) / 100;
  const saldo_acumulado_atual = Math.round((initial + diferenca_liquida) * 100) / 100;

  const totalParaDepositar = total_sangrias;
  const taxa_conciliacao = totalParaDepositar > 0 
    ? Math.min(100, Math.round((total_depositos / totalParaDepositar) * 1000) / 10) 
    : 100;

  let status_geral: 'zerado' | 'pendente' | 'compensado' = 'zerado';
  if (saldo_acumulado_atual < -0.005) {
    status_geral = 'pendente';
  } else if (saldo_acumulado_atual > 0.005) {
    status_geral = 'compensado';
  } else {
    status_geral = 'zerado';
  }

  return {
    saldo_inicial_anterior: initial,
    total_sangrias,
    total_depositos,
    diferenca_liquida,
    saldo_acumulado_atual,
    total_lancamentos: calculatedList.length,
    dias_pendentes,
    dias_zerados,
    dias_compensados,
    taxa_conciliacao,
    maior_pendencia_dia: maxPendencia,
    status_geral,
  };
}
