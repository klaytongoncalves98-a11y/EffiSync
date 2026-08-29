import { User, AuthSession, UserRole, UserPermissions, SecurityAuditLog, StoreInfo } from '../types';
import { 
  getDatabaseUsers, 
  saveDatabaseUser, 
  deleteDatabaseUser,
  saveDatabaseAuditLog, 
  getDatabaseAuditLogs, 
  DEFAULT_STORES 
} from './databaseService';

const STORAGE_KEY_SESSION = 'conciliacao_session_v2';
const STORAGE_KEY_AUDIT_LOGS = 'conciliacao_audit_logs_v2';

// Helper de hash de senha
export function hashPassword(password: string): string {
  const salt = 'nissei_cofre_multiloja_auditoria_2026_salt_';
  let hash = 0;
  const str = salt + password;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return 'h_' + Math.abs(hash).toString(16) + '_' + btoa(encodeURIComponent(password));
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'admin_auditor':
      return 'Auditor Corporativo (Multi-Lojas)';
    case 'gerente':
      return 'Gerente de Loja';
    case 'operador':
      return 'Operador de Caixa / Tesoureiro';
    default:
      return 'Usuário';
  }
}

export function getRoleBadgeClass(role: UserRole): string {
  switch (role) {
    case 'admin_auditor':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    case 'gerente':
      return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
    case 'operador':
      return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
    default:
      return 'bg-slate-700 text-slate-300 border-slate-600';
  }
}

export function getUserPermissions(role: UserRole): UserPermissions {
  switch (role) {
    case 'admin_auditor':
      return {
        canCreateRecord: true,
        canEditRecord: true,
        canDeleteRecord: true,
        canConfigureSettings: true,
        canExportData: true,
        canManageUsers: true,
        canViewAuditLogs: true,
        canSwitchStore: true, // Auditor corporativo pode alternar entre lojas
      };
    case 'gerente':
      return {
        canCreateRecord: true,
        canEditRecord: true,
        canDeleteRecord: true, // Autonomia total para cadastrar, editar e excluir em sua filial
        canConfigureSettings: true,
        canExportData: true,
        canManageUsers: false,
        canViewAuditLogs: true,
        canSwitchStore: false, // Gerente restrito à sua própria filial
      };
    case 'operador':
      return {
        canCreateRecord: true,
        canEditRecord: true, // Autonomia total para cadastrar, editar e excluir em sua filial
        canDeleteRecord: true, // Autonomia total para cadastrar, editar e excluir em sua filial
        canConfigureSettings: false,
        canExportData: true,
        canManageUsers: false,
        canViewAuditLogs: false,
        canSwitchStore: false, // Operador restrito à sua filial
      };
    default:
      return {
        canCreateRecord: false,
        canEditRecord: false,
        canDeleteRecord: false,
        canConfigureSettings: false,
        canExportData: false,
        canManageUsers: false,
        canViewAuditLogs: false,
        canSwitchStore: false,
      };
  }
}

/**
 * Carrega a lista de usuários cadastrados no banco de dados
 */
export async function loadUsers(): Promise<User[]> {
  return await getDatabaseUsers();
}

/**
 * Salva usuário no banco de dados
 */
export async function saveUser(user: User): Promise<void> {
  await saveDatabaseUser(user);
}

/**
 * Logs de Auditoria de Segurança
 */
export async function loadAuditLogs(storeIdFilter?: string): Promise<SecurityAuditLog[]> {
  return await getDatabaseAuditLogs(storeIdFilter);
}

export async function addSecurityAuditLog(
  action: SecurityAuditLog['action'],
  details: string,
  user?: { id: string; name: string; role: UserRole; storeId?: string },
  activeStoreId?: string
): Promise<void> {
  try {
    const newLog: SecurityAuditLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      timestamp: new Date().toISOString(),
      userId: user?.id || 'sistema',
      userName: user?.name || 'Sistema / Não autenticado',
      userRole: user?.role || 'operador',
      storeId: activeStoreId || user?.storeId || 'geral',
      action,
      details,
      ipOrLocation: `Terminal Loja (${activeStoreId || user?.storeId || 'Central'})`,
    };
    
    // Salva no banco de dados Firebase
    await saveDatabaseAuditLog(newLog);

    // Salva cópia local rápida
    const localRaw = localStorage.getItem(STORAGE_KEY_AUDIT_LOGS);
    const existing = localRaw ? JSON.parse(localRaw) : [];
    localStorage.setItem(STORAGE_KEY_AUDIT_LOGS, JSON.stringify([newLog, ...existing].slice(0, 300)));
  } catch (err) {
    console.error('Erro ao registrar log de auditoria:', err);
  }
}

/**
 * Gestão de Sessão do Usuário
 */
