"use client";

import { useState } from "react";
import { useAppSelector } from "@/store/hooks";
import { selectAuth } from "@/store/slices/authSlice";
import {
  useVerificationStatus,
  getVerificationStatusText,
  getVerificationBadgeVariant,
} from "@/hooks/useVerificationStatus";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmailVerificationModal } from "@/components/EmailVerificationModal";
import { MobileVerificationModal } from "@/components/MobileVerificationModal";
import {
  User,
  Mail,
  Phone,
  Shield,
  Building,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

export default function ProfilePage() {
  const { user, loading } = useAppSelector(selectAuth);
  const verificationStatus = useVerificationStatus();
  const [emailVerificationOpen, setEmailVerificationOpen] = useState(false);
  const [mobileVerificationOpen, setMobileVerificationOpen] = useState(false);

  // User data is already fetched by ProtectedRoute component
  // No need to fetch again here to avoid duplicate API calls

  // Show error state if no user data after loading
  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">No User Data</h2>
          <p className="text-muted-foreground">
            Unable to load user profile information.
          </p>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            Active
          </Badge>
        );
      case "inactive":
        return <Badge variant="secondary">Inactive</Badge>;
      case "pending":
        return (
          <Badge
            variant="outline"
            className="border-yellow-500 text-yellow-700"
          >
            Pending
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role.toLowerCase()) {
      case "admin":
        return (
          <Badge variant="default" className="bg-purple-100 text-purple-800">
            Admin
          </Badge>
        );
      case "user":
        return <Badge variant="outline">User</Badge>;
      default:
        return <Badge variant="secondary">{role}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground">
            Manage your account settings and verification status
          </p>
        </div>
        <div className="text-right">
          <Badge variant={getVerificationBadgeVariant(verificationStatus)}>
            {getVerificationStatusText(verificationStatus)}
          </Badge>
          <p className="text-sm text-muted-foreground mt-1">
            {Math.round(verificationStatus.verificationProgress)}% verified
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
            <CardDescription>Your basic profile information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  First Name
                </label>
                <p className="text-lg font-semibold">{user.firstName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Last Name
                </label>
                <p className="text-lg font-semibold">{user.lastName}</p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                User ID
              </label>
              <p className="text-sm font-mono bg-muted px-2 py-1 rounded">
                {user.id}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-muted-foreground">
                Status
              </label>
              {getStatusBadge(user.status)}
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-muted-foreground">
                Role
              </label>
              {getRoleBadge(user.userRole)}
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-muted-foreground">
                Type
              </label>
              <Badge variant="outline">{user.userType}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Contact Information
            </CardTitle>
            <CardDescription>
              Your contact details and verification status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Email Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-muted-foreground">
                  Email Address
                </label>
                <div className="flex items-center gap-2">
                  {verificationStatus.email.verified ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-xs text-green-600">Verified</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-red-500" />
                      <span className="text-xs text-red-600">Not Verified</span>
                    </>
                  )}
                </div>
              </div>
              <p className="text-lg font-semibold">{user.email}</p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                disabled={verificationStatus.email.verified}
                onClick={() => setEmailVerificationOpen(true)}
              >
                {verificationStatus.email.verified
                  ? "Email Verified"
                  : "Resend Verification Email"}
              </Button>
            </div>

            {/* Mobile Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-muted-foreground">
                  Mobile Number
                </label>
                <div className="flex items-center gap-2">
                  {verificationStatus.mobile.value ? (
                    verificationStatus.mobile.verified ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-xs text-green-600">Verified</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-red-500" />
                        <span className="text-xs text-red-600">
                          Not Verified
                        </span>
                      </>
                    )
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-yellow-500" />
                      <span className="text-xs text-yellow-600">Not Set</span>
                    </>
                  )}
                </div>
              </div>
              <p className="text-lg font-semibold">
                {user.mobile || "No mobile number provided"}
              </p>
              {user.mobile ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setMobileVerificationOpen(true)}
                >
                  Verify Mobile Number
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setMobileVerificationOpen(true)}
                >
                  Add Mobile Number
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Account Information
            </CardTitle>
            <CardDescription>
              Your account permissions and access levels
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">System Administrator</span>
              <Badge variant={user.isSystemAdmin ? "default" : "secondary"}>
                {user.isSystemAdmin ? "Yes" : "No"}
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Company Administrator</span>
              <Badge variant={user.isCompanyAdmin ? "default" : "secondary"}>
                {user.isCompanyAdmin ? "Yes" : "No"}
              </Badge>
            </div>

            {user.companyId && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Company ID
                </label>
                <p className="text-sm font-mono bg-muted px-2 py-1 rounded">
                  {user.companyId}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security & Verification */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security & Verification
            </CardTitle>
            <CardDescription>
              Manage your account security and verification settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Email Verification</p>
                    <p className="text-sm text-muted-foreground">
                      Verify your email address
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-green-600">Verified</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Mobile Verification</p>
                    <p className="text-sm text-muted-foreground">
                      {user.mobile
                        ? "Verify your mobile number"
                        : "Add and verify mobile number"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {user.mobile ? (
                    <>
                      <XCircle className="h-5 w-5 text-red-500" />
                      <span className="text-sm text-red-600">Not Verified</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-yellow-500" />
                      <span className="text-sm text-yellow-600">Not Set</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <Button variant="outline" className="w-full">
                Change Password
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Verification Modals */}
      <EmailVerificationModal
        isOpen={emailVerificationOpen}
        onClose={() => setEmailVerificationOpen(false)}
        initialEmail={user.email}
        onSuccess={() => {
          // Optionally refresh user data or update UI
        }}
      />

      <MobileVerificationModal
        isOpen={mobileVerificationOpen}
        onClose={() => setMobileVerificationOpen(false)}
        initialMobile={user.mobile}
        onSuccess={() => {
          // Optionally refresh user data or update UI
        }}
      />
    </div>
  );
}
