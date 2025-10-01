import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDataStore } from '@/store/dataStore';
import type { Bill, BillItem, Prescription } from '@shared/types';
import { PlusCircle, Trash2, AlertTriangle, Percent } from 'lucide-react';
import { toast } from 'sonner';
import { InvoicePDF } from './InvoicePDF';
import { cn } from '@/lib/utils';
import { Label } from '../ui/label';
import { checkInteractions } from '@/lib/pharmacyUtils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
interface BillingCartProps {
  prescription: Prescription;
  onClose: () => void;
}
type CartItem = Omit<BillItem, 'id' | 'billId'> & { notInStock?: boolean; inventoryId?: string };
export function BillingCart({ prescription, onClose }: BillingCartProps) {
  const [items, setItems] = React.useState<CartItem[]>([]);
  const [customItemName, setCustomItemName] = React.useState('');
  const [customItemPrice, setCustomItemPrice] = React.useState('');
  const [discount, setDiscount] = React.useState(0);
  const [interactions, setInteractions] = React.useState<string[]>([]);
  const createBill = useDataStore((state) => state.createBill);
  const inventory = useDataStore((state) => state.inventory);
  const patients = useDataStore((state) => state.patients);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [generatedBill, setGeneratedBill] = React.useState<Bill | null>(null);
  const inventoryMap = React.useMemo(() => new Map(inventory.map(i => [i.name, i])), [inventory]);
  React.useEffect(() => {
    const prescriptionItems = prescription.items.map(item => {
      const inventoryItem = inventoryMap.get(item.name);
      return {
        name: item.name,
        quantity: item.quantity,
        price: inventoryItem?.price ?? 0,
        inventoryId: inventoryItem?.id,
        notInStock: !inventoryItem,
      };
    });
    const initialItems = [...prescriptionItems, { name: 'Consultation Fee', quantity: 1, price: 250 }];
    setItems(initialItems);
  }, [prescription, inventoryMap]);
  React.useEffect(() => {
    const medNames = items.map(item => item.name);
    const interactionWarnings = checkInteractions(medNames);
    setInteractions(interactionWarnings);
  }, [items]);
  const handleAddCustomItem = () => {
    if (customItemName && customItemPrice) {
      setItems([...items, { name: customItemName, quantity: 1, price: parseFloat(customItemPrice) }]);
      setCustomItemName('');
      setCustomItemPrice('');
    }
  };
  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };
  const subTotal = React.useMemo(() => {
    return items.reduce((total, item) => total + item.quantity * item.price, 0);
  }, [items]);
  const discountAmount = (subTotal * discount) / 100;
  const totalAmount = subTotal - discountAmount;
  const handleGenerateInvoice = async () => {
    setIsSubmitting(true);
    const patient = patients.find(p => p.id === prescription.patientId);
    const billData = {
      patientId: prescription.patientId,
      patientName: prescription.patientName,
      patientMrn: patient?.mrn,
      items: items.map(({ notInStock, ...item }) => item), // remove temporary flag
      totalAmount: totalAmount,
      status: 'Unpaid' as const,
      prescriptionId: prescription.id,
      discountPercentage: discount,
    };
    const result = await createBill(billData);
    if (result) {
      setGeneratedBill(result);
      onClose(); // Close the cart dialog
    } else {
      toast.error('Failed to generate invoice.');
    }
    setIsSubmitting(false);
  };
  return (
    <>
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto p-6">
          {interactions.length > 0 && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Potential Drug Interaction!</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-5">
                  {interactions.map((warning, i) => <li key={i}>{warning}</li>)}
                </ul>
              </AlertDescription>
            </Alert>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="w-[80px]">Qty</TableHead>
                <TableHead className="w-[100px] text-right">Price</TableHead>
                <TableHead className="w-[100px] text-right">Total</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">
                    <div className="flex items-center">
                      {item.name}
                      {item.notInStock && (
                        <span title="Item not found in inventory">
                          <AlertTriangle className="h-4 w-4 text-destructive ml-2" />
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell className={cn("text-right", item.notInStock && "text-destructive")}>
                    ${item.price.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right font-semibold">${(item.quantity * item.price).toFixed(2)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Separator className="my-4" />
          <div className="space-y-2">
            <h4 className="font-semibold">Add Custom Item</h4>
            <div className="flex gap-2">
              <Input placeholder="Item Name" value={customItemName} onChange={(e) => setCustomItemName(e.target.value)} />
              <Input type="number" placeholder="Price" value={customItemPrice} onChange={(e) => setCustomItemPrice(e.target.value)} className="w-24" />
              <Button onClick={handleAddCustomItem} size="icon" variant="outline">
                <PlusCircle className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <Separator />
        <div className="p-6 bg-muted/50">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between items-center">
              <span>Subtotal</span>
              <span>${subTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <Label htmlFor="discount" className="flex items-center">Discount (%)</Label>
              <div className="relative w-24">
                <Input
                  id="discount"
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="pl-7"
                />
                <Percent className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
            </div>
            {discount > 0 && (
              <div className="flex justify-between items-center text-sm text-muted-foreground">
                <span>Discount Amount</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
          </div>
          <Separator className="mb-4" />
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold font-display">${totalAmount.toFixed(2)}</span>
          </div>
          <Button size="lg" className="w-full" onClick={handleGenerateInvoice} disabled={isSubmitting}>
            {isSubmitting ? 'Generating...' : 'Generate Invoice & Mark as Unpaid'}
          </Button>
        </div>
      </div>
      <InvoicePDF bill={generatedBill} isOpen={!!generatedBill} onClose={() => setGeneratedBill(null)} />
    </>
  );
}