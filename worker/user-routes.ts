import { Hono } from "hono";
import type { Env } from './core-utils';
import { PatientEntity, QueueEntity, InventoryEntity, BillEntity, AppointmentEntity, PrescriptionEntity, DoctorEntity, ConsultationEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import type { Patient, QueueItem, InventoryItem, Bill, Appointment, Prescription, BillItem, PrescriptionItem, Doctor, Consultation, JourneyEvent, SymptomCheckRequest, SmartSearchRequest } from "@shared/types";
import { getSymptomRecommendations, performSmartSearch } from "./rag-mock";
const AVERAGE_CONSULTATION_TIME = 15; // in minutes
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // --- PATIENTS ---
  app.get('/api/patients', async (c) => {
    const page = await PatientEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/patients', async (c) => {
    const patientData = await c.req.json<Omit<Patient, 'id'>>();
    if (!isStr(patientData.name) || !isStr(patientData.phone)) {
      return bad(c, 'Name and phone are required');
    }
    const newPatient: Patient = { ...patientData, id: crypto.randomUUID() };
    const created = await PatientEntity.create(c.env, newPatient);
    return ok(c, created);
  });
  app.get('/api/patients/:id', async (c) => {
    const patient = new PatientEntity(c.env, c.req.param('id'));
    if (!(await patient.exists())) return notFound(c, 'Patient not found');
    return ok(c, await patient.getState());
  });
  app.get('/api/patients/:id/consultations', async (c) => {
    const patientId = c.req.param('id');
    const allConsultations = (await ConsultationEntity.list(c.env)).items;
    const patientConsultations = allConsultations.filter(con => con.patientId === patientId);
    return ok(c, patientConsultations);
  });
  app.get('/api/patients/:id/journey', async (c) => {
    const patientId = c.req.param('id');
    const [allAppointments, allConsultations, allBills] = await Promise.all([
      AppointmentEntity.list(c.env),
      ConsultationEntity.list(c.env),
      BillEntity.list(c.env),
    ]);
    const events: JourneyEvent[] = [];
    allAppointments.items
      .filter(a => a.patientId === patientId)
      .forEach(a => events.push({
        type: 'Appointment',
        date: a.appointmentTime,
        title: `Appointment with ${a.doctorName || 'a doctor'}`,
        description: `Status: ${a.status}. Notes: ${a.notes || 'N/A'}`,
      }));
    allConsultations.items
      .filter(c => c.patientId === patientId)
      .forEach(c => events.push({
        type: 'Consultation',
        date: c.startTime,
        title: 'Consultation Held',
        description: `Diagnosis: ${c.diagnosis}. Prescribed ${c.prescriptionItems.length} item(s).`,
      }));
    allBills.items
      .filter(b => b.patientId === patientId)
      .forEach(b => events.push({
        type: 'Bill',
        date: b.date,
        title: `Invoice Generated: ${b.totalAmount.toFixed(2)}`,
        description: `Status: ${b.status}. ${b.items.length} item(s) on invoice.`,
      }));
    const sortedEvents = events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return ok(c, sortedEvents);
  });
  // --- DOCTORS ---
  app.get('/api/doctors', async (c) => {
    const page = await DoctorEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/doctors', async (c) => {
    const doctorData = await c.req.json<Omit<Doctor, 'id'>>();
    const newDoctor: Doctor = { ...doctorData, id: crypto.randomUUID() };
    const created = await DoctorEntity.create(c.env, newDoctor);
    return ok(c, created);
  });
  app.put('/api/doctors/:id', async (c) => {
    const doctorId = c.req.param('id');
    const updates = await c.req.json<Partial<Doctor>>();
    const doctor = new DoctorEntity(c.env, doctorId);
    if (!(await doctor.exists())) return notFound(c, 'Doctor not found');
    await doctor.patch(updates);
    return ok(c, await doctor.getState());
  });
  // --- QUEUE ---
  app.get('/api/queue', async (c) => {
    const page = await QueueEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/queue', async (c) => {
    const queueData = await c.req.json<Omit<QueueItem, 'id' | 'tokenNumber' | 'estimatedWaitTime' | 'checkInTime'>>();
    const allQueueItems = (await QueueEntity.list(c.env)).items;
    const waitingPatients = allQueueItems.filter(item => item.status === 'Waiting' || item.status === 'In Consultation');
    const estimatedWaitTime = waitingPatients.length * AVERAGE_CONSULTATION_TIME;
    const maxToken = allQueueItems.reduce((max, item) => Math.max(max, item.tokenNumber), 0);
    const newQueueItem: QueueItem = {
      ...queueData,
      id: crypto.randomUUID(),
      tokenNumber: maxToken + 1,
      estimatedWaitTime: estimatedWaitTime,
      checkInTime: new Date().toISOString(),
      urgency: queueData.urgency || 'Routine',
    };
    const created = await QueueEntity.create(c.env, newQueueItem);
    return ok(c, created);
  });
  app.put('/api/queue/:id', async (c) => {
    const queueId = c.req.param('id');
    const updates = await c.req.json<Partial<QueueItem>>();
    const queueItem = new QueueEntity(c.env, queueId);
    if (!(await queueItem.exists())) return notFound(c, 'Queue item not found');
    await queueItem.patch(updates);
    return ok(c, await queueItem.getState());
  });
  // --- CONSULTATIONS & PRESCRIPTIONS ---
  app.get('/api/consultations', async (c) => {
    const page = await ConsultationEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/consultations', async (c) => {
    const { queueId, patientId, patientName, notes, diagnosis, prescriptionItems } = await c.req.json<{
        queueId: string;
        patientId: string;
        patientName: string;
        notes: string;
        diagnosis: string;
        prescriptionItems?: PrescriptionItem[];
    }>();
    const queueItemEntity = new QueueEntity(c.env, queueId);
    if (!(await queueItemEntity.exists())) return notFound(c, 'Queue item not found');
    const queueItem = await queueItemEntity.getState();
    const endTime = new Date().toISOString();
    // Create a full consultation record
    const newConsultation: Consultation = {
        id: crypto.randomUUID(),
        appointmentId: queueId,
        patientId,
        notes,
        diagnosis,
        startTime: queueItem.consultationStartTime || queueItem.checkInTime,
        endTime,
        prescriptionItems: prescriptionItems || [],
    };
    await ConsultationEntity.create(c.env, newConsultation);
    // If there are prescription items, create a prescription for the pharmacy queue
    if (prescriptionItems && prescriptionItems.length > 0) {
        const newPrescription: Prescription = {
            id: crypto.randomUUID(),
            patientId,
            patientName,
            date: endTime,
            items: prescriptionItems,
            status: 'Pending',
        };
        await PrescriptionEntity.create(c.env, newPrescription);
    }
    // Update queue item to 'Completed'
    await queueItemEntity.patch({ status: 'Completed', consultationEndTime: endTime });
    return ok(c, { message: 'Consultation completed successfully' });
  });
  // --- INVENTORY ---
  app.get('/api/inventory', async (c) => {
    const page = await InventoryEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/inventory', async (c) => {
    const itemData = await c.req.json<Omit<InventoryItem, 'id'>>();
    const newItem: InventoryItem = { ...itemData, id: crypto.randomUUID() };
    const created = await InventoryEntity.create(c.env, newItem);
    return ok(c, created);
  });
  app.put('/api/inventory/:id', async (c) => {
    const itemId = c.req.param('id');
    const updates = await c.req.json<Partial<InventoryItem>>();
    const item = new InventoryEntity(c.env, itemId);
    if (!(await item.exists())) return notFound(c, 'Inventory item not found');
    await item.patch(updates);
    return ok(c, await item.getState());
  });
  // --- BILLING ---
  app.get('/api/bills', async (c) => {
    const page = await BillEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/bills', async (c) => {
    const { prescriptionId, items: billItemsData, ...billData } = await c.req.json<Omit<Bill, 'id' | 'items'> & { items: (Omit<BillItem, 'id' | 'billId'> & { inventoryId?: string })[], prescriptionId: string }>();
    // 1. Stock validation
    const outOfStockItems: string[] = [];
    for (const item of billItemsData) {
        if (item.inventoryId) {
            const entity = new InventoryEntity(c.env, item.inventoryId);
            if (await entity.exists()) {
                const currentState = await entity.getState();
                if (currentState.quantity < item.quantity) {
                    outOfStockItems.push(`${item.name} (Available: ${currentState.quantity})`);
                }
            } else {
                outOfStockItems.push(`${item.name} (Not found in inventory)`);
            }
        }
    }
    if (outOfStockItems.length > 0) {
        return bad(c, `Insufficient stock for: ${outOfStockItems.join(', ')}`);
    }
    // 2. Create Bill
    const patientEntity = new PatientEntity(c.env, billData.patientId);
    const patient = await patientEntity.getState();
    const billItems = billItemsData.map(item => ({
        ...item,
        id: crypto.randomUUID(),
        billId: "",
    }));
    const newBill: Bill = { ...billData, id: crypto.randomUUID(), items: [], patientMrn: patient?.mrn };
    newBill.items = billItems.map(item => ({ ...item, billId: newBill.id }));
    const createdBill = await BillEntity.create(c.env, newBill);
    // 3. Update Prescription Status
    if (prescriptionId) {
        const prescription = new PrescriptionEntity(c.env, prescriptionId);
        if (await prescription.exists()) {
            await prescription.patch({ status: 'Dispensed' });
        }
    }
    // 4. Decrement Stock
    for (const item of billItemsData) {
        if (item.inventoryId) {
            const entity = new InventoryEntity(c.env, item.inventoryId);
            // No need to check for existence again, already done in validation
            const currentState = await entity.getState();
            await entity.patch({ quantity: currentState.quantity - item.quantity });
        }
    }
    return ok(c, createdBill);
  });
  app.put('/api/bills/:id', async (c) => {
    const billId = c.req.param('id');
    const updates = await c.req.json<Partial<Bill>>();
    const bill = new BillEntity(c.env, billId);
    if (!(await bill.exists())) return notFound(c, 'Bill not found');
    await bill.patch(updates);
    return ok(c, await bill.getState());
  });
  // --- APPOINTMENTS ---
  app.get('/api/appointments', async (c) => {
    const page = await AppointmentEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/appointments', async (c) => {
    const apptData = await c.req.json<Omit<Appointment, 'id'>>();
    const newAppt: Appointment = { ...apptData, id: crypto.randomUUID() };
    const created = await AppointmentEntity.create(c.env, newAppt);
    return ok(c, created);
  });
  // --- PRESCRIPTIONS ---
  app.get('/api/prescriptions/pending', async (c) => {
    const allPrescriptions = (await PrescriptionEntity.list(c.env)).items;
    const pending = allPrescriptions.filter(p => p.status === 'Pending');
    return ok(c, pending);
  });
  // --- RAG / SMART FEATURES ---
  app.post('/api/rag/symptom-check', async (c) => {
    const { symptoms } = await c.req.json<SymptomCheckRequest>();
    if (!symptoms || !Array.isArray(symptoms)) {
      return bad(c, 'Symptoms must be an array.');
    }
    const response = getSymptomRecommendations(symptoms);
    return ok(c, response);
  });
  app.post('/api/rag/smart-search', async (c) => {
    const { query } = await c.req.json<SmartSearchRequest>();
    if (!isStr(query)) {
      return bad(c, 'Query must be a non-empty string.');
    }
    const [patients, inventory] = await Promise.all([
      PatientEntity.list(c.env).then(p => p.items),
      InventoryEntity.list(c.env).then(i => i.items),
    ]);
    const results = performSmartSearch(query, patients, inventory);
    return ok(c, results);
  });
}