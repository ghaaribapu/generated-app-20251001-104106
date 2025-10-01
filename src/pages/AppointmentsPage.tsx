import * as React from 'react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, setHours, setMinutes } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useDataStore } from '@/store/dataStore';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn, formatTime12Hour } from '@/lib/utils';
import type { Patient, Doctor } from '@shared/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });
const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  doctorId: z.string().min(1, 'Doctor is required'),
  appointmentDate: z.date(),
  appointmentTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:mm)"),
  notes: z.string().optional(),
});
type AppointmentFormValues = z.infer<typeof appointmentSchema>;
export default function AppointmentsPage() {
  const appointments = useDataStore((state) => state.appointments);
  const patients = useDataStore((state) => state.patients);
  const doctors = useDataStore((state) => state.doctors);
  const addAppointment = useDataStore((state) => state.addAppointment);
  const [isModalOpen, setModalOpen] = React.useState(false);
  const [slotInfo, setSlotInfo] = React.useState<{ start: Date; end: Date } | null>(null);
  const events = appointments.map(apt => ({
    title: `${formatTime12Hour(apt.appointmentTime)} - ${apt.patientName} (${apt.doctorName || 'N/A'})`,
    start: new Date(apt.appointmentTime),
    end: new Date(new Date(apt.appointmentTime).getTime() + 30 * 60 * 1000), // Assume 30 min slots
    resource: apt,
  }));
  const handleSelectSlot = (slot: { start: Date; end: Date }) => {
    setSlotInfo(slot);
    setModalOpen(true);
  };
  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { patientId: '', doctorId: '', notes: '', appointmentTime: '09:00' },
  });
  React.useEffect(() => {
    if (slotInfo) {
      form.setValue('appointmentDate', slotInfo.start);
      form.setValue('appointmentTime', format(slotInfo.start, 'HH:mm'));
    }
  }, [slotInfo, form]);
  const onSubmit = async (data: AppointmentFormValues) => {
    const selectedPatient = patients.find(p => p.id === data.patientId);
    const selectedDoctor = doctors.find(d => d.id === data.doctorId);
    if (!selectedPatient || !selectedDoctor) return;
    const [hours, minutes] = data.appointmentTime.split(':').map(Number);
    const finalDateTime = setMinutes(setHours(data.appointmentDate, hours), minutes);
    await addAppointment({
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      appointmentTime: finalDateTime.toISOString(),
      status: 'Scheduled',
      notes: data.notes,
    });
    setModalOpen(false);
    form.reset();
  };
  return (
    <div className="space-y-8 h-[calc(100vh-10rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Appointments</h1>
          <p className="text-muted-foreground">Schedule and manage patient appointments.</p>
        </div>
        <Button onClick={() => { setSlotInfo(null); setModalOpen(true); form.setValue('appointmentDate', new Date()); }}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Appointment
        </Button>
      </div>
      <div className="flex-1 bg-card p-4 rounded-lg shadow-sm">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          selectable
          onSelectSlot={handleSelectSlot}
          defaultView={Views.WEEK}
          views={[Views.MONTH, Views.WEEK, Views.DAY]}
          formats={{
            eventTimeRangeFormat: ({ start, end }) =>
              `${formatTime12Hour(start)} – ${formatTime12Hour(end)}`,
            agendaTimeRangeFormat: ({ start, end }) =>
              `${formatTime12Hour(start)} – ${formatTime12Hour(end)}`,
            dayHeaderFormat: (date) => format(date, 'EEE M/d'),
            timeGutterFormat: (date) => formatTime12Hour(date),
          }}
        />
      </div>
      <Dialog open={isModalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule New Appointment</DialogTitle>
            <DialogDescription>
              {slotInfo ? `For ${format(slotInfo.start, 'PPP')}` : 'Select a patient and add details.'}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="patientId"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Patient</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value && "text-muted-foreground")}>
                            {field.value ? patients.find(p => p.id === field.value)?.name : "Select patient"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                        <Command>
                          <CommandInput placeholder="Search patient..." />
                          <CommandList>
                            <CommandEmpty>No patient found.</CommandEmpty>
                            <CommandGroup>
                              {patients.map((patient: Patient) => (
                                <CommandItem value={patient.name} key={patient.id} onSelect={() => form.setValue('patientId', patient.id)}>
                                  <Check className={cn("mr-2 h-4 w-4", patient.id === field.value ? "opacity-100" : "opacity-0")} />
                                  {patient.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="doctorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Doctor</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Assign a doctor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {doctors.map((doctor: Doctor) => (
                          <SelectItem key={doctor.id} value={doctor.id}>{doctor.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="appointmentTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Reason for visit..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                Schedule Appointment
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}