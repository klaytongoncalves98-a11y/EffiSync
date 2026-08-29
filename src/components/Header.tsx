import React, { useState, useRef, useEffect } from 'react';
import { 
  Vault, 
  Settings, 
  RotateCcw, 
  Download, 
  PlusCircle, 
  ShieldCheck,
  Building2,
  LogOut,
  KeyRound,
  Users,
  History,
  ChevronDown,
  Store,
  ArrowRightLeft,
  Check,
  Sparkles
} from 'lucide-react';
import { AppSettings, AuditSummary, User, StoreInfo } from '../types';
import { getRoleLabel, getRoleBadgeClass, getUserPermissions } from '../services/authService';
import { EffiSyncIcon, EffiSyncLogo } from './EffiSyncBrand';

interface HeaderProps {
  currentUser: User;
  settings: AppSettings;
  summary: AuditSummary;
  availableStores: StoreInfo[];
  activeStoreId: string;
  onSelectStore: (storeId: string) => void;
  onOpenSettings: () => void;
  onOpenExport: () => void;
  onOpenNewRecord: () => void;
  onResetDemo: () => void;
  onOpenChangePassword: () => void;
  onOpenUserManagement: () => void;
  onOpenAuditLogs: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  settings,
  summary,
  availableStores,
  activeStoreId,
  onSelectStore,
  onOpenSettings,
  onOpenExport,
  onOpenNewRecord,
  onResetDemo,
  onOpenChangePassword,
  onOpenUserManagement,
  onOpenAuditLogs,
  onLogout,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isStoreMenuOpen, setIsStoreMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const storeMenuRef = useRef<HTMLDivElement>(null);

  const permissions = getUserPermissions(currentUser.role);

  // Fecha menus ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (storeMenuRef.current && !storeMenuRef.current.contains(event.target as Node)) {
        setIsStoreMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentStoreObj = availableStores.find(s => s.id === activeStoreId) || availableStores[0];

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between py-3 gap-3">
          
          {/* Logo, Identidade e Seletor de Loja */}
          <div className="flex items-center space-x-3.5">
            <div className="relative flex-shrink-0 flex items-center justify-center">
              <EffiSyncIcon size={38} />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <div className="flex items-baseline font-extrabold tracking-tight">
                  <span className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-slate-200 to-slate-300">
                    Effi
                  </span>
                  <span className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 to-sky-400">
                    Sync
                  </span>
                  <span className="text-xs font-normal text-emerald-400/90 ml-2 hidden md:inline">
                    • Gestão de cofre eletrônico
                  </span>
                </div>

