'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAuth } from '@/store/slices/authSlice';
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

const TransportDriversPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const { drivers, loading } = useAppSelector(selectTransportDriver);

  const companyId = user?.companyId;

  useEffect(() => {
    if (companyId) {
      dispatch(fetchDriversByCompany(companyId));
    }
  }, [dispatch, companyId]);

  const handleDelete = async (driverId: string) => {
    if (confirm('Are you sure you want to delete this driver?')) {
      await dispatch(deleteDriver(driverId));
      if (companyId) {
        dispatch(fetchDriversByCompany(companyId));
      }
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

  if (!companyId) {
    return (
      <div className="p-8">
        <div className="rounded-md bg-destructive/15 p-4 text-destructive">
          Error: Company ID not found. Please contact support.
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Button
              variant="ghost"
              onClick={() => router.push('/company/dashboard')}
              className="mb-4"
            >
              ← Back to Dashboard
            </Button>
            <h1 className="text-3xl font-bold">Transport Drivers</h1>
            <p className="mt-2 text-muted-foreground">
              Manage drivers for your company
            </p>
          </div>
          <Button onClick={() => router.push('/company/drivers/new')}>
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
                          router.push(`/company/drivers/${driver.id}`)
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
