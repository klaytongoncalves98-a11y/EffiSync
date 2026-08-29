import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot 
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { 
  StoreInfo, 
  User, 
  UserRole,
  ConciliacaoRecord, 
  AppSettings, 
  SecurityAuditLog 
} from '../types';
import { hashPassword } from './authService';

// Lojas padrão do sistema
export const DEFAULT_STORES: StoreInfo[] = [
  {
    id: 'loja-042-centro',
    nome: 'Filial 042 - Centro Curitiba',
    empresa: 'Rede Nissei Varejo',
    cofreModelo: 'Cofre Inteligente Glory C10 (S/N: GLR-88401)',
    cidade: 'Curitiba',
    uf: 'PR',
    saldoInicialPadrao: 0.00,
  },
];

// Dados Iniciais zerados (sem registros de teste)
export function getInitialRecordsForStore(storeId: string): ConciliacaoRecord[] {
  return [];
}

// Configurações Padrão de Loja
export function getDefaultSettingsForStore(store: StoreInfo): AppSettings {
  return {
    saldo_inicial_anterior: 0.00,
    empresa_nome: store.empresa || 'Rede Nissei Varejo',
    unidade_loja: store.nome,
    cofre_identificador: store.cofreModelo,
    responsavel_auditoria: 'Auditoria de Prevenção e Perdas',
  };
}

// Usuário Mestre Único do Sistema (Mantido conforme solicitado)
export const INITIAL_DATABASE_USERS: User[] = [
  {
    id: 'usr-admin-master',
    name: 'Administrador do Sistema',
    username: 'admin',
    email: 'admin.corporativo@nisseisa.com.br',
    role: 'admin_auditor',
    matricula: 'NIS-0001',
    cargo: 'Auditor Geral & Administrador Corporativo',
    storeId: 'all', // Auditor Corporativo pode navegar por todas as lojas
    allowedStoreIds: ['loja-042-centro'],
    avatarColor: 'from-emerald-500 to-teal-700',
    passwordHash: hashPassword('@SenhaCofre2026'),
    isActive: true,
    approvalStatus: 'approved',
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  },
];

/* ============================================================
   FUNÇÕES DO FIRESTORE & SINCRONIZAÇÃO EM NUVEM
   ============================================================ */

/**
 * Inicializa a estrutura básica no Firestore de forma limpa
 */
export async function bootstrapDatabase(): Promise<void> {
  try {
    // 1. Limpa localStorage de registros e sessões legadas de demonstração
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('records_') || k.startsWith('settings_') || k === 'conciliacoes_data' || k === 'audit_logs')) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch (_) {}

    // 2. Inicializa Loja Padrão Limpa no Firestore
    for (const store of DEFAULT_STORES) {
      const storeRef = doc(db, 'stores', store.id);
      const storeSnap = await getDoc(storeRef);
      if (!storeSnap.exists()) {
        await setDoc(storeRef, store);
      }

      // Configurações da Loja
      const settingsRef = doc(db, 'stores', store.id, 'config', 'settings');
      const settingsSnap = await getDoc(settingsRef);
      if (!settingsSnap.exists()) {
        await setDoc(settingsRef, getDefaultSettingsForStore(store));
      }
    }

    // 3. Remove registros e filiais demo antigas do Firestore
    try {
      const demoStoresToRemove = ['loja-108-batel', 'loja-215-jardins', 'loja-330-copacabana'];
      for (const sId of demoStoresToRemove) {
        try {
          await deleteDoc(doc(db, 'stores', sId));
          await deleteDoc(doc(db, 'stores', sId, 'config', 'settings'));
        } catch (_) {}
      }

      const usersSnap = await getDocs(collection(db, 'users'));
      for (const uDoc of usersSnap.docs) {
        const uData = uDoc.data() as User;
        if (uData.username !== 'admin' && uDoc.id !== 'usr-admin-master') {
          // Deleta contas de teste
          await deleteDoc(uDoc.ref);
        }
      }

      // Remove registros de demonstração de lojas conhecidas
      for (const storeId of ['loja-042-centro', 'loja-108-batel', 'loja-215-jardins', 'loja-330-copacabana']) {
        const recCol = collection(db, 'stores', storeId, 'records');
        const rSnap = await getDocs(recCol);
        for (const rDoc of rSnap.docs) {
          if (rDoc.id.startsWith('rec-')) {
            await deleteDoc(rDoc.ref);
          }
        }
      }
    } catch (cleanErr) {
      console.warn('Aviso na limpeza de dados antigos:', cleanErr);
    }

    // 4. Garante que o usuário admin mestre esteja ativo e sincronizado com a senha @SenhaCofre2026
    const adminUser = INITIAL_DATABASE_USERS[0];
    const userRef = doc(db, 'users', adminUser.id);
    await setDoc(userRef, {
      ...adminUser,
      passwordHash: hashPassword('@SenhaCofre2026'),
      isActive: true,
      approvalStatus: 'approved',
    }, { merge: true });

    // Limpa documento legado antigo se existir sob id 'usr-auditor-1'
    try {
      const oldRef = doc(db, 'users', 'usr-auditor-1');
      const oldSnap = await getDoc(oldRef);
      if (oldSnap.exists()) {
        await deleteDoc(oldRef);
      }
    } catch (_) {}

  } catch (error) {
    console.warn('Bootstrap Firestore offline/fallback local ativo:', error);
  }
}

