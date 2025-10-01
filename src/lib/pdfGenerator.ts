import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Bill, QueueItem } from '@shared/types';
import { formatTime12Hour } from './utils';
import { format as formatDate } from 'date-fns';
export const generateInvoicePDF = (bill: Bill) => {
  const doc = new jsPDF();
  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;
  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(40, 58, 90); // Dark blue
  doc.text('INVOICE', pageWidth - 20, 25, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Invoice ID: ${bill.id.substring(0, 8)}`, pageWidth - 20, 32, { align: 'right' });
  doc.text(`Date: ${new Date(bill.date).toLocaleDateString()}`, pageWidth - 20, 37, { align: 'right' });
  // Pharmacy Details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(40, 58, 90);
  doc.text('HealthCare Medicare', 20, 25);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Palpora, sonwar bagh, srinagar, 190001', 20, 32);
  doc.text('+91 7006001515', 20, 37);
  // Bill To
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 20, 50);
  doc.setFont('helvetica', 'normal');
  doc.text(bill.patientName, 20, 57);
  doc.text(`Patient MRN: ${bill.patientMrn || 'N/A'}`, 20, 62);
  // Table
  const tableColumn = ["#", "Item Description", "Qty", "Unit Price", "Total"];
  const tableRows: any[][] = bill.items.map((item, index) => [
    index + 1,
    item.name,
    item.quantity,
    `${item.price.toFixed(2)}`,
    `${(item.quantity * item.price).toFixed(2)}`,
  ]);
  autoTable(doc, {
    startY: 75,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74], textColor: 255 }, // Green
    styles: { font: 'helvetica', fontSize: 10 },
    columnStyles: {
      0: { halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'right' },
      4: { halign: 'right' },
    },
  });
  // Totals Section
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  const subtotal = bill.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = bill.discountPercentage ? (subtotal * bill.discountPercentage) / 100 : 0;
  doc.setFontSize(10);
  doc.text('Subtotal:', pageWidth - 60, finalY);
  doc.text(`${subtotal.toFixed(2)}`, pageWidth - 20, finalY, { align: 'right' });
  if (bill.discountPercentage && bill.discountPercentage > 0) {
    doc.text(`Discount (${bill.discountPercentage}%):`, pageWidth - 60, finalY + 7);
    doc.text(`-${discountAmount.toFixed(2)}`, pageWidth - 20, finalY + 7, { align: 'right' });
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Total Amount:', pageWidth - 60, finalY + 14);
  doc.text(`${bill.totalAmount.toFixed(2)}`, pageWidth - 20, finalY + 14, { align: 'right' });
  // Footer
  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text('Thank you for choosing EternaCare Pro.', 20, pageHeight - 15);
  doc.text('Built with ���️ at Cloudflare', pageWidth - 20, pageHeight - 15, { align: 'right' });
  const patientNameFormatted = bill.patientName.replace(/\s+/g, '-');
  const timestamp = formatDate(new Date(), 'yyyy-MM-dd-HH-mm-ss');
  const filename = `Invoice-${patientNameFormatted}-${bill.patientMrn}-${timestamp}.pdf`;
  doc.save(filename);
};
export const generateQueueTokenPDF = (queueItem: QueueItem) => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: [80, 100],
  });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(40, 58, 90);
  doc.text('EternaCare Pro', 40, 15, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text('Your Queue Token', 40, 22, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.setDrawColor(224, 224, 224); // Light gray line
  doc.line(10, 25, 70, 25);
  doc.setFontSize(36);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(22, 163, 74); // Green
  doc.text(`${queueItem.tokenNumber}`, 40, 45, { align: 'center' });
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(40, 58, 90);
  doc.text(queueItem.patientName, 40, 55, { align: 'center' });
  doc.line(10, 65, 70, 65);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Estimated Wait Time:', 40, 75, { align: 'center' });
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(40, 58, 90);
  doc.text(`${queueItem.estimatedWaitTime} minutes`, 40, 82, { align: 'center' });
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text(`Checked in: ${formatTime12Hour(queueItem.checkInTime)}`, 40, 95, { align: 'center' });
  doc.save(`Token-${queueItem.tokenNumber}-${queueItem.patientName}.pdf`);
};