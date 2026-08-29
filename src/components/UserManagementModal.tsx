import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  X, 
  CheckCircle2, 
  Key, 
  UserCheck, 
  UserX,
  Store,
  Trash2,
  ShieldCheck,
  Search,
  Check,
  AlertTriangle,
  Clock,
  Building2,
  Mail,
  BadgePercent,
  IdCard,
  Edit3,
  Lock,
  ArrowRightLeft,
  ChevronRight,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { User, UserRole, ApprovalStatus, StoreInfo } from '../types';
import { 
  loadUsers, 
  saveUser, 
  deleteUser,
  approveUser,
  rejectUser,
  hashPassword, 
  getRoleLabel, 
  getRoleBadgeClass, 
  adminResetUserPassword,
  addSecurityAuditLog,
  getUserPermissions
} from '../services/authService';
import { getStoresList } from '../services/databaseService';

interface UserManagementModalProps {
  currentUser: User;
  isOpen: boolean;
  onClose: () => void;
  onUsersUpdated?: () => void;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  currentUser,
  isOpen,
  onClose,
  onUsersUpdated,
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'active' | 'inactive'>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Modais Secundários
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [isDeletingUser, setIsDeletingUser] = useState<User | null>(null);
  const [resettingUserId, setResettingUserId] = useState<string | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('@SenhaCofre2026');

  // Formulário de Criação
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('operador');
  const [newStoreId, setNewStoreId] = useState<string>('loja-042-centro');
  const [newMatricula, setNewMatricula] = useState('');
  const [newCargo, setNewCargo] = useState('');
  const [newPassword, setNewPassword] = useState('@SenhaCofre2026');
  const [newAutoApprove, setNewAutoApprove] = useState(true);

  // Formulário de Edição
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('operador');
  const [editStoreId, setEditStoreId] = useState<string>('');
  const [editCargo, setEditCargo] = useState('');
  const [editMatricula, setEditMatricula] = useState('');

