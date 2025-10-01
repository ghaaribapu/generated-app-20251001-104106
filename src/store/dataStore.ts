import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { api } from '@/lib/api-client';
import type { Patient, QueueItem, Prescription, InventoryItem, Bill, Appointment, PrescriptionItem, Doctor, Consultation, JourneyEvent, SymptomCheckResponse, SmartSearchResult } from '@shared/types';
import { toast } from 'sonner';
type GlobalSearchSelection = { type: 'patient' | 'inventory'; id: string } | null;
type DataState = {
  patients: Patient[];
  queue: QueueItem[];
  prescriptions: Prescription[];
  inventory: InventoryItem[];
  appointments: Appointment[];
  bills: Bill[];
  doctors: Doctor[];
  consultations: Consultation[];
  currentPatientHistory: Consultation[];
  journey: JourneyEvent[];
  globalSearchSelection: GlobalSearchSelection;
  isLoading: boolean;
  isInitialDataLoaded: boolean;
  error: string | null;
};
type DataActions = {
  fetchInitialData: () => Promise<void>;
  fetchPatients: () => Promise<void>;
  fetchQueue: () => Promise<void>;
  fetchPendingPrescriptions: () => Promise<void>;
  fetchInventory: () => Promise<void>;
  fetchAppointments: () => Promise<void>;
  fetchBills: () => Promise<void>;
  fetchDoctors: () => Promise<void>;
  fetchAllConsultations: () => Promise<void>;
  fetchConsultationsForPatient: (patientId: string) => Promise<void>;
  fetchPatientJourney: (patientId: string) => Promise<void>;
  addPatient: (patientData: Omit<Patient, 'id'>) => Promise<Patient | undefined>;
  addQueueItem: (queueData: Omit<QueueItem, 'id' | 'tokenNumber' | 'checkInTime' | 'estimatedWaitTime'>) => Promise<QueueItem | undefined>;
  updateQueueItemStatus: (id: string, status: 'In Consultation') => Promise<void>;
  completeConsultation: (queueId: string, patient: QueueItem, consultationData: { notes: string; diagnosis: string; prescriptionItems?: Pick<PrescriptionItem, 'inventoryId' | 'name' | 'quantity' | 'dosage'>[] }) => Promise<void>;
  addInventoryItem: (itemData: Omit<InventoryItem, 'id'>) => Promise<void>;
  updateInventoryItem: (id: string, itemData: Partial<InventoryItem>) => Promise<void>;
  createBill: (billData: Omit<Bill, 'id' | 'date' | 'items'> & { items: (Omit<Bill['items'][0], 'id' | 'billId'> & { inventoryId?: string })[], prescriptionId: string }) => Promise<Bill | undefined>;
  addAppointment: (appointmentData: Omit<Appointment, 'id'>) => Promise<void>;
  updateBillStatus: (billId: string, status: 'Paid' | 'Unpaid') => Promise<void>;
  addDoctor: (doctorData: Omit<Doctor, 'id'>) => Promise<void>;
  updateDoctor: (id: string, doctorData: Partial<Doctor>) => Promise<void>;
  getSymptomRecommendations: (symptoms: string[]) => Promise<SymptomCheckResponse | null>;
  getSmartSearchResults: (query: string) => Promise<SmartSearchResult[]>;
  setGlobalSearchSelection: (selection: GlobalSearchSelection) => void;
};
export const useDataStore = create<DataState & DataActions>()(
  immer((set, get) => ({
    patients: [],
    queue: [],
    prescriptions: [],
    inventory: [],
    appointments: [],
    bills: [],
    doctors: [],
    consultations: [],
    currentPatientHistory: [],
    journey: [],
    globalSearchSelection: null,
    isLoading: true,
    isInitialDataLoaded: false,
    error: null,
    fetchInitialData: async () => {
      if (get().isInitialDataLoaded) return;
      set({ isLoading: true, error: null, isInitialDataLoaded: true }); // Set loaded true immediately to prevent re-fetches
      try {
        await Promise.all([
          get().fetchPatients(),
          get().fetchQueue(),
          get().fetchPendingPrescriptions(),
          get().fetchInventory(),
          get().fetchAppointments(),
          get().fetchBills(),
          get().fetchDoctors(),
          get().fetchAllConsultations(),
        ]);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch initial data';
        set({ error: errorMessage, isInitialDataLoaded: false }); // Reset on error to allow retry
        toast.error(errorMessage);
      } finally {
        set({ isLoading: false });
      }
    },
    fetchPatients: async () => {
      const patients = await api<Patient[]>('/api/patients');
      set({ patients });
    },
    fetchQueue: async () => {
      const queue = await api<QueueItem[]>('/api/queue');
      set({ queue: queue.sort((a, b) => a.tokenNumber - b.tokenNumber) });
    },
    fetchPendingPrescriptions: async () => {
      const prescriptions = await api<Prescription[]>('/api/prescriptions/pending');
      set({ prescriptions });
    },
    fetchInventory: async () => {
      const inventory = await api<InventoryItem[]>('/api/inventory');
      set({ inventory });
    },
    fetchAppointments: async () => {
      const appointments = await api<Appointment[]>('/api/appointments');
      set({ appointments });
    },
    fetchBills: async () => {
      const bills = await api<Bill[]>('/api/bills');
      set({ bills });
    },
    fetchDoctors: async () => {
      const doctors = await api<Doctor[]>('/api/doctors');
      set({ doctors });
    },
    fetchAllConsultations: async () => {
      const consultations = await api<Consultation[]>('/api/consultations');
      set({ consultations });
    },
    fetchConsultationsForPatient: async (patientId: string) => {
      set({ isLoading: true, currentPatientHistory: [] });
      try {
        const consultations = await api<Consultation[]>(`/api/patients/${patientId}/consultations`);
        set({ currentPatientHistory: consultations, isLoading: false });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch consultation history';
        toast.error(errorMessage);
        set({ isLoading: false });
      }
    },
    fetchPatientJourney: async (patientId: string) => {
      set({ isLoading: true, journey: [] });
      try {
        const journey = await api<JourneyEvent[]>(`/api/patients/${patientId}/journey`);
        set({ journey, isLoading: false });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch patient journey';
        toast.error(errorMessage);
        set({ isLoading: false });
      }
    },
    addPatient: async (patientData) => {
      try {
        const newPatient = await api<Patient>('/api/patients', {
          method: 'POST',
          body: JSON.stringify(patientData),
        });
        set((state) => {
          state.patients.push(newPatient);
        });
        toast.success('Patient registered successfully');
        return newPatient;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to register patient';
        toast.error(errorMessage);
        return undefined;
      }
    },
    addQueueItem: async (queueData) => {
      try {
        const newQueueItemPayload = {
          ...queueData,
          checkInTime: new Date().toISOString(),
        };
        const createdQueueItem = await api<QueueItem>('/api/queue', {
          method: 'POST',
          body: JSON.stringify(newQueueItemPayload),
        });
        toast.success(`${queueData.patientName} added to the queue.`);
        await get().fetchQueue();
        return createdQueueItem;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to add to queue';
        toast.error(errorMessage);
        return undefined;
      }
    },
    updateQueueItemStatus: async (id, status) => {
      try {
        const updateData: Partial<QueueItem> = { status };
        if (status === 'In Consultation') {
          updateData.consultationStartTime = new Date().toISOString();
        }
        await api<QueueItem>(`/api/queue/${id}`, {
          method: 'PUT',
          body: JSON.stringify(updateData),
        });
        toast.success(`Patient status updated to ${status}.`);
        await get().fetchQueue();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update status';
        toast.error(errorMessage);
      }
    },
    completeConsultation: async (queueId, patient, consultationData) => {
        try {
            await api('/api/consultations', {
                method: 'POST',
                body: JSON.stringify({
                    queueId,
                    patientId: patient.patientId,
                    patientName: patient.patientName,
                    ...consultationData,
                }),
            });
            toast.success('Consultation completed and prescription created.');
            await get().fetchQueue();
            await get().fetchPendingPrescriptions();
            await get().fetchAllConsultations(); // Refresh for reports
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to complete consultation';
            toast.error(errorMessage);
        }
    },
    addInventoryItem: async (itemData) => {
      try {
        const newItem = await api<InventoryItem>('/api/inventory', {
          method: 'POST',
          body: JSON.stringify(itemData),
        });
        set(state => {
          state.inventory.push(newItem);
        });
        toast.success('Inventory item added.');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to add item';
        toast.error(errorMessage);
      }
    },
    updateInventoryItem: async (id, itemData) => {
      try {
        const updatedItem = await api<InventoryItem>(`/api/inventory/${id}`, {
          method: 'PUT',
          body: JSON.stringify(itemData),
        });
        set(state => {
          const index = state.inventory.findIndex(item => item.id === id);
          if (index !== -1) {
            state.inventory[index] = updatedItem;
          }
        });
        toast.success('Inventory item updated.');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update item';
        toast.error(errorMessage);
      }
    },
    createBill: async (billData) => {
      try {
        const finalBillData = {
          ...billData,
          date: new Date().toISOString(),
        };
        const newBill = await api<Bill>('/api/bills', {
          method: 'POST',
          body: JSON.stringify(finalBillData),
        });
        await get().fetchPendingPrescriptions();
        await get().fetchInventory();
        await get().fetchBills(); // Refresh bills for reporting
        return newBill;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to create bill';
        toast.error(errorMessage, {
          description: 'Please check inventory levels and try again.',
        });
        return undefined;
      }
    },
    addAppointment: async (appointmentData) => {
      try {
        await api<Appointment>('/api/appointments', {
          method: 'POST',
          body: JSON.stringify(appointmentData),
        });
        toast.success('Appointment scheduled successfully.');
        await get().fetchAppointments();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to schedule appointment';
        toast.error(errorMessage);
      }
    },
    updateBillStatus: async (billId, status) => {
      try {
        const updatedBill = await api<Bill>(`/api/bills/${billId}`, {
          method: 'PUT',
          body: JSON.stringify({ status }),
        });
        set(state => {
          const index = state.bills.findIndex(b => b.id === billId);
          if (index !== -1) {
            state.bills[index] = updatedBill;
          }
        });
        toast.success(`Bill status updated to ${status}.`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update bill status';
        toast.error(errorMessage);
      }
    },
    addDoctor: async (doctorData) => {
      try {
        const newDoctor = await api<Doctor>('/api/doctors', {
          method: 'POST',
          body: JSON.stringify(doctorData),
        });
        set(state => { state.doctors.push(newDoctor); });
        toast.success('Doctor added successfully.');
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to add doctor.');
      }
    },
    updateDoctor: async (id, doctorData) => {
      try {
        const updatedDoctor = await api<Doctor>(`/api/doctors/${id}`, {
          method: 'PUT',
          body: JSON.stringify(doctorData),
        });
        set(state => {
          const index = state.doctors.findIndex(d => d.id === id);
          if (index !== -1) {
            state.doctors[index] = updatedDoctor;
          }
        });
        toast.success('Doctor updated successfully.');
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to update doctor.');
      }
    },
    getSymptomRecommendations: async (symptoms) => {
      try {
        const response = await api<SymptomCheckResponse>('/api/rag/symptom-check', {
          method: 'POST',
          body: JSON.stringify({ symptoms }),
        });
        return response;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to get recommendations.');
        return null;
      }
    },
    getSmartSearchResults: async (query) => {
      try {
        const results = await api<SmartSearchResult[]>('/api/rag/smart-search', {
          method: 'POST',
          body: JSON.stringify({ query }),
        });
        return results;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Smart search failed.');
        return [];
      }
    },
    setGlobalSearchSelection: (selection) => {
      set({ globalSearchSelection: selection });
    },
  }))
);