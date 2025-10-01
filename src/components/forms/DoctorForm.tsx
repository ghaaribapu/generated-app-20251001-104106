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
import { useDataStore } from '@/store/dataStore';
import type { Doctor } from '@shared/types';
import { useEffect } from 'react';
import { Switch } from '../ui/switch';
import { Separator } from '../ui/separator';
const dayAvailabilitySchema = z.object({
  dayOfWeek: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:mm)"),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:mm)"),
  isEnabled: z.boolean(),
});
const doctorSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  qualifications: z.string().min(2, 'Qualifications are required'),
  availability: z.array(dayAvailabilitySchema),
});
type DoctorFormValues = z.infer<typeof doctorSchema>;
interface DoctorFormProps {
  initialData?: Doctor;
  onSuccess?: () => void;
}
export function DoctorForm({ initialData, onSuccess }: DoctorFormProps) {
  const addDoctor = useDataStore((state) => state.addDoctor);
  const updateDoctor = useDataStore((state) => state.updateDoctor);
  const defaultAvailability = [
    { dayOfWeek: 'Monday', startTime: '09:00', endTime: '17:00', isEnabled: true },
    { dayOfWeek: 'Tuesday', startTime: '09:00', endTime: '17:00', isEnabled: true },
    { dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '17:00', isEnabled: true },
    { dayOfWeek: 'Thursday', startTime: '09:00', endTime: '17:00', isEnabled: true },
    { dayOfWeek: 'Friday', startTime: '09:00', endTime: '17:00', isEnabled: true },
    { dayOfWeek: 'Saturday', startTime: '10:00', endTime: '14:00', isEnabled: false },
    { dayOfWeek: 'Sunday', startTime: '10:00', endTime: '14:00', isEnabled: false },
  ];
  const form = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: initialData || {
      name: '',
      qualifications: '',
      availability: defaultAvailability,
    },
  });
  const { fields } = useFieldArray({
    control: form.control,
    name: 'availability',
  });
  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);
  const onSubmit = async (data: DoctorFormValues) => {
    if (initialData) {
      await updateDoctor(initialData.id, data);
    } else {
      await addDoctor(data);
    }
    onSuccess?.();
  };
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Dr. John Smith" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="qualifications"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Qualifications</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., MBBS, MD" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Separator />
        <div>
          <h3 className="text-lg font-semibold mb-2">Weekly Availability</h3>
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-4">
                  <FormField
                    control={form.control}
                    name={`availability.${index}.isEnabled`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <span className="font-medium w-24">{field.dayOfWeek}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FormField
                    control={form.control}
                    name={`availability.${index}.startTime`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input type="time" {...field} disabled={!form.watch(`availability.${index}.isEnabled`)} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <span>-</span>
                  <FormField
                    control={form.control}
                    name={`availability.${index}.endTime`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input type="time" {...field} disabled={!form.watch(`availability.${index}.isEnabled`)} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Saving...' : (initialData ? 'Update Doctor' : 'Add Doctor')}
        </Button>
      </form>
    </Form>
  );
}