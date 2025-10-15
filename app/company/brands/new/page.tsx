"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createBrand, selectBrand } from "@/store/slices/brandSlice";
import { selectAuth } from "@/store/slices/authSlice";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

// Validation functions for GST and PAN
const validateGSTNumber = (gstNumber: string): boolean => {
  if (!gstNumber) return false; // Required field

  // Check length: GST number should be exactly 15 characters
  return gstNumber.length > 10;
};

const validatePANNumber = (panNumber: string): boolean => {
  if (!panNumber) return false; // Required field

  // Check length: PAN number should be exactly 10 characters
  return panNumber.length === 10;
};

interface BrandFormValues {
  companyCode: string;
  companyName: string;
  address1: string;
  companyLegalName?: string;
  tagline?: string;
  websiteUrl?: string;
  email?: string;
  mobile?: string;
  landline?: string;
  address2?: string;
  postalCode?: string;
  gstNumber?: string;
  panNumber?: string;
  establishedYear?: number;
  about?: string;
  brandSpecialization?: string;
  brandType?: string;
}

const NewBrandPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const { loading, error } = useAppSelector(selectBrand);

  const form = useForm<BrandFormValues>({
    defaultValues: {
      companyCode: "",
      companyName: "",
      address1: "",
      companyLegalName: "",
      tagline: "",
      websiteUrl: "",
      email: "",
      mobile: "",
      landline: "",
      address2: "",
      postalCode: "",
      gstNumber: "",
      panNumber: "",
      establishedYear: "" as any,
      about: "",
      brandSpecialization: "",
      brandType: "",
    },
  });

  const onSubmit = async (data: BrandFormValues) => {
    if (!user?.companyId) return;

    const result = await dispatch(
      createBrand({
        companyId: user.companyId,
        data: {
          ...data,
          isBrand: true, // Always true for brands
        },
      })
    );

    if (createBrand.fulfilled.match(result)) {
      router.push("/company/brands");
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/company/brands")}
          >
            ← Back to Brands
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Create New Brand</h1>
          <p className="mt-2 text-muted-foreground">
            Add a new brand under your company
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Basic Information
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="companyName"
                    rules={{
                      required: "Brand name is required",
                      maxLength: { value: 256, message: "Max 256 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brand Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Acme Travel Plus" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="companyCode"
                    rules={{
                      required: "Brand code is required",
                      maxLength: { value: 64, message: "Max 64 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brand Code *</FormLabel>
                        <FormControl>
                          <Input placeholder="ACMEPLUS" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="companyLegalName"
                  rules={{
                    maxLength: { value: 256, message: "Max 256 characters" },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Legal Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Acme Travel Plus Pvt Ltd"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tagline"
                  rules={{
                    maxLength: { value: 256, message: "Max 256 characters" },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tagline</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Premium travel experiences"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Brand Specific Fields */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Brand Details
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="brandType"
                    rules={{
                      maxLength: { value: 64, message: "Max 64 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brand Type</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Luxury, Budget, etc."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="brandSpecialization"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Specialization</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="International Tours, Corporate Travel, etc."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Contact Information
                </h3>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    rules={{
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address",
                      },
                      maxLength: { value: 256, message: "Max 256 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="info@brand.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="mobile"
                    rules={{
                      maxLength: { value: 64, message: "Max 64 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mobile</FormLabel>
                        <FormControl>
                          <Input placeholder="+1234567890" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="landline"
                    rules={{
                      maxLength: { value: 64, message: "Max 64 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Landline</FormLabel>
                        <FormControl>
                          <Input placeholder="+1-555-0101" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="websiteUrl"
                  rules={{
                    pattern: {
                      value: /^https?:\/\/.+/,
                      message:
                        "Must be a valid URL (starting with http:// or https://)",
                    },
                    maxLength: { value: 512, message: "Max 512 characters" },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://brand.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Address Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Address Information
                </h3>

                <FormField
                  control={form.control}
                  name="address1"
                  rules={{
                    required: "Address line 1 is required",
                    maxLength: { value: 256, message: "Max 256 characters" },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address Line 1 *</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address2"
                  rules={{
                    maxLength: { value: 256, message: "Max 256 characters" },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address Line 2</FormLabel>
                      <FormControl>
                        <Input placeholder="Suite 100" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="postalCode"
                  rules={{
                    maxLength: { value: 20, message: "Max 20 characters" },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postal Code</FormLabel>
                      <FormControl>
                        <Input placeholder="10001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Tax Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Tax Information
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="gstNumber"
                    rules={{
                      required: "GST number is required",
                      validate: (value) => {
                        if (!validateGSTNumber(value || "")) {
                          return "Invalid GST number format. Expected format: 29ABCDE1234F1Z5";
                        }
                        return true;
                      },
                      maxLength: {
                        value: 15,
                        message: "GST number must be 15 characters",
                      },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GST Number *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="29ABCDE1234F1Z5"
                            {...field}
                            onChange={(e) => {
                              const upperValue = e.target.value.toUpperCase();
                              field.onChange(upperValue);
                            }}
                            maxLength={15}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="panNumber"
                    rules={{
                      required: "PAN number is required",
                      validate: (value) => {
                        if (!validatePANNumber(value || "")) {
                          return "Invalid PAN number format. Expected format: ABCDE1234F";
                        }
                        return true;
                      },
                      maxLength: {
                        value: 10,
                        message: "PAN number must be 10 characters",
                      },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>PAN Number *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="ABCDE1234F"
                            {...field}
                            onChange={(e) => {
                              const upperValue = e.target.value.toUpperCase();
                              field.onChange(upperValue);
                            }}
                            maxLength={10}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Additional Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Additional Information
                </h3>

                <FormField
                  control={form.control}
                  name="establishedYear"
                  rules={{
                    required: "Established year is required",
                    min: { value: 1800, message: "Year must be after 1800" },
                    max: {
                      value: new Date().getFullYear(),
                      message: "Year cannot be in the future",
                    },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Established Year *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="2020"
                          {...field}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value
                                ? parseInt(e.target.value)
                                : undefined
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="about"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>About</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="Brief description about the brand..."
                          {...field}
                        />
                      </FormControl>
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
                  onClick={() => router.push("/company/brands")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Brand"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default NewBrandPage;
