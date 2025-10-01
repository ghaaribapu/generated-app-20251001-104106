import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { generateInvoicePDF } from '@/lib/pdfGenerator';
import type { Bill } from '@shared/types';
import { CheckCircle, Download } from 'lucide-react';
interface InvoicePDFProps {
  bill: Bill | null;
  isOpen: boolean;
  onClose: () => void;
}
export function InvoicePDF({ bill, isOpen, onClose }: InvoicePDFProps) {
  if (!bill) return null;
  const handleDownload = () => {
    generateInvoicePDF(bill);
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <CheckCircle className="h-6 w-6 text-green-500 mr-2" />
            Invoice Generated Successfully
          </DialogTitle>
          <DialogDescription>
            The invoice for {bill.patientName} has been created.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-center">
          <p className="text-lg font-semibold">Total Amount: ${bill.totalAmount.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">Invoice ID: {bill.id}</p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}