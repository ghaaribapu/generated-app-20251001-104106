import * as React from 'react';
import { useDataStore } from '@/store/dataStore';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { Route, Stethoscope, Calendar, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import type { JourneyEvent } from '@shared/types';
const iconMap: Record<JourneyEvent['type'], React.ElementType> = {
  Appointment: Calendar,
  Consultation: Stethoscope,
  Bill: DollarSign,
};
export function PatientJourneyView() {
  const journey = useDataStore(state => state.journey);
  const isLoading = useDataStore(state => state.isLoading);
  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>;
  }
  if (journey.length === 0) {
    return <EmptyState Icon={Route} title="No Journey Data" description="This patient has no recorded activities in the clinic." />;
  }
  return (
    <div className="max-h-[60vh] overflow-y-auto pr-4">
      <div className="relative pl-6 after:absolute after:inset-y-0 after:w-0.5 after:bg-border after:left-0">
        {journey.map((event, index) => {
          const Icon = iconMap[event.type];
          return (
            <div key={index} className="relative pl-8 py-4 group">
              <div className="absolute left-[-11px] top-[26px] w-6 h-6 bg-background rounded-full border-2 border-border flex items-center justify-center">
                <Icon className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="flex flex-col sm:flex-row items-start justify-between mb-1">
                <time className="text-sm font-semibold text-primary uppercase tracking-wide">
                  {format(new Date(event.date), 'dd MMM yyyy, hh:mm a')}
                </time>
              </div>
              <h3 className="text-lg font-semibold">{event.title}</h3>
              <p className="text-muted-foreground">{event.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}