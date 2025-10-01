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
import { PlusCircle, Pencil } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { DoctorForm } from '@/components/forms/DoctorForm';
import type { Doctor } from '@shared/types';
export default function SettingsPage() {
  const doctors = useDataStore((state) => state.doctors);
  const isLoading = useDataStore((state) => state.isLoading);
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [selectedDoctor, setSelectedDoctor] = React.useState<Doctor | undefined>(undefined);
  const handleEdit = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setFormOpen(true);
  };
  const handleAddNew = () => {
    setSelectedDoctor(undefined);
    setFormOpen(true);
  };
  const closeForm = () => {
    setFormOpen(false);
    setSelectedDoctor(undefined);
  };
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Settings</h1>
          <p className="text-muted-foreground">Manage clinic settings and staff.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Doctor Management</CardTitle>
              <CardDescription>Add, edit, and manage doctor profiles and availability.</CardDescription>
            </div>
            <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleAddNew}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Doctor
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                  <DialogTitle>{selectedDoctor ? 'Edit Doctor' : 'Add New Doctor'}</DialogTitle>
                  <DialogDescription>
                    {selectedDoctor ? 'Update the details for this doctor.' : 'Fill in the details to add a new doctor.'}
                  </DialogDescription>
                </DialogHeader>
                <DoctorForm initialData={selectedDoctor} onSuccess={closeForm} />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && doctors.length === 0 ? (
            <div className="flex justify-center items-center h-64">
              <LoadingSpinner size={48} />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Qualifications</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {doctors.map((doctor) => (
                  <TableRow key={doctor.id}>
                    <TableCell className="font-medium">{doctor.name}</TableCell>
                    <TableCell>{doctor.qualifications}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(doctor)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}