export function loadCurrentSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSION);
    if (raw) {
      const session: AuthSession = JSON.parse(raw);
      if (session && session.expiresAt && Date.now() < session.expiresAt) {
        return session;
      }
      localStorage.removeItem(STORAGE_KEY_SESSION);
    }
  } catch (err) {
    console.error('Erro ao carregar sessão:', err);
  }
  return null;
}

export function saveSession(session: AuthSession | null): void {
  try {
    if (session) {
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    }
  } catch (err) {
    console.error('Erro ao salvar sessão:', err);
  }
}

/**
 * Autenticação por usuário/e-mail/matrícula e senha
 */
export interface LoginResult {
  success: boolean;
  session?: AuthSession;
  error?: string;
}

export async function authenticateUser(
  identifier: string,
  passwordPlain: string,
  rememberMe: boolean = true
): Promise<LoginResult> {
  const users = await getDatabaseUsers();
  const cleanId = identifier.trim().toLowerCase();

  if (!cleanId || !passwordPlain) {
    return { success: false, error: 'Por favor, informe seu usuário/e-mail e senha de acesso.' };
  }

  const user = users.find(
    (u) =>
      u.username.toLowerCase() === cleanId ||
      u.email.toLowerCase() === cleanId ||
      u.matricula.toLowerCase() === cleanId
  );

  if (!user) {
    await addSecurityAuditLog('LOGIN_FAILED', `Tentativa de login com identificador inexistente: "${cleanId}"`);
    return { success: false, error: 'Credencial não localizada no banco de dados de auditoria.' };
  }

  if (!user.isActive) {
    if (user.approvalStatus === 'pending') {
      await addSecurityAuditLog('LOGIN_FAILED', `Tentativa de login de usuário pendente de aprovação: ${user.name}`, user);
      return { success: false, error: 'Cadastro em análise. Seu usuário está aguardando aprovação do Administrador Corporativo.' };
    }
    if (user.approvalStatus === 'rejected') {
      await addSecurityAuditLog('LOGIN_FAILED', `Tentativa de login de usuário com cadastro recusado: ${user.name}`, user);
      return { success: false, error: 'Acesso recusado. Seu cadastro não foi aprovado pelo Administrador Corporativo.' };
    }
    await addSecurityAuditLog('LOGIN_FAILED', `Tentativa de login de usuário bloqueado: ${user.name}`, user);
    return { success: false, error: 'Esta conta de usuário está desativada no sistema.' };
  }

  if (user.approvalStatus === 'pending') {
    await addSecurityAuditLog('LOGIN_FAILED', `Tentativa de login de usuário pendente: ${user.name}`, user);
    return { success: false, error: 'Cadastro em análise. Seu usuário está aguardando aprovação do Administrador Corporativo.' };
  }

  const expectedHash = hashPassword(passwordPlain);
  if (user.passwordHash !== expectedHash) {
    await addSecurityAuditLog('LOGIN_FAILED', `Senha incorreta para ${user.name} (${user.username})`, user);
    return { success: false, error: 'Senha incorreta. Verifique suas credenciais e tente novamente.' };
  }

  // Atualiza lastLogin no banco
  user.lastLoginAt = new Date().toISOString();
  await saveDatabaseUser(user);

  // Define a loja ativa inicial: se for 'all', usa a primeira loja autorizada ou a padrão
  const defaultStoreId = user.storeId === 'all' 
    ? (user.allowedStoreIds?.[0] || DEFAULT_STORES[0].id)
    : user.storeId;

  // Expiração: 30 dias se rememberMe, senão 12 horas
  const durationMs = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000;
  const session: AuthSession = {
    user,
    token: 'tok_' + Math.random().toString(36).substr(2) + Date.now().toString(36),
    loginTime: new Date().toISOString(),
    expiresAt: Date.now() + durationMs,
    rememberMe,
    activeStoreId: defaultStoreId,
  };

  saveSession(session);
  await addSecurityAuditLog('LOGIN', `Login efetuado na loja ${defaultStoreId}`, user, defaultStoreId);

  return { success: true, session };
}

/**
 * Logout
 */
export async function logoutUser(session: AuthSession | null): Promise<void> {
  if (session) {
    await addSecurityAuditLog('LOGOUT', `Usuário encerrou a sessão no terminal`, session.user, session.activeStoreId);
  }
  saveSession(null);
}

/**
 * Troca de Loja Ativa (para administradores / auditores corporativos)
 */
export async function switchActiveStore(session: AuthSession, targetStoreId: string): Promise<AuthSession> {
  const updatedSession: AuthSession = {
    ...session,
    activeStoreId: targetStoreId,
  };
  saveSession(updatedSession);
  await addSecurityAuditLog('SWITCH_STORE', `Auditor alternou visualização para a loja: ${targetStoreId}`, session.user, targetStoreId);
  return updatedSession;
}

/**
 * Aprova um usuário pendente de cadastro
 */
