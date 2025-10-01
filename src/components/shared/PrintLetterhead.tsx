import { HeartPulse } from 'lucide-react';
interface PrintLetterheadProps {
  patientName: string;
}
export function PrintLetterhead({ patientName }: PrintLetterheadProps) {
  return (
    <div className="print-only mb-8">
      <div className="flex justify-between items-start pb-4 border-b-2 border-gray-800">
        <div className="flex items-center">
          <HeartPulse className="h-12 w-12 text-primary" />
          <div className="ml-4">
            <h1 className="text-2xl font-bold font-display text-gray-800">EternaCare Pro</h1>
            <p className="text-sm text-gray-600">Palpora, sonwar bagh, srinagar, 190001</p>
            <p className="text-sm text-gray-600">+91 7006001515</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-semibold text-gray-700">Consultation History</h2>
          <p className="text-sm text-gray-600">Date: {new Date().toLocaleDateString()}</p>
        </div>
      </div>
      <div className="mt-4">
        <p className="text-sm"><span className="font-semibold">Patient:</span> {patientName}</p>
      </div>
    </div>
  );
}