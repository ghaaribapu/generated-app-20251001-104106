import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useDataStore } from '@/store/dataStore';
import type { Patient, Doctor, QueueItem } from '@shared/types';
import { toast } from 'sonner';
import { generateQueueTokenPDF } from '@/lib/pdfGenerator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
interface AddToQueueFormProps {
  onSuccess?: () => void;
  patient?: Patient | null;
}
export function AddToQueueForm({ onSuccess, patient: preselectedPatient = null }: AddToQueueFormProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedPatient, setSelectedPatient] = React.useState<Patient | null>(preselectedPatient);
  const [selectedDoctorId, setSelectedDoctorId] = React.useState<string>('none');
  const [urgency, setUrgency] = React.useState<QueueItem['urgency']>('Routine');
  const [isLoading, setIsLoading] = React.useState(false);
  const patients = useDataStore((state) => state.patients);
  const doctors = useDataStore((state) => state.doctors);
  const addQueueItem = useDataStore((state) => state.addQueueItem);
  React.useEffect(() => {
    setSelectedPatient(preselectedPatient);
  }, [preselectedPatient]);
  const handleSubmit = async () => {
    if (!selectedPatient) {
      toast.error('Please select a patient.');
      return;
    }
    setIsLoading(true);
    const isDoctorAssigned = selectedDoctorId && selectedDoctorId !== 'none';
    const selectedDoctor = isDoctorAssigned ? doctors.find(d => d.id === selectedDoctorId) : undefined;
    const newQueueItem = await addQueueItem({
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      status: 'Waiting',
      doctorId: selectedDoctor?.id,
      doctorName: selectedDoctor?.name,
      urgency: urgency,
    });
    if (newQueueItem) {
      generateQueueTokenPDF(newQueueItem);
    }
    setIsLoading(false);
    setSelectedPatient(null);
    setSelectedDoctorId('none');
    setUrgency('Routine');
    onSuccess?.();
  };
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Patient</Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
              disabled={!!preselectedPatient}
            >
              {selectedPatient
                ? `${selectedPatient.name} (${selectedPatient.mrn})`
                : 'Select patient...'}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
            <Command>
              <CommandInput placeholder="Search patient by name or MRN..." />
              <CommandList>
                <CommandEmpty>No patient found.</CommandEmpty>
                <CommandGroup>
                  {patients.map((patient) => (
                    <CommandItem
                      key={patient.id}
                      value={`${patient.name} ${patient.mrn}`}
                      onSelect={() => {
                        setSelectedPatient(patient);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          selectedPatient?.id === patient.id ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                      {patient.name} ({patient.mrn})
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
      <div className="space-y-2">
        <Label>Urgency Level</Label>
        <Select onValueChange={(value: QueueItem['urgency']) => setUrgency(value)} value={urgency}>
          <SelectTrigger>
            <SelectValue placeholder="Set urgency level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Routine">Routine</SelectItem>
            <SelectItem value="Urgent">Urgent</SelectItem>
            <SelectItem value="Emergency">Emergency</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Assign Doctor (Optional)</Label>
        <Select onValueChange={setSelectedDoctorId} value={selectedDoctorId}>
          <SelectTrigger>
            <SelectValue placeholder="Assign to a specific doctor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Any Doctor</SelectItem>
            {doctors.map((doctor: Doctor) => (
              <SelectItem key={doctor.id} value={doctor.id}>{doctor.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button onClick={handleSubmit} disabled={!selectedPatient || isLoading} className="w-full">
        {isLoading ? 'Adding...' : 'Add to Queue & Generate Token'}
      </Button>
    </div>
  );
}