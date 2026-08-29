import React from 'react';
import { 
  Pencil, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  Scale, 
  Info,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';
import { CalculatedConciliacao, AuditSummary } from '../types';
import { formatBRL, formatDateBR } from '../utils/formatters';

interface ConciliacoesTableProps {
  records: CalculatedConciliacao[];
  summary: AuditSummary;
  onEdit: (record: CalculatedConciliacao) => void;
  onRequestDelete: (record: CalculatedConciliacao) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const ConciliacoesTable: React.FC<ConciliacoesTableProps> = ({
  records,
  summary,
  onEdit,
  onRequestDelete,
  canEdit = true,
  canDelete = true,
}) => {
  if (records.length === 0) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <Layers className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-200">Nenhum lançamento encontrado</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
          Nenhum registro corresponde aos filtros selecionados ou ainda não há movimentações cadastradas.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/90 text-slate-300 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider">
              <th className="py-3 px-3.5 text-center w-12">#</th>
              <th className="py-3 px-3.5 w-28">Data</th>
              <th className="py-3 px-4">Histórico & Observação</th>
              <th className="py-3 px-4 text-right w-32 text-sky-400">Sangrias (R$)</th>
              <th className="py-3 px-4 text-right w-32 text-emerald-400">Depósitos (R$)</th>
              <th className="py-3 px-4 text-right w-36 text-amber-300" title="Depósitos - Sangrias">
                Dif. Dia (Dep. - Sang.)
              </th>
              <th className="py-3 px-4 text-right w-36 text-white">Saldo Acumulado</th>
              <th className="py-3 px-3.5 text-center w-28">Status</th>
              <th className="py-3 px-3.5 text-center w-24 no-print">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/60 text-xs">
            {records.map((item) => {
              const isPendente = item.diferenca_dia < -0.005;
              const isZerado = Math.abs(item.diferenca_dia) <= 0.005;
              const isCompensado = item.diferenca_dia > 0.005;

              return (
                <tr 
                  key={item.id}
                  id={`row-conciliacao-${item.id}`}
                  className="hover:bg-slate-750/70 transition-colors group"
                >
                  {/* Linha Index */}
                  <td className="py-3 px-3.5 text-center text-slate-400 font-mono-numbers text-[11px]">
                    <span className="inline-block px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-700">
                      {item.linha_index}
                    </span>
                  </td>

                  {/* Data */}
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    <div className="font-semibold text-slate-200 font-mono-numbers">
                      {formatDateBR(item.data)}
                    </div>
                    {item.turno && (
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {item.turno}
                      </span>
                    )}
                  </td>

                  {/* Histórico e Detalhes */}
                  <td className="py-3 px-4">
                    <div className="font-medium text-white">
                      {item.historico}
                    </div>
                    {item.observacoes && (
                      <p className="text-[11px] text-slate-400 mt-0.5 italic">
                        {item.observacoes}
                      </p>
                    )}
                    {item.operador && (
                      <span className="text-[10px] text-emerald-400/90 font-medium inline-block mt-0.5">
                        Resp: {item.operador}
                      </span>
                    )}
                  </td>

                  {/* Sangrias */}
                  <td className="py-3 px-4 text-right font-mono-numbers font-medium text-sky-300">
                    {formatBRL(item.sangrias)}
                  </td>

                  {/* Depósitos */}
                  <td className="py-3 px-4 text-right font-mono-numbers font-medium text-emerald-300">
                    {formatBRL(item.depositos)}
                  </td>

                  {/* Diferença do Dia (Depósitos - Sangrias) com Cores Dinâmicas */}
                  <td className="py-3 px-4 text-right font-mono-numbers font-bold">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs ${
                        isPendente
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : isCompensado
                            ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      }`}
                      title={
                        isPendente 
                          ? `Depósitos menores que sangrias: ${formatBRL(item.diferenca_dia)}`
                          : isCompensado 
                            ? `Depósito quitando pendências passadas: +${formatBRL(item.diferenca_dia)}`
                            : `Dia 100% conciliado`
                      }
                    >
                      {item.diferenca_dia > 0 ? `+${formatBRL(item.diferenca_dia)}` : formatBRL(item.diferenca_dia)}
                    </span>
                  </td>

                  {/* Saldo Acumulado */}
                  <td className="py-3 px-4 text-right font-mono-numbers font-bold text-sm">
                    <span className={item.saldo_resultado < 0 ? 'text-amber-300' : 'text-emerald-300'}>
                      {formatBRL(item.saldo_resultado)}
                    </span>
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-3.5 text-center whitespace-nowrap">
                    {isPendente && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        <AlertCircle className="w-3 h-3 mr-1 text-amber-400" />
                        Pendente
                      </span>
                    )}
                    {isZerado && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-400" />
                        Conciliado
                      </span>
                    )}
                    {isCompensado && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                        <Scale className="w-3 h-3 mr-1 text-indigo-400" />
                        Compensação
                      </span>
                    )}
                  </td>

                  {/* Ações */}
                  <td className="py-3 px-3.5 text-center whitespace-nowrap no-print">
                    <div className="flex items-center justify-center space-x-1.5 opacity-90 group-hover:opacity-100">
                      {canEdit ? (
                        <button
                          id={`btn-editar-${item.id}`}
                          onClick={() => onEdit(item)}
                          className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
                          title="Editar lançamento (recalcula toda a sequência)"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-600 cursor-not-allowed" title="Sem permissão para editar">
                          -
                        </span>
                      )}

                      {canDelete && (
                        <button
                          id={`btn-excluir-${item.id}`}
                          onClick={() => onRequestDelete(item)}
                          className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                          title="Excluir lançamento"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>

          {/* Rodapé da Tabela com Totais Consolidados */}
          <tfoot>
            <tr className="bg-slate-900 border-t-2 border-slate-700 text-xs font-bold text-slate-200">
              <td colSpan={3} className="py-3 px-4 text-right uppercase tracking-wider text-slate-400">
                Totais Auditados:
              </td>
              <td className="py-3 px-4 text-right font-mono-numbers text-sky-400">
                {formatBRL(summary.total_sangrias)}
              </td>
              <td className="py-3 px-4 text-right font-mono-numbers text-emerald-400">
                {formatBRL(summary.total_depositos)}
              </td>
              <td className="py-3 px-4 text-right font-mono-numbers">
                <span className={summary.diferenca_liquida < -0.005 ? 'text-amber-400' : summary.diferenca_liquida > 0.005 ? 'text-indigo-400' : 'text-emerald-400'}>
                  {summary.diferenca_liquida > 0 ? `+${formatBRL(summary.diferenca_liquida)}` : formatBRL(summary.diferenca_liquida)}
                </span>
              </td>
              <td className="py-3 px-4 text-right font-mono-numbers text-sm font-extrabold">
                <span className={summary.saldo_acumulado_atual < -0.005 ? 'text-amber-300' : 'text-emerald-300'}>
                  {formatBRL(summary.saldo_acumulado_atual)}
                </span>
              </td>
              <td colSpan={2} className="py-3 px-4 text-center">
                <span className={`text-[11px] px-2.5 py-0.5 rounded font-bold uppercase tracking-wide border ${
                  summary.saldo_acumulado_atual < -0.005
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : summary.saldo_acumulado_atual > 0.005
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}>
                  {summary.saldo_acumulado_atual < -0.005 
                    ? 'Pendência de Depósito' 
                    : summary.saldo_acumulado_atual > 0.005
                      ? 'Depósitos Compensados'
                      : 'Totalmente Conciliado'}
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
