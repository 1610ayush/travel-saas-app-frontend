'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchDriversByCompany, deleteDriver, selectTransportDriver } from '@/store/slices/transportDriverSlice';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const TransportDriversPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id: supplierId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { drivers, loading } = useAppSelector(selectTransportDriver);

  useEffect(() => {
    dispatch(fetchDriversByCompany(supplierId));
  }, [dispatch, supplierId]);

  const handleDelete = async (driverId: string) => {
    if (confirm('Are you sure you want to delete this driver?')) {
      await dispatch(deleteDriver(driverId));
      dispatch(fetchDriversByCompany(supplierId));
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'on_leave':
        return 'bg-yellow-100 text-yellow-800';
      case 'terminated':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Button
              variant="ghost"
              onClick={() => router.push('/company/suppliers')}
              className="mb-4"
            >
              ← Back to Suppliers
            </Button>
            <h1 className="text-3xl font-bold">Transport Drivers</h1>
            <p className="mt-2 text-muted-foreground">
              Manage drivers for this supplier
            </p>
          </div>
          <Button onClick={() => router.push(`/company/suppliers/${supplierId}/drivers/new`)}>
            Add Driver
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : drivers.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No drivers found. Add your first driver to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>License Number</TableHead>
                  <TableHead>License Type</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drivers.map((driver) => (
                  <TableRow key={driver.id}>
                    <TableCell className="font-medium">
                      {driver.fullName}
                    </TableCell>
                    <TableCell>
                      {driver.phoneCountryCode} {driver.phone}
                    </TableCell>
                    <TableCell>
                      {driver.licenseNumber}
                    </TableCell>
                    <TableCell className="capitalize">
                      {driver.licenseType?.replace('_', ' ') || '-'}
                    </TableCell>
                    <TableCell>
                      {driver.experienceYears ? `${driver.experienceYears} yrs` : '-'}
                    </TableCell>
                    <TableCell>
                      {driver.rating ? `${driver.rating} ⭐` : '-'}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold capitalize ${getStatusBadgeClass(driver.employmentStatus)}`}
                      >
                        {driver.employmentStatus.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/company/suppliers/${supplierId}/drivers/${driver.id}`)
                        }
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(driver.id)}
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

export default TransportDriversPage;
