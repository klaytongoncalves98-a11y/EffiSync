import React, { useState, useEffect } from 'react';
import { 
  X, 
  Pencil, 
  Check, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { CalculatedConciliacao } from '../types';
import { formatBRL, parseBRLInput, formatDateBR } from '../utils/formatters';

interface EditConciliacaoModalProps {
  record: CalculatedConciliacao | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedRecord: CalculatedConciliacao) => void;
}

export const EditConciliacaoModal: React.FC<EditConciliacaoModalProps> = ({
  record,
  isOpen,
  onClose,
  onSave,
}) => {
  const [data, setData] = useState<string>('');
  const [historico, setHistorico] = useState<string>('');
  const [sangriasInput, setSangriasInput] = useState<string>('');
  const [depositosInput, setDepositosInput] = useState<string>('');
  const [turno, setTurno] = useState<string>('Fechamento Geral');
  const [operador, setOperador] = useState<string>('');
  const [observacoes, setObservacoes] = useState<string>('');

  useEffect(() => {
    if (record) {
      setData(record.data);
      setHistorico(record.historico);
      setSangriasInput(record.sangrias.toString());
      setDepositosInput(record.depositos.toString());
      setTurno(record.turno || 'Fechamento Geral');
      setOperador(record.operador || '');
      setObservacoes(record.observacoes || '');
    }
  }, [record]);

  if (!isOpen || !record) return null;

  const numSangrias = parseBRLInput(sangriasInput);
  const numDepositos = parseBRLInput(depositosInput);
  // Cálculo: Depósitos MENOS Sangrias
  const difPreview = Math.round((numDepositos - numSangrias) * 100) / 100;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!data) {
      alert('A data é obrigatória.');
      return;
    }

    onSave({
      ...record,
      data,
      historico: historico.trim() || 'Fechamento Diário',
      sangrias: numSangrias,
      depositos: numDepositos,
      turno,
      operador: operador.trim() || undefined,
      observacoes: observacoes.trim() || undefined,
      updatedAt: new Date().toISOString(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Pencil className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Editar Lançamento #{record.linha_index} ({formatDateBR(record.data)})
              </h3>
              <p className="text-xs text-slate-400">
                Os saldos subsequentes serão recalculados automaticamente
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Data do Lançamento *
              </label>
              <input
                id="edit-input-data"
                type="date"
                required
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Turno
              </label>
              <select
                value={turno}
                onChange={(e) => setTurno(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Fechamento Geral">Fechamento Geral</option>
                <option value="Manhã (Turno 1)">Manhã (Turno 1)</option>
                <option value="Tarde (Turno 2)">Tarde (Turno 2)</option>
                <option value="Noite (Turno 3)">Noite (Turno 3)</option>
                <option value="Madrugada (24h)">Madrugada (24h)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Histórico / Descrição *
            </label>
            <input
              id="edit-input-historico"
              type="text"
              required
              value={historico}
              onChange={(e) => setHistorico(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sky-300 mb-1 flex items-center gap-1">
                <ArrowDownCircle className="w-3.5 h-3.5 text-sky-400" />
                Sangrias (R$)
              </label>
              <input
                id="edit-input-sangrias"
                type="text"
                value={sangriasInput}
                onChange={(e) => setSangriasInput(e.target.value)}
                className="w-full bg-slate-800 border border-sky-500/50 rounded-lg px-3 py-2 text-sm font-bold text-sky-300 font-mono-numbers focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-300 mb-1 flex items-center gap-1">
                <ArrowUpCircle className="w-3.5 h-3.5 text-emerald-400" />
                Depósitos (R$)
              </label>
              <input
                id="edit-input-depositos"
                type="text"
                value={depositosInput}
                onChange={(e) => setDepositosInput(e.target.value)}
                className="w-full bg-slate-800 border border-emerald-500/50 rounded-lg px-3 py-2 text-sm font-bold text-emerald-300 font-mono-numbers focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          {/* Prévia da Diferença */}
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60 flex items-center justify-between text-xs">
            <span className="text-slate-400">Nova Diferença do Dia (Dep. - Sang.):</span>
            <span className={`font-mono-numbers font-bold text-sm ${
              difPreview < -0.005 ? 'text-amber-400' : difPreview > 0.005 ? 'text-indigo-400' : 'text-emerald-400'
            }`}>
              {difPreview > 0 ? `+${formatBRL(difPreview)}` : formatBRL(difPreview)}
              <span className="text-[10px] ml-1 font-normal text-slate-400">
                ({difPreview < -0.005 ? 'Pendente' : difPreview > 0.005 ? 'Compensado' : 'Zerado'})
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Operador / Responsável
              </label>
              <input
                type="text"
                value={operador}
                onChange={(e) => setOperador(e.target.value)}
                placeholder="Ex: Klayton A."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Observações
              </label>
              <input
                type="text"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Notas de auditoria"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              id="btn-salvar-edicao-conciliacao"
              type="submit"
              className="px-4 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
