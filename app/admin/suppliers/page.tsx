'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAuth } from '@/store/slices/authSlice';
import { fetchCompanies, deleteCompany, selectCompany } from '@/store/slices/companySlice';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const SuppliersPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const { companies, loading } = useAppSelector(selectCompany);

  // Filter suppliers (companyType = 'supplier')
  const suppliers = companies.filter(c => c != null && c.companyType === 'supplier');

  useEffect(() => {
    // Fetch all companies and filter suppliers (companyType = 'supplier')
    dispatch(fetchCompanies({ page: 1, limit: 1000 }));
  }, [dispatch]);

  const handleDelete = async (supplierId: string) => {
    if (confirm('Are you sure you want to delete this supplier?')) {
      await dispatch(deleteCompany(supplierId));
      dispatch(fetchCompanies({ page: 1, limit: 1000 }));
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Suppliers</h1>
            <p className="mt-2 text-muted-foreground">
              Manage your company suppliers
            </p>
          </div>
          <Button onClick={() => router.push('/admin/suppliers/new')}>
            Add Supplier
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : suppliers.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No suppliers found. Add your first supplier to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier Name</TableHead>
                  <TableHead>Company Code</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliers.map((supplier) => (
                  <TableRow key={supplier.id}>
                    <TableCell className="font-medium">
                      {supplier.companyName}
                    </TableCell>
                    <TableCell>{supplier.companyCode}</TableCell>
                    <TableCell>{supplier.email || '-'}</TableCell>
                    <TableCell>{supplier.mobile || '-'}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          supplier.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {supplier.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/admin/suppliers/${supplier.id}`)
                        }
                      >
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(supplier.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuppliersPage;
