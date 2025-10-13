'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBrandById, selectBrand } from '@/store/slices/brandSlice';
import { selectAuth } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';

const BrandDetailsPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const { currentBrand, loading } = useAppSelector(selectBrand);

  useEffect(() => {
    if (user?.companyId) {
      dispatch(fetchBrandById({ companyId: user.companyId, brandId: id }));
    }
  }, [dispatch, user?.companyId, id]);

  if (loading || !currentBrand) {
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => router.push('/company/brands')}>
              ← Back to Brands
            </Button>
            <h1 className="mt-4 text-3xl font-bold">Brand Details</h1>
            <p className="mt-2 text-muted-foreground">
              View brand information
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="rounded-lg border bg-card p-6">
            <h2 className="mb-4 text-xl font-semibold">Basic Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Brand Name</p>
                <p className="font-medium">{currentBrand.companyName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Brand Code</p>
                <p className="font-medium">{currentBrand.companyCode}</p>
              </div>
              {currentBrand.companyLegalName && (
                <div>
                  <p className="text-sm text-muted-foreground">Legal Name</p>
                  <p className="font-medium">{currentBrand.companyLegalName}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                    currentBrand.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {currentBrand.status}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="rounded-lg border bg-card p-6">
            <h2 className="mb-4 text-xl font-semibold">Contact Information</h2>
            <div className="grid grid-cols-2 gap-4">
              {currentBrand.email && (
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{currentBrand.email}</p>
                </div>
              )}
              {currentBrand.mobile && (
                <div>
                  <p className="text-sm text-muted-foreground">Mobile</p>
                  <p className="font-medium">{currentBrand.mobile}</p>
                </div>
              )}
              {currentBrand.websiteUrl && (
                <div>
                  <p className="text-sm text-muted-foreground">Website</p>
                  <a
                    href={currentBrand.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:underline"
                  >
                    {currentBrand.websiteUrl}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Address Information */}
          <div className="rounded-lg border bg-card p-6">
            <h2 className="mb-4 text-xl font-semibold">Address Information</h2>
            <div className="space-y-2">
              {currentBrand.address1 && <p className="font-medium">{currentBrand.address1}</p>}
              {currentBrand.address2 && <p className="font-medium">{currentBrand.address2}</p>}
              {currentBrand.postalCode && (
                <p className="text-sm text-muted-foreground">
                  Postal Code: {currentBrand.postalCode}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandDetailsPage;
