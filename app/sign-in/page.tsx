"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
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
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearError, login, selectAuth } from "@/store/slices/authSlice";
import ForgotPasswordModal from "@/components/ForgotPasswordModal";
import ResetPasswordModal from "@/components/ResetPasswordModal";

interface SignInFormValues {
  email: string;
  password: string;
}

const SignInPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, loading, error, user } = useAppSelector(selectAuth);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [resetRequestId, setResetRequestId] = useState("");

  const form = useForm<SignInFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // Debug modal state changes
  useEffect(() => {}, [isForgotPasswordOpen, isResetPasswordOpen]);

  // Debug resetRequestId changes
  useEffect(() => {}, [resetRequestId]);

  const onSubmit = async (data: SignInFormValues) => {
    const result = await dispatch(login(data));
    if (login.fulfilled.match(result)) {
      const user = result.payload.user;

      // Redirect based on user role
      if (user.isSystemAdmin) {
        router.replace('/admin/companies');
      } else if (user.isCompanyAdmin) {
        router.replace("/company");
      } else {
        router.replace("/user/profile");
      }
    }
  };

  const handleForgotPasswordSuccess = (requestId: string) => {
    setResetRequestId(requestId);
    setIsForgotPasswordOpen(false);
    setIsResetPasswordOpen(true);
  };

  const handleResetPasswordSuccess = () => {
    setIsResetPasswordOpen(false);
    setResetRequestId("");
    // Optionally show a success message or redirect
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md space-y-8 rounded-lg border bg-card p-8 shadow-lg">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Sign In</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to your account to continue
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              rules={{
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="email@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              rules={{
                required: "Password is required",
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>

            <div className="text-center space-y-2">
              <button
                type="button"
                onClick={() => setIsForgotPasswordOpen(true)}
                className="text-sm text-primary hover:underline focus:outline-none focus:underline"
              >
                Forgot Password?
              </button>
              {/* Temporary debug button */}
              {/* <div>
                <button
                  type="button"
                  onClick={() => {
                    setResetRequestId("test-request-id");
                    setIsResetPasswordOpen(true);
                  }}
                  className="text-xs text-gray-500 hover:underline"
                >
                  [DEBUG] Open Reset Modal
                </button>
              </div> */}
            </div>
          </form>
        </Form>
      </div>

      <ForgotPasswordModal
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
        onSuccess={handleForgotPasswordSuccess}
      />

      <ResetPasswordModal
        isOpen={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        requestId={resetRequestId}
        onSuccess={handleResetPasswordSuccess}
      />
    </div>
  );
};

export default SignInPage;
