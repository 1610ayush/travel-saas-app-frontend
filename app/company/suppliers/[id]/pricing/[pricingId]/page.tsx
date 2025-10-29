'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchPricingById, updatePricing, selectTransportPricing } from '@/store/slices/transportPricingSlice';
import { fetchVehicleTypes, selectVehicleType } from '@/store/slices/vehicleTypeSlice';
import { fetchVehiclesByCompany, selectTransportVehicle } from '@/store/slices/transportVehicleSlice';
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

interface PricingFormValues {
  vehicleTypeId: string;
  vehicleId?: string;
  pricingType: 'package' | 'rental' | 'per_km' | 'per_hour' | 'per_day' | 'per_seat';
  pricingName?: string;
  fromCityId?: number;
  toCityId?: number;
  routeType?: 'local' | 'outstation' | 'airport';
  basePrice: number;
  currency: string;
  perKmRate?: number;
  perHourRate?: number;
  perDayRate?: number;
  perSeatRate?: number;
  packageDays?: number;
  packageKmIncluded?: number;
  extraKmRate?: number;
  extraHourRate?: number;
  extraDayRate?: number;
  driverAllowancePerDay: number;
  driverNightCharges?: number;
  minKm?: number;
  minHours?: number;
  minDays?: number;
  roundTripDiscountPercent?: number;
  minKmDay?: number;
  baseCityId?: number;
  tollChargesIncluded: boolean;
  parkingChargesIncluded: boolean;
  permitChargesIncluded: boolean;
  statePermitCharges?: string;
  hillStationCharges?: string;
  gstVatApplicable: boolean;
  gstVatPercent: number;
  otherTaxes?: string;
  validFrom?: string;
  validTo?: string;
  inclusions?: string;
  exclusions?: string;
  termsAndConditions?: string;
  cancellationPolicy?: string;
  isActive: boolean;
  priority: number;
}