/**
 * Busca todas as lojas disponíveis
 */
export async function getStoresList(): Promise<StoreInfo[]> {
  try {
    const storesSnap = await getDocs(collection(db, 'stores'));
    if (!storesSnap.empty) {
      const demoStoreIds = ['loja-108-batel', 'loja-215-jardins', 'loja-330-copacabana'];
      const validStores = storesSnap.docs
        .map(doc => doc.data() as StoreInfo)
        .filter(s => s && s.id && !demoStoreIds.includes(s.id));
      if (validStores.length > 0) {
        return validStores;
      }
    }
  } catch (error) {
    console.warn('Erro ao carregar lojas do Firestore, usando fallback:', error);
  }
  return DEFAULT_STORES;
}

/**
 * Exclui uma loja do banco de dados
 */
export async function deleteStoreFromDatabase(storeId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'stores', storeId));
    await deleteDoc(doc(db, 'stores', storeId, 'config', 'settings'));
    return true;
  } catch (err) {
    console.error('Erro ao excluir loja:', err);
    return false;
  }
}

/**
 * Busca dados de uma loja específica
 */
export async function getStoreById(storeId: string): Promise<StoreInfo | null> {
  try {
    const storeRef = doc(db, 'stores', storeId);
    const storeSnap = await getDoc(storeRef);
    if (storeSnap.exists()) {
      return storeSnap.data() as StoreInfo;
    }
  } catch (error) {
    console.warn('Erro ao obter loja:', error);
  }
  return DEFAULT_STORES.find(s => s.id === storeId) || null;
}

/**
 * Busca as configurações de uma loja específica
 */
export async function getStoreSettings(storeId: string): Promise<AppSettings> {
  try {
    const settingsRef = doc(db, 'stores', storeId, 'config', 'settings');
    const settingsSnap = await getDoc(settingsRef);
    if (settingsSnap.exists()) {
      return settingsSnap.data() as AppSettings;
    }
  } catch (error) {
    console.warn(`Erro ao buscar configurações da loja ${storeId}:`, error);
  }
  const store = DEFAULT_STORES.find(s => s.id === storeId) || DEFAULT_STORES[0];
  return getDefaultSettingsForStore(store);
}

/**
 * Salva as configurações de uma loja específica
 */
export async function saveStoreSettings(storeId: string, settings: AppSettings): Promise<void> {
  try {
    const settingsRef = doc(db, 'stores', storeId, 'config', 'settings');
    await setDoc(settingsRef, settings, { merge: true });
  } catch (error) {
    console.error(`Erro ao salvar configurações da loja ${storeId}:`, error);
    // Fallback LocalStorage
    localStorage.setItem(`settings_${storeId}`, JSON.stringify(settings));
  }
}

/**
 * Busca todos os registros de conciliação de uma loja específica
 */
