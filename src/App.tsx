import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ConciliacaoRecord, 
  CalculatedConciliacao, 
  AppSettings, 
  FilterState, 
  AuditSummary,
  AuthSession,
  StoreInfo
} from './types';
import {
  loadCurrentSession,
  saveSession,
  logoutUser,
  getUserPermissions,
  addSecurityAuditLog,
  switchActiveStore
} from './services/authService';
import { 
  getStoresList,
  getStoreSettings,
  saveStoreSettings,
  getStoreConciliacoes,
  saveStoreRecord,
  deleteStoreRecord,
  bootstrapDatabase,
  DEFAULT_STORES
} from './services/databaseService';
import { 
  recalculateConciliacoes, 
  calculateAuditSummary, 
  formatBRL 
} from './utils/formatters';
import { LoginPage } from './components/LoginPage';
import { Header } from './components/Header';
import { DashboardKPIs } from './components/DashboardKPIs';
import { ConciliacaoForm } from './components/ConciliacaoForm';
import { FilterBar } from './components/FilterBar';
import { ConciliacoesTable } from './components/ConciliacoesTable';
import { ConciliacoesMobileList } from './components/ConciliacoesMobileList';
import { InitialBalanceModal } from './components/InitialBalanceModal';
import { EditConciliacaoModal } from './components/EditConciliacaoModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ExportModal } from './components/ExportModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { UserManagementModal } from './components/UserManagementModal';
import { AuditLogsModal } from './components/AuditLogsModal';
import { 
  Vault, 
  Database,
  Store,
  RefreshCw,
  Building2
} from 'lucide-react';

