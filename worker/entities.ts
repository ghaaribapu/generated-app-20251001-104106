import { IndexedEntity } from "./core-utils";
import type { Patient, Appointment, QueueItem, InventoryItem, Bill, Prescription, Doctor, Consultation } from "@shared/types";
// PATIENT ENTITY
export class PatientEntity extends IndexedEntity<Patient> {
  static readonly entityName = "patient";
  static readonly indexName = "patients";
  static readonly initialState: Patient = {
    id: "",
    mrn: "",
    name: "",
    dateOfBirth: "",
    gender: "Other",
    phone: ""
  };
}
// DOCTOR ENTITY
export class DoctorEntity extends IndexedEntity<Doctor> {
  static readonly entityName = "doctor";
  static readonly indexName = "doctors";
  static readonly initialState: Doctor = {
    id: "",
    name: "",
    qualifications: "",
    availability: [
      { dayOfWeek: 'Monday', startTime: '09:00', endTime: '17:00', isEnabled: true },
      { dayOfWeek: 'Tuesday', startTime: '09:00', endTime: '17:00', isEnabled: true },
      { dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '17:00', isEnabled: true },
      { dayOfWeek: 'Thursday', startTime: '09:00', endTime: '17:00', isEnabled: true },
      { dayOfWeek: 'Friday', startTime: '09:00', endTime: '17:00', isEnabled: true },
      { dayOfWeek: 'Saturday', startTime: '10:00', endTime: '14:00', isEnabled: false },
      { dayOfWeek: 'Sunday', startTime: '10:00', endTime: '14:00', isEnabled: false },
    ],
  };
}
// APPOINTMENT ENTITY
export class AppointmentEntity extends IndexedEntity<Appointment> {
  static readonly entityName = "appointment";
  static readonly indexName = "appointments";
  static readonly initialState: Appointment = {
    id: "",
    patientId: "",
    patientName: "",
    appointmentTime: "",
    status: "Scheduled",
  };
}
// QUEUE ITEM ENTITY
export class QueueEntity extends IndexedEntity<QueueItem> {
  static readonly entityName = "queueItem";
  static readonly indexName = "queueItems";
  static readonly initialState: QueueItem = {
    id: "",
    patientId: "",
    patientName: "",
    tokenNumber: 0,
    status: "Waiting",
    checkInTime: "",
    estimatedWaitTime: 0,
    doctorId: "",
    doctorName: "",
    urgency: "Routine",
  };
}
// INVENTORY ITEM ENTITY
export class InventoryEntity extends IndexedEntity<InventoryItem> {
  static readonly entityName = "inventoryItem";
  static readonly indexName = "inventoryItems";
  static readonly initialState: InventoryItem = {
    id: "",
    name: "",
    quantity: 0,
    lowStockThreshold: 0,
    price: 0,
    location: "",
  };
}
// BILL ENTITY
export class BillEntity extends IndexedEntity<Bill> {
  static readonly entityName = "bill";
  static readonly indexName = "bills";
  static readonly initialState: Bill = {
    id: "",
    patientId: "",
    patientName: "",
    patientMrn: "",
    date: "",
    items: [],
    totalAmount: 0,
    status: "Unpaid",
    discountPercentage: 0,
  };
}
// PRESCRIPTION ENTITY
export class PrescriptionEntity extends IndexedEntity<Prescription> {
    static readonly entityName = "prescription";
    static readonly indexName = "prescriptions";
    static readonly initialState: Prescription = {
        id: "",
        patientId: "",
        patientName: "",
        date: "",
        items: [],
        status: "Pending",
    };
}
// CONSULTATION ENTITY
export class ConsultationEntity extends IndexedEntity<Consultation> {
    static readonly entityName = "consultation";
    static readonly indexName = "consultations";
    static readonly initialState: Consultation = {
        id: "",
        appointmentId: "",
        patientId: "",
        notes: "",
        diagnosis: "",
        startTime: "",
        endTime: "",
        prescriptionItems: [],
    };
}