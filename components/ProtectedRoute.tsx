"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getCurrentUser, selectAuth } from "@/store/slices/authSlice";
import Cookies from "js-cookie";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireSystemAdmin?: boolean;
  requireCompanyAdmin?: boolean;
}

export function ProtectedRoute({
  children,
  requireSystemAdmin,
  requireCompanyAdmin,
}: ProtectedRouteProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user, loading } = useAppSelector(selectAuth);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = Cookies.get("accessToken");

      if (!token) {
        // No token, redirect immediately
        setIsChecking(false);
        router.replace("/sign-in");
        return;
      }

      // Token exists, verify with backend if not already authenticated
      if (!isAuthenticated && !user) {
        try {
          await dispatch(getCurrentUser());
        } catch (error) {
          // If getCurrentUser fails, let the API interceptor handle it
          console.error("Failed to get current user:", error);
        }
      }
      setIsChecking(false);
    };

    checkAuth();
  }, [dispatch, isAuthenticated, user, router]);

  useEffect(() => {
    if (!isChecking && !loading) {
      if (!isAuthenticated) {
        router.replace("/sign-in");
      } else if (requireSystemAdmin && user && !user.isSystemAdmin) {
        router.replace("/unauthorized");
      } else if (requireCompanyAdmin && user && !user.isCompanyAdmin) {
        router.replace("/unauthorized");
      }
    }
  }, [
    isAuthenticated,
    user,
    loading,
    isChecking,
    requireSystemAdmin,
    requireCompanyAdmin,
    router,
  ]);

  if (isChecking || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
          <p className="mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requireSystemAdmin && user && !user.isSystemAdmin) {
    return null;
  }

  if (requireCompanyAdmin && user && !user.isCompanyAdmin) {
    return null;
  }

  return <>{children}</>;
}
