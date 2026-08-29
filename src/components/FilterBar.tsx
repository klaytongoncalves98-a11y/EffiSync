import React from 'react';
import { 
  Search, 
  Calendar, 
  Filter, 
  X, 
  ArrowUpDown, 
  AlertCircle, 
  CheckCircle2, 
  Scale, 
  Layers
} from 'lucide-react';
import { FilterState, StatusFilterType } from '../types';

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  totalFiltered: number;
  totalAll: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  totalFiltered,
  totalAll,
}) => {
  const setQuickDate = (type: 'today' | 'week' | 'month' | 'all') => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    if (type === 'today') {
      onFilterChange({ ...filters, dataInicio: todayStr, dataFim: todayStr });
    } else if (type === 'week') {
      const past7 = new Date();
      past7.setDate(past7.getDate() - 7);
      onFilterChange({ ...filters, dataInicio: past7.toISOString().slice(0, 10), dataFim: todayStr });
    } else if (type === 'month') {
      const past30 = new Date();
      past30.setDate(past30.getDate() - 30);
      onFilterChange({ ...filters, dataInicio: past30.toISOString().slice(0, 10), dataFim: todayStr });
    } else {
      onFilterChange({ ...filters, dataInicio: '', dataFim: '' });
    }
  };

  const handleClearFilters = () => {
    onFilterChange({
      dataInicio: '',
      dataFim: '',
      busca: '',
      statusFilter: 'todos',
      ordemVisualizacao: filters.ordemVisualizacao,
    });
  };

  const hasActiveFilters = Boolean(
    filters.dataInicio || 
    filters.dataFim || 
    filters.busca || 
    filters.statusFilter !== 'todos'
  );

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3 backdrop-blur-sm">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        
        {/* Campo de Busca Textual */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="input-busca-conciliacoes"
            type="text"
            placeholder="Buscar por histórico, observação ou operador..."
            value={filters.busca}
            onChange={(e) => onFilterChange({ ...filters, busca: e.target.value })}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
          {filters.busca && (
            <button
              onClick={() => onFilterChange({ ...filters, busca: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Intervalo de Datas */}
        <div className="flex items-center space-x-2 flex-wrap gap-y-2 text-xs">
          <div className="flex items-center space-x-1.5 bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400 text-[11px]">De:</span>
            <input
              id="filtro-data-inicio"
              type="date"
              value={filters.dataInicio}
              onChange={(e) => onFilterChange({ ...filters, dataInicio: e.target.value })}
              className="bg-transparent text-white text-xs focus:outline-none"
            />
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-1.5">
            <span className="text-slate-400 text-[11px]">Até:</span>
            <input
              id="filtro-data-fim"
              type="date"
              value={filters.dataFim}
              onChange={(e) => onFilterChange({ ...filters, dataFim: e.target.value })}
              className="bg-transparent text-white text-xs focus:outline-none"
            />
          </div>

          {/* Atalhos de Período */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setQuickDate('today')}
              className="px-2 py-1 text-[11px] rounded bg-slate-700/60 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Hoje
            </button>
            <button
              onClick={() => setQuickDate('week')}
              className="px-2 py-1 text-[11px] rounded bg-slate-700/60 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              7 Dias
            </button>
            <button
              onClick={() => setQuickDate('month')}
              className="px-2 py-1 text-[11px] rounded bg-slate-700/60 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              30 Dias
            </button>
            <button
              onClick={() => setQuickDate('all')}
              className="px-2 py-1 text-[11px] rounded bg-slate-700/60 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Todos
            </button>
          </div>
        </div>
      </div>

      {/* Linha de Status Tabs e Ordenação */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-2 border-t border-slate-700/50 gap-2">
        {/* Tabs de Status */}
        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
          <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            Status:
          </span>

          <button
            onClick={() => onFilterChange({ ...filters, statusFilter: 'todos' })}
            className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
              filters.statusFilter === 'todos'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Todos ({totalAll})
          </button>

          <button
            onClick={() => onFilterChange({ ...filters, statusFilter: 'pendente' })}
            className={`px-2.5 py-1 text-xs rounded-md font-medium flex items-center gap-1 transition-colors ${
              filters.statusFilter === 'pendente'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-amber-300 hover:bg-slate-800'
            }`}
          >
            <AlertCircle className="w-3 h-3 text-amber-400" />
            Pendentes (Dep &lt; Sang)
          </button>

          <button
            onClick={() => onFilterChange({ ...filters, statusFilter: 'conciliado' })}
            className={`px-2.5 py-1 text-xs rounded-md font-medium flex items-center gap-1 transition-colors ${
              filters.statusFilter === 'conciliado'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-emerald-300 hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Conciliados (100% Zerado)
          </button>

          <button
            onClick={() => onFilterChange({ ...filters, statusFilter: 'compensacao' })}
            className={`px-2.5 py-1 text-xs rounded-md font-medium flex items-center gap-1 transition-colors ${
              filters.statusFilter === 'compensacao'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-slate-400 hover:text-indigo-300 hover:bg-slate-800'
            }`}
          >
            <Scale className="w-3 h-3 text-indigo-400" />
            Compensações (Dep &gt; Sang)
          </button>
        </div>

        {/* Ordenação e Contagem */}
        <div className="flex items-center space-x-3 text-xs">
          <button
            onClick={() => onFilterChange({
              ...filters,
              ordemVisualizacao: filters.ordemVisualizacao === 'asc' ? 'desc' : 'asc'
            })}
            className="flex items-center gap-1 text-slate-300 hover:text-white px-2 py-1 rounded bg-slate-900/60 border border-slate-700/60 transition-colors"
            title="Alternar entre ordem cronológica original ou lançamentos mais recentes no topo"
          >
            <ArrowUpDown className="w-3 h-3 text-slate-400" />
            <span>
              {filters.ordemVisualizacao === 'asc' ? 'Cronológico (Antigo ➔ Recente)' : 'Recente no Topo'}
            </span>
          </button>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-0.5 underline"
            >
              Limpar Filtros
            </button>
          )}

          <span className="text-slate-400 font-mono-numbers text-[11px]">
            Exibindo: <strong className="text-white">{totalFiltered}</strong> de {totalAll}
          </span>
        </div>
      </div>
    </div>
  );
};
