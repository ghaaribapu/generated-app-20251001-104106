import * as React from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { useDataStore } from '@/store/dataStore';
import { User, Package, Search, Sparkles } from 'lucide-react';
import type { SmartSearchResult } from '@shared/types';
export function GlobalSearch() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [smartResults, setSmartResults] = React.useState<SmartSearchResult[]>([]);
  const [isSmartSearching, setIsSmartSearching] = React.useState(false);
  const patients = useDataStore((state) => state.patients);
  const inventory = useDataStore((state) => state.inventory);
  const getSmartSearchResults = useDataStore((state) => state.getSmartSearchResults);
  const setGlobalSearchSelection = useDataStore((state) => state.setGlobalSearchSelection);
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);
  const handleSmartSearch = async () => {
    if (!query) return;
    setIsSmartSearching(true);
    const results = await getSmartSearchResults(query);
    setSmartResults(results);
    setIsSmartSearching(false);
  };
  const handleSelect = (type: 'patient' | 'inventory', id: string) => {
    setGlobalSearchSelection({ type, id });
    setOpen(false);
  };
  const filteredPatients = query
    ? patients.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.mrn.toLowerCase().includes(query.toLowerCase())
      )
    : [];
  const filteredInventory = query
    ? inventory.filter(i =>
        i.name.toLowerCase().includes(query.toLowerCase())
      )
    : [];
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-sm text-muted-foreground flex items-center gap-2 border rounded-md px-3 py-2 w-full md:w-1/2 lg:w-1/3 hover:bg-accent transition-colors"
      >
        <Search className="h-4 w-4" />
        Search patients, inventory...
        <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Type to search or ask a question..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {query && (
            <>
              {filteredPatients.length > 0 && (
                <CommandGroup heading="Patients">
                  {filteredPatients.slice(0, 5).map((patient) => (
                    <CommandItem key={patient.id} onSelect={() => handleSelect('patient', patient.id)}>
                      <User className="mr-2 h-4 w-4" />
                      <span>{patient.name} ({patient.mrn})</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {filteredInventory.length > 0 && (
                <CommandGroup heading="Inventory">
                  {filteredInventory.slice(0, 5).map((item) => (
                    <CommandItem key={item.id} onSelect={() => handleSelect('inventory', item.id)}>
                      <Package className="mr-2 h-4 w-4" />
                      <span>{item.name}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              <CommandSeparator />
            </>
          )}
          {smartResults.length > 0 && (
            <CommandGroup heading="Smart Search Results">
              {smartResults.map((result, index) => (
                <CommandItem key={index} onSelect={() => {
                  if (result.id && (result.type === 'Patient' || result.type === 'Inventory')) {
                    handleSelect(result.type.toLowerCase() as 'patient' | 'inventory', result.id);
                  }
                  setOpen(false);
                }}>
                  <Sparkles className="mr-2 h-4 w-4 text-primary" />
                  <div>
                    <p>{result.title}</p>
                    <p className="text-xs text-muted-foreground">{result.description}</p>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          <CommandEmpty>
            {isSmartSearching ? 'Thinking...' : 'No results found.'}
          </CommandEmpty>
        </CommandList>
        <div className="p-2 border-t">
          <button
            onClick={handleSmartSearch}
            disabled={!query || isSmartSearching}
            className="text-xs w-full p-2 rounded-md flex items-center justify-center gap-2 bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {isSmartSearching ? 'Searching...' : 'Ask AI Smart Search'}
          </button>
        </div>
      </CommandDialog>
    </>
  );
}