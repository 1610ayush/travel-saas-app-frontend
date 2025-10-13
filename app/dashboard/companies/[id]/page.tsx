'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCompanyById, updateCompany, selectCompany } from '@/store/slices/companySlice';
import { ProtectedRoute } from '@/components/ProtectedRoute';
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

interface CompanyFormValues {
  companyName: string;
  companyCode: string;
  email?: string;
  mobile?: string;
  address1?: string;
  address2?: string;
  postalCode?: string;
  websiteUrl?: string;
}

const EditCompanyPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentCompany, loading, error } = useAppSelector(selectCompany);

  const form = useForm<CompanyFormValues>({
    defaultValues: {
      companyName: '',
      companyCode: '',
      email: '',
      mobile: '',
      address1: '',
      address2: '',
      postalCode: '',
      websiteUrl: '',
    },
  });

  useEffect(() => {
    dispatch(fetchCompanyById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentCompany) {
      form.reset({
        companyName: currentCompany.companyName,
        companyCode: currentCompany.companyCode,
        email: currentCompany.email || '',
        mobile: currentCompany.mobile || '',
        address1: currentCompany.address1 || '',
        address2: currentCompany.address2 || '',
        postalCode: currentCompany.postalCode || '',
        websiteUrl: currentCompany.websiteUrl || '',
      });
    }
  }, [currentCompany, form]);

  const onSubmit = async (data: CompanyFormValues) => {
    const result = await dispatch(updateCompany({ id, data }));
    if (updateCompany.fulfilled.match(result)) {
      router.push('/dashboard');
    }
  };

  if (loading && !currentCompany) {
    return (
      <ProtectedRoute requireSystemAdmin>
        <div className="flex min-h-screen items-center justify-center">
          <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requireSystemAdmin>
      <div className="min-h-screen p-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8">
            <Button variant="ghost" onClick={() => router.push('/dashboard')}>
              ← Back to Dashboard
            </Button>
            <h1 className="mt-4 text-3xl font-bold">Edit Company</h1>
            <p className="mt-2 text-muted-foreground">
              Update company information
            </p>
          </div>

          <div className="rounded-lg border bg-card p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Company Information</h3>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="companyName"
                      rules={{ required: 'Company name is required' }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Acme Corp" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="companyCode"
                      rules={{ required: 'Company code is required' }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Code *</FormLabel>
                          <FormControl>
                            <Input placeholder="ACME" {...field} />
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
                            <Input type="email" placeholder="info@acme.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="mobile"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mobile</FormLabel>
                          <FormControl>
                            <Input placeholder="+1234567890" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="address1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address Line 1</FormLabel>
                        <FormControl>
                          <Input placeholder="123 Main St" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="address2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address Line 2</FormLabel>
                        <FormControl>
                          <Input placeholder="Apt 4B" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="postalCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Postal Code</FormLabel>
                          <FormControl>
                            <Input placeholder="10001" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="websiteUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Website</FormLabel>
                          <FormControl>
                            <Input placeholder="https://acme.com" {...field} />
                          </FormControl>
                          <FormMessage />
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
                    onClick={() => router.push('/dashboard')}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Company'}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default EditCompanyPage;