                {/* Badge de Loja com Seletor caso seja Auditor Corporativo */}
                {permissions.canSwitchStore && availableStores.length > 1 ? (
                  <div className="relative" ref={storeMenuRef}>
                    <button
                      onClick={() => setIsStoreMenuOpen(!isStoreMenuOpen)}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition-colors cursor-pointer"
                      title="Alternar Loja / Filial"
                    >
                      <Store className="w-3 h-3 text-emerald-400" />
                      <span>{currentStoreObj?.nome || settings.unidade_loja}</span>
                      <ArrowRightLeft className="w-2.5 h-2.5 text-emerald-300 opacity-75" />
                    </button>

                    {isStoreMenuOpen && (
                      <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-50 animate-fadeIn text-xs">
                        <div className="px-2.5 py-1.5 border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider flex items-center gap-1">
                          <Store className="w-3 h-3 text-emerald-400" />
                          <span>Selecione a Filial para Auditoria</span>
                        </div>
                        <div className="py-1 space-y-1 max-h-60 overflow-y-auto">
                          {availableStores.map(store => (
                            <button
                              key={store.id}
                              onClick={() => {
                                onSelectStore(store.id);
                                setIsStoreMenuOpen(false);
                              }}
                              className={`w-full p-2 rounded-xl text-left flex items-start justify-between transition-colors cursor-pointer ${
                                store.id === activeStoreId
                                  ? 'bg-emerald-950/60 border border-emerald-500/40 text-white'
                                  : 'hover:bg-slate-800/80 text-slate-300'
                              }`}
                            >
                              <div>
                                <div className="font-bold flex items-center gap-1">
                                  <span>{store.nome}</span>
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {store.cofreModelo} • {store.cidade}/{store.uf}
                                </div>
                              </div>
                              {store.id === activeStoreId && (
                                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <Store className="w-3 h-3 mr-1" />
                    {settings.unidade_loja}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span className="text-slate-300">
                  {settings.empresa_nome}
                </span>
                <span className="hidden sm:inline text-slate-600">•</span>
                <span className="hidden sm:inline text-slate-400">
                  Cofre: <strong className="text-slate-300 font-medium">{settings.cofre_identificador}</strong>
                </span>
              </p>
            </div>
          </div>

          {/* Ações de Topo & Perfil do Usuário */}
          <div className="flex items-center flex-wrap justify-between lg:justify-end gap-2 pt-1 lg:pt-0 border-t border-slate-800/60 lg:border-t-0">
            
            <div className="flex items-center space-x-1.5 sm:space-x-2">
              <button
                id="btn-novo-lancamento"
                onClick={onOpenNewRecord}
                className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors cursor-pointer"
                title="Registrar nova conciliação diária"
              >
                <PlusCircle className="w-4 h-4 mr-1.5" />
                Novo Lançamento
              </button>

              <button
                id="btn-abrir-exportar"
                onClick={onOpenExport}
                className="inline-flex items-center px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                title="Exportar para Excel, PDF ou CSV"
              >
                <Download className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                <span className="hidden sm:inline">Exportar Relatório</span>
                <span className="inline sm:hidden">Exportar</span>
              </button>

              {permissions.canManageUsers && (
                <button
                  id="btn-gestao-usuarios-header"
                  onClick={onOpenUserManagement}
                  className="inline-flex items-center px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40 transition-colors cursor-pointer shadow-sm"
                  title="Painel Corporativo de Usuários & Acessos"
                >
                  <Users className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                  <span className="hidden sm:inline">Gestão de Usuários</span>
                  <span className="inline sm:hidden">Usuários</span>
                </button>
              )}

              {permissions.canConfigureSettings && (
                <button
                  id="btn-abrir-configuracoes"
                  onClick={onOpenSettings}
                  className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
                  title="Configurar Saldo Anterior e Detalhes da Empresa"
                >
                  <Settings className="w-3.5 h-3.5 sm:mr-1.5 text-slate-400" />
                  <span className="hidden sm:inline">Configurações</span>
                </button>
              )}

              {permissions.canConfigureSettings && (
                <button
                  id="btn-restaurar-demo"
                  onClick={onResetDemo}
                  className="inline-flex items-center p-1.5 text-xs font-medium rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700/80 transition-colors cursor-pointer"
                  title="Restaurar dados de demonstração de auditoria"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Menu Perfil do Usuário Logado */}
            <div className="relative" ref={userMenuRef}>
              <button
                id="btn-user-profile"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-2 px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-left transition-all cursor-pointer shadow-sm group"
                title="Gerenciar conta e permissões"
              >
                <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${currentUser.avatarColor || 'from-emerald-500 to-teal-700'} text-white flex items-center justify-center font-bold text-xs shadow-inner flex-shrink-0`}>
                  {currentUser.name.substring(0, 2).toUpperCase()}
                </div>
                
                <div className="hidden sm:block text-left pr-1">
                  <div className="text-xs font-bold text-white leading-none group-hover:text-emerald-300">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    {currentUser.cargo || getRoleLabel(currentUser.role)}
                  </div>
                </div>

                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform" />
              </button>

              {/* Dropdown Menu do Usuário */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-slate-900 border border-slate-700/90 shadow-2xl py-2 z-50 animate-fadeIn text-xs">
                  
                  {/* Cabeçalho do Dropdown */}
                  <div className="px-3.5 py-2.5 border-b border-slate-800">
                    <div className="flex items-center justify-between mb-1">
                      <strong className="text-white font-bold text-sm block truncate">
                        {currentUser.name}
                      </strong>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase border ${getRoleBadgeClass(currentUser.role)}`}>
                        {currentUser.role === 'admin_auditor' ? 'Admin' : currentUser.role === 'gerente' ? 'Gerente' : 'Operador'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                      <span>Loja: {currentUser.storeId === 'all' ? 'Todas (Corporativo)' : currentUser.storeId}</span>
                    </div>
                  </div>

                  {/* Links e Ações */}
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenChangePassword();
                      }}
                      className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4 text-slate-400" />
                      <span>Alterar Minha Senha</span>
                    </button>

                    {permissions.canManageUsers && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenUserManagement();
                        }}
                        className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Users className="w-4 h-4 text-emerald-400" />
                        <span>Gestão de Usuários & Acessos</span>
                      </button>
                    )}

                    {permissions.canViewAuditLogs && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenAuditLogs();
                        }}
                        className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <History className="w-4 h-4 text-sky-400" />
                        <span>Logs de Auditoria & Segurança</span>
                      </button>
                    )}
                  </div>

                  {/* Sair do Sistema */}
                  <div className="border-t border-slate-800 pt-1 mt-1">
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full px-3.5 py-2 text-left text-rose-300 hover:text-rose-200 hover:bg-rose-950/40 flex items-center gap-2.5 transition-colors font-semibold cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-400" />
                      <span>Sair do Sistema (Logout)</span>
                    </button>
                  </div>

                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
