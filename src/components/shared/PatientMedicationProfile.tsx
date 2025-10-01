import * as React from 'react';
import { useDataStore } from '@/store/dataStore';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { Pill } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from '../ui/badge';
import type { Consultation, PrescriptionItem } from '@shared/types';
interface PatientMedicationProfileProps {
  patientId: string;
}
export function PatientMedicationProfile({ patientId }: PatientMedicationProfileProps) {
  const fetchConsultations = useDataStore((state) => state.fetchConsultationsForPatient);
  const allConsultations = useDataStore((state) => state.consultations);
  const isLoading = useDataStore((state) => state.isLoading);
  const patientConsultations = React.useMemo(() =>
    allConsultations
      .filter(c => c.patientId === patientId && c.prescriptionItems.length > 0)
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()),
    [allConsultations, patientId]
  );
  React.useEffect(() => {
    if (patientId) {
      fetchConsultations(patientId);
    }
  }, [patientId, fetchConsultations]);
  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>;
  }
  if (patientConsultations.length === 0) {
    return <EmptyState Icon={Pill} title="No Medication History" description="This patient has not been prescribed any medications." />;
  }
  return (
    <div className="max-h-[60vh] overflow-y-auto pr-4">
      <Accordion type="single" collapsible className="w-full">
        {patientConsultations.map((consultation) => (
          <AccordionItem value={consultation.id} key={consultation.id}>
            <AccordionTrigger>
              <div className="flex items-center justify-between w-full pr-4">
                <span>{new Date(consultation.startTime).toLocaleDateString()}</span>
                <span className="text-muted-foreground font-normal">{consultation.diagnosis}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 p-2">
                {consultation.prescriptionItems.map((item: PrescriptionItem, index: number) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.dosage}</p>
                    </div>
                    <Badge variant="secondary">Qty: {item.quantity}</Badge>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}