"use client";

import * as React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  requestOTP,
  verifyEmail,
  resendVerification,
  getCurrentUser,
  clearEmailVerificationState,
  clearOTPRequestState,
  clearResendState,
  selectAuth,
} from "@/store/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OTPInput } from "@/components/ui/otp-input";
import { useCountdown } from "@/components/ui/countdown-timer";
import { useToast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Mail, ArrowLeft, RefreshCw } from "lucide-react";

interface EmailVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialEmail?: string;
}

export function EmailVerificationModal({
  isOpen,
  onClose,
  onSuccess,
  initialEmail,
}: EmailVerificationModalProps) {
  const dispatch = useAppDispatch();
  const { addToast } = useToast();
  const {
    verificationLoading,
    verificationError,
    emailVerificationSuccess,
    otpRequestLoading,
    otpRequestError,
    otpRequestSuccess,
    resendLoading,
    resendError,
    resendSuccess,
  } = useAppSelector(selectAuth);

  const [step, setStep] = React.useState<"email" | "otp">("email");
  const [email, setEmail] = React.useState(initialEmail || "");
  const [otp, setOtp] = React.useState("");
  const [requestId, setRequestId] = React.useState<string | null>(null);
  const [resendAttempts, setResendAttempts] = React.useState(0);

  const { timeLeft, isActive, start, reset } = useCountdown(60);

  // Reset state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setStep(initialEmail ? "otp" : "email");
      setEmail(initialEmail || "");
      setOtp("");
      setRequestId(null);
      setResendAttempts(0);
      dispatch(clearEmailVerificationState());
      dispatch(clearOTPRequestState());
      dispatch(clearResendState());
    }
  }, [isOpen, initialEmail, dispatch]);

  // Automatically request OTP when modal opens with initial email
  React.useEffect(() => {
    if (isOpen && initialEmail && initialEmail.trim() && step === "otp") {
      // Use setTimeout to ensure state is updated before making the request
      setTimeout(async () => {
        const result = await dispatch(
          requestOTP({
            identifier: initialEmail.trim(),
            channel: "email",
            purpose: "email_verification",
          })
        );

        if (requestOTP.fulfilled.match(result)) {
          setRequestId(result.payload.data.requestId);
        } else if (requestOTP.rejected.match(result)) {
        }
      }, 100);
    }
  }, [isOpen, initialEmail, step, dispatch]);

  // Handle OTP request success
  React.useEffect(() => {
    if (otpRequestSuccess && step === "email") {
      setStep("otp");
      start(60); // Start 60-second countdown
      addToast({
        type: "success",
        title: "Verification code sent",
        description: `A 6-digit code has been sent to ${email}`,
      });
      dispatch(clearOTPRequestState());
    }
  }, [otpRequestSuccess, step, email, start, addToast, dispatch]);

  // Handle verification success
  React.useEffect(() => {
    if (emailVerificationSuccess) {
      addToast({
        type: "success",
        title: "Email verified successfully",
        description: "Your email address has been verified.",
      });
      onSuccess?.();
      onClose();
      dispatch(clearEmailVerificationState());
    }
  }, [emailVerificationSuccess, addToast, onSuccess, onClose, dispatch]);

  // Handle errors
  React.useEffect(() => {
    if (otpRequestError) {
      addToast({
        type: "error",
        title: "Failed to send code",
        description: otpRequestError,
      });
      dispatch(clearOTPRequestState());
    }
  }, [otpRequestError, addToast, dispatch]);

  React.useEffect(() => {
    if (verificationError) {
      addToast({
        type: "error",
        title: "Verification failed",
        description: verificationError,
      });
      dispatch(clearEmailVerificationState());
    }
  }, [verificationError, addToast, dispatch]);

  React.useEffect(() => {
    if (resendError) {
      addToast({
        type: "error",
        title: "Failed to resend code",
        description: resendError,
      });
      dispatch(clearResendState());
    }
  }, [resendError, addToast, dispatch]);

  React.useEffect(() => {
    if (resendSuccess) {
      addToast({
        type: "success",
        title: "Code resent",
        description: "A new verification code has been sent to your email.",
      });
      reset();
      start(60);
      setResendAttempts((prev) => prev + 1);
      dispatch(clearResendState());
    }
  }, [resendSuccess, addToast, reset, start, dispatch]);

  const handleRequestOTP = async () => {
    if (!email.trim()) {
      addToast({
        type: "error",
        title: "Email required",
        description: "Please enter your email address.",
      });
      return;
    }

    const result = await dispatch(
      requestOTP({
        identifier: email.trim(),
        channel: "email",
        purpose: "email_verification",
      })
    );

    if (requestOTP.fulfilled.match(result)) {
      setRequestId(result.payload.requestId);
    } else if (requestOTP.rejected.match(result)) {
    }
  };

  const handleVerifyOTP = async (code: string) => {
    if (!requestId) {
      addToast({
        type: "error",
        title: "Verification failed",
        description: "No verification request found. Please try again.",
      });
      return;
    }

    const result = await dispatch(
      verifyEmail({
        identifier: email,
        channel: "email",
        requestId,
        code,
      })
    );

    // If verification is successful, fetch the latest user data
    if (verifyEmail.fulfilled.match(result)) {
      try {
        await dispatch(getCurrentUser());
      } catch (error) {
        console.error("Failed to refresh user data after verification:", error);
        // Don't show error to user as verification was successful
      }
    }
  };

  const handleResendCode = async () => {
    if (resendAttempts >= 3) {
      addToast({
        type: "error",
        title: "Resend limit reached",
        description:
          "You have reached the maximum number of resend attempts. Please try again later.",
      });
      return;
    }

    await dispatch(
      resendVerification({
        identifier: email,
        channel: "email",
      })
    );
  };

  const handleBackToEmail = () => {
    setStep("email");
    setOtp("");
    setRequestId(null);
    dispatch(clearEmailVerificationState());
    dispatch(clearOTPRequestState());
  };

  const canResend = !isActive && resendAttempts < 3;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            {step === "email"
              ? "Verify Email Address"
              : "Enter Verification Code"}
          </DialogTitle>
          <DialogDescription>
            {step === "email"
              ? "Enter your email address to receive a verification code."
              : `Enter the 6-digit code sent to ${email}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {step === "email" ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={otpRequestLoading}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                  disabled={otpRequestLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleRequestOTP}
                  disabled={otpRequestLoading || !email.trim()}
                  className="flex-1"
                >
                  {otpRequestLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Code"
                  )}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-4">
                    We sent a 6-digit code to
                  </p>
                  <p className="font-medium">{email}</p>
                </div>

                <div className="space-y-2">
                  <Label>Verification Code</Label>
                  <div className="flex justify-center">
                    <OTPInput
                      value={otp}
                      onChange={setOtp}
                      onComplete={handleVerifyOTP}
                      disabled={verificationLoading}
                      length={6}
                    />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  {isActive ? (
                    <p className="text-sm text-muted-foreground">
                      Resend code in {timeLeft}s
                    </p>
                  ) : (
                    <Button
                      variant="link"
                      onClick={handleResendCode}
                      disabled={!canResend || resendLoading}
                      className="text-sm"
                    >
                      {resendLoading ? (
                        <>
                          <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                          Resending...
                        </>
                      ) : (
                        "Resend Code"
                      )}
                    </Button>
                  )}

                  {resendAttempts > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Resend attempts: {resendAttempts}/3
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleBackToEmail}
                  disabled={verificationLoading}
                  className="flex-1"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button
                  variant="outline"
                  onClick={onClose}
                  disabled={verificationLoading}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
