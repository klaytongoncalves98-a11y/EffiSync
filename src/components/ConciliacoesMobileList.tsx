import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Pencil, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  Scale, 
  Calendar,
  Layers,
  ArrowDownRight,
  ArrowUpRight
} from 'lucide-react';
import { CalculatedConciliacao, AuditSummary } from '../types';
import { formatBRL, formatDateBR } from '../utils/formatters';

interface ConciliacoesMobileListProps {
  records: CalculatedConciliacao[];
  summary: AuditSummary;
  onEdit: (record: CalculatedConciliacao) => void;
  onRequestDelete: (record: CalculatedConciliacao) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const ConciliacoesMobileList: React.FC<ConciliacoesMobileListProps> = ({
  records,
  summary,
  onEdit,
  onRequestDelete,
  canEdit = true,
  canDelete = true,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (records.length === 0) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs shadow-xl">
        Nenhum lançamento encontrado para os filtros ativos.
      </div>
    );
  }

  return (
    <div className="space-y-3 block md:hidden">
      {records.map((item) => {
        const isExpanded = expandedId === item.id;
        const isPendente = item.diferenca_dia < -0.005;
        const isZerado = Math.abs(item.diferenca_dia) <= 0.005;
        const isCompensado = item.diferenca_dia > 0.005;

        return (
          <div
            key={item.id}
            className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl transition-all backdrop-blur-sm"
          >
            {/* Cabeçalho do Card */}
            <div 
              onClick={() => setExpandedId(isExpanded ? null : item.id)}
              className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-850"
            >
              <div className="flex items-center space-x-2.5">
                <span className="w-6 h-6 rounded-lg bg-slate-950 text-slate-400 border border-slate-800 text-[11px] font-mono-numbers flex items-center justify-center font-bold">
                  {item.linha_index}
                </span>

                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white font-mono-numbers">
                      {formatDateBR(item.data)}
                    </span>
                    {item.turno && (
                      <span className="text-[10px] text-slate-400 bg-slate-900 px-1.5 py-0.2 rounded">
                        {item.turno}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-300 font-medium truncate max-w-[180px]">
                    {item.historico}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <div className="text-xs font-bold font-mono-numbers text-white">
                    {formatBRL(item.saldo_resultado)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Acumulado
                  </div>
                </div>

                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </div>
            </div>

            {/* Resumo visual rápido na linha */}
            <div className="px-3.5 py-2 bg-slate-900/50 border-t border-b border-slate-700/40 grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <span className="text-[10px] text-sky-400 block font-medium">Sangrias</span>
                <span className="font-mono-numbers font-semibold text-sky-300 text-[11px]">
                  {formatBRL(item.sangrias)}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-emerald-400 block font-medium">Depósitos</span>
                <span className="font-mono-numbers font-semibold text-emerald-300 text-[11px]">
                  {formatBRL(item.depositos)}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block font-medium" title="Depósitos - Sangrias">Dif. Dia</span>
                <span className={`font-mono-numbers font-bold text-[11px] ${
                  isPendente ? 'text-amber-400' : isCompensado ? 'text-indigo-400' : 'text-emerald-400'
                }`}>
                  {item.diferenca_dia > 0 ? `+${formatBRL(item.diferenca_dia)}` : formatBRL(item.diferenca_dia)}
                </span>
              </div>
            </div>

            {/* Detalhes Expandidos */}
            {isExpanded && (
              <div className="p-3.5 bg-slate-850 space-y-3 text-xs border-t border-slate-700/60 animate-fadeIn">
                {item.observacoes && (
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-700/50">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                      Observações de Auditoria:
                    </span>
                    <p className="text-slate-200 text-xs italic">{item.observacoes}</p>
                  </div>
                )}

                {item.operador && (
                  <div className="text-[11px] text-slate-300">
                    <strong className="text-slate-400">Responsável / Caixa:</strong> {item.operador}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
                  <div className="flex items-center space-x-1.5">
                    {isPendente && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        <AlertCircle className="w-3 h-3 mr-1 text-amber-400" />
                        Pendente
                      </span>
                    )}
                    {isZerado && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-400" />
                        100% Conciliado
                      </span>
                    )}
                    {isCompensado && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                        <Scale className="w-3 h-3 mr-1 text-indigo-400" />
                        Compensação
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {canEdit && (
                      <button
                        onClick={() => onEdit(item)}
                        className="inline-flex items-center px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium"
                      >
                        <Pencil className="w-3 h-3 mr-1 text-emerald-400" />
                        Editar
                      </button>
                    )}
                    {canDelete && (
                      <button
                        id={`btn-mobile-excluir-${item.id}`}
                        onClick={() => onRequestDelete(item)}
                        className="inline-flex items-center px-2.5 py-1 rounded bg-rose-950/50 border border-rose-800/40 text-rose-300 hover:bg-rose-900/50 text-xs font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Excluir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
