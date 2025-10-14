"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  resetPassword,
  clearResetPasswordState,
  selectAuth,
} from "@/store/slices/authSlice";

interface ResetPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestId: string;
  onSuccess: () => void;
}

interface ResetPasswordFormValues {
  code: string;
  password: string;
  confirmPassword: string;
}

const ResetPasswordModal = ({
  isOpen,
  onClose,
  requestId,
  onSuccess,
}: ResetPasswordModalProps) => {
  const dispatch = useAppDispatch();
  const { resetPasswordLoading, resetPasswordSuccess, error } =
    useAppSelector(selectAuth);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds

  const form = useForm<ResetPasswordFormValues>({
    defaultValues: {
      code: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Countdown timer
  useEffect(() => {
    if (!isOpen || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, timeLeft]);

  // Format time display
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const onSubmit = async (data: ResetPasswordFormValues) => {
    if (data.password !== data.confirmPassword) {
      form.setError("confirmPassword", {
        type: "manual",
        message: "Passwords do not match",
      });
      return;
    }
    const result = await dispatch(
      resetPassword({
        password: data.password,
        requestId,
        code: data.code,
      })
    );

    if (resetPassword.fulfilled.match(result)) {
      onSuccess();
    }
  };

  const handleClose = () => {
    dispatch(clearResetPasswordState());
    form.reset();
    setTimeLeft(600);
    onClose();
  };

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: 0, label: "", color: "" };
    if (password.length < 6)
      return { strength: 1, label: "Weak", color: "text-red-500" };
    if (password.length < 8)
      return { strength: 2, label: "Fair", color: "text-yellow-500" };
    if (password.length >= 8)
      return { strength: 3, label: "Strong", color: "text-green-500" };
    return { strength: 0, label: "", color: "" };
  };

  const password = form.watch("password");
  const passwordStrength = getPasswordStrength(password);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset Password</DialogTitle>
          <DialogDescription>
            Enter the 6-digit code sent to your email and your new password.
          </DialogDescription>
        </DialogHeader>

        {resetPasswordSuccess ? (
          <div className="space-y-4">
            <div className="rounded-md bg-green-50 p-4 text-sm text-green-800">
              Password has been reset successfully! You can now sign in with
              your new password.
            </div>
            <Button onClick={handleClose} className="w-full">
              Back to Login
            </Button>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Code expires in:</span>
                <span
                  className={`font-mono ${timeLeft < 60 ? "text-red-500" : ""}`}
                >
                  {formatTime(timeLeft)}
                </span>
              </div>

              <FormField
                control={form.control}
                name="code"
                rules={{
                  required: "Verification code is required",
                  pattern: {
                    value: /^\d{6}$/,
                    message: "Code must be 6 digits",
                  },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verification Code</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="123456"
                        maxLength={6}
                        className="text-center text-lg tracking-widest"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");
                          field.onChange(value);
                        }}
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
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter new password"
                        {...field}
                      />
                    </FormControl>
                    {password && (
                      <div className="flex items-center gap-2 text-xs">
                        <span>Strength:</span>
                        <span className={passwordStrength.color}>
                          {passwordStrength.label}
                        </span>
                        <div className="flex gap-1">
                          {[1, 2, 3].map((level) => (
                            <div
                              key={level}
                              className={`h-1 w-4 rounded ${
                                level <= passwordStrength.strength
                                  ? level === 1
                                    ? "bg-red-500"
                                    : level === 2
                                    ? "bg-yellow-500"
                                    : "bg-green-500"
                                  : "bg-gray-200"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                rules={{
                  required: "Please confirm your password",
                  validate: (value) =>
                    value === form.getValues("password") ||
                    "Passwords do not match",
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Confirm new password"
                        {...field}
                      />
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

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={resetPasswordLoading || timeLeft <= 0}
                  className="flex-1"
                >
                  {resetPasswordLoading ? "Resetting..." : "Reset Password"}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ResetPasswordModal;
