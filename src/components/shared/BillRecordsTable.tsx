import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, FileText, CheckCircle } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { cn } from '@/lib/utils';
import { InvoicePDF } from './InvoicePDF';
import type { Bill } from '@shared/types';
export function BillRecordsTable() {
  const bills = useDataStore((state) => state.bills);
  const isLoading = useDataStore((state) => state.isLoading);
  const updateBillStatus = useDataStore((state) => state.updateBillStatus);
  const [viewedBill, setViewedBill] = React.useState<Bill | null>(null);
  const handleMarkAsPaid = (billId: string) => {
    updateBillStatus(billId, 'Paid');
  };
  if (isLoading && bills.length === 0) {
    return <LoadingSpinner />;
  }
  if (bills.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Billing Records</CardTitle>
          <CardDescription>View and manage all patient invoices.</CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            Icon={FileText}
            title="No bills found"
            description="Invoices generated from the pharmacy tab will appear here."
          />
        </CardContent>
      </Card>
    );
  }
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Billing Records</CardTitle>
          <CardDescription>View and manage all patient invoices.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...bills].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((bill) => (
                <TableRow key={bill.id}>
                  <TableCell>{new Date(bill.date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">{bill.patientName}</TableCell>
                  <TableCell>${bill.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn({
                        'text-red-600 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-900/20 dark:border-red-700': bill.status === 'Unpaid',
                        'text-green-600 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-900/20 dark:border-green-700': bill.status === 'Paid',
                      })}
                    >
                      {bill.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setViewedBill(bill)}>
                          <FileText className="mr-2 h-4 w-4" />
                          View Invoice
                        </DropdownMenuItem>
                        {bill.status === 'Unpaid' && (
                          <DropdownMenuItem onClick={() => handleMarkAsPaid(bill.id)}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Mark as Paid
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <InvoicePDF bill={viewedBill} isOpen={!!viewedBill} onClose={() => setViewedBill(null)} />
    </>
  );
}