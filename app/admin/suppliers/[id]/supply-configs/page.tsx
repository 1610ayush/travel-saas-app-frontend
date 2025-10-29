'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchSupplyConfigsByCompany, deleteSupplyConfig, selectSupplyConfig } from '@/store/slices/supplyConfigSlice';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const SupplyConfigsPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id: supplierId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { supplyConfigs, loading } = useAppSelector(selectSupplyConfig);

  useEffect(() => {
    dispatch(fetchSupplyConfigsByCompany(supplierId));
  }, [dispatch, supplierId]);

  const handleDelete = async (configId: string) => {
    if (confirm('Are you sure you want to delete this supply configuration?')) {
      await dispatch(deleteSupplyConfig(configId));
      dispatch(fetchSupplyConfigsByCompany(supplierId));
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Button
              variant="ghost"
              onClick={() => router.push('/admin/suppliers')}
              className="mb-4"
            >
              ← Back to Suppliers
            </Button>
            <h1 className="text-3xl font-bold">Supply Configurations</h1>
            <p className="mt-2 text-muted-foreground">
              Manage supply configurations for this supplier
            </p>
          </div>
          <Button onClick={() => router.push(`/admin/suppliers/${supplierId}/supply-configs/new`)}>
            Add Supply Config
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
            </div>
          ) : supplyConfigs.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No supply configurations found. Add your first configuration to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supply Type</TableHead>
                  <TableHead>Source Type</TableHead>
                  <TableHead>API Provider</TableHead>
                  <TableHead>Marketplace</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {supplyConfigs.map((config) => (
                  <TableRow key={config.id}>
                    <TableCell className="font-medium capitalize">
                      {config.supplyType}
                    </TableCell>
                    <TableCell className="capitalize">
                      {config.sourceType}
                    </TableCell>
                    <TableCell>
                      {config.apiProvider || '-'}
                    </TableCell>
                    <TableCell>
                      {config.selfIsMarketplaceEnabled ? (
                        <span className="text-green-600">Enabled</span>
                      ) : (
                        <span className="text-gray-500">Disabled</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          config.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : config.status === 'suspended'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {config.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/admin/suppliers/${supplierId}/supply-configs/${config.id}`)
                        }
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(config.id)}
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

export default SupplyConfigsPage;
