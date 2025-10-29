'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchVehicleTypeById, updateVehicleType, selectVehicleType } from '@/store/slices/vehicleTypeSlice';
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
import { Checkbox } from '@/components/ui/checkbox';

interface VehicleTypeFormValues {
  category: 'sedan' | 'suv' | 'muv' | 'luxury';
  subcategory?: string;
  make?: string;
  model?: string;
  variant?: string;
  seatingCapacity: number;
  luggageCapacityLarge?: number;
  luggageCapacityMedium?: number;
  luggageCapacitySmall?: number;
  transmission?: 'manual' | 'automatic' | 'amt';
  fuelType?: 'petrol' | 'diesel' | 'electric';
  acType: 'ac' | 'non_ac';
  standardAmenities?: string;
  referenceImageUrl?: string;
  description?: string;
  isActive: boolean;
}

const EditVehicleTypePage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentVehicleType, loading, error } = useAppSelector(selectVehicleType);

  const form = useForm<VehicleTypeFormValues>({
    defaultValues: {
      category: 'sedan',
      subcategory: '',
      make: '',
      model: '',
      variant: '',
      seatingCapacity: 4,
      luggageCapacityLarge: 0,
      luggageCapacityMedium: 0,
      luggageCapacitySmall: 0,
      transmission: 'manual',
      fuelType: 'petrol',
      acType: 'ac',
      standardAmenities: '',
      referenceImageUrl: '',
      description: '',
      isActive: true,
    },
  });

  useEffect(() => {
    dispatch(fetchVehicleTypeById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentVehicleType) {
      form.reset({
        category: currentVehicleType.category,
        subcategory: currentVehicleType.subcategory || '',
        make: currentVehicleType.make || '',
        model: currentVehicleType.model || '',
        variant: currentVehicleType.variant || '',
        seatingCapacity: currentVehicleType.seatingCapacity,
        luggageCapacityLarge: currentVehicleType.luggageCapacityLarge ?? undefined,
        luggageCapacityMedium: currentVehicleType.luggageCapacityMedium ?? undefined,
        luggageCapacitySmall: currentVehicleType.luggageCapacitySmall ?? undefined,
        transmission: currentVehicleType.transmission || 'manual',
        fuelType: currentVehicleType.fuelType || 'petrol',
        acType: currentVehicleType.acType,
        standardAmenities: currentVehicleType.standardAmenities?.join(', ') || '',
        referenceImageUrl: currentVehicleType.referenceImageUrl || '',
        description: currentVehicleType.description || '',
        isActive: currentVehicleType.isActive,
      });
    }
  }, [currentVehicleType, form]);

  const onSubmit = async (data: VehicleTypeFormValues) => {
    const amenitiesArray = data.standardAmenities
      ? data.standardAmenities.split(',').map(a => a.trim()).filter(Boolean)
      : null;

    const result = await dispatch(
      updateVehicleType({
        id,
        data: {
          ...data,
          standardAmenities: amenitiesArray,
        },
      })
    );

    if (updateVehicleType.fulfilled.match(result)) {
      router.push('/admin/vehicle-types');
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/admin/vehicle-types')}
          >
            ← Back to Vehicle Types
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Edit Vehicle Type</h1>
          <p className="mt-2 text-muted-foreground">
            Update vehicle type configuration
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Basic Information
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="category"
                    rules={{ required: 'Category is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="sedan">Sedan</SelectItem>
                            <SelectItem value="suv">SUV</SelectItem>
                            <SelectItem value="muv">MUV</SelectItem>
                            <SelectItem value="luxury">Luxury</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="subcategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subcategory</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Compact, Midsize" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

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
                          <Input placeholder="e.g., Camry" {...field} />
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
                          <Input placeholder="e.g., Hybrid" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Capacity & Specifications */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Capacity & Specifications
                </h3>

                <div className="grid grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="seatingCapacity"
                    rules={{ required: 'Seating capacity is required', min: 1 }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Seating Capacity *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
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
                    name="luggageCapacityLarge"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Large Luggage</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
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
                    name="luggageCapacityMedium"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Medium Luggage</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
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
                    name="luggageCapacitySmall"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Small Luggage</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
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
                              <SelectValue placeholder="Select AC type" />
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
              </div>

              {/* Additional Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Additional Details
                </h3>

                <FormField
                  control={form.control}
                  name="standardAmenities"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Standard Amenities</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Comma-separated: GPS, Music System, WiFi"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter amenities separated by commas
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="referenceImageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Image URL</FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://example.com/image.jpg"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="Brief description of this vehicle type..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Active</FormLabel>
                        <FormDescription>
                          Make this vehicle type available for selection
                        </FormDescription>
                      </div>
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
                  onClick={() => router.push('/admin/vehicle-types')}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Vehicle Type'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default EditVehicleTypePage;
