import * as React from 'react';
import { useDataStore } from '@/store/dataStore';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { History, Pill, Printer, Calendar as CalendarIcon } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar } from '../ui/calendar';
import { DateRange } from 'react-day-picker';
import { format, isWithinInterval } from 'date-fns';
import { cn } from '@/lib/utils';
import { PrintLetterhead } from './PrintLetterhead';
interface PatientHistoryViewProps {
  patientId: string;
  patientName: string;
}
export function PatientHistoryView({ patientId, patientName }: PatientHistoryViewProps) {
  const fetchConsultations = useDataStore((state) => state.fetchConsultationsForPatient);
  const consultations = useDataStore((state) => state.currentPatientHistory);
  const isLoading = useDataStore((state) => state.isLoading);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [date, setDate] = React.useState<DateRange | undefined>();
  const sortedConsultations = React.useMemo(() =>
    [...consultations].sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()),
    [consultations]
  );
  const filteredConsultations = React.useMemo(() => {
    if (!date?.from) return sortedConsultations;
    const to = date.to || date.from;
    return sortedConsultations.filter(c =>
      isWithinInterval(new Date(c.startTime), { start: date.from!, end: to })
    );
  }, [sortedConsultations, date]);
  React.useEffect(() => {
    if (patientId) {
      fetchConsultations(patientId);
    }
  }, [patientId, fetchConsultations]);
  React.useEffect(() => {
    setSelectedIds(new Set(filteredConsultations.map(c => c.id)));
  }, [filteredConsultations]);
  const handlePrint = () => {
    window.print();
  };
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredConsultations.map(c => c.id)));
    } else {
      setSelectedIds(new Set());
    }
  };
  const handleSelectOne = (id: string, checked: boolean) => {
    const newSet = new Set(selectedIds);
    if (checked) {
      newSet.add(id);
    } else {
      newSet.delete(id);
    }
    setSelectedIds(newSet);
  };
  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>;
  }
  if (consultations.length === 0) {
    return <EmptyState Icon={History} title="No History Found" description="This patient has no past consultation records." />;
  }
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 print-hidden">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="select-all"
              checked={selectedIds.size === filteredConsultations.length && filteredConsultations.length > 0}
              onCheckedChange={(checked) => handleSelectAll(!!checked)}
            />
            <label htmlFor="select-all" className="text-sm font-medium">Select All</label>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button id="date" variant={"outline"} className={cn("w-[300px] justify-start text-left font-normal", !date && "text-muted-foreground")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>{format(date.from, "LLL dd, y")} - {format(date.to, "LLL dd, y")}</>
                  ) : (
                    format(date.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
        <Button onClick={handlePrint} disabled={selectedIds.size === 0}>
          <Printer className="mr-2 h-4 w-4" />
          Print Selected ({selectedIds.size})
        </Button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto pr-4 printable-content">
        <PrintLetterhead patientName={patientName} />
        <Accordion type="multiple" className="w-full" value={Array.from(selectedIds)}>
          {sortedConsultations.map((consultation) => (
            <AccordionItem
              value={consultation.id}
              key={consultation.id}
              className="break-inside-avoid border-b"
              data-selected-for-print={selectedIds.has(consultation.id)}
              data-filtered-out={!filteredConsultations.some(c => c.id === consultation.id)}
            >
              <div className="flex items-center w-full">
                <div className="py-4 pl-1 print-hidden">
                  <Checkbox
                    checked={selectedIds.has(consultation.id)}
                    onCheckedChange={(checked) => handleSelectOne(consultation.id, !!checked)}
                  />
                </div>
                <AccordionTrigger className="flex-1 text-left">
                  <div className="flex items-center justify-between w-full">
                    <span>{new Date(consultation.startTime).toLocaleDateString()}</span>
                    <span className="text-muted-foreground font-normal pr-4">{consultation.diagnosis}</span>
                  </div>
                </AccordionTrigger>
              </div>
              <div className="print-only-trigger p-2 border-b">
                <div className="flex justify-between w-full">
                  <span className="font-semibold">{new Date(consultation.startTime).toLocaleDateString()}</span>
                  <span className="text-gray-600">{consultation.diagnosis}</span>
                </div>
              </div>
              <AccordionContent>
                <div className="space-y-4 p-2">
                  <div>
                    <h4 className="font-semibold">Diagnosis</h4>
                    <p className="text-muted-foreground">{consultation.diagnosis}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Consultation Notes</h4>
                    <p className="text-muted-foreground whitespace-pre-wrap">{consultation.notes}</p>
                  </div>
                  {consultation.prescriptionItems.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Prescription</h4>
                      <div className="space-y-2">
                        {consultation.prescriptionItems.map((item, index) => (
                          <div key={index} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                            <div className="flex items-center">
                              <Pill className="h-4 w-4 mr-2 text-primary" />
                              <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-xs text-muted-foreground">{item.dosage}</p>
                              </div>
                            </div>
                            <Badge variant="secondary">Qty: {item.quantity}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}