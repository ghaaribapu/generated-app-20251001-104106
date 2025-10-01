export const symptomToMedicineMap: Record<string, string[]> = {
  'Fever': ['Paracetamol', 'Ibuprofen'],
  'Headache': ['Aspirin', 'Paracetamol', 'Ibuprofen'],
  'Cough': ['Dextromethorphan', 'Guaifenesin'],
  'Allergy': ['Loratadine', 'Cetirizine'],
  'Pain': ['Ibuprofen', 'Naproxen', 'Aspirin'],
  'Flu': ['Oseltamivir', 'Paracetamol'],
};
export const drugInteractions: Record<string, { interactsWith: string[], warning: string }> = {
  'Aspirin': {
    interactsWith: ['Ibuprofen', 'Naproxen'],
    warning: 'Increased risk of stomach bleeding when taken with other NSAIDs like Ibuprofen or Naproxen.',
  },
  'Ibuprofen': {
    interactsWith: ['Aspirin', 'Naproxen'],
    warning: 'Increased risk of stomach bleeding when taken with other NSAIDs like Aspirin or Naproxen.',
  },
  'Warfarin': {
    interactsWith: ['Aspirin', 'Ibuprofen'],
    warning: 'Increased risk of bleeding when taken with NSAIDs like Aspirin or Ibuprofen.',
  },
};
export function checkInteractions(medicationNames: string[]): string[] {
  const warnings: string[] = [];
  const medSet = new Set(medicationNames);
  for (const med of medicationNames) {
    if (drugInteractions[med]) {
      for (const interactingMed of drugInteractions[med].interactsWith) {
        if (medSet.has(interactingMed)) {
          const warning = `Potential interaction between ${med} and ${interactingMed}: ${drugInteractions[med].warning}`;
          // Avoid duplicate warnings
          if (!warnings.some(w => w.includes(med) && w.includes(interactingMed))) {
            warnings.push(warning);
          }
        }
      }
    }
  }
  return warnings;
}