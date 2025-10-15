"use client";

import { useAppSelector } from "@/store/hooks";
import { selectAuth } from "@/store/slices/authSlice";

export interface VerificationStatus {
  email: {
    verified: boolean;
    value: string;
  };
  mobile: {
    verified: boolean;
    value: string | null;
  };
  hasUnverifiedItems: boolean;
  verificationProgress: number;
}

export function useVerificationStatus(): VerificationStatus {
  const { user } = useAppSelector(selectAuth);

  if (!user) {
    return {
      email: { verified: false, value: "" },
      mobile: { verified: false, value: null },
      hasUnverifiedItems: true,
      verificationProgress: 0,
    };
  }

  const emailVerified = user.emailVerified ?? true; // Assume email is verified if not specified
  const mobileVerified = user.mobileVerified ?? false;
  const hasMobile = !!user.mobile;

  const totalItems = 2; // email + mobile
  let verifiedItems = 0;

  if (emailVerified) verifiedItems++;
  if (hasMobile && mobileVerified) verifiedItems++;

  const verificationProgress = (verifiedItems / totalItems) * 100;
  const hasUnverifiedItems = !emailVerified || (hasMobile && !mobileVerified);

  return {
    email: {
      verified: emailVerified,
      value: user.email,
    },
    mobile: {
      verified: mobileVerified,
      value: user.mobile || null,
    },
    hasUnverifiedItems,
    verificationProgress,
  };
}

// Helper function to get verification status for display
export function getVerificationStatusText(status: VerificationStatus): string {
  const { email, mobile, verificationProgress } = status;

  if (verificationProgress === 100) {
    return "All verified";
  }

  const unverifiedItems = [];
  if (!email.verified) unverifiedItems.push("email");
  if (mobile.value && !mobile.verified) unverifiedItems.push("mobile");

  if (unverifiedItems.length === 0) {
    return "All verified";
  }

  return `Verify ${unverifiedItems.join(" and ")}`;
}

// Helper function to get verification badge variant
export function getVerificationBadgeVariant(
  status: VerificationStatus
): "default" | "secondary" | "outline" {
  const { verificationProgress } = status;

  if (verificationProgress === 100) {
    return "default";
  } else if (verificationProgress >= 50) {
    return "outline";
  } else {
    return "secondary";
  }
}
