'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAvailabilityById, updateDriverAvailability, selectDriverAvailability } from '@/store/slices/driverAvailabilitySlice';
import { fetchDriversByCompany, selectTransportDriver } from '@/store/slices/transportDriverSlice';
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
  driverId: string;
  date: string;
  fromTime?: string;
  toTime?: string;
  status: 'available' | 'assigned' | 'on_leave';
  bookingId?: string;
  assignedVehicleId?: string;
  leaveType?: 'casual_leave' | 'sick_leave';
  leaveReason?: string;
  notes?: string;
}

const EditDriverAvailabilityPage = ({ params }: { params: Promise<{ id: string; availabilityId: string }> }) => {
  const { id: supplierId, availabilityId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentAvailability, loading, error } = useAppSelector(selectDriverAvailability);
  const { drivers } = useAppSelector(selectTransportDriver);
  const { vehicles } = useAppSelector(selectTransportVehicle);

  useEffect(() => {
    dispatch(fetchDriversByCompany(supplierId));
    dispatch(fetchVehiclesByCompany(supplierId));
    dispatch(fetchAvailabilityById(availabilityId));
  }, [dispatch, supplierId, availabilityId]);

  const form = useForm<AvailabilityFormValues>({
    defaultValues: {
      driverId: '',
      date: '',
      fromTime: '',
      toTime: '',
      status: 'available',
      bookingId: '',
      assignedVehicleId: '',
      leaveType: undefined,
      leaveReason: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (currentAvailability) {
      const formatDateForInput = (dateStr: string | null) => {
        if (!dateStr) return '';
        try {
          return new Date(dateStr).toISOString().split('T')[0];
        } catch {
          return '';
        }
      };

      const formatDateTimeForInput = (dateStr: string | null) => {
        if (!dateStr) return '';
        try {
          const date = new Date(dateStr);
          return date.toISOString().slice(0, 16);
        } catch {
          return '';
        }
      };

      form.reset({
        driverId: currentAvailability.driverId,
        date: formatDateForInput(currentAvailability.date),
        fromTime: formatDateTimeForInput(currentAvailability.fromTime),
        toTime: formatDateTimeForInput(currentAvailability.toTime),
        status: currentAvailability.status,
        bookingId: currentAvailability.bookingId ?? '',
        assignedVehicleId: currentAvailability.assignedVehicleId ?? '',
        leaveType: currentAvailability.leaveType ?? undefined,
        leaveReason: currentAvailability.leaveReason ?? '',
        notes: currentAvailability.notes ?? '',
      });
    }
  }, [currentAvailability, form]);

  const onSubmit = async (data: AvailabilityFormValues) => {
    // Build payload, only include fromTime/toTime if they have values
    const payload: any = {
      driverId: data.driverId,
      date: data.date,
      status: data.status,
      bookingId: data.bookingId || null,
      assignedVehicleId: data.assignedVehicleId || null,
      leaveType: data.leaveType || null,
      leaveReason: data.leaveReason || null,
      notes: data.notes || null,
    };

    // Only add fromTime and toTime if they are provided
    if (data.fromTime) {
      payload.fromTime = new Date(data.fromTime);
    }
    if (data.toTime) {
      payload.toTime = new Date(data.toTime);
    }

    const result = await dispatch(
      updateDriverAvailability({
        id: availabilityId,
        data: payload,
      })
    );

    if (updateDriverAvailability.fulfilled.match(result)) {
      router.push(`/company/suppliers/${supplierId}/driver-calendar`);
    }
  };

  if (loading && !currentAvailability) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push(`/company/suppliers/${supplierId}/driver-calendar`)}
          >
            ← Back to Calendar
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Edit Driver Availability</h1>
          <p className="mt-2 text-muted-foreground">
            Update availability entry
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Driver Selection */}
              <FormField
                control={form.control}
                name="driverId"
                rules={{ required: 'Driver is required' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Driver *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select driver" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {drivers.map((driver) => (
                          <SelectItem key={driver.id} value={driver.id}>
                            {driver.fullName}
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

              {/* Status & Assignment */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Status & Assignment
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
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="assigned">Assigned</SelectItem>
                          <SelectItem value="on_leave">On Leave</SelectItem>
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
                        <Input placeholder="Enter booking ID if assigned" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="assignedVehicleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assigned Vehicle</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select vehicle if assigned" />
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
              </div>

              {/* Leave Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Leave Details
                </h3>

                <FormField
                  control={form.control}
                  name="leaveType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Leave Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select leave type if on leave" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="casual_leave">Casual Leave</SelectItem>
                          <SelectItem value="sick_leave">Sick Leave</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="leaveReason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Leave Reason</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter reason for leave" {...field} />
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
                  onClick={() => router.push(`/company/suppliers/${supplierId}/driver-calendar`)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Availability'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default EditDriverAvailabilityPage;
