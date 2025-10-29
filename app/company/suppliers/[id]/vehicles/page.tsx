'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchVehiclesByCompany, deleteVehicle, selectTransportVehicle } from '@/store/slices/transportVehicleSlice';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const TransportVehiclesPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id: supplierId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { vehicles, loading } = useAppSelector(selectTransportVehicle);

  useEffect(() => {
    dispatch(fetchVehiclesByCompany(supplierId));
  }, [dispatch, supplierId]);

  const handleDelete = async (vehicleId: string) => {
    if (confirm('Are you sure you want to delete this vehicle?')) {
      await dispatch(deleteVehicle(vehicleId));
      dispatch(fetchVehiclesByCompany(supplierId));
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      case 'breakdown':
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
            <h1 className="text-3xl font-bold">Transport Vehicles</h1>
            <p className="mt-2 text-muted-foreground">
              Manage transport vehicles for this supplier
            </p>
          </div>
          <Button onClick={() => router.push(`/company/suppliers/${supplierId}/vehicles/new`)}>
            Add Vehicle
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : vehicles.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No vehicles found. Add your first vehicle to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle Name</TableHead>
                  <TableHead>Registration</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Make/Model</TableHead>
                  <TableHead>Seating</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicles.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">
                      {vehicle.vehicleName || '-'}
                    </TableCell>
                    <TableCell>
                      {vehicle.vehicleRegistrationNumber || '-'}
                    </TableCell>
                    <TableCell className="capitalize">
                      {vehicle.vehicleType?.category || '-'}
                    </TableCell>
                    <TableCell>
                      {[vehicle.make, vehicle.model]
                        .filter(Boolean)
                        .join(' ') || '-'}
                    </TableCell>
                    <TableCell>
                      {vehicle.seatingCapacity ? `${vehicle.seatingCapacity} seats` : '-'}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold capitalize ${getStatusBadgeClass(vehicle.operationalStatus)}`}
                      >
                        {vehicle.operationalStatus}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/company/suppliers/${supplierId}/vehicles/${vehicle.id}`)
                        }
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(vehicle.id)}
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

export default TransportVehiclesPage;
