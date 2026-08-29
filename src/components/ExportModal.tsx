import React, { useRef } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  FileText, 
  FileCode, 
  Printer, 
  Download, 
  Upload, 
  Database,
  CheckCircle2
} from 'lucide-react';
import { AppSettings, AuditSummary, CalculatedConciliacao, ConciliacaoRecord } from '../types';
import { exportToCSV, exportToExcel, exportToPDF } from '../utils/exportUtils';
import { exportFullBackupJSON } from '../services/storageService';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: CalculatedConciliacao[];
  rawRecords: ConciliacaoRecord[];
  summary: AuditSummary;
  settings: AppSettings;
  onRestoreBackup: (settings: AppSettings, records: ConciliacaoRecord[]) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  records,
  rawRecords,
  summary,
  settings,
  onRestoreBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExportExcel = () => {
    exportToExcel(records, summary, settings);
    onClose();
  };

  const handleExportPDF = () => {
    exportToPDF(records, summary, settings);
    onClose();
  };

  const handleExportCSV = () => {
    exportToCSV(records, summary, settings);
    onClose();
  };

  const handleExportBackup = () => {
    exportFullBackupJSON(settings, rawRecords);
    onClose();
  };

  const handlePrint = () => {
    window.print();
    onClose();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed && parsed.records && Array.isArray(parsed.records)) {
          onRestoreBackup(parsed.settings || settings, parsed.records);
          alert('Backup restaurado com sucesso!');
          onClose();
        } else {
          alert('Arquivo de backup inválido.');
        }
      } catch (err) {
        alert('Erro ao ler arquivo JSON de backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Exportação de Relatórios e Auditoria
              </h3>
              <p className="text-xs text-slate-400">
                Gere arquivos para compliance, auditoria interna e contabilidade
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

        {/* Opções de Exportação */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          
          {/* EXCEL */}
          <div 
            onClick={handleExportExcel}
            className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-xl p-4 cursor-pointer transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Planilha Excel (.xlsx)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Planilha formatada com cálculos, colunas e totais
                </p>
              </div>
            </div>
            <button className="mt-3 text-xs font-semibold text-emerald-400 flex items-center gap-1 group-hover:underline">
              Baixar Excel ➔
            </button>
          </div>

          {/* PDF OFICIAL */}
          <div 
            onClick={handleExportPDF}
            className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-rose-500/50 rounded-xl p-4 cursor-pointer transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-rose-950 border border-rose-500/40 text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-rose-300 transition-colors">
                  Relatório Oficial em PDF
                </h4>
                <p className="text-[11px] text-slate-400">
                  Documento formal com KPIs, tabela e campo de assinaturas
                </p>
              </div>
            </div>
            <button className="mt-3 text-xs font-semibold text-rose-400 flex items-center gap-1 group-hover:underline">
              Gerar PDF ➔
            </button>
          </div>

          {/* CSV */}
          <div 
            onClick={handleExportCSV}
            className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-sky-500/50 rounded-xl p-4 cursor-pointer transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-sky-950 border border-sky-500/40 text-sky-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FileCode className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors">
                  Arquivo CSV (UTF-8)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Separador ponto e vírgula para ERPs e BI
                </p>
              </div>
            </div>
            <button className="mt-3 text-xs font-semibold text-sky-400 flex items-center gap-1 group-hover:underline">
              Baixar CSV ➔
            </button>
          </div>

          {/* IMPRIMIR */}
          <div 
            onClick={handlePrint}
            className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 rounded-xl p-4 cursor-pointer transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-600 text-slate-300 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-slate-200 transition-colors">
                  Imprimir / Cupom
                </h4>
                <p className="text-[11px] text-slate-400">
                  Layout limpo para impressão direta ou salvar como PDF
                </p>
              </div>
            </div>
            <button className="mt-3 text-xs font-semibold text-slate-300 flex items-center gap-1 group-hover:underline">
              Imprimir ➔
            </button>
          </div>
        </div>

        {/* Seção de Backup e Restauração de Dados */}
        <div className="pt-4 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Snapshot Completo de Backup:</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleExportBackup}
                className="px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                Baixar Backup (.json)
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                Restaurar Backup
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileImport}
                accept=".json"
                className="hidden"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