  // Mensagens e Notificações
  const [formError, setFormError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Carrega lista de usuários e lojas
  const refreshData = async () => {
    try {
      const [loadedUsers, loadedStores] = await Promise.all([
        loadUsers(),
        getStoresList()
      ]);
      setUsers(loadedUsers);
      setStores(loadedStores);

      // Auto seleciona o primeiro usuário se nenhum selecionado
      if (loadedUsers.length > 0 && (!selectedUserId || !loadedUsers.some(u => u.id === selectedUserId))) {
        setSelectedUserId(loadedUsers[0].id);
      }
    } catch (err) {
      console.error('Erro ao recarregar usuários:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      refreshData();
      setSearchTerm('');
      setStatusFilter('all');
      setStoreFilter('all');
      setRoleFilter('all');
    }
  }, [isOpen]);

  // Usuário Selecionado Atualmente
  const selectedUser = useMemo(() => {
    return users.find(u => u.id === selectedUserId) || users[0] || null;
  }, [users, selectedUserId]);

  // Contadores
  const stats = useMemo(() => {
    const total = users.length;
    const pending = users.filter(u => u.approvalStatus === 'pending').length;
    const active = users.filter(u => u.isActive && u.approvalStatus !== 'pending').length;
    const inactive = users.filter(u => !u.isActive && u.approvalStatus !== 'pending').length;
    return { total, pending, active, inactive };
  }, [users]);

  // Usuários Filtrados
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      // Busca textual
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matches = 
          (u.name || '').toLowerCase().includes(q) ||
          (u.username || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (u.matricula || '').toLowerCase().includes(q) ||
          (u.cargo || '').toLowerCase().includes(q) ||
          (u.storeId || '').toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Filtro de Status
      if (statusFilter === 'pending' && u.approvalStatus !== 'pending') return false;
      if (statusFilter === 'active' && (!u.isActive || u.approvalStatus === 'pending')) return false;
      if (statusFilter === 'inactive' && (u.isActive || u.approvalStatus === 'pending')) return false;

      // Filtro de Loja
      if (storeFilter !== 'all') {
        if (u.storeId !== 'all' && u.storeId !== storeFilter) return false;
      }

      // Filtro de Perfil
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;

      return true;
    });
  }, [users, searchTerm, statusFilter, storeFilter, roleFilter]);

  if (!isOpen) return null;

  const showToast = (msg: string, isErr = false) => {
    if (isErr) {
      setActionError(msg);
      setTimeout(() => setActionError(null), 4000);
    } else {
      setSuccessNotice(msg);
      setTimeout(() => setSuccessNotice(null), 4000);
    }
  };

  // 1. APROVAR USUÁRIO
  const handleApprove = async (targetUser: User) => {
    setIsSubmitting(true);
    const res = await approveUser(currentUser, targetUser.id);
    setIsSubmitting(false);

    if (res.success) {
      showToast(`Usuário "${targetUser.name}" aprovado com sucesso! Acesso concedido.`);
      await refreshData();
      if (onUsersUpdated) onUsersUpdated();
    } else {
      showToast(res.error || 'Erro ao aprovar usuário.', true);
    }
  };

  // 2. RECUSAR / BLOQUEAR USUÁRIO
  const handleReject = async (targetUser: User) => {
    if (targetUser.id === currentUser.id) {
      showToast('Você não pode recusar seu próprio usuário logado.', true);
      return;
    }

    setIsSubmitting(true);
    const res = await rejectUser(currentUser, targetUser.id);
    setIsSubmitting(false);

    if (res.success) {
      showToast(`Cadastro do usuário "${targetUser.name}" recusado/bloqueado.`);
      await refreshData();
      if (onUsersUpdated) onUsersUpdated();
    } else {
      showToast(res.error || 'Erro ao recusar usuário.', true);
    }
  };

  // 3. ALTERAR STATUS ATIVO / INATIVO
  const handleToggleActive = async (targetUser: User) => {
    if (targetUser.id === currentUser.id) {
      showToast('Você não pode desativar seu próprio usuário logado.', true);
      return;
    }

    const nextState = !targetUser.isActive;
    const updatedUser: User = { 
      ...targetUser, 
      isActive: nextState,
      approvalStatus: nextState ? 'approved' : targetUser.approvalStatus 
    };

    await saveUser(updatedUser);
    await addSecurityAuditLog(
      'UPDATE_USER',
      `Status do usuário ${updatedUser.name} alterado para ${nextState ? 'ATIVO' : 'INATIVO'} pelo auditor ${currentUser.name}`,
      currentUser,
      targetUser.storeId
    );

    showToast(`Status de ${targetUser.name} alterado para ${nextState ? 'Ativo' : 'Inativo'}.`);
    await refreshData();
    if (onUsersUpdated) onUsersUpdated();
  };

  // 4. EXCLUIR USUÁRIO DEFINITIVAMENTE
  const handleConfirmDelete = async () => {
    if (!isDeletingUser) return;
    setIsSubmitting(true);
    const res = await deleteUser(currentUser, isDeletingUser.id);
    setIsSubmitting(false);

    if (res.success) {
      showToast(`Usuário "${isDeletingUser.name}" foi excluído permanentemente do banco de dados.`);
      const deletedId = isDeletingUser.id;
      setIsDeletingUser(null);
      await refreshData();
      if (selectedUserId === deletedId) {
        setSelectedUserId(null);
      }
      if (onUsersUpdated) onUsersUpdated();
    } else {
      showToast(res.error || 'Erro ao excluir usuário.', true);
      setIsDeletingUser(null);
    }
  };

  // 5. REDEFINIR SENHA
  const handleResetPassword = async (userId: string) => {
    if (!newPasswordValue || newPasswordValue.length < 4) {
      showToast('A senha deve ter pelo menos 4 caracteres.', true);
      return;
    }

    const res = await adminResetUserPassword(currentUser, userId, newPasswordValue);
    if (res.success) {
      setResettingUserId(null);
      showToast(`Senha redefinida com sucesso para "${newPasswordValue}"!`);
      await refreshData();
    } else {
      showToast(res.error || 'Erro ao redefinir senha.', true);
    }
  };

  // 6. CRIAR NOVO USUÁRIO
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanUsername = newUsername.trim().toLowerCase();
    if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
      setFormError('Já existe um usuário cadastrado com este nome de login.');
      return;
    }

    const newUser: User = {
      id: 'usr-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: newName.trim(),
      username: cleanUsername,
      email: newEmail.trim() || `${cleanUsername}@nisseisa.com.br`,
      role: newRole,
      storeId: newRole === 'admin_auditor' ? 'all' : newStoreId,
      allowedStoreIds: newRole === 'admin_auditor' 
        ? stores.map(s => s.id) 
        : [newStoreId],
      matricula: newMatricula.trim() || `NIS-${Math.floor(1000 + Math.random() * 9000)}`,
      cargo: newCargo.trim() || getRoleLabel(newRole),
      avatarColor: newRole === 'admin_auditor' ? 'from-emerald-500 to-teal-700' : newRole === 'gerente' ? 'from-blue-600 to-indigo-800' : 'from-purple-500 to-pink-700',
      passwordHash: hashPassword(newPassword || '@SenhaCofre2026'),
      isActive: newAutoApprove,
      approvalStatus: newAutoApprove ? 'approved' : 'pending',
      approvedBy: newAutoApprove ? currentUser.name : undefined,
      approvedAt: newAutoApprove ? new Date().toISOString() : undefined,
      createdAt: new Date().toISOString(),
    };

    await saveUser(newUser);
    await addSecurityAuditLog(
      'CREATE_USER', 
      `Novo usuário criado no banco: ${newUser.name} (${newUser.username}) vinculado a ${newUser.storeId}`, 
      currentUser,
      newUser.storeId
    );
    
    setIsAddingUser(false);
    setNewName('');
    setNewUsername('');
    setNewEmail('');
    setNewMatricula('');
    setNewCargo('');
    setSelectedUserId(newUser.id);
    showToast(`Usuário "${newUser.name}" cadastrado com sucesso!`);
    await refreshData();
    if (onUsersUpdated) onUsersUpdated();
  };

  // 7. INICIAR EDIÇÃO
  const handleOpenEdit = (user: User) => {
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role);
    setEditStoreId(user.storeId);
    setEditCargo(user.cargo);
    setEditMatricula(user.matricula);
    setIsEditingUser(true);
  };

  // 8. SALVAR EDIÇÃO
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    const updatedUser: User = {
      ...selectedUser,
      name: editName.trim(),
      email: editEmail.trim(),
      role: editRole,
      storeId: editRole === 'admin_auditor' ? 'all' : editStoreId,
      cargo: editCargo.trim(),
      matricula: editMatricula.trim(),
      allowedStoreIds: editRole === 'admin_auditor' ? stores.map(s => s.id) : [editStoreId],
    };

    await saveUser(updatedUser);
    await addSecurityAuditLog(
      'UPDATE_USER',
      `Dados do usuário ${updatedUser.name} (${updatedUser.username}) atualizados pelo administrador`,
      currentUser,
      updatedUser.storeId
    );

    setIsEditingUser(false);
    showToast(`Dados de "${updatedUser.name}" atualizados com sucesso.`);
    await refreshData();
    if (onUsersUpdated) onUsersUpdated();
  };

  // Helper para buscar nome da loja
  const getStoreName = (storeId: string) => {
    if (storeId === 'all') return 'Acesso Global (Todas as Lojas)';
    const st = stores.find(s => s.id === storeId);
    return st ? `${st.nome} (${st.cidade}/${st.uf})` : storeId;
  };

  const selectedUserPerms = selectedUser ? getUserPermissions(selectedUser.role) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-6xl w-full p-4 sm:p-6 shadow-2xl space-y-4 my-auto max-h-[92vh] flex flex-col">
        
        {/* TOPO DO MODAL */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Painel Corporativo de Usuários & Acessos
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Admin Master
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Gerencie usuários de todas as filiais, aprove cadastros, exclua contas e audite permissões
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddingUser(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Novo Usuário</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* NOTIFICAÇÕES */}
        {successNotice && (
          <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2 animate-fadeIn flex-shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{successNotice}</span>
          </div>
        )}
        {actionError && (
          <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center gap-2 animate-fadeIn flex-shrink-0">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* STATS RÁPIDOS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-shrink-0">
          <button
            onClick={() => setStatusFilter('all')}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-slate-800/90 border-emerald-500/50 text-white shadow'
                : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800/50'
            }`}
          >
            <div className="text-[11px] font-medium text-slate-400">Total de Cadastros</div>
            <div className="text-lg font-bold text-white mt-0.5">{stats.total}</div>
          </button>

          <button
            onClick={() => setStatusFilter('pending')}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
              statusFilter === 'pending'
                ? 'bg-amber-500/20 border-amber-500/60 text-amber-200 shadow'
                : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-amber-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Aguardando Aprovação
              </span>
              {stats.pending > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              )}
            </div>
            <div className="text-lg font-bold text-amber-300 mt-0.5">{stats.pending}</div>
          </button>

          <button
            onClick={() => setStatusFilter('active')}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              statusFilter === 'active'
                ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 shadow'
                : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800/50'
            }`}
          >
            <div className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
              <UserCheck className="w-3 h-3" />
              Usuários Ativos
            </div>
            <div className="text-lg font-bold text-emerald-300 mt-0.5">{stats.active}</div>
          </button>

          <button
            onClick={() => setStatusFilter('inactive')}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              statusFilter === 'inactive'
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-200 shadow'
                : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800/50'
            }`}
          >
            <div className="text-[11px] font-medium text-rose-400 flex items-center gap-1">
              <UserX className="w-3 h-3" />
              Inativos / Recusados
            </div>
            <div className="text-lg font-bold text-rose-300 mt-0.5">{stats.inactive}</div>
          </button>
        </div>

        {/* BARRA DE FILTROS */}
        <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between flex-shrink-0 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 text-xs">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, login, e-mail, matrícula ou cargo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700/80 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Filtro de Loja */}
            <select
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Todas as Filiais ({stores.length})</option>
              {stores.map(st => (
                <option key={st.id} value={st.id}>{st.nome}</option>
              ))}
            </select>

            {/* Filtro de Perfil */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Todos os Cargos</option>
              <option value="admin_auditor">Auditor Corporativo</option>
              <option value="gerente">Gerente de Loja</option>
              <option value="operador">Operador de Caixa</option>
            </select>

            <button
              onClick={() => setIsAddingUser(true)}
              className="sm:hidden px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold flex items-center gap-1"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Novo</span>
            </button>
          </div>
        </div>

        {/* LAYOUT PRINCIPAL: LISTA (MASTER) + DETALHES (INSPECTOR) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0 overflow-hidden">
          
          {/* COLUNA ESQUERDA: LISTA DE USUÁRIOS (5/12) */}
          <div className="lg:col-span-5 flex flex-col min-h-0 bg-slate-950/40 rounded-xl border border-slate-800/90 overflow-hidden">
            <div className="p-2.5 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-semibold flex-shrink-0">
              <span>{filteredUsers.length} usuários listados</span>
              <span className="text-[11px] text-slate-500">Clique para inspecionar</span>
            </div>

            <div className="divide-y divide-slate-800/80 overflow-y-auto flex-1">
              {filteredUsers.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Nenhum usuário encontrado com os filtros selecionados.
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const isSelected = selectedUser?.id === u.id;
                  const isSelf = u.id === currentUser.id;
                  const isPending = u.approvalStatus === 'pending';
                  const isRejected = u.approvalStatus === 'rejected';

                  return (
                    <button
                      key={u.id}
                      onClick={() => setSelectedUserId(u.id)}
                      className={`w-full p-3 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected 
                          ? 'bg-emerald-950/40 border-l-4 border-emerald-500 text-white' 
                          : 'hover:bg-slate-800/50 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${u.avatarColor || 'from-slate-600 to-slate-800'} text-white flex items-center justify-center font-bold text-xs shadow flex-shrink-0`}>
                          {u.name.substring(0, 2).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-white truncate">{u.name}</span>
                            {isSelf && (
                              <span className="text-[9px] bg-slate-800 text-slate-300 px-1 py-0.2 rounded border border-slate-700">
                                Você
                              </span>
                            )}
                          </div>
                          
                          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                            <span className="font-mono text-slate-300">@{u.username}</span>
                            <span>•</span>
                            <span className="truncate">{u.storeId === 'all' ? 'Global' : u.storeId}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        {isPending ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            Pendente
                          </span>
                        ) : isRejected ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                            Recusado
                          </span>
                        ) : u.isActive ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" />
                            Ativo
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                            Inativo
                          </span>
                        )}
                        
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-semibold border ${getRoleBadgeClass(u.role)}`}>
                          {u.role === 'admin_auditor' ? 'Admin' : u.role === 'gerente' ? 'Gerente' : 'Operador'}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* COLUNA DIREITA: INSPECTOR DE DETALHES & AÇÕES DO USUÁRIO (7/12) */}
          <div className="lg:col-span-7 flex flex-col min-h-0 bg-slate-950/60 rounded-xl border border-slate-800/90 overflow-hidden">
            {selectedUser ? (
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                
                {/* CABEÇALHO DO USUÁRIO SELECIONADO */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center space-x-3.5">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${selectedUser.avatarColor || 'from-slate-600 to-slate-800'} text-white flex items-center justify-center font-extrabold text-base shadow-lg`}>
                      {selectedUser.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-white">{selectedUser.name}</h4>
                        {selectedUser.id === currentUser.id && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                            Seu Usuário
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-emerald-400">@{selectedUser.username}</span>
                        <span>•</span>
                        <span>{selectedUser.cargo || getRoleLabel(selectedUser.role)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    <button
                      onClick={() => handleOpenEdit(selectedUser)}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
                      title="Editar informações cadastrais"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Editar</span>
                    </button>

                    {selectedUser.id !== currentUser.id && (
                      <button
                        onClick={() => setIsDeletingUser(selectedUser)}
                        className="px-2.5 py-1.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-rose-800/50"
                        title="Excluir usuário permanentemente"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                        <span>Excluir</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* BANNER DE APROVAÇÃO PENDENTE (SE APLICÁVEL) */}
                {selectedUser.approvalStatus === 'pending' && (
                  <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center space-x-2.5">
                      <Clock className="w-5 h-5 text-amber-400 flex-shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-amber-300">Cadastro Aguardando Aprovação</div>
                        <div className="text-[11px] text-amber-400/90">
                          Este usuário solicitou acesso e não poderá logar até ser aprovado por você.
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReject(selectedUser)}
                        disabled={isSubmitting}
                        className="px-3 py-1.5 bg-rose-900/60 hover:bg-rose-800 text-rose-200 text-xs font-bold rounded-lg transition-colors cursor-pointer border border-rose-700"
                      >
                        Recusar
                      </button>
                      <button
                        onClick={() => handleApprove(selectedUser)}
                        disabled={isSubmitting}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Aprovar Acesso</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* GRID DE INFORMAÇÕES CADASTRAIS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  
                  {/* Card 1: Identificação */}
                  <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                    <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                      <IdCard className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Identificação Funcional</span>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between py-0.5 border-b border-slate-800/60">
                        <span className="text-slate-400">E-mail:</span>
                        <span className="text-slate-200 font-medium truncate max-w-[200px]" title={selectedUser.email}>
                          {selectedUser.email}
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5 border-b border-slate-800/60">
                        <span className="text-slate-400">Matrícula:</span>
                        <span className="text-slate-200 font-mono font-medium">{selectedUser.matricula || 'Não informada'}</span>
                      </div>
                      <div className="flex justify-between py-0.5 border-b border-slate-800/60">
                        <span className="text-slate-400">Perfil (Role):</span>
                        <span className={`px-2 py-0.2 rounded text-[10px] font-bold uppercase border ${getRoleBadgeClass(selectedUser.role)}`}>
                          {getRoleLabel(selectedUser.role)}
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span className="text-slate-400">Cargo / Função:</span>
                        <span className="text-slate-200">{selectedUser.cargo || 'Geral'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Lojas & Filiais Autorizadas */}
                  <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                    <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-blue-400" />
                      <span>Filiais & Isolamento de Cofre</span>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="py-0.5 border-b border-slate-800/60">
                        <span className="text-slate-400 block text-[10px]">Loja Vinculada Principal:</span>
                        <span className="text-white font-medium text-xs">
                          {getStoreName(selectedUser.storeId)}
                        </span>
                      </div>
                      <div className="py-0.5">
                        <span className="text-slate-400 block text-[10px]">Lojas Autorizadas para Troca:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedUser.storeId === 'all' ? (
                            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px] border border-emerald-500/40 font-semibold">
                              Todas as Lojas da Rede (Corporativo)
                            </span>
                          ) : (
                            (selectedUser.allowedStoreIds || [selectedUser.storeId]).map(sid => (
                              <span key={sid} className="px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] border border-slate-700">
                                {sid}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Auditoria & Segurança */}
                  <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2 sm:col-span-2">
                    <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                      <span>Auditoria de Acesso & Segurança</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                        <span className="text-[10px] text-slate-400 block">Status da Conta</span>
                        <div className="mt-1 flex items-center gap-2">
                          <button
                            onClick={() => handleToggleActive(selectedUser)}
                            disabled={selectedUser.id === currentUser.id}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                              selectedUser.isActive
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-rose-500/20 hover:text-rose-300'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-emerald-500/20 hover:text-emerald-300'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            {selectedUser.isActive ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                            <span>{selectedUser.isActive ? 'Ativo (Clique p/ Inativar)' : 'Inativo (Clique p/ Ativar)'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                        <span className="text-[10px] text-slate-400 block">Data de Cadastro</span>
                        <div className="text-slate-200 font-mono text-xs mt-1">
                          {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString('pt-BR') : 'Original do Sistema'}
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                        <span className="text-[10px] text-slate-400 block">Último Acesso</span>
                        <div className="text-slate-200 font-mono text-xs mt-1">
                          {selectedUser.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleString('pt-BR') : 'Nunca acessou'}
                        </div>
                      </div>
                    </div>

                    {/* Linha de Redefinição de Senha Rápida */}
                    <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 mt-2">
                      <div className="flex items-center gap-2">
                        <Key className="w-4 h-4 text-amber-400" />
                        <span className="text-slate-300 font-medium text-xs">Redefinição de Senha do Usuário</span>
                      </div>

                      {resettingUserId === selectedUser.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="Nova senha..."
                            value={newPasswordValue}
                            onChange={(e) => setNewPasswordValue(e.target.value)}
                            className="px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-xs w-36"
                          />
                          <button
                            onClick={() => handleResetPassword(selectedUser.id)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold cursor-pointer"
                          >
                            Salvar
                          </button>
                          <button
                            onClick={() => setResettingUserId(null)}
                            className="px-2 py-1 bg-slate-800 text-slate-400 hover:text-white rounded-lg text-xs"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setResettingUserId(selectedUser.id);
                            setNewPasswordValue('@SenhaCofre2026');
                          }}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border border-slate-700"
                        >
                          <Key className="w-3 h-3 text-slate-400" />
                          <span>Definir Nova Senha</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Card 4: Matriz de Permissões do Perfil */}
                  {selectedUserPerms && (
                    <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2 sm:col-span-2">
                      <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-purple-400" />
                        <span>Matriz de Permissões Efetivas do Perfil ({getRoleLabel(selectedUser.role)})</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                        <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${selectedUserPerms.canCreateRecord ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                          {selectedUserPerms.canCreateRecord ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5" />}
                          <span>Lançar Caixa</span>
                        </div>

                        <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${selectedUserPerms.canEditRecord ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                          {selectedUserPerms.canEditRecord ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5" />}
                          <span>Editar Lançamentos</span>
                        </div>

                        <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${selectedUserPerms.canDeleteRecord ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                          {selectedUserPerms.canDeleteRecord ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5" />}
                          <span>Excluir Lançamentos</span>
                        </div>

                        <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${selectedUserPerms.canSwitchStore ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                          {selectedUserPerms.canSwitchStore ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5" />}
                          <span>Alternar Filiais</span>
                        </div>

                        <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${selectedUserPerms.canManageUsers ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                          {selectedUserPerms.canManageUsers ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5" />}
                          <span>Gerenciar Usuários</span>
                        </div>

                        <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${selectedUserPerms.canConfigureSettings ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                          {selectedUserPerms.canConfigureSettings ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5" />}
                          <span>Configurar Cofre</span>
                        </div>

                        <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${selectedUserPerms.canViewAuditLogs ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                          {selectedUserPerms.canViewAuditLogs ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5" />}
                          <span>Logs de Auditoria</span>
                        </div>

                        <div className={`p-2 rounded-lg border flex items-center gap-1.5 ${selectedUserPerms.canExportData ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                          {selectedUserPerms.canExportData ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5" />}
                          <span>Exportar Relatórios</span>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
                <Users className="w-12 h-12 text-slate-700 mb-2" />
                <p className="text-sm font-semibold text-slate-400">Selecione um usuário na lista ao lado</p>
                <p className="text-xs text-slate-500 mt-1">
                  Visualize informações detalhadas, gerencie aprovações, permissões e status.
                </p>
              </div>
            )}
          </div>

        </div>

        {/* RODAPÉ DO MODAL */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800 flex-shrink-0 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Banco de Dados Firestore Conectado</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            Fechar Painel
          </button>
        </div>

      </div>

      {/* MODAL DE CRIAÇÃO DE NOVO USUÁRIO */}
      {isAddingUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-400" />
                <h4 className="font-bold text-white text-base">Cadastrar Novo Usuário</h4>
              </div>
              <button
                onClick={() => setIsAddingUser(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-2.5 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Roberto Carlos"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Login / Username *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: roberto.loja"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">E-mail Corporativo</label>
                  <input
                    type="email"
                    placeholder="Ex: roberto@nisseisa.com.br"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Matrícula</label>
                  <input
                    type="text"
                    placeholder="Ex: NIS-5412"
                    value={newMatricula}
                    onChange={(e) => setNewMatricula(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Perfil de Acesso *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="operador">Operador de Caixa (Lançamentos na loja)</option>
                    <option value="gerente">Gerente de Loja (Audita & Configura loja)</option>
                    <option value="admin_auditor">Auditor Geral (Acesso Corporativo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Loja / Filial Vinculada *</label>
                  <select
                    disabled={newRole === 'admin_auditor'}
                    value={newRole === 'admin_auditor' ? 'all' : newStoreId}
                    onChange={(e) => setNewStoreId(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white disabled:opacity-50"
                  >
                    {newRole === 'admin_auditor' ? (
                      <option value="all">Todas as Lojas (Acesso Global Corporativo)</option>
                    ) : (
                      stores.map(st => (
                        <option key={st.id} value={st.id}>
                          {st.nome} ({st.cidade}/{st.uf})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Cargo / Função</label>
                  <input
                    type="text"
                    placeholder="Ex: Tesoureiro Líder"
                    value={newCargo}
                    onChange={(e) => setNewCargo(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Senha Inicial *</label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Aprovar Automaticamente</span>
                  <span className="text-[11px] text-slate-400">Usuário já poderá fazer login imediatamente</span>
                </div>
                <input
                  type="checkbox"
                  checked={newAutoApprove}
                  onChange={(e) => setNewAutoApprove(e.target.checked)}
                  className="w-4 h-4 text-emerald-500 rounded accent-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddingUser(false)}
                  className="px-4 py-1.5 text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer shadow"
                >
                  Gravar no Banco de Dados
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE EDIÇÃO DE USUÁRIO */}
      {isEditingUser && selectedUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-emerald-400" />
                <h4 className="font-bold text-white text-base">Editar Usuário: {selectedUser.name}</h4>
              </div>
              <button
                onClick={() => setIsEditingUser(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">E-mail</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Matrícula</label>
                  <input
                    type="text"
                    value={editMatricula}
                    onChange={(e) => setEditMatricula(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Perfil (Role)</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as UserRole)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="operador">Operador de Caixa</option>
                    <option value="gerente">Gerente de Loja</option>
                    <option value="admin_auditor">Auditor Corporativo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Loja Vinculada</label>
                  <select
                    disabled={editRole === 'admin_auditor'}
                    value={editRole === 'admin_auditor' ? 'all' : editStoreId}
                    onChange={(e) => setEditStoreId(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white disabled:opacity-50"
                  >
                    {editRole === 'admin_auditor' ? (
                      <option value="all">Todas as Lojas (Corporativo)</option>
                    ) : (
                      stores.map(st => (
                        <option key={st.id} value={st.id}>
                          {st.nome}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Cargo / Função</label>
                <input
                  type="text"
                  value={editCargo}
                  onChange={(e) => setEditCargo(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditingUser(false)}
                  className="px-4 py-1.5 text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO */}
      {isDeletingUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-rose-500/50 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                <ShieldAlert className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <h4 className="font-bold text-white text-base">Excluir Usuário</h4>
                <p className="text-xs text-rose-300/80">Esta ação é permanente e irreversível</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Você tem certeza de que deseja remover permanentemente o usuário <strong className="text-white font-bold">{isDeletingUser.name}</strong> (<span className="font-mono text-emerald-400">@{isDeletingUser.username}</span>) do banco de dados? O registro será apagado do Firestore.
            </p>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] space-y-1 text-slate-400">
              <div>• <strong>Filial:</strong> {getStoreName(isDeletingUser.storeId)}</div>
              <div>• <strong>Cargo:</strong> {isDeletingUser.cargo || getRoleLabel(isDeletingUser.role)}</div>
              <div>• <strong>E-mail:</strong> {isDeletingUser.email}</div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsDeletingUser(null)}
                disabled={isSubmitting}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-600/30 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Sim, Excluir Usuário</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
