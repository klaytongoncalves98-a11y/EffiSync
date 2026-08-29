import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AppSettings, AuditSummary, CalculatedConciliacao } from '../types';
import { formatBRL, formatDateBR } from './formatters';

/**
 * Exporta os lançamentos em formato Excel (.xlsx) com formatação rica
 */
export function exportToExcel(
  records: CalculatedConciliacao[],
  summary: AuditSummary,
  settings: AppSettings,
  fileNamePrefix: string = 'Conciliacao_Auditoria_Cofre'
) {
  // Prepara linhas da tabela
  const rows = records.map((item) => ({
    'Ordem': item.linha_index,
    'Data': formatDateBR(item.data),
    'Histórico / Descrição': item.historico || '',
    'Turno': item.turno || 'Geral',
    'Sangrias (R$)': item.sangrias,
    'Depósitos (R$)': item.depositos,
    'Dif. Dia (R$)': item.diferenca_dia,
    'Saldo Acumulado (R$)': item.saldo_resultado,
    'Status': item.status === 'conciliado' ? '100% Conciliado' : item.status === 'pendente' ? 'Pendente' : 'Compensação',
    'Observações': item.observacoes || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Adiciona linha de totais
  XLSX.utils.sheet_add_aoa(
    worksheet,
    [
      [],
      ['TOTAIS / AUDITORIA', '', '', '', summary.total_sangrias, summary.total_depositos, summary.diferenca_liquida, summary.saldo_acumulado_atual, summary.status_geral === 'zerado' ? 'ZERADO (OK)' : 'PENDÊNCIA'],
      [],
      ['Saldo Inicial Anterior:', summary.saldo_inicial_anterior],
      ['Total de Sangrias:', summary.total_sangrias],
      ['Total de Depósitos:', summary.total_depositos],
      ['Diferença Líquida:', summary.diferenca_liquida],
      ['Saldo Final Acumulado:', summary.saldo_acumulado_atual],
      ['Taxa de Cobertura/Depósito:', `${summary.taxa_conciliacao}%`],
      ['Empresa / Loja:', `${settings.empresa_nome} - ${settings.unidade_loja}`],
      ['Cofre:', settings.cofre_identificador],
      ['Data de Emissão:', new Date().toLocaleString('pt-BR')],
    ],
    { origin: -1 }
  );

  // Ajusta largura de colunas
  worksheet['!cols'] = [
    { wch: 8 },  // Ordem
    { wch: 12 }, // Data
    { wch: 30 }, // Histórico
    { wch: 12 }, // Turno
    { wch: 16 }, // Sangrias
    { wch: 16 }, // Depósitos
    { wch: 16 }, // Dif Dia
    { wch: 20 }, // Saldo Acumulado
    { wch: 18 }, // Status
    { wch: 25 }, // Observações
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Conciliação Diária');

  const today = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileNamePrefix}_${today}.xlsx`);
}

/**
 * Exporta para arquivo CSV formatado com separador ponto e vírgula e BOM UTF-8
 */
export function exportToCSV(
  records: CalculatedConciliacao[],
  summary: AuditSummary,
  settings: AppSettings,
  fileNamePrefix: string = 'Conciliacao_Cofre'
) {
  const headers = [
    'Item',
    'Data',
    'Historico',
    'Turno',
    'Sangrias_R$',
    'Depositos_R$',
    'Diferenca_Dia_R$',
    'Saldo_Acumulado_R$',
    'Status',
    'Observacoes'
  ];

  const rows = records.map((item) => [
    item.linha_index,
    formatDateBR(item.data),
    `"${(item.historico || '').replace(/"/g, '""')}"`,
    `"${item.turno || 'Geral'}"`,
    item.sangrias.toFixed(2).replace('.', ','),
    item.depositos.toFixed(2).replace('.', ','),
    item.diferenca_dia.toFixed(2).replace('.', ','),
    item.saldo_resultado.toFixed(2).replace('.', ','),
    item.status,
    `"${(item.observacoes || '').replace(/"/g, '""')}"`
  ]);

  // Linhas de resumo no final
  const summaryRows = [
    [],
    ['--- RESUMO CONCILIACAO AUDITORIA ---'],
    ['Saldo_Inicial_Anterior', summary.saldo_inicial_anterior.toFixed(2).replace('.', ',')],
    ['Total_Sangrias', summary.total_sangrias.toFixed(2).replace('.', ',')],
    ['Total_Depositos', summary.total_depositos.toFixed(2).replace('.', ',')],
    ['Diferenca_Liquida', summary.diferenca_liquida.toFixed(2).replace('.', ',')],
    ['Saldo_Acumulado_Final', summary.saldo_acumulado_atual.toFixed(2).replace('.', ',')],
    ['Taxa_Conciliacao_Percent', `${summary.taxa_conciliacao}%`],
    ['Empresa', `"${settings.empresa_nome}"`],
    ['Unidade', `"${settings.unidade_loja}"`],
    ['Cofre', `"${settings.cofre_identificador}"`],
    ['Gerado_Em', `"${new Date().toLocaleString('pt-BR')}"`],
  ];

  const csvContent = '\uFEFF' + [
    headers.join(';'),
    ...rows.map(r => r.join(';')),
    ...summaryRows.map(r => r.join(';'))
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const today = new Date().toISOString().slice(0, 10);
  link.setAttribute('download', `${fileNamePrefix}_${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exporta Relatório Oficial de Auditoria em PDF
 */
export function exportToPDF(
  records: CalculatedConciliacao[],
  summary: AuditSummary,
  settings: AppSettings,
  filtrosInfo?: string
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Cabeçalho Principal
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('RELATÓRIO DE CONCILIAÇÃO E AUDITORIA DE COFRE', 14, 12);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // slate-400
  const subHeader = `${settings.empresa_nome || 'Empresa'} | Unidade: ${settings.unidade_loja || 'Matriz'} | Cofre: ${settings.cofre_identificador || 'Principal'}`;
  doc.text(subHeader, 14, 18);
  doc.text(`Emissão: ${new Date().toLocaleString('pt-BR')} ${filtrosInfo ? `| Filtro: ${filtrosInfo}` : ''}`, 14, 23);

  // Cards de Resumo Executivo
  let currentY = 34;

  doc.setFillColor(248, 250, 252); // slate-50
  doc.roundedRect(14, currentY, pageWidth - 28, 26, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, pageWidth - 28, 26, 2, 2, 'S');

  // Valores dos KPIs no PDF
  const cardWidth = (pageWidth - 28) / 4;

  // 1. Saldo Inicial
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('SALDO INICIAL', 18, currentY + 7);
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10.5);
  doc.text(formatBRL(summary.saldo_inicial_anterior), 18, currentY + 16);

  // 2. Total Sangrias
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.5);
  doc.text('TOTAL SANGRIAS', 18 + cardWidth, currentY + 7);
  doc.setTextColor(2, 132, 199); // sky-600
  doc.setFontSize(10.5);
  doc.text(formatBRL(summary.total_sangrias), 18 + cardWidth, currentY + 16);

  // 3. Total Depósitos
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.5);
  doc.text('TOTAL DEPÓSITOS', 18 + cardWidth * 2, currentY + 7);
  doc.setTextColor(16, 185, 129); // emerald-600
  doc.setFontSize(10.5);
  doc.text(formatBRL(summary.total_depositos), 18 + cardWidth * 2, currentY + 16);

  // 4. Saldo Acumulado Atual / Pendência
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.5);
  doc.text('SALDO FINAL / PENDÊNCIA', 18 + cardWidth * 3, currentY + 7);
  if (summary.saldo_acumulado_atual < -0.005) {
    doc.setTextColor(220, 38, 38); // red-600 (pendente / a menor)
  } else if (summary.saldo_acumulado_atual > 0.005) {
    doc.setTextColor(147, 51, 234); // purple-600 (compensação)
  } else {
    doc.setTextColor(5, 150, 105); // emerald-600 (zerado)
  }
  doc.setFontSize(10.5);
  doc.text(formatBRL(summary.saldo_acumulado_atual), 18 + cardWidth * 3, currentY + 16);

  // Status badge textual
  doc.setFontSize(7);
  const statusTxt = summary.saldo_acumulado_atual < -0.005 
    ? '⚠️ Pendente de depósito' 
    : (summary.saldo_acumulado_atual > 0.005 ? 'ℹ️ Depósito a maior' : '✅ 100% Conciliado');
  doc.text(statusTxt, 18 + cardWidth * 3, currentY + 22);

  currentY += 32;

  // Tabela com os Lançamentos
  const tableData = records.map((item) => [
    item.linha_index.toString(),
    formatDateBR(item.data),
    item.historico || '-',
    formatBRL(item.sangrias),
    formatBRL(item.depositos),
    formatBRL(item.diferenca_dia),
    formatBRL(item.saldo_resultado),
    item.status === 'conciliado' ? 'Conciliado' : item.status === 'pendente' ? 'Pendente' : 'Compensado',
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['#', 'Data', 'Histórico', 'Sangrias', 'Depósitos', 'Dif. Dia', 'Saldo Acum.', 'Status']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [30, 41, 59], // slate-800
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 48 },
      3: { cellWidth: 24, halign: 'right' },
      4: { cellWidth: 24, halign: 'right' },
      5: { cellWidth: 24, halign: 'right' },
      6: { cellWidth: 26, halign: 'right', fontStyle: 'bold' },
      7: { cellWidth: 18, halign: 'center' },
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 2.2,
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didParseCell: (data) => {
      // Destaque de cores nas colunas de valores
      if (data.section === 'body') {
        const rawItem = records[data.row.index];
        if (data.column.index === 5) {
          // Dif. Dia
          if (rawItem && rawItem.diferenca_dia > 0.005) {
            data.cell.styles.textColor = [194, 65, 12]; // orange-700
            data.cell.styles.fontStyle = 'bold';
          } else if (rawItem && rawItem.diferenca_dia < -0.005) {
            data.cell.styles.textColor = [30, 64, 175]; // blue-800
          } else {
            data.cell.styles.textColor = [5, 150, 105]; // emerald-600
          }
        }
        if (data.column.index === 7) {
          // Status
          if (rawItem && rawItem.status === 'pendente') {
            data.cell.styles.textColor = [185, 28, 28];
          } else if (rawItem && rawItem.status === 'conciliado') {
            data.cell.styles.textColor = [4, 120, 87];
          }
        }
      }
    },
  });

  // Linhas de Assinatura no Rodapé da última página
  // @ts-ignore
  const finalY = (doc as any).lastAutoTable?.finalY || 200;
  let signatureY = finalY + 22;

  if (signatureY > 260) {
    doc.addPage();
    signatureY = 40;
  }

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);

  // Assinatura do Auditor
  doc.line(20, signatureY, 85, signatureY);
  doc.text('Auditoria Financeira / Fiscal', 25, signatureY + 5);
  doc.text(settings.responsavel_auditoria || 'Responsável Auditoria', 25, signatureY + 9);

  // Assinatura do Gerente/Operador
  doc.line(pageWidth - 85, signatureY, pageWidth - 20, signatureY);
  doc.text('Gerência / Operador de Caixa', pageWidth - 80, signatureY + 5);
  doc.text(`${settings.unidade_loja || 'Loja Operacional'}`, pageWidth - 80, signatureY + 9);

  const today = new Date().toISOString().slice(0, 10);
  doc.save(`Relatorio_Auditoria_Cofre_${today}.pdf`);
}
