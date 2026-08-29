import React from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { CalculatedConciliacao } from '../types';
import { formatBRL, formatDateBR } from '../utils/formatters';

interface DeleteConfirmModalProps {
  record: CalculatedConciliacao | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: (id: string) => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  record,
  isOpen,
  onClose,
  onConfirmDelete,
}) => {
  if (!isOpen || !record) return null;

  const handleConfirm = () => {
    onConfirmDelete(record.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-rose-500/40 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center flex-shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Confirmar Exclusão
              </h3>
              <p className="text-xs text-slate-400">
                Auditoria de Conciliação
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Detalhes do item a ser excluído */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Data:</span>
            <strong className="text-white font-mono-numbers text-sm">
              {formatDateBR(record.data)}
            </strong>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Histórico:</span>
            <span className="text-slate-200 font-medium truncate max-w-[200px]">
              {record.historico}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/50">
            <div className="bg-slate-900/80 p-2 rounded-lg text-center">
              <span className="text-[10px] text-sky-400 block font-semibold">Sangrias</span>
              <span className="font-mono-numbers text-sky-300 font-bold">
                {formatBRL(record.sangrias)}
              </span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-lg text-center">
              <span className="text-[10px] text-emerald-400 block font-semibold">Depósitos</span>
              <span className="font-mono-numbers text-emerald-300 font-bold">
                {formatBRL(record.depositos)}
              </span>
            </div>
          </div>
        </div>

        {/* Alerta de Auditoria */}
        <div className="flex items-start space-x-2.5 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <p>
            Ao excluir este lançamento, o <strong>Saldo Acumulado</strong> de toda a esteira de dias posteriores será recalculado automaticamente em tempo real.
          </p>
        </div>

        {/* Ações */}
        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            id="btn-confirmar-exclusao-modal"
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-lg shadow-md shadow-rose-950/40 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Sim, Excluir Lançamento
          </button>
        </div>
      </div>
    </div>
  );
};
