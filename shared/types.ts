export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface Patient {
  id: string;
  mrn: string; // Medical Record Number
  name: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email?: string;
  address?: string;
}
export interface DayAvailability {
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  isEnabled: boolean;
}
export interface Doctor {
  id: string;
  name: string;
  qualifications: string;
  availability: DayAvailability[];
}
export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  appointmentTime: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
  doctorId?: string;
  doctorName?: string;
}
export interface QueueItem {
  id: string;
  patientId: string;
  patientName: string;
  tokenNumber: number;
  status: 'Waiting' | 'In Consultation' | 'Completed';
  checkInTime: string;
  consultationStartTime?: string;
  consultationEndTime?: string;
  estimatedWaitTime: number; // in minutes
  doctorId?: string;
  doctorName?: string;
  urgency: 'Routine' | 'Urgent' | 'Emergency';
}
export interface PrescriptionItem {
  inventoryId?: string; // Made optional to allow manual entry
  name: string;
  quantity: number;
  dosage: string;
}
export interface Consultation {
  id: string;
  appointmentId: string; // Could be a queue item ID for walk-ins
  patientId: string;
  notes: string;
  diagnosis: string;
  startTime: string;
  endTime: string;
  prescriptionItems: PrescriptionItem[];
}
export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  items: PrescriptionItem[];
  status: 'Pending' | 'Dispensed';
}
export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  lowStockThreshold: number;
  price: number;
  location?: string;
}
export interface BillItem {
  id: string;
  billId: string;
  name: string; // Can be inventory item name or a service like "Consultation Fee"
  quantity: number;
  price: number; // Price per unit
}
export interface Bill {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn?: string;
  date: string;
  items: BillItem[];
  totalAmount: number;
  status: 'Unpaid' | 'Paid';
  discountPercentage?: number;
}
export type JourneyEvent = {
  type: 'Appointment' | 'Consultation' | 'Bill';
  date: string;
  title: string;
  description: string;
};
// RAG/LLM Integration Types
export interface SymptomCheckRequest {
  symptoms: string[];
}
export interface SymptomCheckResponse {
  recommendation: string;
  suggestedMedicines: {
    name: string;
    reason: string;
  }[];
}
export interface SmartSearchRequest {
  query: string;
}
export interface SmartSearchResult {
  type: 'Patient' | 'Inventory' | 'Action';
  title: string;
  description: string;
  id?: string;
}