'use client';

import { use, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createInventoryAvailability, selectInventoryAvailability } from '@/store/slices/inventoryAvailabilitySlice';
import { fetchVehiclesByCompany, selectTransportVehicle } from '@/store/slices/transportVehicleSlice';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AvailabilityFormValues {
  vehicleId: string;
  date: string;
  fromTime?: string;
  toTime?: string;
  status: 'available' | 'booked' | 'blocked';
  bookingId?: string;
  blockedReason?: string;
  notes?: string;
}

const NewInventoryAvailabilityPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id: supplierId } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector(selectInventoryAvailability);
  const { vehicles } = useAppSelector(selectTransportVehicle);

  const preSelectedVehicleId = searchParams.get('vehicleId');

  useEffect(() => {
    dispatch(fetchVehiclesByCompany(supplierId));
  }, [dispatch, supplierId]);

  const form = useForm<AvailabilityFormValues>({
    defaultValues: {
      vehicleId: preSelectedVehicleId || '',
      date: '',
      fromTime: '',
      toTime: '',
      status: 'available',
      bookingId: '',
      blockedReason: '',
      notes: '',
    },
  });

  const onSubmit = async (data: AvailabilityFormValues) => {
    // Build payload, only include fromTime/toTime if they have values
    const payload: any = {
      companyId: supplierId,
      vehicleId: data.vehicleId,
      date: data.date,
      status: data.status,
      bookingId: data.bookingId || null,
      blockedReason: data.blockedReason || null,
      notes: data.notes || null,
    };

    // Only add fromTime and toTime if they are provided
    if (data.fromTime) {
      payload.fromTime = new Date(data.fromTime);
    }
    if (data.toTime) {
      payload.toTime = new Date(data.toTime);
    }

    const result = await dispatch(createInventoryAvailability(payload));

    if (createInventoryAvailability.fulfilled.match(result)) {
      router.push(`/company/suppliers/${supplierId}/inventory-calendar`);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push(`/company/suppliers/${supplierId}/inventory-calendar`)}
          >
            ← Back to Calendar
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Add Inventory Availability</h1>
          <p className="mt-2 text-muted-foreground">
            Create a new availability entry for a vehicle
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Vehicle Selection */}
              <FormField
                control={form.control}
                name="vehicleId"
                rules={{ required: 'Vehicle is required' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vehicle *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select vehicle" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vehicles.map((vehicle) => (
                          <SelectItem key={vehicle.id} value={vehicle.id}>
                            {vehicle.vehicleName || vehicle.vehicleRegistrationNumber || vehicle.id}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Date & Time */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Date & Time
                </h3>

                <FormField
                  control={form.control}
                  name="date"
                  rules={{ required: 'Date is required' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="fromTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>From Time (Optional)</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="toTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>To Time (Optional)</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Status & Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Status & Details
                </h3>

                <FormField
                  control={form.control}
                  name="status"
                  rules={{ required: 'Status is required' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="booked">Booked</SelectItem>
                          <SelectItem value="blocked">Blocked</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bookingId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Booking ID</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter booking ID if booked" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="blockedReason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Blocked Reason</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter reason if blocked" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="Additional notes..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {error && (
                <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(`/company/suppliers/${supplierId}/inventory-calendar`)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Availability'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default NewInventoryAvailabilityPage;