export async function getStoreConciliacoes(storeId: string): Promise<ConciliacaoRecord[]> {
  try {
    const recordsCol = collection(db, 'stores', storeId, 'records');
    const recordsSnap = await getDocs(recordsCol);
    if (!recordsSnap.empty) {
      const records: ConciliacaoRecord[] = [];
      recordsSnap.forEach(doc => {
        records.push(doc.data() as ConciliacaoRecord);
      });
      return records.sort((a, b) => a.data.localeCompare(b.data));
    }
  } catch (error) {
    console.warn(`Erro ao buscar registros da loja ${storeId}:`, error);
    const local = localStorage.getItem(`records_${storeId}`);
    if (local) {
      return JSON.parse(local);
    }
  }
  return getInitialRecordsForStore(storeId);
}

/**
 * Salva ou cria um novo registro de conciliação na loja correspondente
 */
export async function saveStoreRecord(storeId: string, record: ConciliacaoRecord): Promise<void> {
  try {
    const recordRef = doc(db, 'stores', storeId, 'records', record.id);
    await setDoc(recordRef, { ...record, storeId }, { merge: true });
  } catch (error) {
    console.error(`Erro ao salvar registro na loja ${storeId}:`, error);
  }
}

/**
 * Remove um registro de conciliação da loja
 */
export async function deleteStoreRecord(storeId: string, recordId: string): Promise<void> {
  try {
    const recordRef = doc(db, 'stores', storeId, 'records', recordId);
    await deleteDoc(recordRef);
  } catch (error) {
    console.error(`Erro ao remover registro ${recordId} da loja ${storeId}:`, error);
  }
}

/**
 * Carrega todos os usuários do banco de dados
 */
export async function getDatabaseUsers(): Promise<User[]> {
  try {
    const usersSnap = await getDocs(collection(db, 'users'));
    if (!usersSnap.empty) {
      return usersSnap.docs.map(doc => doc.data() as User);
    }
  } catch (error) {
    console.warn('Erro ao carregar usuários do Firestore:', error);
  }
  return INITIAL_DATABASE_USERS;
}

/**
 * Salva ou atualiza um usuário no banco de dados
 */
export async function saveDatabaseUser(user: User): Promise<void> {
  try {
    const userRef = doc(db, 'users', user.id);
    await setDoc(userRef, user, { merge: true });
  } catch (error) {
    console.error('Erro ao salvar usuário no Firestore:', error);
  }
}

/**
 * Remove um usuário permanentemente do banco de dados Firestore
 */
export async function deleteDatabaseUser(userId: string): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    await deleteDoc(userRef);
  } catch (error) {
    console.error('Erro ao excluir usuário no Firestore:', error);
    throw error;
  }
}

/**
 * Registra um log de auditoria no Firestore
 */
export async function saveDatabaseAuditLog(log: SecurityAuditLog): Promise<void> {
  try {
    const logRef = doc(db, 'audit_logs', log.id);
    await setDoc(logRef, log);
  } catch (error) {
    console.warn('Erro ao salvar log no Firestore:', error);
  }
}

/**
 * Carrega logs de auditoria do Firestore
 */
export async function getDatabaseAuditLogs(storeIdFilter?: string): Promise<SecurityAuditLog[]> {
  try {
    let q = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(100));
    const snap = await getDocs(q);
    if (!snap.empty) {
      let logs = snap.docs.map(doc => doc.data() as SecurityAuditLog);
      if (storeIdFilter && storeIdFilter !== 'all') {
        logs = logs.filter(l => !l.storeId || l.storeId === storeIdFilter);
      }
      return logs;
    }
  } catch (error) {
    console.warn('Erro ao carregar logs do Firestore:', error);
  }
  return [];
}

/**
 * Interface para cadastro de nova loja e gestor
 */
export interface NewStoreRegistrationData {
  storeName: string;
  empresa: string;
  cidade: string;
  uf: string;
  cofreModelo: string;
  saldoInicial: number;
  managerName: string;
  managerUsername: string;
  managerEmail: string;
  managerPasswordPlain: string;
  managerMatricula?: string;
  managerRole?: UserRole;
}

/**
 * Cadastra uma nova loja / filial e seu gestor inicial no Firestore
 */
