"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchCompanyById,
  updateCompany,
  selectCompany,
} from "@/store/slices/companySlice";
import {
  fetchCompanyWebsites,
  createCompanyWebsite,
  updateCompanyWebsite,
  deleteCompanyWebsite,
  selectCompanyWebsite,
} from "@/store/slices/companyWebsiteSlice";
import {
  fetchCompanyDocuments,
  uploadCompanyDocument,
  deleteCompanyDocument,
  selectCompanyDocument,
} from "@/store/slices/companyDocumentSlice";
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

interface CompanyFormValues {
  // Required fields
  companyCode: string;
  companyName: string;
  address1: string;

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

  // Additional details
  establishedYear?: number;
  about?: string;
}

const EditCompanyPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const { currentCompany, loading, error } = useAppSelector(selectCompany);
  const { websites } = useAppSelector(selectCompanyWebsite);
  const { documents } = useAppSelector(selectCompanyDocument);

  const [newWebsites, setNewWebsites] = useState<
    Array<{ url: string; title?: string }>
  >([]);
  const [newDocuments, setNewDocuments] = useState<
    Array<{ name: string; file: File | null }>
  >([]);

  const form = useForm<CompanyFormValues>({
    defaultValues: {
      companyCode: "",
      companyName: "",
      address1: "",
      companyLegalName: "",
      tagline: "",
      email: "",
      mobile: "",
      landline: "",
      address2: "",
      postalCode: "",
      gstNumber: "",
      panNumber: "",
      establishedYear: "" as any,
      about: "",
    },
  });

  useEffect(() => {
    if (user?.companyId) {
      dispatch(fetchCompanyById(user.companyId));
      dispatch(fetchCompanyWebsites(user.companyId));
      dispatch(
        fetchCompanyDocuments({ companyId: user.companyId, page: 1, limit: 20 })
      );
    }
  }, [dispatch, user?.companyId]);

  const addNewWebsite = () => {
    setNewWebsites([...newWebsites, { url: "", title: "" }]);
  };

  const removeNewWebsite = (index: number) => {
    setNewWebsites(newWebsites.filter((_, i) => i !== index));
  };

  const updateNewWebsite = (
    index: number,
    field: "url" | "title",
    value: string
  ) => {
    const updated = [...newWebsites];
    updated[index][field] = value;
    setNewWebsites(updated);
  };

  const handleDeleteWebsite = async (websiteId: string) => {
    if (
      user?.companyId &&
      confirm("Are you sure you want to delete this website?")
    ) {
      await dispatch(
        deleteCompanyWebsite({ companyId: user.companyId, id: websiteId })
      );
    }
  };

  const addNewDocument = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        setNewDocuments([...newDocuments, { name: file.name, file }]);
      }
    };
    input.click();
  };

  const removeNewDocument = (index: number) => {
    setNewDocuments(newDocuments.filter((_, i) => i !== index));
  };

  const handleDeleteDocument = async (docId: string) => {
    if (
      user?.companyId &&
      confirm("Are you sure you want to delete this document?")
    ) {
      await dispatch(
        deleteCompanyDocument({ companyId: user.companyId, id: docId })
      );
    }
  };

  useEffect(() => {
    if (currentCompany) {
      form.reset({
        companyCode: currentCompany.companyCode,
        companyName: currentCompany.companyName,
        address1: currentCompany.address1 || "",
        companyLegalName: currentCompany.companyLegalName || "",
        tagline: currentCompany.tagline || "",
        email: currentCompany.email || "",
        mobile: currentCompany.mobile || "",
        landline: currentCompany.landline || "",
        address2: currentCompany.address2 || "",
        postalCode: currentCompany.postalCode || "",
        gstNumber: currentCompany.gstNumber || "",
        panNumber: currentCompany.panNumber || "",
        establishedYear: currentCompany.establishedYear || ("" as any),
        about: currentCompany.about || "",
      });
    }
  }, [currentCompany, form]);

  const onSubmit = async (data: CompanyFormValues) => {
    if (!user?.companyId) return;

    const result = await dispatch(updateCompany({ id: user.companyId, data }));
    if (updateCompany.fulfilled.match(result)) {
      // Create new websites
      for (const website of newWebsites) {
        if (website.url) {
          await dispatch(
            createCompanyWebsite({ companyId: user.companyId, data: website })
          );
        }
      }

      // Upload new documents
      for (const doc of newDocuments) {
        if (doc.file) {
          const formData = new FormData();
          formData.append("name", doc.name);
          formData.append("file", doc.file);
          await dispatch(
            uploadCompanyDocument({ companyId: user.companyId, formData })
          );
        }
      }

      router.push("/company");
    }
  };

  if (loading && !currentCompany) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => router.push("/company")}>
            ← Back to Company Details
          </Button>
          <h1 className="mt-4 text-3xl font-bold">Edit Company</h1>
          <p className="mt-2 text-muted-foreground">
            Update company information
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
                      required: "Company name is required",
                      maxLength: { value: 256, message: "Max 256 characters" },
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
                          <Input placeholder="ACME" {...field} disabled />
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

              {/* Existing Websites */}
              {websites && websites.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">
                    Existing Websites
                  </h3>
                  <div className="space-y-2">
                    {websites.map((website) => (
                      <div
                        key={website.id}
                        className="flex items-center justify-between p-3 rounded border"
                      >
                        <div>
                          {website.title && (
                            <p className="text-sm font-medium">
                              {website.title}
                            </p>
                          )}
                          <a
                            href={website.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline"
                          >
                            {website.url}
                          </a>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteWebsite(website.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* New Websites */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-lg font-semibold">Add New Websites</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addNewWebsite}
                  >
                    + Add Website
                  </Button>
                </div>

                {newWebsites.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">
                    No new websites to add. Click "Add Website" to add more.
                  </p>
                ) : (
                  newWebsites.map((website, index) => (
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
                              updateNewWebsite(index, "url", e.target.value)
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
                              updateNewWebsite(index, "title", e.target.value)
                            }
                            placeholder="Main Website"
                          />
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeNewWebsite(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))
                )}
              </div>

              {/* Existing Documents */}
              {documents && documents.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">
                    Existing Documents
                  </h3>
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-3 rounded border"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{doc.name}</p>
                            {doc.verified && (
                              <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                                Verified
                              </span>
                            )}
                          </div>
                          {doc.size && (
                            <p className="text-xs text-muted-foreground">
                              {(doc.size / 1024).toFixed(2)} KB
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline"
                          >
                            View
                          </a>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteDocument(doc.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* New Documents */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-lg font-semibold">
                    Upload New Documents
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addNewDocument}
                  >
                    + Upload Document
                  </Button>
                </div>

                {newDocuments.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">
                    No new documents to upload. Click "Upload Document" to add
                    files.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {newDocuments.map((doc, index) => (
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
                          onClick={() => removeNewDocument(index)}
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
                      minLength: { value: 2, message: "Min 2 characters" },
                      maxLength: { value: 32, message: "Max 32 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GST Number</FormLabel>
                        <FormControl>
                          <Input placeholder="29ABCDE1234F1Z5" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="panNumber"
                    rules={{
                      minLength: { value: 2, message: "Min 2 characters" },
                      maxLength: { value: 32, message: "Max 32 characters" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>PAN Number</FormLabel>
                        <FormControl>
                          <Input placeholder="ABCDE1234F" {...field} />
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
                    min: { value: 1800, message: "Year must be after 1800" },
                    max: {
                      value: new Date().getFullYear(),
                      message: "Year cannot be in the future",
                    },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Established Year</FormLabel>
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
                  onClick={() => router.push("/company")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Updating..." : "Update Company"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default EditCompanyPage;
