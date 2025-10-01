import type { SymptomCheckResponse, SmartSearchResult, Patient, InventoryItem } from '@shared/types';
// Mock database of medical knowledge for the RAG system
const medicalKnowledge = {
  'Fever': {
    recommendation: 'For fever, it is generally recommended to use antipyretics. Paracetamol is a common first choice. Ibuprofen can also be effective but should be taken with food. Ensure adequate hydration.',
    medicines: [
      { name: 'Paracetamol', reason: 'Effective antipyretic with a good safety profile.' },
      { name: 'Ibuprofen', reason: 'NSAID that reduces fever and inflammation.' },
    ],
  },
  'Headache': {
    recommendation: 'For tension headaches, simple analgesics are usually sufficient. Paracetamol or an NSAID like Ibuprofen can be used. For migraines, specific treatments may be necessary.',
    medicines: [
      { name: 'Aspirin', reason: 'Effective for pain relief, but not suitable for everyone.' },
      { name: 'Paracetamol', reason: 'General-purpose pain reliever.' },
      { name: 'Ibuprofen', reason: 'Reduces pain and inflammation.' },
    ],
  },
  'Cough': {
    recommendation: 'For a dry cough, a suppressant like Dextromethorphan can be helpful. For a productive (wet) cough, an expectorant like Guaifenesin helps to loosen mucus.',
    medicines: [
      { name: 'Dextromethorphan', reason: 'Cough suppressant for dry coughs.' },
      { name: 'Guaifenesin', reason: 'Expectorant for wet coughs.' },
    ],
  },
  'Allergy': {
    recommendation: 'Antihistamines are the primary treatment for common allergy symptoms like sneezing and itching. Non-drowsy options like Loratadine or Cetirizine are often preferred.',
    medicines: [
      { name: 'Loratadine', reason: 'Non-drowsy antihistamine.' },
      { name: 'Cetirizine', reason: 'Effective antihistamine, may cause some drowsiness.' },
    ],
  },
};
export function getSymptomRecommendations(symptoms: string[]): SymptomCheckResponse {
  if (symptoms.length === 0) {
    return {
      recommendation: 'Please select at least one symptom to get a recommendation.',
      suggestedMedicines: [],
    };
  }
  const combinedRecommendation = new Set<string>();
  const combinedMedicines = new Map<string, { name: string; reason: string }>();
  symptoms.forEach(symptom => {
    const knowledge = medicalKnowledge[symptom as keyof typeof medicalKnowledge];
    if (knowledge) {
      combinedRecommendation.add(knowledge.recommendation);
      knowledge.medicines.forEach(med => {
        if (!combinedMedicines.has(med.name)) {
          combinedMedicines.set(med.name, med);
        }
      });
    }
  });
  if (combinedRecommendation.size === 0) {
    return {
      recommendation: 'No specific recommendations found for the selected symptoms. Please consult a doctor.',
      suggestedMedicines: [],
    };
  }
  return {
    recommendation: Array.from(combinedRecommendation).join('\n\n'),
    suggestedMedicines: Array.from(combinedMedicines.values()),
  };
}
export function performSmartSearch(query: string, patients: Patient[], inventory: InventoryItem[]): SmartSearchResult[] {
  const results: SmartSearchResult[] = [];
  const lowerQuery = query.toLowerCase();
  // Example 1: Natural language patient search
  if (lowerQuery.includes('patient') && (lowerQuery.includes('phone') || lowerQuery.includes('number'))) {
    const phoneMatch = lowerQuery.match(/\d{3,}/);
    if (phoneMatch) {
      const phone = phoneMatch[0];
      patients.forEach(p => {
        if (p.phone.includes(phone)) {
          results.push({
            type: 'Patient',
            title: p.name,
            description: `MRN: ${p.mrn}, Phone: ${p.phone}`,
            id: p.id,
          });
        }
      });
    }
  }
  // Example 2: Inventory stock check
  if (lowerQuery.startsWith('how many') || lowerQuery.startsWith('do we have')) {
    inventory.forEach(item => {
      if (lowerQuery.includes(item.name.toLowerCase())) {
        results.push({
          type: 'Inventory',
          title: item.name,
          description: `We have ${item.quantity} units in stock at ${item.location || 'N/A'}.`,
          id: item.id,
        });
      }
    });
  }
  // Example 3: Action-oriented search
  if (lowerQuery.includes('register') && lowerQuery.includes('patient')) {
    results.push({
      type: 'Action',
      title: 'Register a New Patient',
      description: 'Open the new patient registration form.',
    });
  }
  if (results.length === 0) {
    return [{
      type: 'Action',
      title: 'No smart results found',
      description: 'Try asking a question like "how many Paracetamol do we have?" or "patient with phone 555".',
    }];
  }
  return results;
}