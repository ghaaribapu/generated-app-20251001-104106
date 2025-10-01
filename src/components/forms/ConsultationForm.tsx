import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useDataStore } from '@/store/dataStore';
import type { QueueItem, InventoryItem } from '@shared/types';
import { PlusCircle, Trash2, Check, ChevronsUpDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
const prescriptionItemSchema = z.object({
  inventoryId: z.string().optional(),
  name: z.string().min(1, 'Name is required'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
  dosage: z.string().min(1, 'Dosage is required'),
  isManual: z.boolean().default(false),
});
const consultationSchema = z.object({
  notes: z.string().min(1, 'Consultation notes are required'),
  diagnosis: z.string().min(1, 'Diagnosis is required'),
  prescriptionItems: z.array(prescriptionItemSchema).optional(),
});
type ConsultationFormValues = z.infer<typeof consultationSchema>;
interface ConsultationFormProps {
  patient: QueueItem;
}
const quickNoteTemplates = {
  "Common Cold": "Patient presents with symptoms of a common cold: runny nose, sore throat, and cough. Advised rest and fluids.",
  "Follow-up": "Follow-up visit for previously discussed condition. Patient reports improvement in symptoms.",
  "Vitals Stable": "Patient's vitals are stable. BP: 120/80, HR: 72, Temp: 98.6°F.",
};
export function ConsultationForm({ patient }: ConsultationFormProps) {
  const inventory = useDataStore((state) => state.inventory);
  const completeConsultation = useDataStore((state) => state.completeConsultation);
  const form = useForm<ConsultationFormValues>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      notes: '',
      diagnosis: '',
      prescriptionItems: [],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'prescriptionItems',
  });
  const onSubmit = async (data: ConsultationFormValues) => {
    const submissionData = {
      ...data,
      prescriptionItems: data.prescriptionItems?.map(({ isManual, ...item }) => item),
    };
    await completeConsultation(patient.id, patient, submissionData);
  };
  const addQuickNote = (template: keyof typeof quickNoteTemplates) => {
    const currentNotes = form.getValues('notes');
    const newNotes = currentNotes ? `${currentNotes}\n\n${quickNoteTemplates[template]}` : quickNoteTemplates[template];
    form.setValue('notes', newNotes, { shouldValidate: true });
  };
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Consultation Notes</FormLabel>
                <FormControl>
                  <Textarea placeholder="Patient reported symptoms..." {...field} rows={5} />
                </FormControl>
                <div className="flex flex-wrap gap-2 pt-2">
                  {(Object.keys(quickNoteTemplates) as Array<keyof typeof quickNoteTemplates>).map(key => (
                    <Button key={key} type="button" variant="outline" size="sm" onClick={() => addQuickNote(key)}>
                      {key}
                    </Button>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="diagnosis"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Diagnosis</FormLabel>
                <FormControl>
                  <Textarea placeholder="e.g., Common cold" {...field} rows={5} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2">Prescription</h3>
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-2 p-3 border rounded-lg bg-muted/50">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                  {field.isManual ? (
                    <FormField
                      control={form.control}
                      name={`prescriptionItems.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Medication (Manual)</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter medication name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <FormField
                      control={form.control}
                      name={`prescriptionItems.${index}.inventoryId`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Medication</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value && "text-muted-foreground")}>
                                  {field.value ? inventory.find(i => i.id === field.value)?.name : "Select medication"}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                              <Command>
                                <CommandInput placeholder="Search inventory..." />
                                <CommandList>
                                  <CommandEmpty>No item found.</CommandEmpty>
                                  <CommandGroup>
                                    {inventory.map((item: InventoryItem) => (
                                      <CommandItem
                                        value={item.name}
                                        key={item.id}
                                        onSelect={() => {
                                          form.setValue(`prescriptionItems.${index}.inventoryId`, item.id);
                                          form.setValue(`prescriptionItems.${index}.name`, item.name);
                                        }}
                                      >
                                        <Check className={cn("mr-2 h-4 w-4", item.id === field.value ? "opacity-100" : "opacity-0")} />
                                        {item.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  <FormField
                    control={form.control}
                    name={`prescriptionItems.${index}.quantity`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="e.g., 10" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`prescriptionItems.${index}.dosage`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dosage</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 1 tablet twice a day" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="mt-8">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ inventoryId: '', name: '', quantity: 1, dosage: '', isManual: false })}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add from Inventory
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => append({ inventoryId: undefined, name: '', quantity: 1, dosage: '', isManual: true })}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Manual Entry
            </Button>
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Completing...' : 'Complete Consultation & Create Prescription'}
        </Button>
      </form>
    </Form>
  );
}