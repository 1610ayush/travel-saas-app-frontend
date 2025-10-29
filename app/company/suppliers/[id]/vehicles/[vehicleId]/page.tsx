'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchVehicleById, updateVehicle, selectTransportVehicle } from '@/store/slices/transportVehicleSlice';
import { fetchActiveVehicleTypes, selectVehicleType } from '@/store/slices/vehicleTypeSlice';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface VehicleFormValues {
  vehicleTypeId: string;
  vehicleName?: string;
  vehicleRegistrationNumber?: string;
  vehicleIdentificationCode?: string;
  make?: string;
  model?: string;
  variant?: string;
  seatingCapacity?: number;
  transmission?: 'manual' | 'automatic' | 'amt';
  fuelType?: 'petrol' | 'diesel' | 'electric';
  acType: 'ac' | 'non_ac';
  modelYear?: number;
  color?: string;
  operationalStatus: 'active' | 'maintenance' | 'breakdown';
  statusNotes?: string;
}

const EditTransportVehiclePage = ({ params }: { params: Promise<{ id: string; vehicleId: string }> }) => {
  const { id: supplierId, vehicleId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentVehicle, loading, error } = useAppSelector(selectTransportVehicle);
  const { vehicleTypes } = useAppSelector(selectVehicleType);

  useEffect(() => {
    dispatch(fetchActiveVehicleTypes());
    dispatch(fetchVehicleById(vehicleId));
  }, [dispatch, vehicleId]);

  const form = useForm<VehicleFormValues>({
    defaultValues: {
      vehicleTypeId: '',
      vehicleName: '',
      vehicleRegistrationNumber: '',
      vehicleIdentificationCode: '',
      make: '',
      model: '',
      variant: '',
      seatingCapacity: undefined,
      transmission: 'manual',
      fuelType: 'petrol',
      acType: 'ac',
      modelYear: undefined,
      color: '',
      operationalStatus: 'active',
      statusNotes: '',
    },
  });

  useEffect(() => {
    if (currentVehicle) {
      form.reset({
        vehicleTypeId: currentVehicle.vehicleTypeId,
        vehicleName: currentVehicle.vehicleName || '',
        vehicleRegistrationNumber: currentVehicle.vehicleRegistrationNumber || '',
        vehicleIdentificationCode: currentVehicle.vehicleIdentificationCode || '',
        make: currentVehicle.make || '',
        model: currentVehicle.model || '',
        variant: currentVehicle.variant || '',
        seatingCapacity: currentVehicle.seatingCapacity ?? undefined,
        transmission: currentVehicle.transmission || 'manual',
        fuelType: currentVehicle.fuelType || 'petrol',
        acType: currentVehicle.acType,
        modelYear: currentVehicle.modelYear ?? undefined,
        color: currentVehicle.color || '',
        operationalStatus: currentVehicle.operationalStatus,
        statusNotes: currentVehicle.statusNotes || '',
      });
    }
  }, [currentVehicle, form]);

  const onSubmit = async (data: VehicleFormValues) => {
    const result = await dispatch(
      updateVehicle({
        id: vehicleId,
        data: {
          ...data,
          companyId: supplierId,
        },
      })
    );

    if (updateVehicle.fulfilled.match(result)) {
      router.push(`/company/suppliers/${supplierId}/vehicles`);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push(`/company/suppliers/${supplierId}/vehicles`)}
          >
            ← Back to Vehicles
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Edit Transport Vehicle</h1>
          <p className="mt-2 text-muted-foreground">
            Update vehicle information
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Vehicle Type & Basic Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Vehicle Type & Basic Information
                </h3>

                <FormField
                  control={form.control}
                  name="vehicleTypeId"
                  rules={{ required: 'Vehicle type is required' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle Type *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select vehicle type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {vehicleTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {type.category} - {type.make} {type.model} ({type.seatingCapacity} seats)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select the vehicle type category
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="vehicleName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Fleet Car #1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="vehicleRegistrationNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Registration Number</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., DL-01-AB-1234" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="vehicleIdentificationCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>VIN / Chassis Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Vehicle Identification Number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Vehicle Specifications */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Vehicle Specifications
                </h3>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="make"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Make</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Toyota" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Model</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Innova" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="variant"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Variant</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Crysta" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="seatingCapacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Seating Capacity</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="modelYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Model Year</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1900"
                            max={new Date().getFullYear() + 1}
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Color</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., White" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acType"
                    rules={{ required: 'AC type is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>AC Type *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="AC type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ac">AC</SelectItem>
                            <SelectItem value="non_ac">Non-AC</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="transmission"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transmission</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select transmission" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="manual">Manual</SelectItem>
                            <SelectItem value="automatic">Automatic</SelectItem>
                            <SelectItem value="amt">AMT</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="fuelType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fuel Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select fuel type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="petrol">Petrol</SelectItem>
                            <SelectItem value="diesel">Diesel</SelectItem>
                            <SelectItem value="electric">Electric</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Operational Status */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Operational Status
                </h3>

                <FormField
                  control={form.control}
                  name="operationalStatus"
                  rules={{ required: 'Operational status is required' }}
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
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="breakdown">Breakdown</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="statusNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status Notes</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="Any additional notes about the vehicle status..."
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
                  onClick={() => router.push(`/company/suppliers/${supplierId}/vehicles`)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Vehicle'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default EditTransportVehiclePage;
