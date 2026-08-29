import React, { useState, useEffect } from 'react';
import { ShieldCheck, History, X, Search, Store } from 'lucide-react';
import { SecurityAuditLog } from '../types';
import { loadAuditLogs, getRoleLabel, getRoleBadgeClass } from '../services/authService';

interface AuditLogsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeStoreId?: string;
}

export const AuditLogsModal: React.FC<AuditLogsModalProps> = ({
  isOpen,
  onClose,
  activeStoreId,
}) => {
  const [logs, setLogs] = useState<SecurityAuditLog[]>([]);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('todos');

  useEffect(() => {
    if (isOpen) {
      loadAuditLogs(activeStoreId).then(loaded => setLogs(loaded));
    }
  }, [isOpen, activeStoreId]);

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.userName.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase());

    const matchesAction = actionFilter === 'todos' || log.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  const getActionBadge = (action: SecurityAuditLog['action']) => {
    switch (action) {
      case 'LOGIN':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">LOGIN</span>;
      case 'LOGOUT':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-700 text-slate-300 border border-slate-600">LOGOUT</span>;
      case 'LOGIN_FAILED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">FALHA LOGIN</span>;
      case 'PASSWORD_CHANGE':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">SENHA</span>;
      case 'CREATE_RECORD':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">NOVO LANÇAMENTO</span>;
      case 'UPDATE_RECORD':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">EDIÇÃO</span>;
      case 'DELETE_RECORD':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">EXCLUSÃO</span>;
      case 'EXPORT_REPORT':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40">EXPORTAÇÃO</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">{action}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Trilha de Auditoria & Logs de Segurança</h3>
              <p className="text-xs text-slate-400">Banco de Dados Firestore • Rastreamento por Loja e Usuário</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por usuário, ação ou detalhe..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
          >
            <option value="todos">Todas as Ações</option>
            <option value="LOGIN">Logins</option>
            <option value="LOGOUT">Logouts</option>
            <option value="LOGIN_FAILED">Falhas de Login</option>
            <option value="PASSWORD_CHANGE">Alterações de Senha</option>
            <option value="CREATE_RECORD">Novos Lançamentos</option>
            <option value="UPDATE_RECORD">Edições</option>
            <option value="DELETE_RECORD">Exclusões</option>
            <option value="EXPORT_REPORT">Exportações</option>
          </select>
        </div>

        {/* Lista de Logs */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-slate-950/50">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              Nenhum evento de auditoria encontrado para esta visualização.
            </div>
          ) : (
            filteredLogs.map((log) => {
              const dateObj = new Date(log.timestamp);
              const formattedTime = dateObj.toLocaleTimeString('pt-BR');
              const formattedDate = dateObj.toLocaleDateString('pt-BR');

              return (
                <div key={log.id} className="p-3 text-xs space-y-1 hover:bg-slate-900/50 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      {getActionBadge(log.action)}
                      <strong className="text-white font-medium">{log.userName}</strong>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-semibold border ${getRoleBadgeClass(log.userRole)}`}>
                        {getRoleLabel(log.userRole)}
                      </span>
                      {log.storeId && (
                        <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded border border-slate-700 flex items-center gap-1">
                          <Store className="w-2.5 h-2.5 text-emerald-400" />
                          {log.storeId}
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] text-slate-500 font-mono">
                      {formattedDate} às {formattedTime}
                    </span>
                  </div>

                  <p className="text-slate-300 text-[11px] pl-1">
                    {log.details}
                  </p>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-xs text-slate-500 flex-shrink-0">
          <span>Total de <strong>{filteredLogs.length}</strong> eventos registrados na trilha</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
