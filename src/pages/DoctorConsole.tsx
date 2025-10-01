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
import { cn } from '@/lib/utils';
import { Play, Stethoscope, Clock, History } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConsultationForm } from '@/components/forms/ConsultationForm';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PatientHistoryView } from '@/components/shared/PatientHistoryView';
export default function DoctorConsole() {
  const queue = useDataStore((state) => state.queue);
  const isLoading = useDataStore((state) => state.isLoading);
  const updateQueueItemStatus = useDataStore((state) => state.updateQueueItemStatus);
  const [isHistoryOpen, setHistoryOpen] = React.useState(false);
  const currentPatient = queue.find((p) => p.status === 'In Consultation');
  const nextPatient = queue.find((p) => p.status === 'Waiting');
  const handleStartConsultation = (id: string) => {
    updateQueueItemStatus(id, 'In Consultation');
  };
  return (
    <>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display">Doctor's Console</h1>
          <p className="text-muted-foreground">Your focused workspace for patient consultations.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-8">
            {currentPatient ? (
              <Card className="bg-gradient-to-br from-primary/10 to-transparent animate-fade-in">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-2xl">In Consultation: {currentPatient.patientName}</CardTitle>
                      <CardDescription>Token #{currentPatient.tokenNumber}. Please fill out the form below.</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setHistoryOpen(true)}>
                      <History className="mr-2 h-4 w-4" />
                      View History
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ConsultationForm patient={currentPatient} />
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>No Active Consultation</CardTitle>
                </CardHeader>
                <CardContent className="text-center py-12">
                  <Stethoscope className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">
                    {nextPatient ? 'Start with the next patient in the queue.' : 'The queue is empty.'}
                  </p>
                </CardContent>
              </Card>
            )}
            {nextPatient && !currentPatient && (
              <Card className="animate-fade-in">
                <CardHeader>
                  <CardTitle>Next Patient</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{nextPatient.patientName}</p>
                      <p className="text-muted-foreground">Token #{nextPatient.tokenNumber}</p>
                    </div>
                    <Button variant="default" size="lg" onClick={() => handleStartConsultation(nextPatient.id)}>
                      <Play className="mr-2 h-5 w-5" />
                      Start Consultation
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Live Queue</CardTitle>
              <CardDescription>Patients waiting for consultation.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-48">
                  <LoadingSpinner />
                </div>
              ) : queue.length === 0 ? (
                <EmptyState Icon={Clock} title="Queue is empty" description="No patients are currently waiting." />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Token</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {queue.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.tokenNumber}</TableCell>
                        <TableCell>{item.patientName}</TableCell>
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
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      {currentPatient && (
        <Dialog open={isHistoryOpen} onOpenChange={setHistoryOpen}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Consultation History for {currentPatient.patientName}</DialogTitle>
              <DialogDescription>Review of past diagnoses and prescriptions.</DialogDescription>
            </DialogHeader>
            <PatientHistoryView patientId={currentPatient.patientId} patientName={currentPatient.patientName} />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}