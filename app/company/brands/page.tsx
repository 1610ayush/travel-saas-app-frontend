'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAuth } from '@/store/slices/authSlice';
import { fetchBrands, deleteBrand, selectBrand } from '@/store/slices/brandSlice';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const BrandsPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const { brands, loading, pagination } = useAppSelector(selectBrand);
  const [currentPage, setCurrentPage] = useState(1);

  // Ensure brands is always an array
  const brandsList = Array.isArray(brands) ? brands : [];

  useEffect(() => {
    if (user?.companyId) {
      dispatch(fetchBrands({ companyId: user.companyId, page: currentPage, limit: 20 }));
    }
  }, [dispatch, user?.companyId, currentPage]);

  const handleDelete = async (brandId: string) => {
    if (user?.companyId && confirm('Are you sure you want to delete this brand?')) {
      await dispatch(deleteBrand({ companyId: user.companyId, brandId }));
      dispatch(fetchBrands({ companyId: user.companyId, page: currentPage, limit: 20 }));
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Brands</h1>
            <p className="mt-2 text-muted-foreground">
              Manage your company brands
            </p>
          </div>
          <Button onClick={() => router.push('/company/brands/new')}>
            Add Brand
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : brandsList.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No brands found. Create your first brand to get started.
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Brand Name</TableHead>
                    <TableHead>Brand Code</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {brandsList.map((brand) => (
                    <TableRow key={brand.id}>
                      <TableCell className="font-medium">
                        {brand.companyName}
                      </TableCell>
                      <TableCell>{brand.companyCode}</TableCell>
                      <TableCell>{brand.email || '-'}</TableCell>
                      <TableCell>{brand.mobile || '-'}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                            brand.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {brand.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            router.push(`/company/brands/${brand.id}`)
                          }
                        >
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(brand.id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {pagination && pagination.totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing page {pagination.page} of {pagination.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === pagination.totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrandsPage;
