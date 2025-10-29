'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchVehicleTypes, deleteVehicleType, selectVehicleType } from '@/store/slices/vehicleTypeSlice';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const VehicleTypesPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { vehicleTypes, loading, pagination } = useAppSelector(selectVehicleType);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchVehicleTypes({ page: currentPage, limit: 20 }));
  }, [dispatch, currentPage]);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this vehicle type?')) {
      await dispatch(deleteVehicleType(id));
      dispatch(fetchVehicleTypes({ page: currentPage, limit: 20 }));
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Vehicle Types</h1>
            <p className="mt-2 text-muted-foreground">
              Manage vehicle type configurations for the system
            </p>
          </div>
          <Button onClick={() => router.push('/admin/vehicle-types/new')}>
            Add Vehicle Type
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : vehicleTypes.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No vehicle types found. Add your first vehicle type to get started.
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Make/Model/Variant</TableHead>
                    <TableHead>Seating</TableHead>
                    <TableHead>Transmission</TableHead>
                    <TableHead>Fuel Type</TableHead>
                    <TableHead>AC Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vehicleTypes.map((vehicleType) => (
                    <TableRow key={vehicleType.id}>
                      <TableCell className="font-medium capitalize">
                        {vehicleType.category}
                      </TableCell>
                      <TableCell>
                        {[vehicleType.make, vehicleType.model, vehicleType.variant]
                          .filter(Boolean)
                          .join(' ') || '-'}
                      </TableCell>
                      <TableCell>{vehicleType.seatingCapacity} seats</TableCell>
                      <TableCell className="capitalize">
                        {vehicleType.transmission || '-'}
                      </TableCell>
                      <TableCell className="capitalize">
                        {vehicleType.fuelType || '-'}
                      </TableCell>
                      <TableCell className="uppercase">
                        {vehicleType.acType}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                            vehicleType.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {vehicleType.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            router.push(`/admin/vehicle-types/${vehicleType.id}`)
                          }
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(vehicleType.id)}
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

export default VehicleTypesPage;
