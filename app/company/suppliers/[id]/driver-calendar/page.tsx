'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAvailabilityByDriver, fetchAvailabilityByDateRange, deleteDriverAvailability, updateDriverAvailabilityStatus, selectDriverAvailability } from '@/store/slices/driverAvailabilitySlice';
import { fetchDriversByCompany, selectTransportDriver } from '@/store/slices/transportDriverSlice';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const DriverCalendarPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id: supplierId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { availabilityList, loading } = useAppSelector(selectDriverAvailability);
  const { drivers } = useAppSelector(selectTransportDriver);

  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  useEffect(() => {
    dispatch(fetchDriversByCompany(supplierId));
  }, [dispatch, supplierId]);

  const handleDriverChange = (driverId: string) => {
    setSelectedDriverId(driverId);
    if (startDate && endDate) {
      dispatch(fetchAvailabilityByDateRange({ driverId, startDate, endDate }));
    } else {
      dispatch(fetchAvailabilityByDriver(driverId));
    }
  };

  const handleDateRangeFilter = () => {
    if (selectedDriverId && startDate && endDate) {
      dispatch(fetchAvailabilityByDateRange({ driverId: selectedDriverId, startDate, endDate }));
    }
  };

  const handleDelete = async (availabilityId: string) => {
    if (confirm('Are you sure you want to delete this availability entry?')) {
      await dispatch(deleteDriverAvailability(availabilityId));
      if (selectedDriverId) {
        if (startDate && endDate) {
          dispatch(fetchAvailabilityByDateRange({ driverId: selectedDriverId, startDate, endDate }));
        } else {
          dispatch(fetchAvailabilityByDriver(selectedDriverId));
        }
      }
    }
  };

  const handleStatusChange = async (availabilityId: string, newStatus: 'available' | 'assigned' | 'on_leave') => {
    await dispatch(updateDriverAvailabilityStatus({ id: availabilityId, status: newStatus }));
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'assigned':
        return 'bg-blue-100 text-blue-800';
      case 'on_leave':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDateTime = (dateStr: string | null) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/company/suppliers')}
            className="mb-4"
          >
            ← Back to Suppliers
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Driver Availability Calendar</h1>
              <p className="mt-2 text-muted-foreground">
                Manage driver availability schedules
              </p>
            </div>
            {selectedDriverId && (
              <Button onClick={() => router.push(`/company/suppliers/${supplierId}/driver-calendar/new?driverId=${selectedDriverId}`)}>
                Add Availability
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-lg border bg-card p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-medium">Select Driver</label>
              <Select value={selectedDriverId} onValueChange={handleDriverChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a driver" />
                </SelectTrigger>
                <SelectContent>
                  {drivers.map((driver) => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
              />
            </div>

            <div className="flex items-end">
              <Button
                onClick={handleDateRangeFilter}
                disabled={!selectedDriverId || !startDate || !endDate}
                className="w-full"
              >
                Filter by Date Range
              </Button>
            </div>
          </div>
        </div>

        {/* Availability List */}
        <div className="rounded-lg border bg-card p-6">
          {!selectedDriverId ? (
            <div className="py-8 text-center text-muted-foreground">
              Please select a driver to view their availability calendar
            </div>
          ) : loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : availabilityList.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No availability entries found. Add the first entry to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>From Time</TableHead>
                  <TableHead>To Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Assigned Vehicle</TableHead>
                  <TableHead>Leave Type</TableHead>
                  <TableHead>Leave Reason</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {availabilityList.map((availability) => (
                  <TableRow key={availability.id}>
                    <TableCell className="font-medium">
                      {formatDate(availability.date)}
                    </TableCell>
                    <TableCell>
                      {availability.fromTime ? formatDateTime(availability.fromTime) : 'All day'}
                    </TableCell>
                    <TableCell>
                      {availability.toTime ? formatDateTime(availability.toTime) : 'All day'}
                    </TableCell>
                    <TableCell>
                      <select
                        value={availability.status}
                        onChange={(e) => handleStatusChange(availability.id, e.target.value as any)}
                        className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${getStatusBadgeClass(availability.status)}`}
                      >
                        <option value="available">Available</option>
                        <option value="assigned">Assigned</option>
                        <option value="on_leave">On Leave</option>
                      </select>
                    </TableCell>
                    <TableCell>
                      {availability.bookingId || '-'}
                    </TableCell>
                    <TableCell>
                      {availability.assignedVehicleId || '-'}
                    </TableCell>
                    <TableCell className="capitalize">
                      {availability.leaveType?.replace('_', ' ') || '-'}
                    </TableCell>
                    <TableCell>
                      {availability.leaveReason || '-'}
                    </TableCell>
                    <TableCell>
                      {availability.notes || '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/company/suppliers/${supplierId}/driver-calendar/${availability.id}`)
                        }
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(availability.id)}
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

export default DriverCalendarPage;
