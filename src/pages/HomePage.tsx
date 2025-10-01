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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  PlusCircle,
  UserPlus,
  Pill,
  DollarSign,
  Users,
  Clock,
  ClipboardList,
  History,
  FlaskConical,
  Route,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDataStore } from '@/store/dataStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { RegisterPatientForm } from '@/components/forms/RegisterPatientForm';
import { AddToQueueForm } from '@/components/forms/AddToQueueForm';
import { Skeleton } from '@/components/ui/skeleton';
import type { Patient, Prescription, QueueItem } from '@shared/types';
import { BillingCart } from '@/components/shared/BillingCart';
import { Drawer, DrawerContent } from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { PatientDetailCard } from '@/components/shared/PatientDetailCard';
import { BillRecordsTable } from '@/components/shared/BillRecordsTable';
import { PatientHistoryView } from '@/components/shared/PatientHistoryView';
import { SymptomCheckerDialog } from '@/components/pharmacy/SymptomCheckerDialog';
import { PatientMedicationProfile } from '@/components/shared/PatientMedicationProfile';
import { PatientJourneyView } from '@/components/shared/PatientJourneyView';
import { GlobalSearchHandler } from '@/components/shared/GlobalSearchHandler';
function QueueTable() {
  const queue = useDataStore((state) => state.queue);
  const isLoading = useDataStore((state) => state.isLoading);
  const [viewedItem, setViewedItem] = React.useState<QueueItem | null>(null);
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-2">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-4 w-2/5" />
            </div>
            <Skeleton className="h-8 w-24" />
          </div>
        ))}
      </div>
    );
  }
  if (queue.length === 0) {
    return (
      <EmptyState
        Icon={Clock}
        title="The queue is empty"
        description="Add a patient to the queue to get started."
      />
    );
  }
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Token</TableHead>
            <TableHead>Patient Name</TableHead>
            <TableHead>Urgency</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Assigned Doctor</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {queue.map((item) => (
            <TableRow key={item.id} className="hover:bg-muted/50">
              <TableCell className="font-bold text-lg text-primary">{item.tokenNumber}</TableCell>
              <TableCell className="font-medium">{item.patientName}</TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={cn({
                    'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-300 dark:border-blue-700': item.urgency === 'Routine',
                    'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-300 dark:border-orange-700': item.urgency === 'Urgent',
                    'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-300 dark:border-red-700': item.urgency === 'Emergency',
                  })}
                >
                  {item.urgency}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={cn({
                    'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-300 dark:border-blue-700': item.status === 'Waiting',
                    'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-300 dark:border-orange-700': item.status === 'In Consultation',
                    'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-300 dark:border-green-700': item.status === 'Completed',
                  })}
                >
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell>{item.doctorName || 'Any'}</TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" onClick={() => setViewedItem(item)}>
                  View Details
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Dialog open={!!viewedItem} onOpenChange={(open) => !open && setViewedItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Patient Details</DialogTitle>
            <DialogDescription>A quick summary of the patient's information.</DialogDescription>
          </DialogHeader>
          {viewedItem && <PatientDetailCard patientId={viewedItem.patientId} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
export function HomePage() {
  const patients = useDataStore((state) => state.patients);
  const prescriptions = useDataStore((state) => state.prescriptions);
  const isLoading = useDataStore((state) => state.isLoading);
  const fetchPatientJourney = useDataStore((state) => state.fetchPatientJourney);
  const [isRegisterOpen, setRegisterOpen] = React.useState(false);
  const [isAddToQueueOpen, setAddToQueueOpen] = React.useState(false);
  const [patientForQueue, setPatientForQueue] = React.useState<Patient | null>(null);
  const [selectedPrescription, setSelectedPrescription] = React.useState<Prescription | null>(null);
  const [historyPatient, setHistoryPatient] = React.useState<Patient | null>(null);
  const [journeyPatient, setJourneyPatient] = React.useState<Patient | null>(null);
  const [medProfilePatient, setMedProfilePatient] = React.useState<Patient | null>(null);
  const [isSymptomCheckerOpen, setSymptomCheckerOpen] = React.useState(false);
  const isMobile = useIsMobile();
  const handleAddToQueue = (patient: Patient) => {
    setPatientForQueue(patient);
    setAddToQueueOpen(true);
  };
  const handleViewHistory = (patient: Patient) => {
    setHistoryPatient(patient);
  };
  const handleViewJourney = (patient: Patient) => {
    fetchPatientJourney(patient.id);
    setJourneyPatient(patient);
  };
  const handleViewMedProfile = (patient: Patient) => {
    setMedProfilePatient(patient);
  };
  const handleCreateBillClick = (prescription: Prescription) => {
    setSelectedPrescription(prescription);
  };
  const closeBilling = () => {
    setSelectedPrescription(null);
  };
  const BillingComponent = selectedPrescription ? (
    <BillingCart prescription={selectedPrescription} onClose={closeBilling} />
  ) : null;
  return (
    <div className="space-y-8">
      <GlobalSearchHandler
        onPatientSelect={(patient) => setHistoryPatient(patient)}
      />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Front Desk Console</h1>
          <p className="text-muted-foreground">Manage daily clinic operations from here.</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isRegisterOpen} onOpenChange={setRegisterOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <UserPlus className="mr-2 h-4 w-4" />
                Register Patient
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>New Patient Registration</DialogTitle>
                <DialogDescription>
                  Fill in the details below to register a new patient.
                </DialogDescription>
              </DialogHeader>
              <RegisterPatientForm onSuccess={() => setRegisterOpen(false)} />
            </DialogContent>
          </Dialog>
          <Button onClick={() => { setPatientForQueue(null); setAddToQueueOpen(true); }}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add to Queue
          </Button>
        </div>
      </div>
      <Tabs defaultValue="queue">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="queue">Live Queue</TabsTrigger>
          <TabsTrigger value="patients">Patient Management</TabsTrigger>
          <TabsTrigger value="pharmacy">Pharmacy</TabsTrigger>
          <TabsTrigger value="billing">Billing Records</TabsTrigger>
        </TabsList>
        <TabsContent value="queue" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Today's Queue</CardTitle>
              <CardDescription>Live view of patients waiting for consultation.</CardDescription>
            </CardHeader>
            <CardContent>
              <QueueTable />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="patients" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Patient Records</CardTitle>
              <CardDescription>Search, view, and manage patient information.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <LoadingSpinner />
              ) : patients.length === 0 ? (
                <EmptyState Icon={Users} title="No patients found" description="Register a new patient to see them here." />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>MRN</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patients.map((patient) => (
                      <TableRow key={patient.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{patient.mrn}</TableCell>
                        <TableCell>{patient.name}</TableCell>
                        <TableCell>{patient.phone}</TableCell>
                        <TableCell className="text-right space-x-2">
                           <Button variant="outline" size="sm" onClick={() => handleViewMedProfile(patient)}>
                            <Pill className="mr-1 h-4 w-4" />
                            Meds
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleViewHistory(patient)}>
                            <History className="mr-1 h-4 w-4" />
                            History
                          </Button>
                           <Button variant="outline" size="sm" onClick={() => handleViewJourney(patient)}>
                            <Route className="mr-1 h-4 w-4" />
                            Journey
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleAddToQueue(patient)}>
                            Add to Queue
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="pharmacy" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Pending Prescriptions</CardTitle>
                <CardDescription>Manage prescriptions and generate bills.</CardDescription>
              </div>
              <Button variant="secondary" onClick={() => setSymptomCheckerOpen(true)}>
                <FlaskConical className="mr-2 h-4 w-4" />
                Symptom Checker
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <LoadingSpinner />
              ) : prescriptions.length === 0 ? (
                <EmptyState Icon={ClipboardList} title="No pending prescriptions" description="Completed consultations with prescriptions will appear here." />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {prescriptions.map((presc) => (
                      <TableRow key={presc.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{presc.patientName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700">
                            <Pill className="mr-1.5 h-3 w-3" />
                            {presc.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{presc.items.length}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="default" size="sm" onClick={() => handleCreateBillClick(presc)}>
                            <DollarSign className="mr-2 h-4 w-4" />
                            Create Bill
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="billing" className="mt-6">
            <BillRecordsTable />
        </TabsContent>
      </Tabs>
      <Dialog open={isAddToQueueOpen} onOpenChange={setAddToQueueOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Patient to Queue</DialogTitle>
            <DialogDescription>Select a patient and optionally assign a doctor.</DialogDescription>
          </DialogHeader>
          <AddToQueueForm onSuccess={() => setAddToQueueOpen(false)} patient={patientForQueue} />
        </DialogContent>
      </Dialog>
      <Dialog open={!!historyPatient} onOpenChange={(open) => !open && setHistoryPatient(null)}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Consultation History for {historyPatient?.name}</DialogTitle>
            <DialogDescription>Review of past diagnoses and prescriptions.</DialogDescription>
          </DialogHeader>
          {historyPatient && <PatientHistoryView patientId={historyPatient.id} patientName={historyPatient.name} />}
        </DialogContent>
      </Dialog>
      <Dialog open={!!journeyPatient} onOpenChange={(open) => !open && setJourneyPatient(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Patient Journey for {journeyPatient?.name}</DialogTitle>
            <DialogDescription>A timeline of all interactions at the clinic.</DialogDescription>
          </DialogHeader>
          {journeyPatient && <PatientJourneyView />}
        </DialogContent>
      </Dialog>
      <Dialog open={!!medProfilePatient} onOpenChange={(open) => !open && setMedProfilePatient(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Medication Profile for {medProfilePatient?.name}</DialogTitle>
            <DialogDescription>A complete history of prescribed medications.</DialogDescription>
          </DialogHeader>
          {medProfilePatient && <PatientMedicationProfile patientId={medProfilePatient.id} />}
        </DialogContent>
      </Dialog>
      <SymptomCheckerDialog isOpen={isSymptomCheckerOpen} onClose={() => setSymptomCheckerOpen(false)} />
      {isMobile ? (
        <Drawer open={!!selectedPrescription} onOpenChange={(open) => !open && closeBilling()}>
          <DrawerContent className="h-[90vh]">
            {BillingComponent}
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog open={!!selectedPrescription} onOpenChange={(open) => !open && closeBilling()}>
          <DialogContent className="max-w-2xl p-0 gap-0 h-[80vh] flex flex-col">
            <DialogHeader className="p-6 pb-0">
              <DialogTitle>Create Bill</DialogTitle>
              <DialogDescription>
                Review prescription items and add any additional charges before generating the invoice for {selectedPrescription?.patientName}.
              </DialogDescription>
            </DialogHeader>
            {BillingComponent}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}