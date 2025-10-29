"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createCompany, selectCompany } from "@/store/slices/companySlice";
import { selectAuth } from "@/store/slices/authSlice";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

// Validation functions for GST and PAN
const validateGSTNumber = (gstNumber: string): boolean => {
  if (!gstNumber) return false;
  return gstNumber.length > 10;
};

const validatePANNumber = (panNumber: string): boolean => {
  if (!panNumber) return false;
  return panNumber.length === 10;
};

interface SupplierFormValues {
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
  companyType: string;
  contactPersonFirstName?: string;
  contactPersonLastName?: string;
  contactPersonEmail?: string;
  contactPersonMobile?: string;
}

const NewSupplierPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const { loading, error } = useAppSelector(selectCompany);

  const form = useForm<SupplierFormValues>({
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
      companyType: "supplier",
      contactPersonFirstName: "",
      contactPersonLastName: "",
      contactPersonEmail: "",
      contactPersonMobile: "",
    },
  });

  const onSubmit = async (data: SupplierFormValues) => {
    if (!user?.companyId) return;

    try {
      const result = await dispatch(
        createCompany({
          ...data,
          isBrand: false,
          companyType: "supplier",
          parentCompanyId: user.companyId,
        })
      );

      if (createCompany.fulfilled.match(result)) {
        // Redirect back to suppliers list
        router.push("/company/suppliers");
      } else if (createCompany.rejected.match(result)) {
        console.error("Failed to create supplier:", result.payload);
      }
    } catch (error) {
      console.error("Error creating supplier:", error);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/company/suppliers")}
          >
            ← Back to Suppliers
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Create New Supplier</h1>
          <p className="mt-2 text-muted-foreground">
            Add a new supplier to your company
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
                      required: "Supplier name is required",
                      maxLength: { value: 256, message: "Max 256 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Supplier Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Acme Supplies" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="companyCode"
                    rules={{
                      required: "Company code is required",
                      maxLength: { value: 64, message: "Max 64 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Code *</FormLabel>
                        <FormControl>
                          <Input placeholder="ACMESUPPLY" {...field} />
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
                          placeholder="Acme Supplies Pvt Ltd"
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
                          placeholder="Your trusted supplier"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="companyType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Type *</FormLabel>
                      <FormControl>
                        <Input {...field} disabled value="supplier" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
                            placeholder="info@supplier.com"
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
                        <Input placeholder="https://supplier.com" {...field} />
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
                          placeholder="Brief description about the supplier..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Contact Person Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">
                  Contact Person Information
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="contactPersonFirstName"
                    rules={{
                      maxLength: { value: 64, message: "Max 64 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contactPersonLastName"
                    rules={{
                      maxLength: { value: 64, message: "Max 64 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="contactPersonEmail"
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
                            placeholder="john.doe@supplier.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contactPersonMobile"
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
                </div>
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
                  onClick={() => router.push("/company/suppliers")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Supplier"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default NewSupplierPage;
