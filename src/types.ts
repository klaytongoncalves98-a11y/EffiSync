export type UserRole = 'admin_auditor' | 'gerente' | 'operador';
export type ApprovalStatus = 'approved' | 'pending' | 'rejected';

export interface StoreInfo {
  id: string; // Ex: 'loja-042-centro', 'loja-108-batel', 'loja-215-jardins'
  nome: string; // 'Filial 042 - Centro'
  empresa: string; // 'Rede Nissei Varejo'
  cofreModelo: string; // 'Cofre Inteligente Glory C10'
  cidade: string;
  uf: string;
  saldoInicialPadrao: number;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  matricula: string;
  cargo: string;
  storeId: string; // Loja à qual o usuário pertence ('all' ou id específico como 'loja-042-centro')
  allowedStoreIds?: string[]; // Lojas que o usuário pode acessar
  avatarColor?: string;
  passwordHash: string;
  isActive: boolean;
  approvalStatus?: ApprovalStatus; // 'approved' | 'pending' | 'rejected'
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface AuthSession {
  user: User;
  token: string;
  loginTime: string;
  expiresAt: number;
  rememberMe: boolean;
  activeStoreId: string; // Loja em que o usuário está atuando na sessão
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  storeId?: string; // Loja onde a ação ocorreu
  action: 
    | 'LOGIN' 
    | 'LOGOUT' 
    | 'LOGIN_FAILED' 
    | 'PASSWORD_CHANGE' 
    | 'CREATE_USER' 
    | 'UPDATE_USER' 
    | 'DELETE_USER'
    | 'APPROVE_USER'
    | 'REJECT_USER'
    | 'DELETE_RECORD' 
    | 'CREATE_RECORD' 
    | 'UPDATE_RECORD' 
    | 'EXPORT_REPORT'
    | 'RESET_DEMO'
    | 'SWITCH_STORE'
    | 'UPDATE_SETTINGS';
  details: string;
  ipOrLocation?: string;
}

export interface UserPermissions {
  canCreateRecord: boolean;
  canEditRecord: boolean;
  canDeleteRecord: boolean;
  canConfigureSettings: boolean;
  canExportData: boolean;
  canManageUsers: boolean;
  canViewAuditLogs: boolean;
  canSwitchStore: boolean;
}

export interface ConciliacaoRecord {
  id: string;
  storeId?: string; // Loja à qual este registro pertence
  data: string; // Formato YYYY-MM-DD
  historico: string;
  sangrias: number;
  depositos: number;
  turno?: string;
  operador?: string;
  observacoes?: string;
  createdAt: string;
  updatedAt?: string;
  createdByUserId?: string;
  lastModifiedByUserId?: string;
}

export type ConciliacaoStatus = 'conciliado' | 'pendente' | 'compensacao';

export interface CalculatedConciliacao extends ConciliacaoRecord {
  diferenca_dia: number; // depositos - sangrias
  saldo_resultado: number; // Saldo acumulado sequencial (saldo anterior + diferenca_dia)
  linha_index: number; // Ordem cronológica (1, 2, 3...)
  status: ConciliacaoStatus;
}

export interface AppSettings {
  saldo_inicial_anterior: number;
  empresa_nome: string;
  unidade_loja: string;
  cofre_identificador: string;
  responsavel_auditoria: string;
}

export interface AuditSummary {
  saldo_inicial_anterior: number;
  total_sangrias: number;
  total_depositos: number;
  diferenca_liquida: number; // total_depositos - total_sangrias
  saldo_acumulado_atual: number; // saldo_inicial_anterior + (total_depositos - total_sangrias)
  total_lancamentos: number;
  dias_pendentes: number; // dias com dif < 0 (depositos < sangrias)
  dias_zerados: number; // dias com dif === 0
  dias_compensados: number; // dias com dif > 0 (depositos > sangrias)
  taxa_conciliacao: number; // percentual de cobertura dos depósitos
  maior_pendencia_dia: {
    data: string;
    valor: number;
    historico: string;
  } | null;
  status_geral: 'zerado' | 'pendente' | 'compensado';
}

export type StatusFilterType = 'todos' | 'pendente' | 'conciliado' | 'compensacao';

export interface FilterState {
  dataInicio: string;
  dataFim: string;
  busca: string;
  statusFilter: StatusFilterType;
  ordemVisualizacao: 'asc' | 'desc'; // 'asc' = Mais antigo primeiro, 'desc' = Mais recente primeiro
}
