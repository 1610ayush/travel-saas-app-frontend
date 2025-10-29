'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAuth } from '@/store/slices/authSlice';
import { fetchDriverById, updateDriver, selectTransportDriver } from '@/store/slices/transportDriverSlice';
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

interface DriverFormValues {
  fullName: string;
  phoneCountryCode: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  photoUrl?: string;
  licenseNumber: string;
  licenseType?: 'light_vehicle' | 'heavy_vehicle';
  licenseIssueDate?: string;
  licenseExpiryDate?: string;
  licenseImageUrl?: string;
  baseCityId?: number;
  languagesSpoken?: string;
  experienceYears?: number;
  dateOfBirth?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  rating?: number;
  totalTripsCompleted?: number;
  totalDistanceCoveredKm?: number;
  employmentStatus: 'active' | 'on_leave' | 'terminated';
  statusNotes?: string;
}

const EditDriverPage = ({ params }: { params: Promise<{ driverId: string }> }) => {
  const { driverId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const { currentDriver, loading, error } = useAppSelector(selectTransportDriver);

  const companyId = user?.companyId;

  const form = useForm<DriverFormValues>({
    defaultValues: {
      fullName: '',
      phoneCountryCode: '+91',
      phone: '',
      alternatePhone: '',
      email: '',
      photoUrl: '',
      licenseNumber: '',
      licenseType: 'light_vehicle',
      licenseIssueDate: '',
      licenseExpiryDate: '',
      licenseImageUrl: '',
      baseCityId: undefined,
      languagesSpoken: '',
      experienceYears: undefined,
      dateOfBirth: '',
      address: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      rating: undefined,
      totalTripsCompleted: undefined,
      totalDistanceCoveredKm: undefined,
      employmentStatus: 'active',
      statusNotes: '',
    },
  });

  useEffect(() => {
    dispatch(fetchDriverById(driverId));
  }, [dispatch, driverId]);

  useEffect(() => {
    if (currentDriver) {
      // Convert languages array to comma-separated string
      const languagesString = Array.isArray(currentDriver.languagesSpoken)
        ? currentDriver.languagesSpoken.join(', ')
        : '';

      // Format dates for date inputs (YYYY-MM-DD)
      const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return '';
        try {
          return new Date(dateString).toISOString().split('T')[0];
        } catch {
          return '';
        }
      };

      form.reset({
        fullName: currentDriver.fullName || '',
        phoneCountryCode: currentDriver.phoneCountryCode || '+91',
        phone: currentDriver.phone || '',
        alternatePhone: currentDriver.alternatePhone ?? '',
        email: currentDriver.email ?? '',
        photoUrl: currentDriver.photoUrl ?? '',
        licenseNumber: currentDriver.licenseNumber || '',
        licenseType: currentDriver.licenseType ?? 'light_vehicle',
        licenseIssueDate: formatDate(currentDriver.licenseIssueDate),
        licenseExpiryDate: formatDate(currentDriver.licenseExpiryDate),
        licenseImageUrl: currentDriver.licenseImageUrl ?? '',
        baseCityId: currentDriver.baseCityId ?? undefined,
        languagesSpoken: languagesString,
        experienceYears: currentDriver.experienceYears ?? undefined,
        dateOfBirth: formatDate(currentDriver.dateOfBirth),
        address: currentDriver.address ?? '',
        emergencyContactName: currentDriver.emergencyContactName ?? '',
        emergencyContactPhone: currentDriver.emergencyContactPhone ?? '',
        rating: currentDriver.rating ?? undefined,
        totalTripsCompleted: currentDriver.totalTripsCompleted ?? undefined,
        totalDistanceCoveredKm: currentDriver.totalDistanceCoveredKm ?? undefined,
        employmentStatus: currentDriver.employmentStatus || 'active',
        statusNotes: currentDriver.statusNotes ?? '',
      });
    }
  }, [currentDriver, form]);

  const onSubmit = async (data: DriverFormValues) => {
    const languagesArray = data.languagesSpoken
      ? data.languagesSpoken.split(',').map(lang => lang.trim()).filter(Boolean)
      : undefined;

    // Explicitly construct payload, converting null to undefined for TypeScript compatibility
    const payload = {
      fullName: data.fullName,
      phoneCountryCode: data.phoneCountryCode,
      phone: data.phone,
      alternatePhone: data.alternatePhone || undefined,
      email: data.email || undefined,
      photoUrl: data.photoUrl || undefined,
      licenseNumber: data.licenseNumber,
      licenseType: data.licenseType || undefined,
      licenseIssueDate: data.licenseIssueDate || undefined,
      licenseExpiryDate: data.licenseExpiryDate || undefined,
      licenseImageUrl: data.licenseImageUrl || undefined,
      baseCityId: data.baseCityId ?? undefined,
      languagesSpoken: languagesArray,
      experienceYears: data.experienceYears ?? undefined,
      dateOfBirth: data.dateOfBirth || undefined,
      address: data.address || undefined,
      emergencyContactName: data.emergencyContactName || undefined,
      emergencyContactPhone: data.emergencyContactPhone || undefined,
      rating: data.rating ?? undefined,
      totalTripsCompleted: data.totalTripsCompleted ?? undefined,
      totalDistanceCoveredKm: data.totalDistanceCoveredKm ?? undefined,
      employmentStatus: data.employmentStatus,
      statusNotes: data.statusNotes || undefined,
    };

    const result = await dispatch(
      updateDriver({
        id: driverId,
        data: payload,
      })
    );

    if (updateDriver.fulfilled.match(result)) {
      router.push('/company/drivers');
    }
  };

  if (!companyId) {
    return (
      <div className="min-h-screen p-8">
        <div className="rounded-md bg-destructive/15 p-4 text-destructive">
          Error: Company ID not found. Please contact support.
        </div>
      </div>
    );
  }

  if (loading && !currentDriver) {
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
            onClick={() => router.push('/company/drivers')}
          >
            ← Back to Drivers
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Edit Driver</h1>
          <p className="mt-2 text-muted-foreground">
            Update driver information
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Personal Information
                </h3>

                <FormField
                  control={form.control}
                  name="fullName"
                  rules={{ required: 'Full name is required' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="phoneCountryCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country Code</FormLabel>
                        <FormControl>
                          <Input placeholder="+91" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    rules={{ required: 'Phone is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone *</FormLabel>
                        <FormControl>
                          <Input placeholder="9876543210" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="alternatePhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Alternate Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="9876543211" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="driver@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dateOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Birth</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="Full address"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="photoUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Photo URL</FormLabel>
                      <FormControl>
                        <Input type="url" placeholder="https://example.com/photo.jpg" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* License Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  License Information
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="licenseNumber"
                    rules={{ required: 'License number is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Number *</FormLabel>
                        <FormControl>
                          <Input placeholder="DL1234567890" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="licenseType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select license type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="light_vehicle">Light Vehicle</SelectItem>
                            <SelectItem value="heavy_vehicle">Heavy Vehicle</SelectItem>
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
                    name="licenseIssueDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Issue Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="licenseExpiryDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Expiry Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="licenseImageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>License Image URL</FormLabel>
                      <FormControl>
                        <Input type="url" placeholder="https://example.com/license.jpg" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Professional Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Professional Information
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="experienceYears"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Experience (Years)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            placeholder="5"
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

                <FormField
                  control={form.control}
                  name="languagesSpoken"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Languages Spoken</FormLabel>
                      <FormControl>
                        <Input placeholder="English, Hindi, Tamil (comma-separated)" {...field} />
                      </FormControl>
                      <FormDescription>
                        Enter languages separated by commas
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="rating"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rating</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            placeholder="4.5"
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
                    name="totalTripsCompleted"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Trips</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            placeholder="0"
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
                    name="totalDistanceCoveredKm"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Distance (Km)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            placeholder="0"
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

              {/* Emergency Contact */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Emergency Contact
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="emergencyContactName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Jane Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="emergencyContactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="+91 9876543210" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Employment Status */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Employment Status
                </h3>

                <FormField
                  control={form.control}
                  name="employmentStatus"
                  rules={{ required: 'Employment status is required' }}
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
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="on_leave">On Leave</SelectItem>
                          <SelectItem value="terminated">Terminated</SelectItem>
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
                          placeholder="Any additional notes about employment status..."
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
                  onClick={() => router.push('/company/drivers')}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Driver'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default EditDriverPage;
