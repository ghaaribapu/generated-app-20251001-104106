import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { X, Lightbulb, Pill } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import { Button } from '../ui/button';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import type { SymptomCheckResponse } from '@shared/types';
interface SymptomCheckerDialogProps {
  isOpen: boolean;
  onClose: () => void;
}
const allSymptoms = ['Fever', 'Headache', 'Cough', 'Allergy', 'Pain', 'Flu'];
export function SymptomCheckerDialog({ isOpen, onClose }: SymptomCheckerDialogProps) {
  const [selectedSymptoms, setSelectedSymptoms] = React.useState<string[]>([]);
  const [recommendations, setRecommendations] = React.useState<SymptomCheckResponse | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const getSymptomRecommendations = useDataStore((state) => state.getSymptomRecommendations);
  const inventory = useDataStore((state) => state.inventory);
  const inventoryNameSet = React.useMemo(() => new Set(inventory.map(i => i.name)), [inventory]);
  const handleSelectSymptom = (symptom: string) => {
    if (!selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };
  const handleRemoveSymptom = (symptom: string) => {
    setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
  };
  const handleGetRecommendations = async () => {
    if (selectedSymptoms.length === 0) return;
    setIsLoading(true);
    const result = await getSymptomRecommendations(selectedSymptoms);
    setRecommendations(result);
    setIsLoading(false);
  };
  React.useEffect(() => {
    if (!isOpen) {
      setSelectedSymptoms([]);
      setRecommendations(null);
    }
  }, [isOpen]);
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>AI-Powered Symptom Checker</DialogTitle>
          <DialogDescription>
            Select patient symptoms to get AI-generated medicine suggestions. This is not a substitute for professional medical advice.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div>
            <h3 className="font-semibold mb-2">1. Select Symptoms</h3>
            <Command className="rounded-lg border shadow-sm">
              <CommandInput placeholder="Type to search symptoms..." />
              <CommandList>
                <CommandEmpty>No symptoms found.</CommandEmpty>
                <CommandGroup>
                  {allSymptoms.map(symptom => (
                    <CommandItem
                      key={symptom}
                      onSelect={() => handleSelectSymptom(symptom)}
                      disabled={selectedSymptoms.includes(symptom)}
                    >
                      {symptom}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
            <div className="mt-4 space-y-2">
              <h4 className="font-semibold text-sm">Selected:</h4>
              <div className="flex flex-wrap gap-2 min-h-[2.5rem]">
                {selectedSymptoms.length > 0 ? selectedSymptoms.map(symptom => (
                  <Badge key={symptom} variant="secondary">
                    {symptom}
                    <button onClick={() => handleRemoveSymptom(symptom)} className="ml-1.5">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )) : <p className="text-sm text-muted-foreground">No symptoms selected.</p>}
              </div>
            </div>
            <Button onClick={handleGetRecommendations} disabled={selectedSymptoms.length === 0 || isLoading} className="w-full mt-4">
              {isLoading ? <LoadingSpinner /> : 'Get Recommendations'}
            </Button>
          </div>
          <div>
            <h3 className="font-semibold mb-2 flex items-center"><Lightbulb className="h-4 w-4 mr-2 text-yellow-500" />2. Recommendations</h3>
            <div className="p-4 border rounded-lg bg-muted/50 min-h-[200px] max-h-[40vh] overflow-y-auto">
              {isLoading ? (
                <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>
              ) : recommendations ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold">Summary</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{recommendations.recommendation}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Suggested Medicines</h4>
                    <div className="space-y-2">
                      {recommendations.suggestedMedicines.map(med => (
                        <div key={med.name} className="p-2 border-l-4 rounded-r-md bg-background" style={{ borderLeftColor: inventoryNameSet.has(med.name) ? 'hsl(var(--primary))' : 'hsl(var(--destructive))' }}>
                          <div className="flex items-center justify-between">
                            <span className="font-medium flex items-center"><Pill className="h-4 w-4 mr-2" />{med.name}</span>
                            {inventoryNameSet.has(med.name) ? (
                              <Badge variant="outline" className="text-green-600 border-green-400">In Stock</Badge>
                            ) : (
                              <Badge variant="destructive">Out of Stock</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground pl-6">{med.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center pt-8">Select symptoms and click "Get Recommendations".</p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}