export default function App() {
  // Estado de Autenticação / Sessão Ativa
  const [session, setSession] = useState<AuthSession | null>(() => loadCurrentSession());

  // Lojas disponíveis no banco de dados
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [activeStoreId, setActiveStoreId] = useState<string>(() => {
    return session?.activeStoreId || (session?.user.storeId !== 'all' ? session?.user.storeId : 'loja-042-centro') || 'loja-042-centro';
  });

  // Estados principais da loja ativa
  const [settings, setSettings] = useState<AppSettings>({
    empresa_nome: 'Rede Nissei Varejo',
    unidade_loja: 'Filial 042 - Centro Curitiba',
    cofre_identificador: 'Cofre Inteligente Glory C10',
    saldo_inicial_anterior: 0,
    moeda_padrao: 'BRL',
    limite_alerta_saldo: 50000,
  });
  const [rawRecords, setRawRecords] = useState<ConciliacaoRecord[]>([]);
  const [isLoadingStoreData, setIsLoadingStoreData] = useState<boolean>(false);

  // Modais de Negócio
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<CalculatedConciliacao | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<CalculatedConciliacao | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'danger' | 'info' } | null>(null);

  // Modais de Segurança e Usuários
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState<boolean>(false);
  const [isUserManagementOpen, setIsUserManagementOpen] = useState<boolean>(false);
  const [isAuditLogsOpen, setIsAuditLogsOpen] = useState<boolean>(false);

  // Referência para rolar até o formulário
  const formRef = useRef<HTMLDivElement>(null);

  // Filtros
  const [filters, setFilters] = useState<FilterState>({
    dataInicio: '',
    dataFim: '',
    busca: '',
    statusFilter: 'todos',
    ordemVisualizacao: 'asc',
  });

  // Permissões do usuário logado
  const permissions = useMemo(() => {
    if (!session?.user) return null;
    return getUserPermissions(session.user.role);
  }, [session?.user]);

  // Inicializa o banco de dados e carrega lista de lojas
  useEffect(() => {
    bootstrapDatabase().then(async () => {
      const list = await getStoresList();
      setStores(list);

      const demoStoreIds = ['loja-108-batel', 'loja-215-jardins', 'loja-330-copacabana'];
      const validStoreIds = list.map(s => s.id);

      if (demoStoreIds.includes(activeStoreId) || !validStoreIds.includes(activeStoreId)) {
        const nextId = validStoreIds[0] || 'loja-042-centro';
        setActiveStoreId(nextId);
        if (session && session.activeStoreId !== nextId) {
          const updatedSession = { ...session, activeStoreId: nextId };
          saveSession(updatedSession);
          setSession(updatedSession);
        }
      }
    });
  }, []);

  // Quando o usuário loga ou troca a loja ativa, carrega os dados específicos daquela loja
  useEffect(() => {
    if (!session) return;

    const demoStoreIds = ['loja-108-batel', 'loja-215-jardins', 'loja-330-copacabana'];
    let currentStore = session.activeStoreId || (session.user.storeId === 'all' ? (activeStoreId || 'loja-042-centro') : session.user.storeId);
    
    if (demoStoreIds.includes(currentStore)) {
      currentStore = 'loja-042-centro';
    }

    if (activeStoreId !== currentStore) {
      setActiveStoreId(currentStore);
    }

    setIsLoadingStoreData(true);
    Promise.all([
      getStoreSettings(currentStore),
      getStoreConciliacoes(currentStore),
    ])
      .then(([storeSettings, storeRecords]) => {
        setSettings(storeSettings);
        setRawRecords(storeRecords);
        setIsLoadingStoreData(false);
      })
      .catch((err) => {
        console.error('Erro ao carregar dados da loja:', err);
        setIsLoadingStoreData(false);
      });
  }, [session, activeStoreId]);

  // Recálculo sequencial rigoroso de toda a esteira de lançamentos da loja ativa
  const allCalculatedRecords = useMemo(() => {
    return recalculateConciliacoes(rawRecords, settings.saldo_inicial_anterior);
  }, [rawRecords, settings.saldo_inicial_anterior]);

  // Sumário consolidado de auditoria
  const summary: AuditSummary = useMemo(() => {
    return calculateAuditSummary(allCalculatedRecords, settings.saldo_inicial_anterior);
  }, [allCalculatedRecords, settings.saldo_inicial_anterior]);

  // Filtragem dos registros calculados para exibição
  const filteredRecords = useMemo(() => {
    let result = [...allCalculatedRecords];

    if (filters.dataInicio) {
      result = result.filter((r) => r.data >= filters.dataInicio);
    }

    if (filters.dataFim) {
      result = result.filter((r) => r.data <= filters.dataFim);
    }

    if (filters.busca.trim()) {
      const q = filters.busca.toLowerCase();
      result = result.filter((r) => 
        (r.historico || '').toLowerCase().includes(q) ||
        (r.observacoes || '').toLowerCase().includes(q) ||
        (r.operador || '').toLowerCase().includes(q) ||
        (r.turno || '').toLowerCase().includes(q)
      );
    }

    if (filters.statusFilter !== 'todos') {
      result = result.filter((r) => r.status === filters.statusFilter);
    }

    if (filters.ordemVisualizacao === 'desc') {
      result.sort((a, b) => {
        const dateComp = b.data.localeCompare(a.data);
        if (dateComp !== 0) return dateComp;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
    } else {
      result.sort((a, b) => {
        const dateComp = a.data.localeCompare(b.data);
        if (dateComp !== 0) return dateComp;
        return (a.createdAt || '').localeCompare(b.createdAt || '');
      });
    }

    return result;
  }, [allCalculatedRecords, filters]);

  // Handler: Login bem-sucedido
  const handleLoginSuccess = (newSession: AuthSession) => {
    setSession(newSession);
    const storeId = newSession.activeStoreId || (newSession.user.storeId === 'all' ? 'loja-042' : newSession.user.storeId);
    setActiveStoreId(storeId);
    setToastMessage({
      text: `Bem-vindo(a), ${newSession.user.name}! Conectado ao cofre da filial ${storeId}.`,
      type: 'success',
    });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handler: Logout
  const handleLogout = async () => {
    await logoutUser(session);
    setSession(null);
    setToastMessage({ text: 'Sessão encerrada com segurança no banco de dados.', type: 'info' });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handler: Troca de Loja Ativa (para auditores e admins corporativos)
  const handleSwitchStore = async (targetStoreId: string) => {
    if (!session) return;
    const updated = await switchActiveStore(session, targetStoreId);
    setSession(updated);
    setActiveStoreId(targetStoreId);

    const storeObj = stores.find(s => s.id === targetStoreId);
    setToastMessage({
      text: `Visualizando cofre: ${storeObj?.nome || targetStoreId}`,
      type: 'info',
    });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handler: Adicionar Lançamento no Firestore da Loja Ativa
  const handleAddRecord = async (newRecordData: Omit<ConciliacaoRecord, 'id' | 'createdAt'>) => {
    const newRecord: ConciliacaoRecord = {
      ...newRecordData,
      id: 'rec-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
      createdAt: new Date().toISOString(),
      createdByUserId: session?.user.id,
      operador: newRecordData.operador || session?.user.name,
      storeId: activeStoreId,
    };

    // Salva no banco de dados Firestore da Loja
    await saveStoreRecord(activeStoreId, newRecord);
    setRawRecords((prev) => [...prev, newRecord]);

    if (session?.user) {
      await addSecurityAuditLog(
        'CREATE_RECORD',
        `Lançamento criado na filial ${activeStoreId} para data ${newRecord.data} (Sangrias: ${formatBRL(newRecord.sangrias)} | Depósitos: ${formatBRL(newRecord.depositos)})`,
        session.user,
        activeStoreId
      );
    }

    setToastMessage({ text: 'Lançamento gravado no banco de dados com sucesso!', type: 'success' });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handler: Editar Lançamento no Firestore
  const handleSaveEditRecord = async (updatedRecord: CalculatedConciliacao) => {
    const existing = rawRecords.find(r => r.id === updatedRecord.id);
    if (!existing) return;

    const recordToSave: ConciliacaoRecord = {
      ...existing,
      data: updatedRecord.data,
      historico: updatedRecord.historico,
      sangrias: updatedRecord.sangrias,
      depositos: updatedRecord.depositos,
      turno: updatedRecord.turno,
      operador: updatedRecord.operador,
      observacoes: updatedRecord.observacoes,
      updatedAt: new Date().toISOString(),
      lastModifiedByUserId: session?.user.id,
      storeId: activeStoreId,
    };

    await saveStoreRecord(activeStoreId, recordToSave);

    setRawRecords((prev) => 
      prev.map((item) => item.id === recordToSave.id ? recordToSave : item)
    );

    if (session?.user) {
      await addSecurityAuditLog(
        'UPDATE_RECORD',
        `Lançamento de ${updatedRecord.data} editado por ${session.user.name} na loja ${activeStoreId}`,
        session.user,
        activeStoreId
      );
    }

    setToastMessage({ text: 'Lançamento atualizado no banco de dados e saldos recalculados!', type: 'success' });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handler: Excluir Lançamento no Firestore
  const handleDeleteRecord = async (id: string) => {
    const target = rawRecords.find((r) => r.id === id);
    await deleteStoreRecord(activeStoreId, id);
    setRawRecords((prev) => prev.filter((r) => r.id !== id));

    if (session?.user && target) {
      await addSecurityAuditLog(
        'DELETE_RECORD',
        `Lançamento de ${target.data} excluído da loja ${activeStoreId} por ${session.user.name}`,
        session.user,
        activeStoreId
      );
    }

    setToastMessage({ text: 'Lançamento excluído do banco de dados.', type: 'danger' });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handler: Salvar Configurações da Loja no Firestore
  const handleSaveSettings = async (newSettings: AppSettings) => {
    setSettings(newSettings);
    await saveStoreSettings(activeStoreId, newSettings);

    if (session?.user) {
      await addSecurityAuditLog(
        'UPDATE_SETTINGS',
        `Configurações da loja ${activeStoreId} atualizadas. Saldo Inicial: ${formatBRL(newSettings.saldo_inicial_anterior)}`,
        session.user,
        activeStoreId
      );
    }

    setToastMessage({ text: 'Configurações da filial salvas no banco de dados!', type: 'success' });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handler: Restaurar Demonstração
  const handleResetDemo = async () => {
    if (confirm('Deseja recarregar os dados de demonstração desta loja no banco de dados?')) {
      await bootstrapDatabase();
      const [freshSettings, freshRecords] = await Promise.all([
        getStoreSettings(activeStoreId),
        getStoreConciliacoes(activeStoreId)
      ]);
      setSettings(freshSettings);
      setRawRecords(freshRecords);

      if (session?.user) {
        await addSecurityAuditLog('RESET_DEMO', `Dados de demonstração recarregados para loja ${activeStoreId}`, session.user, activeStoreId);
      }

      setToastMessage({ text: 'Dados da filial sincronizados!', type: 'info' });
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  // Handler: Restaurar Backup Importado
  const handleRestoreBackup = async (newSettings: AppSettings, newRecords: ConciliacaoRecord[]) => {
    setSettings(newSettings);
    setRawRecords(newRecords);
    await saveStoreSettings(activeStoreId, newSettings);
    for (const rec of newRecords) {
      await saveStoreRecord(activeStoreId, { ...rec, storeId: activeStoreId });
    }

    if (session?.user) {
      await addSecurityAuditLog('EXPORT_REPORT', `Backup JSON importado e gravado no Firestore para loja ${activeStoreId}`, session.user, activeStoreId);
    }

    setToastMessage({ text: 'Backup sincronizado no banco de dados!', type: 'success' });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Se não houver sessão ativa, renderiza tela de login
  if (!session) {
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        empresaNome={settings.empresa_nome}
        unidadeLoja={settings.unidade_loja}
        cofreIdentificador={settings.cofre_identificador}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-white">
      
      {/* Toast flutuante de notificação */}
      {toastMessage && (
        <div className="fixed top-16 right-4 z-50 animate-fadeIn">
          <div className={`px-4 py-2.5 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 ${
            toastMessage.type === 'danger'
              ? 'bg-rose-950/90 border-rose-600 text-rose-200'
              : toastMessage.type === 'info'
                ? 'bg-sky-950/90 border-sky-600 text-sky-200'
                : 'bg-emerald-950/90 border-emerald-600 text-emerald-200'
          }`}>
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Header com Navegação, Seletor de Filiais e Perfil do Usuário */}
      <Header
        currentUser={session.user}
        settings={settings}
        summary={summary}
        availableStores={stores.length > 0 ? stores : DEFAULT_STORES}
        activeStoreId={activeStoreId}
        onSelectStore={handleSwitchStore}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenNewRecord={scrollToForm}
        onResetDemo={handleResetDemo}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
        onOpenUserManagement={() => setIsUserManagementOpen(true)}
        onOpenAuditLogs={() => setIsAuditLogsOpen(true)}
        onLogout={handleLogout}
      />

      {/* Barra de Status Multi-loja e Conexão Firestore */}
      <div className="bg-slate-950/70 border-b border-slate-800/80 py-1.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
          <div className="flex items-center space-x-2">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <Store className="w-3.5 h-3.5 text-emerald-400" />
              <span>{settings.unidade_loja}</span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400 font-mono">ID: {activeStoreId}</span>
            <span className="text-slate-600">•</span>
            <span>Cofre: <strong className="text-slate-300 font-medium">{settings.cofre_identificador}</strong></span>
          </div>

          <div className="flex items-center space-x-3 text-[11px]">
            {isLoadingStoreData ? (
              <span className="flex items-center gap-1.5 text-amber-400">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Sincronizando filial...
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <Database className="w-3 h-3 text-emerald-400" />
                Banco de Dados Conectado & Isolado
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Bloco 1: KPIs & Indicadores de Auditoria de Topo */}
        <DashboardKPIs
          summary={summary}
          onEditSaldoInicial={() => {
            if (permissions?.canConfigureSettings) {
              setIsSettingsOpen(true);
            } else {
              alert('Apenas gerentes e auditores podem alterar o saldo inicial desta filial.');
            }
          }}
        />

        {/* Bloco 2: Formulário de Entrada Diária da Loja */}
        <div ref={formRef}>
          <ConciliacaoForm
            currentSaldoAcumulado={summary.saldo_acumulado_atual}
            onAddRecord={handleAddRecord}
            currentUser={session.user}
          />
        </div>

        {/* Bloco 3: Barra de Filtros, Intervalo de Datas e Busca */}
        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          totalFiltered={filteredRecords.length}
          totalAll={allCalculatedRecords.length}
        />

        {/* Bloco 4: Tabela de Conciliação e Auditoria da Loja */}
        <section aria-label="Tabela de Lançamentos" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-bold text-white tracking-wide uppercase">
                Auditoria do Cofre • {settings.unidade_loja}
              </h2>
              <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-mono-numbers">
                {filteredRecords.length} lançamentos
              </span>
            </div>

            <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                Verde: Zerado (OK)
              </span>
              <span className="inline-flex items-center gap-1 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                Âmbar: Retirado & Pendente
              </span>
              <span className="inline-flex items-center gap-1 text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                Índigo: Compensação
              </span>
            </div>
          </div>

          {/* Tabela para Desktop / Tablet */}
          <div className="hidden md:block">
            <ConciliacoesTable
              records={filteredRecords}
              summary={summary}
              canEdit={permissions?.canEditRecord ?? true}
              canDelete={permissions?.canDeleteRecord ?? true}
              onEdit={(rec) => setEditingRecord(rec)}
              onRequestDelete={(rec) => setDeletingRecord(rec)}
            />
          </div>

          {/* Lista em Cartões para Mobile */}
          <div className="block md:hidden">
            <ConciliacoesMobileList
              records={filteredRecords}
              summary={summary}
              canEdit={permissions?.canEditRecord ?? true}
              canDelete={permissions?.canDeleteRecord ?? true}
              onEdit={(rec) => setEditingRecord(rec)}
              onRequestDelete={(rec) => setDeletingRecord(rec)}
            />
          </div>
        </section>
      </main>

      {/* Rodapé do Sistema */}
      <footer className="border-t border-slate-800 bg-slate-950 py-4 text-center text-xs text-slate-500 mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Vault className="w-4 h-4 text-emerald-500" />
            <span>Sistema Multi-Lojas de Conciliação e Auditoria de Cofres • Banco Firestore</span>
          </div>
          <div className="text-slate-400 flex items-center gap-2">
            <span>Operador: <strong className="text-slate-300">{session.user.name}</strong></span>
            <span>•</span>
            <span>{settings.empresa_nome} ({settings.unidade_loja})</span>
          </div>
        </div>
      </footer>

      {/* Modal: Configuração do Saldo Inicial e Loja */}
      <InitialBalanceModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
      />

      {/* Modal: Editar Lançamento */}
      <EditConciliacaoModal
        record={editingRecord}
        isOpen={Boolean(editingRecord)}
        onClose={() => setEditingRecord(null)}
        onSave={handleSaveEditRecord}
      />

      {/* Modal: Confirmação de Exclusão */}
      <DeleteConfirmModal
        record={deletingRecord}
        isOpen={Boolean(deletingRecord)}
        onClose={() => setDeletingRecord(null)}
        onConfirmDelete={handleDeleteRecord}
      />

      {/* Modal: Exportação & Relatórios */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        records={filteredRecords}
        rawRecords={rawRecords}
        summary={summary}
        settings={settings}
        onRestoreBackup={handleRestoreBackup}
      />

      {/* Modal: Alterar Senha */}
      <ChangePasswordModal
        user={session.user}
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onSuccess={() => {
          setToastMessage({ text: 'Sua senha foi atualizada com sucesso no banco de dados!', type: 'success' });
          setTimeout(() => setToastMessage(null), 3000);
        }}
      />

      {/* Modal: Gestão de Usuários & Multi-Filiais */}
      <UserManagementModal
        currentUser={session.user}
        isOpen={isUserManagementOpen}
        onClose={() => setIsUserManagementOpen(false)}
        onUsersUpdated={() => {
          const fresh = loadCurrentSession();
          if (fresh) setSession(fresh);
        }}
      />

      {/* Modal: Logs de Auditoria & Segurança */}
      <AuditLogsModal
        isOpen={isAuditLogsOpen}
        onClose={() => setIsAuditLogsOpen(false)}
        activeStoreId={session.user.role === 'admin_auditor' ? undefined : activeStoreId}
      />
    </div>
  );
}
