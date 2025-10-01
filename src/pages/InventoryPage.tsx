import * as React from 'react';
import { Button } from '@/components/ui/button';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, AlertTriangle, Pencil } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { InventoryItemForm } from '@/components/forms/InventoryItemForm';
import type { InventoryItem } from '@shared/types';
import { cn } from '@/lib/utils';
export default function InventoryPage() {
  const inventory = useDataStore((state) => state.inventory);
  const isLoading = useDataStore((state) => state.isLoading);
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<InventoryItem | undefined>(undefined);
  const handleEdit = (item: InventoryItem) => {
    setSelectedItem(item);
    setFormOpen(true);
  };
  const handleAddNew = () => {
    setSelectedItem(undefined);
    setFormOpen(true);
  };
  const closeForm = () => {
    setFormOpen(false);
    setSelectedItem(undefined);
  };
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Inventory Management</h1>
          <p className="text-muted-foreground">Track and manage your pharmacy stock.</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddNew}>
              <PlusCircle className="mr-2 h-4 w-4" />
              New Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
              <DialogDescription>
                {selectedItem ? 'Update the details for this inventory item.' : 'Fill in the details to add a new item to the inventory.'}
              </DialogDescription>
            </DialogHeader>
            <InventoryItemForm initialData={selectedItem} onSuccess={closeForm} />
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Inventory List</CardTitle>
          <CardDescription>All medication and supplies available in the pharmacy.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && inventory.length === 0 ? (
            <div className="flex justify-center items-center h-64">
              <LoadingSpinner size={48} />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventory.map((item) => {
                  const isLowStock = item.quantity <= item.lowStockThreshold;
                  return (
                    <TableRow key={item.id} className={cn(isLowStock && 'bg-destructive/10 hover:bg-destructive/20')}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="text-muted-foreground">{item.location || 'N/A'}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>${item.price.toFixed(2)}</TableCell>
                      <TableCell>
                        {isLowStock ? (
                          <Badge variant="destructive">
                            <AlertTriangle className="mr-1.5 h-3 w-3" />
                            Low Stock
                          </Badge>
                        ) : (
                          <Badge variant="outline">In Stock</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}