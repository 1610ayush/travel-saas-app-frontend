'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchSupplyConfigById, updateSupplyConfig, selectSupplyConfig } from '@/store/slices/supplyConfigSlice';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface SupplyConfigFormValues {
  supplyType: 'transport' | 'hotel' | 'activity';
  sourceType: 'self' | 'api' | 'marketplace';
  apiProvider?: string;
  apiCredentials?: string;  // JSON string
  apiEndpoint?: string;
  apiConfigMethod?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  apiConfigUrl?: string;
  apiConfigHeaders?: string;  // JSON string
  apiConfigTimeout?: number;
  selfIsMarketplaceEnabled: boolean;
  selfMarketplaceCommissionPercent?: number;
  selfMarketplaceMarkupPercent?: number;
  marketplaceMarkupPercent?: number;
  marketplaceSettings?: string;  // JSON string
  status: 'active' | 'inactive' | 'suspended';
  settings?: string;  // JSON string
}

const EditSupplyConfigPage = ({ params }: { params: Promise<{ id: string; configId: string }> }) => {
  const { id: supplierId, configId } = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentSupplyConfig, loading, error } = useAppSelector(selectSupplyConfig);

  const form = useForm<SupplyConfigFormValues>({
    defaultValues: {
      supplyType: 'transport',
      sourceType: 'self',
      apiProvider: '',
      apiCredentials: '',
      apiEndpoint: '',
      apiConfigMethod: 'GET',
      apiConfigUrl: '',
      apiConfigHeaders: '',
      apiConfigTimeout: undefined,
      selfIsMarketplaceEnabled: false,
      selfMarketplaceCommissionPercent: undefined,
      selfMarketplaceMarkupPercent: undefined,
      marketplaceMarkupPercent: undefined,
      marketplaceSettings: '',
      status: 'active',
      settings: '',
    },
  });

  useEffect(() => {
    dispatch(fetchSupplyConfigById(configId));
  }, [dispatch, configId]);

  useEffect(() => {
    if (currentSupplyConfig) {
      form.reset({
        supplyType: currentSupplyConfig.supplyType,
        sourceType: currentSupplyConfig.sourceType,
        apiProvider: currentSupplyConfig.apiProvider || '',
        apiCredentials: currentSupplyConfig.apiCredentials ? JSON.stringify(currentSupplyConfig.apiCredentials, null, 2) : '',
        apiEndpoint: currentSupplyConfig.apiEndpoint || '',
        apiConfigMethod: currentSupplyConfig.apiConfig?.method || 'GET',
        apiConfigUrl: currentSupplyConfig.apiConfig?.url || '',
        apiConfigHeaders: currentSupplyConfig.apiConfig?.headers ? JSON.stringify(currentSupplyConfig.apiConfig.headers, null, 2) : '',
        apiConfigTimeout: currentSupplyConfig.apiConfig?.timeout ?? undefined,
        selfIsMarketplaceEnabled: currentSupplyConfig.selfIsMarketplaceEnabled,
        selfMarketplaceCommissionPercent: currentSupplyConfig.selfMarketplaceCommissionPercent ?? undefined,
        selfMarketplaceMarkupPercent: currentSupplyConfig.selfMarketplaceMarkupPercent ?? undefined,
        marketplaceMarkupPercent: currentSupplyConfig.marketplaceMarkupPercent ?? undefined,
        marketplaceSettings: currentSupplyConfig.marketplaceSettings ? JSON.stringify(currentSupplyConfig.marketplaceSettings, null, 2) : '',
        status: currentSupplyConfig.status,
        settings: currentSupplyConfig.settings ? JSON.stringify(currentSupplyConfig.settings, null, 2) : '',
      });
    }
  }, [currentSupplyConfig, form]);

  const onSubmit = async (data: SupplyConfigFormValues) => {
    // Parse JSON strings
    let apiCredentials;
    let apiConfig;
    let marketplaceSettings;
    let settings;

    try {
      if (data.apiCredentials) {
        apiCredentials = JSON.parse(data.apiCredentials);
      }
      if (data.marketplaceSettings) {
        marketplaceSettings = JSON.parse(data.marketplaceSettings);
      }
      if (data.settings) {
        settings = JSON.parse(data.settings);
      }

      // Build apiConfig object only if method and url are provided
      if (data.apiConfigMethod && data.apiConfigUrl) {
        apiConfig = {
          method: data.apiConfigMethod,
          url: data.apiConfigUrl,
          headers: data.apiConfigHeaders ? JSON.parse(data.apiConfigHeaders) : undefined,
          timeout: data.apiConfigTimeout,
        };
      }
    } catch (error) {
      alert('Invalid JSON format in one of the fields. Please check your input.');
      return;
    }

    const result = await dispatch(
      updateSupplyConfig({
        id: configId,
        data: {
          companyId: supplierId,
          supplyType: data.supplyType,
          sourceType: data.sourceType,
          apiProvider: data.apiProvider,
          apiCredentials,
          apiEndpoint: data.apiEndpoint,
          apiConfig,
          selfIsMarketplaceEnabled: data.selfIsMarketplaceEnabled,
          selfMarketplaceCommissionPercent: data.selfMarketplaceCommissionPercent,
          selfMarketplaceMarkupPercent: data.selfMarketplaceMarkupPercent,
          marketplaceMarkupPercent: data.marketplaceMarkupPercent,
          marketplaceSettings,
          status: data.status,
          settings,
        },
      })
    );

    if (updateSupplyConfig.fulfilled.match(result)) {
      router.push(`/admin/suppliers/${supplierId}/supply-configs`);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push(`/admin/suppliers/${supplierId}/supply-configs`)}
          >
            ← Back to Supply Configs
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Edit Supply Configuration</h1>
          <p className="mt-2 text-muted-foreground">
            Update supply configuration settings
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Basic Configuration */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Basic Configuration
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="supplyType"
                    rules={{ required: 'Supply type is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Supply Type *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select supply type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="transport">Transport</SelectItem>
                            <SelectItem value="hotel">Hotel</SelectItem>
                            <SelectItem value="activity">Activity</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sourceType"
                    rules={{ required: 'Source type is required' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Source Type *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select source type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="self">Self (Own Inventory)</SelectItem>
                            <SelectItem value="api">API Integration</SelectItem>
                            <SelectItem value="marketplace">Marketplace</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          How this supplier provides their services
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="status"
                  rules={{ required: 'Status is required' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                          <SelectItem value="suspended">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* API Configuration */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  API Configuration
                </h3>
                <p className="text-sm text-muted-foreground">
                  Configure if using API source type
                </p>

                <FormField
                  control={form.control}
                  name="apiProvider"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Provider</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Booking.com, Expedia" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="apiCredentials"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Credentials (JSON)</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder='{"apiKey": "your-key", "apiSecret": "your-secret"}'
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter API credentials as JSON object
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="apiEndpoint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Endpoint</FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://api.example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="apiConfigMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>HTTP Method</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select method" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="GET">GET</SelectItem>
                            <SelectItem value="POST">POST</SelectItem>
                            <SelectItem value="PUT">PUT</SelectItem>
                            <SelectItem value="PATCH">PATCH</SelectItem>
                            <SelectItem value="DELETE">DELETE</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="apiConfigTimeout"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Timeout (ms)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1000"
                            max="300000"
                            placeholder="30000"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="apiConfigUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Config URL</FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://api.example.com/endpoint"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="apiConfigHeaders"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Headers (JSON)</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder='{"Authorization": "Bearer token", "Content-Type": "application/json"}'
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter headers as JSON object
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Marketplace Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Marketplace Settings
                </h3>

                <FormField
                  control={form.control}
                  name="selfIsMarketplaceEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Enable Marketplace</FormLabel>
                        <FormDescription>
                          Allow this supplier to sell on the marketplace
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="selfMarketplaceCommissionPercent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commission %</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            placeholder="0.00"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormDescription>
                          Platform commission percentage
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="selfMarketplaceMarkupPercent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Self Markup %</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            placeholder="0.00"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormDescription>
                          Markup for self supply
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="marketplaceMarkupPercent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Marketplace Markup %</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            placeholder="0.00"
                            {...field}
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormDescription>
                          Markup for marketplace
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="marketplaceSettings"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Marketplace Settings (JSON)</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder='{"minPrice": 100, "maxPrice": 10000, "currency": "USD"}'
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Additional marketplace-specific settings as JSON
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* General Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  General Settings
                </h3>

                <FormField
                  control={form.control}
                  name="settings"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Settings (JSON)</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder='{"feature1": true, "feature2": false, "customValue": "example"}'
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Type-specific settings as JSON object
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {error && (
                <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(`/admin/suppliers/${supplierId}/supply-configs`)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Supply Config'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default EditSupplyConfigPage;
