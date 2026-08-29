import React, { useState } from 'react';
import { 
  X, 
  Wallet, 
  Building2, 
  ShieldAlert, 
  Check, 
  RefreshCw,
  Info
} from 'lucide-react';
import { AppSettings } from '../types';
import { formatBRL, parseBRLInput } from '../utils/formatters';

interface InitialBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (newSettings: AppSettings) => void;
}

export const InitialBalanceModal: React.FC<InitialBalanceModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
}) => {
  const [saldoInput, setSaldoInput] = useState<string>(settings.saldo_inicial_anterior.toString());
  const [empresa, setEmpresa] = useState<string>(settings.empresa_nome);
  const [unidade, setUnidade] = useState<string>(settings.unidade_loja);
  const [cofre, setCofre] = useState<string>(settings.cofre_identificador);
  const [responsavel, setResponsavel] = useState<string>(settings.responsavel_auditoria);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSaldo = parseBRLInput(saldoInput);
    onSaveSettings({
      saldo_inicial_anterior: parsedSaldo,
      empresa_nome: empresa.trim() || 'Empresa',
      unidade_loja: unidade.trim() || 'Filial Principal',
      cofre_identificador: cofre.trim() || 'Cofre Inteligente',
      responsavel_auditoria: responsavel.trim() || 'Auditoria Financeira',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Configuração do Saldo Inicial & Auditoria
              </h3>
              <p className="text-xs text-slate-400">
                Defina o valor inicial de partida e os parâmetros da unidade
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

        {/* Informação sobre recálculo */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 flex items-start space-x-3 text-xs text-amber-300">
          <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <p>
            <strong>Atenção de Auditoria:</strong> Ao alterar o <em>Saldo Inicial (Anterior)</em>, o sistema recalculará instantaneamente o Saldo Acumulado de <u>todos</u> os lançamentos sequenciais existentes.
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
              <span>Saldo Inicial Anterior (R$) *</span>
              <span className="text-emerald-400 font-mono-numbers normal-case font-semibold">
                Visualização: {formatBRL(parseBRLInput(saldoInput))}
              </span>
            </label>
            <input
              id="input-modal-saldo-inicial"
              type="text"
              required
              value={saldoInput}
              onChange={(e) => setSaldoInput(e.target.value)}
              placeholder="0,00"
              className="w-full bg-slate-800 border border-emerald-500/50 rounded-xl px-4 py-2.5 text-lg font-bold text-emerald-300 font-mono-numbers focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              Valor acumulado prévio antes da primeira conciliação registrada.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Empresa / Grupo
              </label>
              <input
                type="text"
                value={empresa}
                onChange={(e) => setEmpresa(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Filial / Unidade Loja
              </label>
              <input
                type="text"
                value={unidade}
                onChange={(e) => setUnidade(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Modelo / Identificador do Cofre
              </label>
              <input
                type="text"
                value={cofre}
                onChange={(e) => setCofre(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Setor / Responsável Auditoria
              </label>
              <input
                type="text"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              id="btn-salvar-saldo-inicial"
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Salvar e Recalcular
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
