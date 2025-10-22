'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCompanyById, selectCompany } from '@/store/slices/companySlice';
import { Button } from '@/components/ui/button';

const AdminCompanyDetailsPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentCompany, loading } = useAppSelector(selectCompany);

  useEffect(() => {
    dispatch(fetchCompanyById(id));
  }, [dispatch, id]);

  if (loading || !currentCompany) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
          <p className="mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => router.push('/admin/companies')}>
            ← Back to Companies
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Company Details</h1>
          <p className="mt-2 text-muted-foreground">
            View company information
          </p>
        </div>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="rounded-lg border bg-card p-6">
            <h2 className="mb-4 text-xl font-semibold">Basic Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Company Name</p>
                <p className="font-medium">{currentCompany.companyName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Company Code</p>
                <p className="font-medium">{currentCompany.companyCode}</p>
              </div>
              {currentCompany.companyLegalName && (
                <div>
                  <p className="text-sm text-muted-foreground">Legal Name</p>
                  <p className="font-medium">{currentCompany.companyLegalName}</p>
                </div>
              )}
              {currentCompany.tagline && (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Tagline</p>
                  <p className="font-medium">{currentCompany.tagline}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                    currentCompany.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {currentCompany.status}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="rounded-lg border bg-card p-6">
            <h2 className="mb-4 text-xl font-semibold">Contact Information</h2>
            <div className="grid grid-cols-2 gap-4">
              {currentCompany.email && (
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{currentCompany.email}</p>
                </div>
              )}
              {currentCompany.mobile && (
                <div>
                  <p className="text-sm text-muted-foreground">Mobile</p>
                  <p className="font-medium">{currentCompany.mobile}</p>
                </div>
              )}
              {currentCompany.landline && (
                <div>
                  <p className="text-sm text-muted-foreground">Landline</p>
                  <p className="font-medium">{currentCompany.landline}</p>
                </div>
              )}
              {currentCompany.websiteUrl && (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Website</p>
                  <a
                    href={currentCompany.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:underline"
                  >
                    {currentCompany.websiteUrl}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Address Information */}
          <div className="rounded-lg border bg-card p-6">
            <h2 className="mb-4 text-xl font-semibold">Address Information</h2>
            <div className="space-y-2">
              {currentCompany.address1 && <p className="font-medium">{currentCompany.address1}</p>}
              {currentCompany.address2 && <p className="font-medium">{currentCompany.address2}</p>}
              {currentCompany.postalCode && (
                <p className="text-sm text-muted-foreground">
                  Postal Code: {currentCompany.postalCode}
                </p>
              )}
            </div>
          </div>

          {/* Tax Information */}
          {(currentCompany.gstNumber || currentCompany.panNumber) && (
            <div className="rounded-lg border bg-card p-6">
              <h2 className="mb-4 text-xl font-semibold">Tax Information</h2>
              <div className="grid grid-cols-2 gap-4">
                {currentCompany.gstNumber && (
                  <div>
                    <p className="text-sm text-muted-foreground">GST Number</p>
                    <p className="font-medium">{currentCompany.gstNumber}</p>
                  </div>
                )}
                {currentCompany.panNumber && (
                  <div>
                    <p className="text-sm text-muted-foreground">PAN Number</p>
                    <p className="font-medium">{currentCompany.panNumber}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Additional Information */}
          {(currentCompany.establishedYear || currentCompany.about) && (
            <div className="rounded-lg border bg-card p-6">
              <h2 className="mb-4 text-xl font-semibold">Additional Information</h2>
              <div className="space-y-4">
                {currentCompany.establishedYear && (
                  <div>
                    <p className="text-sm text-muted-foreground">Established Year</p>
                    <p className="font-medium">{currentCompany.establishedYear}</p>
                  </div>
                )}
                {currentCompany.about && (
                  <div>
                    <p className="text-sm text-muted-foreground">About</p>
                    <p className="font-medium whitespace-pre-wrap">{currentCompany.about}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCompanyDetailsPage;