export async function approveUser(
  adminUser: User,
  targetUserId: string
): Promise<{ success: boolean; error?: string }> {
  if (adminUser.role !== 'admin_auditor') {
    return { success: false, error: 'Apenas administradores podem aprovar usuários.' };
  }

  const users = await getDatabaseUsers();
  const target = users.find((u) => u.id === targetUserId);
  if (!target) {
    return { success: false, error: 'Usuário não encontrado.' };
  }

  target.isActive = true;
  target.approvalStatus = 'approved';
  target.approvedBy = adminUser.name;
  target.approvedAt = new Date().toISOString();
  await saveDatabaseUser(target);

  await addSecurityAuditLog(
    'APPROVE_USER',
    `Usuário ${target.name} (${target.username}) APROVADO para acesso à loja ${target.storeId} pelo administrador ${adminUser.name}`,
    adminUser,
    target.storeId
  );

  return { success: true };
}

/**
 * Recusa ou bloqueia o cadastro de um usuário
 */
export async function rejectUser(
  adminUser: User,
  targetUserId: string
): Promise<{ success: boolean; error?: string }> {
  if (adminUser.role !== 'admin_auditor') {
    return { success: false, error: 'Apenas administradores podem gerenciar aprovações.' };
  }

  const users = await getDatabaseUsers();
  const target = users.find((u) => u.id === targetUserId);
  if (!target) {
    return { success: false, error: 'Usuário não encontrado.' };
  }

  if (target.id === adminUser.id) {
    return { success: false, error: 'Você não pode recusar seu próprio usuário logado.' };
  }

  target.isActive = false;
  target.approvalStatus = 'rejected';
  await saveDatabaseUser(target);

  await addSecurityAuditLog(
    'REJECT_USER',
    `Cadastro do usuário ${target.name} (${target.username}) RECUSADO pelo administrador ${adminUser.name}`,
    adminUser,
    target.storeId
  );

  return { success: true };
}

/**
 * Exclui permanentemente um usuário do banco de dados
 */
export async function deleteUser(
  adminUser: User,
  targetUserId: string
): Promise<{ success: boolean; error?: string }> {
  if (adminUser.role !== 'admin_auditor') {
    return { success: false, error: 'Apenas administradores têm permissão para excluir usuários.' };
  }

  if (adminUser.id === targetUserId) {
    return { success: false, error: 'Você não pode excluir sua própria conta de usuário logada.' };
  }

  const users = await getDatabaseUsers();
  const target = users.find((u) => u.id === targetUserId);
  if (!target) {
    return { success: false, error: 'Usuário não encontrado no banco de dados.' };
  }

  if (target.username === 'admin') {
    return { success: false, error: 'O usuário mestre "admin" não pode ser excluído do sistema.' };
  }

  await deleteDatabaseUser(targetUserId);

  await addSecurityAuditLog(
    'DELETE_USER',
    `Usuário ${target.name} (${target.username}, cargo: ${target.cargo}, loja: ${target.storeId}) EXCLUÍDO definitivamente do banco pelo auditor ${adminUser.name}`,
    adminUser,
    target.storeId
  );

  return { success: true };
}

/**
 * Alteração de Senha
 */
export async function changeUserPassword(
  userId: string,
  oldPasswordPlain: string,
  newPasswordPlain: string
): Promise<{ success: boolean; error?: string }> {
  if (!newPasswordPlain || newPasswordPlain.length < 4) {
    return { success: false, error: 'A nova senha deve possuir no mínimo 4 caracteres.' };
  }

  const users = await getDatabaseUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) {
    return { success: false, error: 'Usuário não encontrado.' };
  }

  if (user.passwordHash !== hashPassword(oldPasswordPlain)) {
    return { success: false, error: 'A senha atual informada está incorreta.' };
  }

  user.passwordHash = hashPassword(newPasswordPlain);
  await saveDatabaseUser(user);

  await addSecurityAuditLog('PASSWORD_CHANGE', `Senha atualizada pelo próprio usuário`, user);
  return { success: true };
}

/**
 * Reset de Senha por Administrador
 */
export async function adminResetUserPassword(
  adminUser: User,
  targetUserId: string,
  newPasswordPlain: string
): Promise<{ success: boolean; error?: string }> {
  if (adminUser.role !== 'admin_auditor') {
    return { success: false, error: 'Apenas administradores podem redefinir senhas de outros usuários.' };
  }

  const users = await getDatabaseUsers();
  const target = users.find((u) => u.id === targetUserId);
  if (!target) {
    return { success: false, error: 'Usuário não encontrado.' };
  }

  target.passwordHash = hashPassword(newPasswordPlain);
  await saveDatabaseUser(target);

  await addSecurityAuditLog('PASSWORD_CHANGE', `Senha de ${target.name} resetada pelo auditor ${adminUser.name}`, adminUser);
  return { success: true };
}