export async function registerNewStoreAndManager(data: NewStoreRegistrationData): Promise<{
  success: boolean;
  store?: StoreInfo;
  manager?: User;
  error?: string;
}> {
  try {
    const cleanStoreName = data.storeName.trim();
    if (!cleanStoreName) {
      return { success: false, error: 'O nome da filial é obrigatório.' };
    }

    const cleanUsername = data.managerUsername.trim().toLowerCase();
    if (!cleanUsername) {
      return { success: false, error: 'O nome de usuário para login é obrigatório.' };
    }

    if (!data.managerPasswordPlain || data.managerPasswordPlain.length < 4) {
      return { success: false, error: 'A senha do gestor deve ter no mínimo 4 caracteres.' };
    }

    // Verifica se usuário já existe
    const existingUsers = await getDatabaseUsers();
    if (existingUsers.some(u => u.username.toLowerCase() === cleanUsername)) {
      return { success: false, error: `O usuário de login "${cleanUsername}" já está cadastrado no sistema.` };
    }

    // Gera ID padronizado para a loja
    const storeSlug = cleanStoreName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    const storeId = `loja-${storeSlug || Date.now()}`;

    // Cria objeto StoreInfo
    const newStore: StoreInfo = {
      id: storeId,
      nome: cleanStoreName,
      empresa: data.empresa.trim() || 'Rede Nissei Varejo',
      cofreModelo: data.cofreModelo.trim() || 'Cofre Inteligente Glory C10',
      cidade: data.cidade.trim() || 'Curitiba',
      uf: data.uf.trim().toUpperCase() || 'PR',
      saldoInicialPadrao: Number(data.saldoInicial) || 0,
    };

    // Salva a loja no Firestore
    const storeRef = doc(db, 'stores', newStore.id);
    await setDoc(storeRef, newStore);

    // Salva configurações da loja
    const settings: AppSettings = {
      saldo_inicial_anterior: newStore.saldoInicialPadrao,
      empresa_nome: newStore.empresa,
      unidade_loja: newStore.nome,
      cofre_identificador: newStore.cofreModelo,
      responsavel_auditoria: data.managerName.trim() || 'Gerência de Loja',
    };
    const settingsRef = doc(db, 'stores', newStore.id, 'config', 'settings');
    await setDoc(settingsRef, settings);

    // Cria usuário gestor
    const role: UserRole = data.managerRole || 'gerente';
    const newManagerUser: User = {
      id: 'usr-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: data.managerName.trim(),
      username: cleanUsername,
      email: data.managerEmail.trim() || `${cleanUsername}@nisseisa.com.br`,
      role: role,
      matricula: data.managerMatricula?.trim() || `NIS-${Math.floor(1000 + Math.random() * 9000)}`,
      cargo: role === 'gerente' ? `Gerente - ${cleanStoreName}` : `Operador - ${cleanStoreName}`,
      storeId: newStore.id,
      allowedStoreIds: [newStore.id],
      avatarColor: 'from-emerald-600 to-teal-700',
      passwordHash: hashPassword(data.managerPasswordPlain),
      isActive: true,
      approvalStatus: 'approved',
      createdAt: new Date().toISOString(),
    };

    // Salva usuário no Firestore
    const userRef = doc(db, 'users', newManagerUser.id);
    await setDoc(userRef, newManagerUser);

    // Registra log de auditoria
    const auditLog: SecurityAuditLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      timestamp: new Date().toISOString(),
      userId: newManagerUser.id,
      userName: newManagerUser.name,
      userRole: newManagerUser.role,
      storeId: newStore.id,
      action: 'CREATE_USER',
      details: `Nova filial cadastrada: ${newStore.nome} (${newStore.id}) e gestor ${newManagerUser.name} (${newManagerUser.username}) criado com saldo inicial de R$ ${newStore.saldoInicialPadrao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      ipOrLocation: `Cadastro de Filial (${newStore.cidade}/${newStore.uf})`,
    };
    await saveDatabaseAuditLog(auditLog);

    return {
      success: true,
      store: newStore,
      manager: newManagerUser,
    };
  } catch (err: any) {
    console.error('Erro ao cadastrar nova loja no Firestore:', err);
    return {
      success: false,
      error: err.message || 'Erro ao gravar nova filial no banco de dados.',
    };
  }
}

