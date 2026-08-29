import React from 'react';
import { 
  ArrowDownRight, 
  ArrowUpRight, 
  Wallet, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle,
  Pencil,
  Scale,
  TrendingDown,
  Percent,
  Clock
} from 'lucide-react';
import { AuditSummary } from '../types';
import { formatBRL } from '../utils/formatters';

interface DashboardKPIsProps {
  summary: AuditSummary;
  onEditSaldoInicial: () => void;
}

export const DashboardKPIs: React.FC<DashboardKPIsProps> = ({
  summary,
  onEditSaldoInicial,
}) => {
  const isPendente = summary.saldo_acumulado_atual < -0.005;
  const isZerado = Math.abs(summary.saldo_acumulado_atual) <= 0.005;
  const isCompensado = summary.saldo_acumulado_atual > 0.005;

  return (
    <section aria-label="Indicadores de Auditoria" className="space-y-3.5">
      {/* 4 Cards Principais do Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* CARD 1: Saldo Inicial Anterior */}
        <div 
          id="card-saldo-inicial"
          className="group relative bg-slate-900/80 border border-slate-800 rounded-2xl p-4.5 shadow-xl hover:border-slate-700/80 hover:bg-slate-900 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-slate-700/5 rounded-full blur-2xl group-hover:bg-slate-600/10 transition duration-500" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-slate-400" />
              Saldo Inicial (Anterior)
            </span>
            <button
              id="btn-editar-saldo-anterior"
              onClick={onEditSaldoInicial}
              className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 transition-colors cursor-pointer"
              title="Alterar Saldo Inicial de Partida"
            >
              <Pencil className="w-3 h-3" />
              <span>Ajustar</span>
            </button>
          </div>

          <div className="mt-3 relative z-10">
            <div className="text-2xl font-bold text-white font-mono-numbers tracking-tight">
              {formatBRL(summary.saldo_inicial_anterior)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center">
              Base acumulada anterior ao período
            </p>
          </div>
        </div>

        {/* CARD 2: Total Sangrias */}
        <div 
          id="card-total-sangrias"
          className="group relative bg-slate-900/80 border border-slate-800 rounded-2xl p-4.5 shadow-xl hover:border-sky-500/30 hover:bg-slate-900 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-28 h-28 bg-sky-500/5 rounded-full blur-2xl group-hover:bg-sky-500/10 transition duration-500" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
              <ArrowDownRight className="w-4 h-4 text-sky-400" />
              Total Sangrias
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20 font-medium">
              Retiradas de Caixa
            </span>
          </div>

          <div className="mt-3 relative z-10">
            <div className="text-2xl font-bold text-sky-400 font-mono-numbers tracking-tight">
              {formatBRL(summary.total_sangrias)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Dinheiro retirado dos caixas no período
            </p>
          </div>
        </div>

        {/* CARD 3: Total Depósitos */}
        <div 
          id="card-total-depositos"
          className="group relative bg-slate-900/80 border border-slate-800 rounded-2xl p-4.5 shadow-xl hover:border-emerald-500/30 hover:bg-slate-900 transition-all duration-300 flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition duration-500" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              Total Depósitos
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
              Entradas Cofre
            </span>
          </div>

          <div className="mt-3 relative z-10">
            <div className="text-2xl font-bold text-emerald-400 font-mono-numbers tracking-tight">
              {formatBRL(summary.total_depositos)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Valores validados e depositados no cofre
            </p>
          </div>
        </div>

        {/* CARD 4: Saldo Acumulado Atual (Depósitos - Sangrias) */}
        <div 
          id="card-saldo-acumulado-atual"
          className={`group relative rounded-2xl p-4.5 shadow-xl border transition-all duration-300 flex flex-col justify-between overflow-hidden ${
            isPendente 
              ? 'bg-gradient-to-br from-amber-950/30 via-slate-900 to-slate-900 border-amber-500/30 hover:border-amber-400/50 shadow-amber-500/5' 
              : isCompensado 
                ? 'bg-gradient-to-br from-cyan-950/30 via-slate-900 to-slate-900 border-cyan-500/30 hover:border-cyan-400/50 shadow-cyan-500/5'
                : 'bg-gradient-to-br from-emerald-950/30 via-slate-900 to-slate-900 border-emerald-500/30 hover:border-emerald-400/50 shadow-emerald-500/5'
          }`}
        >
          <div className="flex items-center justify-between relative z-10">
            <span className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
              isPendente ? 'text-amber-400' : isCompensado ? 'text-cyan-400' : 'text-emerald-400'
            }`}>
              {isPendente && <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />}
              {isZerado && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              {isCompensado && <Scale className="w-4 h-4 text-cyan-400" />}
              Saldo Acumulado Atual
            </span>

            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide border ${
              isPendente 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                : isCompensado 
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
            }`}>
              {isPendente ? 'Pendente' : isCompensado ? 'Dep. Maior' : '100% Zerado'}
            </span>
          </div>

          <div className="mt-3 relative z-10">
            <div className={`text-2xl font-bold font-mono-numbers tracking-tight ${
              isPendente ? 'text-amber-300' : isCompensado ? 'text-cyan-300' : 'text-emerald-300'
            }`}>
              {formatBRL(summary.saldo_acumulado_atual)}
            </div>
            <p className={`text-[11px] mt-1 font-medium ${
              isPendente ? 'text-amber-300/80' : isCompensado ? 'text-cyan-300/80' : 'text-emerald-400/90'
            }`}>
              {isPendente 
                ? 'Depósitos inferiores às sangrias (saldo a menor)'
                : isCompensado 
                  ? 'Depósitos superiores às sangrias (compensando saldo)'
                  : 'Todos os valores retirados foram depositados'}
            </p>
          </div>
        </div>
      </div>

      {/* Faixa Secundária de Diagnóstico de Auditoria */}
      <div className="bg-slate-900/80 border border-slate-800/90 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-y-2.5 text-xs text-slate-300 shadow-md backdrop-blur-sm">
        <div className="flex items-center space-x-4 flex-wrap gap-y-1">
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400">Total de Registros:</span>
            <strong className="text-white font-mono-numbers">{summary.total_lancamentos}</strong>
          </div>

          <span className="text-slate-600">|</span>

          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span className="text-slate-400">Dias com Pendência:</span>
            <strong className="text-amber-300 font-mono-numbers">{summary.dias_pendentes}</strong>
          </div>

          <span className="text-slate-600">|</span>

          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-slate-400">Dias 100% Conciliados:</span>
            <strong className="text-emerald-400 font-mono-numbers">{summary.dias_zerados}</strong>
          </div>

          {summary.dias_compensados > 0 && (
            <>
              <span className="text-slate-600">|</span>
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                <span className="text-slate-400">Dias Compensados:</span>
                <strong className="text-indigo-300 font-mono-numbers">{summary.dias_compensados}</strong>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center space-x-4 flex-wrap gap-y-1">
          <div className="flex items-center space-x-1.5" title="Percentual do total a ser depositado que já entrou no cofre">
            <Percent className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Taxa de Depósito:</span>
            <strong className={`font-mono-numbers ${
              summary.taxa_conciliacao >= 100 ? 'text-emerald-400' : summary.taxa_conciliacao > 80 ? 'text-amber-400' : 'text-rose-400'
            }`}>
              {summary.taxa_conciliacao}%
            </strong>
          </div>

          {summary.maior_pendencia_dia && (
            <>
              <span className="text-slate-600">|</span>
              <div className="flex items-center space-x-1.5 text-amber-300/90" title={`Maior diferença diária: ${summary.maior_pendencia_dia.data} (${summary.maior_pendencia_dia.historico})`}>
                <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-slate-400">Maior Pendência Diária:</span>
                <strong className="font-mono-numbers text-amber-300">{formatBRL(summary.maior_pendencia_dia.valor)}</strong>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
