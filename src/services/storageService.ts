import { AppSettings, ConciliacaoRecord } from '../types';

const STORAGE_KEY_SETTINGS = 'conciliacao_cofre_settings_v1';
const STORAGE_KEY_RECORDS = 'conciliacao_cofre_records_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  saldo_inicial_anterior: 1500.00,
  empresa_nome: 'Rede Nissei Varejo',
  unidade_loja: 'Filial 042 - Centro',
  cofre_identificador: 'Cofre Inteligente Glory C10',
  responsavel_auditoria: 'Auditoria de Prevenção e Perdas',
};

/**
 * Dados de demonstração realistas para inicialização
 */
export function getSampleSeedRecords(): ConciliacaoRecord[] {
  return [
    {
      id: 'demo-1',
      data: '2026-08-15',
      historico: 'Fechamento de Caixa - Turno Completo',
      sangrias: 4850.00,
      depositos: 4850.00,
      turno: 'Fechamento Geral',
      operador: 'Klayton A.',
      observacoes: 'Depósito integral efetuado no cofre sem divergências.',
      createdAt: '2026-08-15T22:30:00.000Z',
    },
    {
      id: 'demo-2',
      data: '2026-08-16',
      historico: 'Sangrias Fim de Semana - Domingo',
      sangrias: 6200.00,
      depositos: 5000.00,
      turno: 'Noite',
      operador: 'Marcos S.',
      observacoes: 'Pendente R$ 1.200,00 retido para troco no cofre intermediário.',
      createdAt: '2026-08-16T22:45:00.000Z',
    },
    {
      id: 'demo-3',
      data: '2026-08-17',
      historico: 'Depósito de Quitação Pendência Anterior + Caixa Dia',
      sangrias: 3450.00,
      depositos: 4650.00,
      turno: 'Manhã/Tarde',
      operador: 'Carla M.',
      observacoes: 'Depositado R$ 1.200,00 da pendência do dia 16 + R$ 3.450,00 do dia.',
      createdAt: '2026-08-17T18:10:00.000Z',
    },
    {
      id: 'demo-4',
      data: '2026-08-18',
      historico: 'Movimentação Terça-Feira Comercial',
      sangrias: 7120.00,
      depositos: 7120.00,
      turno: 'Fechamento Geral',
      operador: 'Klayton A.',
      observacoes: 'Conciliação 100% zerada.',
      createdAt: '2026-08-18T22:15:00.000Z',
    },
    {
      id: 'demo-5',
      data: '2026-08-19',
      historico: 'Sangrias de Pico - Quarta Promocional',
      sangrias: 5900.00,
      depositos: 4400.00,
      turno: 'Tarde/Noite',
      operador: 'Juliana P.',
      observacoes: 'Pendente R$ 1.500,00 em envelope lacrado para conferência na abertura matinal.',
      createdAt: '2026-08-19T23:05:00.000Z',
    },
    {
      id: 'demo-6',
      data: '2026-08-20',
      historico: 'Movimentação Quinta-Feira Regular',
      sangrias: 8350.00,
      depositos: 8350.00,
      turno: 'Fechamento Geral',
      operador: 'Klayton A.',
      observacoes: 'Depósito do dia executado com sucesso.',
      createdAt: '2026-08-20T22:50:00.000Z',
    },
  ];
}

export function loadSettings(): AppSettings {
  try {
    const data = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (data) {
      const parsed = JSON.parse(data);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (err) {
    console.error('Erro ao carregar configurações:', err);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error('Erro ao salvar configurações:', err);
  }
}

export function loadConciliacoes(): ConciliacaoRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_RECORDS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Erro ao carregar conciliações:', err);
  }
  // Se não houver dados, retorna dados de exemplo padrão
  const sample = getSampleSeedRecords();
  saveConciliacoes(sample);
  return sample;
}

export function saveConciliacoes(records: ConciliacaoRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
  } catch (err) {
    console.error('Erro ao salvar conciliações:', err);
  }
}

export function exportFullBackupJSON(settings: AppSettings, records: ConciliacaoRecord[]): void {
  const backup = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    settings,
    records,
  };
  const jsonStr = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup_conciliacao_cofre_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
