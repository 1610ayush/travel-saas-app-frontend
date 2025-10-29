'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchPricingByCompany, deletePricing, updatePricingStatus, selectTransportPricing } from '@/store/slices/transportPricingSlice';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const TransportPricingPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id: supplierId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { pricingList, loading } = useAppSelector(selectTransportPricing);

  useEffect(() => {
    dispatch(fetchPricingByCompany(supplierId));
  }, [dispatch, supplierId]);

  const handleDelete = async (pricingId: string) => {
    if (confirm('Are you sure you want to delete this pricing?')) {
      await dispatch(deletePricing(pricingId));
      dispatch(fetchPricingByCompany(supplierId));
    }
  };

  const handleToggleStatus = async (pricingId: string, currentStatus: boolean) => {
    await dispatch(updatePricingStatus({ id: pricingId, isActive: !currentStatus }));
  };

  const getPricingTypeBadge = (type: string) => {
    const badges: Record<string, string> = {
      package: 'bg-blue-100 text-blue-800',
      rental: 'bg-purple-100 text-purple-800',
      per_km: 'bg-green-100 text-green-800',
      per_hour: 'bg-yellow-100 text-yellow-800',
      per_day: 'bg-orange-100 text-orange-800',
      per_seat: 'bg-pink-100 text-pink-800',
    };
    return badges[type] || 'bg-gray-100 text-gray-800';
  };

  const formatPrice = (amount: number, currency: string) => {
    return `${currency} ${amount.toLocaleString()}`;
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
            <h1 className="text-3xl font-bold">Transport Pricing</h1>
            <p className="mt-2 text-muted-foreground">
              Manage pricing configurations for this supplier
            </p>
          </div>
          <Button onClick={() => router.push(`/company/suppliers/${supplierId}/pricing/new`)}>
            Add Pricing
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : pricingList.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No pricing configurations found. Add your first pricing to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pricing Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Vehicle Type</TableHead>
                  <TableHead>Base Price</TableHead>
                  <TableHead>Route Type</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pricingList.map((pricing) => (
                  <TableRow key={pricing.id}>
                    <TableCell className="font-medium">
                      {pricing.pricingName || '-'}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold capitalize ${getPricingTypeBadge(pricing.pricingType)}`}
                      >
                        {pricing.pricingType.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell>
                      {pricing.vehicleType
                        ? `${pricing.vehicleType.category}${pricing.vehicleType.make ? ` - ${pricing.vehicleType.make}` : ''}${pricing.vehicleType.model ? ` ${pricing.vehicleType.model}` : ''}`
                        : '-'}
                    </TableCell>
                    <TableCell>
                      {formatPrice(pricing.basePrice, pricing.currency)}
                    </TableCell>
                    <TableCell className="capitalize">
                      {pricing.routeType?.replace('_', ' ') || '-'}
                    </TableCell>
                    <TableCell>
                      {pricing.priority}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => handleToggleStatus(pricing.id, pricing.isActive)}
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          pricing.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {pricing.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/company/suppliers/${supplierId}/pricing/${pricing.id}`)
                        }
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(pricing.id)}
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

export default TransportPricingPage;
