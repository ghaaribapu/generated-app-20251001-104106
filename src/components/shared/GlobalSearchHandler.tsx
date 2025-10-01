import * as React from 'react';
import { useDataStore } from '@/store/dataStore';
import type { Patient } from '@shared/types';
interface GlobalSearchHandlerProps {
  onPatientSelect: (patient: Patient) => void;
  // onInventorySelect: (inventoryItem: InventoryItem) => void; // Can be extended
}
export function GlobalSearchHandler({ onPatientSelect }: GlobalSearchHandlerProps) {
  const selection = useDataStore((state) => state.globalSearchSelection);
  const setSelection = useDataStore((state) => state.setGlobalSearchSelection);
  const patients = useDataStore((state) => state.patients);
  React.useEffect(() => {
    if (selection) {
      if (selection.type === 'patient') {
        const patient = patients.find(p => p.id === selection.id);
        if (patient) {
          onPatientSelect(patient);
        }
      }
      // Can be extended for inventory items
      // if (selection.type === 'inventory') { ... }
      // Reset selection after handling
      setSelection(null);
    }
  }, [selection, setSelection, patients, onPatientSelect]);
  return null; // This component does not render anything
}