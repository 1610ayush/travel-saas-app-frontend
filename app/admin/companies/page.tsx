'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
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

const AdminCompaniesPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { companies, loading, pagination } = useAppSelector(selectCompany);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter only companies (not brands and not suppliers)
  const companiesList = companies.filter(c => !c.isBrand && c.companyType !== 'supplier');

  useEffect(() => {
    dispatch(fetchCompanies({ page: currentPage, limit: 20 }));
  }, [dispatch, currentPage]);

  const handleDelete = async (companyId: string) => {
    if (confirm('Are you sure you want to delete this company?')) {
      await dispatch(deleteCompany(companyId));
      dispatch(fetchCompanies({ page: currentPage, limit: 20 }));
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Companies</h1>
            <p className="mt-2 text-muted-foreground">
              Manage all companies in the system
            </p>
          </div>
          <Button onClick={() => router.push('/admin/companies/new')}>
            Add Company
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : companiesList.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No companies found.
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company Name</TableHead>
                    <TableHead>Company Code</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {companiesList.map((company) => (
                    <TableRow key={company.id}>
                      <TableCell className="font-medium">
                        {company.companyName}
                      </TableCell>
                      <TableCell>{company.companyCode}</TableCell>
                      <TableCell>{company.email || '-'}</TableCell>
                      <TableCell>{company.mobile || '-'}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                            company.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {company.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            router.push(`/admin/companies/${company.id}`)
                          }
                        >
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(company.id)}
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

export default AdminCompaniesPage;
