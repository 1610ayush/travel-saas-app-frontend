"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createCompany, selectCompany } from "@/store/slices/companySlice";
import { createCompanyWebsite } from "@/store/slices/companyWebsiteSlice";
import { uploadCompanyDocument } from "@/store/slices/companyDocumentSlice";
import { ProtectedRoute } from "@/components/ProtectedRoute";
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

interface CompanyFormValues {
  // Required fields
  companyCode: string;
  companyName: string;
  address1: string;
  isBrand: boolean;

  // Company details (optional)
  companyLegalName?: string;
  tagline?: string;
  email?: string;
  mobile?: string;
  landline?: string;

  // Address fields
  address2?: string;
  postalCode?: string;

  // Tax details
  gstNumber?: string;
  panNumber?: string;

  // Contact person (creates admin user if email and mobile provided)
  contactPersonFirstName?: string;
  contactPersonLastName?: string;
  contactPersonEmail?: string;
  contactPersonMobile?: string;

  // Additional details
  establishedYear?: number;
  about?: string;
}

const NewCompanyPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector(selectCompany);

  const [websites, setWebsites] = useState<
    Array<{ url: string; title?: string }>
  >([{ url: "", title: "" }]);
  const [documents, setDocuments] = useState<
    Array<{ name: string; file: File | null }>
  >([]);

  const form = useForm<CompanyFormValues>({
    defaultValues: {
      companyCode: "",
      companyName: "",
      address1: "",
      isBrand: false,
      companyLegalName: "",
      tagline: "",
      email: "",
      mobile: "",
      landline: "",
      address2: "",
      postalCode: "",
      gstNumber: "",
      panNumber: "",
      contactPersonFirstName: "",
      contactPersonLastName: "",
      contactPersonEmail: "",
      contactPersonMobile: "",
      establishedYear: "" as any,
      about: "",
    },
  });

  const addWebsite = () => {
    setWebsites([...websites, { url: "", title: "" }]);
  };

  const removeWebsite = (index: number) => {
    setWebsites(websites.filter((_, i) => i !== index));
  };

  const updateWebsite = (
    index: number,
    field: "url" | "title",
    value: string
  ) => {
    const updated = [...websites];
    updated[index][field] = value;
    setWebsites(updated);
  };

  const addDocument = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        setDocuments([...documents, { name: file.name, file }]);
      }
    };
    input.click();
  };

  const removeDocument = (index: number) => {
    setDocuments(documents.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: CompanyFormValues) => {
    const result = await dispatch(createCompany(data));
    if (createCompany.fulfilled.match(result)) {
      const companyId = result.payload.id;

      // Create websites
      for (const website of websites) {
        if (website.url) {
          await dispatch(createCompanyWebsite({ companyId, data: website }));
        }
      }

      // Upload documents
      for (const doc of documents) {
        if (doc.file) {
          const formData = new FormData();
          formData.append("name", doc.name);
          formData.append("file", doc.file);
          await dispatch(uploadCompanyDocument({ companyId, formData }));
        }
      }

      router.push("/admin/companies");
    }
  };

  return (
    <ProtectedRoute requireSystemAdmin>
      <div className="min-h-screen p-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <Button variant="ghost" onClick={() => router.push("/admin/companies")}>
              ← Back to Dashboard
            </Button>
            <h1 className="mt-4 text-3xl font-bold">Create New Company</h1>
            <p className="mt-2 text-muted-foreground">
              Add a new company. If contact person email and mobile are
              provided, a company admin user will be created automatically.
            </p>
          </div>

          <div className="rounded-lg border bg-card p-6">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-8"
              >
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
                        required: "Company name is required",
                        maxLength: {
                          value: 256,
                          message: "Max 256 characters",
                        },
                      }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Acme Corp" {...field} />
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
                            <Input placeholder="ACME" {...field} />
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
                        <FormLabel>Company Legal Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Acme Corporation Pvt Ltd"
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
                            placeholder="Your trusted travel partner"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isBrand"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2 space-y-0">
                        <FormControl>
                          <input
                            type="checkbox"
                            checked={field.value}
                            onChange={field.onChange}
                            className="h-4 w-4"
                          />
                        </FormControl>
                        <FormLabel className="!mt-0">
                          Is this a brand?
                        </FormLabel>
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
                        maxLength: {
                          value: 256,
                          message: "Max 256 characters",
                        },
                      }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="info@acme.com"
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
                </div>

                {/* Websites */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-lg font-semibold">Websites</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addWebsite}
                    >
                      + Add Website
                    </Button>
                  </div>

                  {websites.map((website, index) => (
                    <div
                      key={index}
                      className="flex gap-4 items-start p-4 rounded border"
                    >
                      <div className="flex-1 space-y-4">
                        <div>
                          <label className="text-sm font-medium">
                            Website URL *
                          </label>
                          <Input
                            value={website.url}
                            onChange={(e) =>
                              updateWebsite(index, "url", e.target.value)
                            }
                            placeholder="https://example.com"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">
                            Title (Optional)
                          </label>
                          <Input
                            value={website.title || ""}
                            onChange={(e) =>
                              updateWebsite(index, "title", e.target.value)
                            }
                            placeholder="Main Website"
                          />
                        </div>
                      </div>
                      {websites.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeWebsite(index)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Documents */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-lg font-semibold">Documents</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addDocument}
                    >
                      + Upload Document
                    </Button>
                  </div>

                  {documents.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4">
                      No documents uploaded yet. Click "Upload Document" to add
                      files.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {documents.map((doc, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 rounded border"
                        >
                          <div className="flex-1">
                            <p className="text-sm font-medium">{doc.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {doc.file
                                ? `${(doc.file.size / 1024).toFixed(2)} KB`
                                : ""}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeDocument(index)}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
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
                          <Input placeholder="Apt 4B" {...field} />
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

                {/* Contact Person (Admin User) */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold border-b pb-2">
                      Contact Person / Company Admin
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      If you provide both email and mobile, a company admin user
                      will be created automatically
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="contactPersonFirstName"
                      rules={{
                        maxLength: {
                          value: 100,
                          message: "Max 100 characters",
                        },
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
                        maxLength: {
                          value: 100,
                          message: "Max 100 characters",
                        },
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
                        required: "Contact person email is required",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: "Invalid email address",
                        },
                        maxLength: {
                          value: 256,
                          message: "Max 256 characters",
                        },
                      }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="john@acme.com"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Required for creating admin user
                          </FormDescription>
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
                          <FormDescription>
                            Required for creating admin user
                          </FormDescription>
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
                            placeholder="Brief description about the company..."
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
                    onClick={() => router.push("/admin/companies")}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create Company"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default NewCompanyPage;
