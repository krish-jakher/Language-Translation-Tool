import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import type { TranslationRecord } from '../services/history';
import { getLanguageName } from '../services/translation';

/**
 * Compiles and triggers immediate browser download of translation logs history PDF.
 */
export const exportHistoryToPDF = (records: TranslationRecord[], userName: string) => {
  const doc = new jsPDF() as any;

  // Document Styling & Fonts
  doc.setFont('helvetica', 'normal');

  // Title Banner
  doc.setFillColor(15, 12, 41); // Deep navy brand color
  doc.rect(0, 0, 210, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('TranslaSaaS', 14, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('PREMIUM TRANSLATION REPORT', 150, 20);

  // Metadata Section
  doc.setTextColor(51, 65, 85); // Slate color
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Report Details:', 14, 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`User Profile: ${userName}`, 14, 46);
  doc.text(`Timestamp: ${new Date().toLocaleString()}`, 14, 51);
  doc.text(`Total Records: ${records.length}`, 14, 56);
  doc.text(`Starred Favorites: ${records.filter(r => r.isFavorite).length}`, 14, 61);

  // Table Setup
  const tableHeaders = [['Date', 'From', 'To', 'Input Text', 'Translated Text']];
  const tableRows = records.map((rec) => [
    new Date(rec.timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    getLanguageName(rec.sourceLang),
    getLanguageName(rec.targetLang),
    rec.inputText,
    rec.translatedText,
  ]);

  // Generate AutoTable
  doc.autoTable({
    startY: 68,
    head: tableHeaders,
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [109, 40, 217], // Brand violet-600
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
      halign: 'left',
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59], // slate-800
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // slate-50 background alternate
    },
    columnStyles: {
      0: { cellWidth: 32 }, // Date column
      1: { cellWidth: 20 }, // Source
      2: { cellWidth: 20 }, // Target
      3: { cellWidth: 64 }, // Input Text
      4: { cellWidth: 64 }, // Translated Text
    },
  });

  // Footer page stamping (Triggered by autoTable hook or added simple fallback)
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(
      `Page ${i} of ${totalPages}  |  Generated automatically via TranslaSaaS Analytics Hub.`,
      14,
      doc.internal.pageSize.height - 10
    );
  }

  // Trigger Immediate File Save Dialog
  doc.save(`TranslaSaaS_Report_${Date.now()}.pdf`);
};