const EditPricingPage = ({ params }: { params: Promise<{ id: string; pricingId: string }> }) => {
  const { id: supplierId, pricingId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentPricing, loading, error } = useAppSelector(selectTransportPricing);
  const { vehicleTypes } = useAppSelector(selectVehicleType);
  const { vehicles } = useAppSelector(selectTransportVehicle);

  useEffect(() => {
    dispatch(fetchVehicleTypes({ page: 1, limit: 100 }));
    dispatch(fetchVehiclesByCompany(supplierId));
    dispatch(fetchPricingById(pricingId));
  }, [dispatch, supplierId, pricingId]);

  const form = useForm<PricingFormValues>({
    defaultValues: {
      vehicleTypeId: '',
      vehicleId: '',
      pricingType: 'per_km',
      pricingName: '',
      fromCityId: undefined,
      toCityId: undefined,
      routeType: undefined,
      basePrice: 0,
      currency: 'INR',
      perKmRate: undefined,
      perHourRate: undefined,
      perDayRate: undefined,
      perSeatRate: undefined,
      packageDays: undefined,
      packageKmIncluded: undefined,
      extraKmRate: undefined,
      extraHourRate: undefined,
      extraDayRate: undefined,
      driverAllowancePerDay: 0,
      driverNightCharges: undefined,
      minKm: undefined,
      minHours: undefined,
      minDays: undefined,
      roundTripDiscountPercent: undefined,
      minKmDay: undefined,
      baseCityId: undefined,
      tollChargesIncluded: false,
      parkingChargesIncluded: false,
      permitChargesIncluded: false,
      statePermitCharges: '',
      hillStationCharges: '',
      gstVatApplicable: true,
      gstVatPercent: 5,
      otherTaxes: '',
      validFrom: '',
      validTo: '',
      inclusions: '',
      exclusions: '',
      termsAndConditions: '',
      cancellationPolicy: '',
      isActive: true,
      priority: 1,
    },
  });

  useEffect(() => {
    if (currentPricing) {
      // Format dates for date inputs
      const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return '';
        try {
          return new Date(dateString).toISOString().split('T')[0];
        } catch {
          return '';
        }
      };

      // Convert objects/arrays to JSON strings
      const stringifyIfExists = (value: any) => {
        if (!value) return '';
        try {
          return JSON.stringify(value, null, 2);
        } catch {
          return '';
        }
      };

      form.reset({
        vehicleTypeId: currentPricing.vehicleTypeId || '',
        vehicleId: currentPricing.vehicleId || '',
        pricingType: currentPricing.pricingType,
        pricingName: currentPricing.pricingName ?? '',
        fromCityId: currentPricing.fromCityId ?? undefined,
        toCityId: currentPricing.toCityId ?? undefined,
        routeType: currentPricing.routeType ?? undefined,
        basePrice: currentPricing.basePrice,
        currency: currentPricing.currency,
        perKmRate: currentPricing.perKmRate ?? undefined,
        perHourRate: currentPricing.perHourRate ?? undefined,
        perDayRate: currentPricing.perDayRate ?? undefined,
        perSeatRate: currentPricing.perSeatRate ?? undefined,
        packageDays: currentPricing.packageDays ?? undefined,
        packageKmIncluded: currentPricing.packageKmIncluded ?? undefined,
        extraKmRate: currentPricing.extraKmRate ?? undefined,
        extraHourRate: currentPricing.extraHourRate ?? undefined,
        extraDayRate: currentPricing.extraDayRate ?? undefined,
        driverAllowancePerDay: currentPricing.driverAllowancePerDay,
        driverNightCharges: currentPricing.driverNightCharges ?? undefined,
        minKm: currentPricing.minKm ?? undefined,
        minHours: currentPricing.minHours ?? undefined,
        minDays: currentPricing.minDays ?? undefined,
        roundTripDiscountPercent: currentPricing.roundTripDiscountPercent ?? undefined,
        minKmDay: currentPricing.minKmDay ?? undefined,
        baseCityId: currentPricing.baseCityId ?? undefined,
        tollChargesIncluded: currentPricing.tollChargesIncluded,
        parkingChargesIncluded: currentPricing.parkingChargesIncluded,
        permitChargesIncluded: currentPricing.permitChargesIncluded,
        statePermitCharges: stringifyIfExists(currentPricing.statePermitCharges),
        hillStationCharges: stringifyIfExists(currentPricing.hillStationCharges),
        gstVatApplicable: currentPricing.gstVatApplicable,
        gstVatPercent: currentPricing.gstVatPercent,
        otherTaxes: stringifyIfExists(currentPricing.otherTaxes),
        validFrom: formatDate(currentPricing.validFrom),
        validTo: formatDate(currentPricing.validTo),
        inclusions: stringifyIfExists(currentPricing.inclusions),
        exclusions: stringifyIfExists(currentPricing.exclusions),
        termsAndConditions: currentPricing.termsAndConditions ?? '',
        cancellationPolicy: currentPricing.cancellationPolicy ?? '',
        isActive: currentPricing.isActive,
        priority: currentPricing.priority,
      });
    }
  }, [currentPricing, form]);

  const onSubmit = async (data: PricingFormValues) => {
    // Parse JSON strings
    let statePermitCharges, hillStationCharges, otherTaxes, inclusions, exclusions;
    try {
      if (data.statePermitCharges) {
        statePermitCharges = JSON.parse(data.statePermitCharges);
      }
      if (data.hillStationCharges) {
        hillStationCharges = JSON.parse(data.hillStationCharges);
      }
      if (data.otherTaxes) {
        otherTaxes = JSON.parse(data.otherTaxes);
      }
      if (data.inclusions) {
        inclusions = JSON.parse(data.inclusions);
      }
      if (data.exclusions) {
        exclusions = JSON.parse(data.exclusions);
      }
    } catch (error) {
      alert('Invalid JSON format in one or more fields. Please check your input.');
      return;
    }

    // Explicitly construct payload, converting undefined to null
    const payload = {
      vehicleTypeId: data.vehicleTypeId,
      vehicleId: data.vehicleId || null,
      pricingType: data.pricingType,
      pricingName: data.pricingName || null,
      fromCityId: data.fromCityId ?? null,
      toCityId: data.toCityId ?? null,
      routeType: data.routeType || null,
      basePrice: data.basePrice,
      currency: data.currency,
      perKmRate: data.perKmRate ?? null,
      perHourRate: data.perHourRate ?? null,
      perDayRate: data.perDayRate ?? null,
      perSeatRate: data.perSeatRate ?? null,
      packageDays: data.packageDays ?? null,
      packageKmIncluded: data.packageKmIncluded ?? null,
      extraKmRate: data.extraKmRate ?? null,
      extraHourRate: data.extraHourRate ?? null,
      extraDayRate: data.extraDayRate ?? null,
      driverAllowancePerDay: data.driverAllowancePerDay,
      driverNightCharges: data.driverNightCharges ?? null,
      minKm: data.minKm ?? null,
      minHours: data.minHours ?? null,
      minDays: data.minDays ?? null,
      roundTripDiscountPercent: data.roundTripDiscountPercent ?? null,
      minKmDay: data.minKmDay ?? null,
      baseCityId: data.baseCityId ?? null,
      tollChargesIncluded: data.tollChargesIncluded,
      parkingChargesIncluded: data.parkingChargesIncluded,
      permitChargesIncluded: data.permitChargesIncluded,
      statePermitCharges: statePermitCharges || null,
      hillStationCharges: hillStationCharges || null,
      gstVatApplicable: data.gstVatApplicable,
      gstVatPercent: data.gstVatPercent,
      otherTaxes: otherTaxes || null,
      validFrom: data.validFrom || null,
      validTo: data.validTo || null,
      inclusions: inclusions || null,
      exclusions: exclusions || null,
      termsAndConditions: data.termsAndConditions || null,
      cancellationPolicy: data.cancellationPolicy || null,
      isActive: data.isActive,
      priority: data.priority,
    };

    const result = await dispatch(
      updatePricing({
        id: pricingId,
        data: payload,
      })
    );

    if (updatePricing.fulfilled.match(result)) {
      router.push(`/company/suppliers/${supplierId}/pricing`);
    }
  };

  const activeVehicleTypes = vehicleTypes.filter(vt => vt.isActive);

  if (loading && !currentPricing) {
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
            onClick={() => router.push(`/company/suppliers/${supplierId}/pricing`)}
          >
            ← Back to Pricing
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Edit Pricing</h1>
          <p className="mt-2 text-muted-foreground">
            Update pricing configuration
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

                <FormField
                  control={form.control}
                  name="pricingName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pricing Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Delhi Airport Transfer" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="pricingType"
                    rules={{ required: 'Pricing type is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pricing Type *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select pricing type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="package">Package</SelectItem>
                            <SelectItem value="rental">Rental</SelectItem>
                            <SelectItem value="per_km">Per Km</SelectItem>
                            <SelectItem value="per_hour">Per Hour</SelectItem>
                            <SelectItem value="per_day">Per Day</SelectItem>
                            <SelectItem value="per_seat">Per Seat</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="vehicleTypeId"
                    rules={{ required: 'Vehicle type is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Type *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select vehicle type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {activeVehicleTypes.map((vt) => (
                              <SelectItem key={vt.id} value={vt.id}>
                                {vt.category} - {vt.model || vt.make}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="vehicleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specific Vehicle (Optional)</FormLabel>
                      <div className="flex gap-2">
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || undefined}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select specific vehicle or leave blank" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {vehicles.map((vehicle) => (
                              <SelectItem key={vehicle.id} value={vehicle.id}>
                                {vehicle.vehicleName || vehicle.vehicleRegistrationNumber}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {field.value && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => field.onChange('')}
                          >
                            Clear
                          </Button>
                        )}
                      </div>
                      <FormDescription>
                        Leave blank to apply to all vehicles of this type
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Route Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Route Information
                </h3>

                <FormField
                  control={form.control}
                  name="routeType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Route Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select route type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="local">Local</SelectItem>
                          <SelectItem value="outstation">Outstation</SelectItem>
                          <SelectItem value="airport">Airport</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="fromCityId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>From City ID</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="1"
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
                    name="toCityId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>To City ID</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="2"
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
                    name="baseCityId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Base City ID</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="1"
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
              </div>

              {/* Base Pricing */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Base Pricing
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="basePrice"
                    rules={{ required: 'Base price is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Base Price *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="1000"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="currency"
                    rules={{ required: 'Currency is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency *</FormLabel>
                        <FormControl>
                          <Input placeholder="INR" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Rate Configuration */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Rate Configuration
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="perKmRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Per Km Rate</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="10"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="perHourRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Per Hour Rate</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="100"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="perDayRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Per Day Rate</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="2000"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="perSeatRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Per Seat Rate</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="500"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Package Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Package Details
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="packageDays"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Package Days</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="3"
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
                    name="packageKmIncluded"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Package Km Included</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="300"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="extraKmRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Extra Km Rate</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="15"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="extraHourRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Extra Hour Rate</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="150"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="extraDayRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Extra Day Rate</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="2500"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Allowances & Minimums */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Allowances & Minimums
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="driverAllowancePerDay"
                    rules={{ required: 'Driver allowance is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Driver Allowance Per Day *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="400"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="driverNightCharges"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Driver Night Charges</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="200"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="minKm"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Km</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="80"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="minHours"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Hours</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="8"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="minDays"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Days</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="1"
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
                    name="minKmDay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Km Per Day</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="250"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Discounts */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Discounts
                </h3>

                <FormField
                  control={form.control}
                  name="roundTripDiscountPercent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Round Trip Discount (%)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          placeholder="10"
                          {...field}
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Included Charges */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Included Charges
                </h3>

                <div className="space-y-3">
                  <FormField
                    control={form.control}
                    name="tollChargesIncluded"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Toll Charges Included</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="parkingChargesIncluded"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Parking Charges Included</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="permitChargesIncluded"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Permit Charges Included</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="statePermitCharges"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State Permit Charges (JSON)</FormLabel>
                        <FormControl>
                          <textarea
                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder='{"MH": 500, "GJ": 400}'
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          JSON object mapping states to permit charges
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hillStationCharges"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hill Station Charges (JSON)</FormLabel>
                        <FormControl>
                          <textarea
                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder='{"shimla": 300, "manali": 400}'
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          JSON object mapping hill stations to charges
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Tax Configuration */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Tax Configuration
                </h3>

                <FormField
                  control={form.control}
                  name="gstVatApplicable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>GST/VAT Applicable</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="gstVatPercent"
                    rules={{ required: 'GST/VAT percent is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GST/VAT Percent *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            placeholder="5"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="otherTaxes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Other Taxes (JSON)</FormLabel>
                        <FormControl>
                          <textarea
                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder='{"service_tax": 2.5}'
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          JSON object for additional taxes
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Validity Period */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Validity Period
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="validFrom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Valid From</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="validTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Valid To</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Terms & Conditions
                </h3>

                <FormField
                  control={form.control}
                  name="inclusions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Inclusions (JSON Array)</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder='["Fuel", "Driver allowance", "Insurance"]'
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        JSON array of included items
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="exclusions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exclusions (JSON Array)</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder='["Toll charges", "Parking fees", "Entry tickets"]'
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        JSON array of excluded items
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="termsAndConditions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Terms and Conditions</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="Enter detailed terms and conditions..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cancellationPolicy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cancellation Policy</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="Enter cancellation policy..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Configuration */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Configuration
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="priority"
                    rules={{ required: 'Priority is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            placeholder="1"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : 1)}
                          />
                        </FormControl>
                        <FormDescription>
                          Lower number = higher priority
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 pt-8">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Is Active</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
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
                  onClick={() => router.push(`/company/suppliers/${supplierId}/pricing`)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Pricing'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default EditPricingPage;
