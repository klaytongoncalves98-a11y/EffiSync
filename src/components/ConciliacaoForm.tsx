import React, { useState } from 'react';
import { 
  Plus, 
  Calendar, 
  FileText, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Sparkles, 
  UserCheck, 
  Clock,
  Calculator,
  Check
} from 'lucide-react';
import { ConciliacaoRecord, User } from '../types';
import { formatBRL, getTodayISO, parseBRLInput } from '../utils/formatters';

interface ConciliacaoFormProps {
  currentSaldoAcumulado: number;
  onAddRecord: (record: Omit<ConciliacaoRecord, 'id' | 'createdAt'>) => void;
  currentUser?: User;
}

const HISTORICO_SUGGESTIONS = [
  'Fechamento Geral de Caixa',
  'Turno 1 - Abertura / Manhã',
  'Turno 2 - Tarde',
  'Turno 3 - Fechamento Noturno',
  'Sangria Especial - Final de Semana',
  'Quitação de Pendência Anterior',
  'Ajuste e Conferência de Cofre',
];

export const ConciliacaoForm: React.FC<ConciliacaoFormProps> = ({
  currentSaldoAcumulado,
  onAddRecord,
  currentUser,
}) => {
  const [data, setData] = useState<string>(getTodayISO());
  const [historico, setHistorico] = useState<string>('Fechamento Geral de Caixa');
  const [sangriasInput, setSangriasInput] = useState<string>('');
  const [depositosInput, setDepositosInput] = useState<string>('');
  const [turno, setTurno] = useState<string>('Fechamento Geral');
  const [operador, setOperador] = useState<string>(() => currentUser?.name || '');
  const [observacoes, setObservacoes] = useState<string>('');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [isSuccessFeedback, setIsSuccessFeedback] = useState<boolean>(false);

  const numSangrias = parseBRLInput(sangriasInput);
  const numDepositos = parseBRLInput(depositosInput);
  // Cálculo: Depósitos MENOS Sangrias
  const difDiaPreview = Math.round((numDepositos - numSangrias) * 100) / 100;
  const novoSaldoEstimado = Math.round((currentSaldoAcumulado + difDiaPreview) * 100) / 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!data) {
      alert('Por favor, informe a data do lançamento.');
      return;
    }

    if (numSangrias <= 0 && numDepositos <= 0) {
      alert('Informe ao menos o valor de Sangrias ou de Depósitos.');
      return;
    }

    onAddRecord({
      data,
      historico: historico.trim() || 'Fechamento Diário',
      sangrias: numSangrias,
      depositos: numDepositos,
      turno: turno || 'Geral',
      operador: operador.trim() || undefined,
      observacoes: observacoes.trim() || undefined,
    });

    // Limpa inputs
    setSangriasInput('');
    setDepositosInput('');
    setObservacoes('');
    setIsSuccessFeedback(true);
    setTimeout(() => setIsSuccessFeedback(false), 2500);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-inner">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
              <span>Novo Lançamento de Conciliação Diária</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-normal">
                Auditoria em Tempo Real
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Registre a sangria retirada do caixa e o depósito correspondente no cofre
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-xs text-slate-400 hover:text-emerald-400 transition-colors font-medium cursor-pointer flex items-center gap-1"
        >
          {showAdvanced ? 'Ocultar Detalhes' : '+ Detalhes (Operador/Notas)'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          
          {/* Data */}
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Data do Lançamento *
            </label>
            <div className="relative">
              <input
                id="input-data"
                type="date"
                required
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Histórico / Observação com sugestões rápidas */}
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Histórico / Descrição *
            </label>
            <input
              id="input-historico"
              type="text"
              required
              placeholder="Ex: Fechamento Diário, Turno Noturno..."
              value={historico}
              onChange={(e) => setHistorico(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Sangrias (R$) */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-sky-300 mb-1 flex items-center gap-1">
              <ArrowDownCircle className="w-3.5 h-3.5 text-sky-400" />
              Sangrias (R$)
            </label>
            <input
              id="input-sangrias"
              type="text"
              placeholder="0,00"
              value={sangriasInput}
              onChange={(e) => setSangriasInput(e.target.value)}
              className="w-full bg-slate-900 border border-sky-500/40 rounded-lg px-3 py-2 text-sm text-sky-300 font-mono-numbers font-medium placeholder-slate-600 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            />
          </div>

          {/* Depósitos (R$) */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-emerald-300 mb-1 flex items-center gap-1">
              <ArrowUpCircle className="w-3.5 h-3.5 text-emerald-400" />
              Depósitos (R$)
            </label>
            <input
              id="input-depositos"
              type="text"
              placeholder="0,00"
              value={depositosInput}
              onChange={(e) => setDepositosInput(e.target.value)}
              className="w-full bg-slate-900 border border-emerald-500/40 rounded-lg px-3 py-2 text-sm text-emerald-300 font-mono-numbers font-medium placeholder-slate-600 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
            />
          </div>
        </div>

        {/* Sugestões Rápidas de Histórico */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            Atalhos:
          </span>
          {HISTORICO_SUGGESTIONS.slice(0, 4).map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => setHistorico(sug)}
              className="text-[11px] px-2 py-0.5 rounded bg-slate-900/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Campos Avançados (Turno / Operador / Obs) */}
        {showAdvanced && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-700/60 animate-fadeIn">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Turno / Período
              </label>
              <select
                value={turno}
                onChange={(e) => setTurno(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Fechamento Geral">Fechamento Geral</option>
                <option value="Manhã (Turno 1)">Manhã (Turno 1)</option>
                <option value="Tarde (Turno 2)">Tarde (Turno 2)</option>
                <option value="Noite (Turno 3)">Noite (Turno 3)</option>
                <option value="Madrugada (24h)">Madrugada (24h)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Operador / Caixa
              </label>
              <input
                type="text"
                placeholder="Ex: João Silva, Caixa 02"
                value={operador}
                onChange={(e) => setOperador(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Observações de Auditoria
              </label>
              <input
                type="text"
                placeholder="Ex: Envelope lacrado nº 8941"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}

        {/* Barra de Pré-Visualização da Conciliação e Botão de Ação */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-3 border-t border-slate-700/60 gap-3 bg-slate-900/50 p-3 rounded-lg">
          <div className="flex items-center space-x-4 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Diferença do Dia (Dep. - Sang.):</span>
              <strong className={`font-mono-numbers text-sm ${
                difDiaPreview < -0.005 
                  ? 'text-amber-400' 
                  : difDiaPreview > 0.005 
                    ? 'text-indigo-400' 
                    : 'text-emerald-400'
              }`}>
                {difDiaPreview > 0 ? `+${formatBRL(difDiaPreview)}` : formatBRL(difDiaPreview)}
              </strong>
              <span className="text-[10px] text-slate-400 ml-1">
                {difDiaPreview < -0.005 
                  ? '(Pendente / a menor)' 
                  : difDiaPreview > 0.005 
                    ? '(Compensação / a maior)' 
                    : '(Zerado)'}
              </span>
            </div>

            <div className="h-6 w-px bg-slate-700"></div>

            <div>
              <span className="text-slate-400 block text-[11px]">Novo Saldo Acumulado Projetado:</span>
              <strong className="font-mono-numbers text-sm text-white font-bold">
                {formatBRL(novoSaldoEstimado)}
              </strong>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isSuccessFeedback && (
              <span className="text-xs text-emerald-400 flex items-center font-medium animate-pulse">
                <Check className="w-4 h-4 mr-1" />
                Lançamento registrado!
              </span>
            )}
            <button
              id="btn-registrar-conciliacao"
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-900/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Registrar Conciliação
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
