import * as React from 'react';
import { useDataStore } from '@/store/dataStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Cake, Phone, Mail, MapPin, VenetianMask } from 'lucide-react';
interface PatientDetailCardProps {
  patientId: string;
}
export function PatientDetailCard({ patientId }: PatientDetailCardProps) {
  const patients = useDataStore((state) => state.patients);
  const patient = React.useMemo(() => patients.find(p => p.id === patientId), [patients, patientId]);
  if (!patient) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className="border-none shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <User className="h-6 w-6 text-primary" />
          {patient.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex items-center">
          <Cake className="h-4 w-4 mr-3 text-muted-foreground" />
          <span>{new Date(patient.dateOfBirth).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center">
          <VenetianMask className="h-4 w-4 mr-3 text-muted-foreground" />
          <span>{patient.gender}</span>
        </div>
        <div className="flex items-center">
          <Phone className="h-4 w-4 mr-3 text-muted-foreground" />
          <span>{patient.phone}</span>
        </div>
        {patient.email && (
          <div className="flex items-center">
            <Mail className="h-4 w-4 mr-3 text-muted-foreground" />
            <span>{patient.email}</span>
          </div>
        )}
        {patient.address && (
          <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-3 text-muted-foreground" />
            <span>{patient.address}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}