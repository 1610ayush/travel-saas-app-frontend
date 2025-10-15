"use client";

import * as React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  requestOTP,
  verifyMobile,
  resendVerification,
  getCurrentUser,
  clearMobileVerificationState,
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
import { Phone, ArrowLeft, RefreshCw } from "lucide-react";

interface MobileVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialMobile?: string;
}

// Helper function to format mobile number
const formatMobileNumber = (value: string): string => {
  // Remove all non-digits
  const digits = value.replace(/\D/g, "");

  // Add + if it starts with a digit and doesn't already have +
  if (digits.length > 0 && !value.startsWith("+")) {
    return `+${digits}`;
  }

  return value;
};

// Helper function to mask mobile number for display
const maskMobileNumber = (mobile: string): string => {
  if (mobile.length <= 4) return mobile;

  const start = mobile.slice(0, 3);
  const end = mobile.slice(-2);
  const middle = "*".repeat(mobile.length - 5);

  return `${start}${middle}${end}`;
};

export function MobileVerificationModal({
  isOpen,
  onClose,
  onSuccess,
  initialMobile,
}: MobileVerificationModalProps) {
  const dispatch = useAppDispatch();
  const { addToast } = useToast();
  const {
    verificationLoading,
    verificationError,
    mobileVerificationSuccess,
    otpRequestLoading,
    otpRequestError,
    otpRequestSuccess,
    resendLoading,
    resendError,
    resendSuccess,
  } = useAppSelector(selectAuth);

  const [step, setStep] = React.useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = React.useState(initialMobile || "");
  const [otp, setOtp] = React.useState("");
  const [requestId, setRequestId] = React.useState<string | null>(null);
  const [resendAttempts, setResendAttempts] = React.useState(0);

  const { timeLeft, isActive, start, reset } = useCountdown(60);

  // Reset state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setStep(initialMobile ? "otp" : "mobile");
      setMobile(initialMobile || "");
      setOtp("");
      setRequestId(null);
      setResendAttempts(0);
      dispatch(clearMobileVerificationState());
      dispatch(clearOTPRequestState());
      dispatch(clearResendState());
    }
  }, [isOpen, initialMobile, dispatch]);

  // Handle OTP request success
  React.useEffect(() => {
    if (otpRequestSuccess && step === "mobile") {
      setStep("otp");
      start(60); // Start 60-second countdown
      addToast({
        type: "success",
        title: "Verification code sent",
        description: `A 6-digit code has been sent to ${maskMobileNumber(
          mobile
        )}`,
      });
      dispatch(clearOTPRequestState());
    }
  }, [otpRequestSuccess, step, mobile, start, addToast, dispatch]);

  // Handle verification success
  React.useEffect(() => {
    if (mobileVerificationSuccess) {
      addToast({
        type: "success",
        title: "Mobile number verified successfully",
        description: "Your mobile number has been verified.",
      });
      onSuccess?.();
      onClose();
      dispatch(clearMobileVerificationState());
    }
  }, [mobileVerificationSuccess, addToast, onSuccess, onClose, dispatch]);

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
      dispatch(clearMobileVerificationState());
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
        description:
          "A new verification code has been sent to your mobile number.",
      });
      reset();
      start(60);
      setResendAttempts((prev) => prev + 1);
      dispatch(clearResendState());
    }
  }, [resendSuccess, addToast, reset, start, dispatch]);

  const handleRequestOTP = async () => {
    if (!mobile.trim()) {
      addToast({
        type: "error",
        title: "Mobile number required",
        description: "Please enter your mobile number.",
      });
      return;
    }

    const formattedMobile = formatMobileNumber(mobile.trim());

    // Basic validation for mobile number
    if (formattedMobile.length < 10) {
      addToast({
        type: "error",
        title: "Invalid mobile number",
        description: "Please enter a valid mobile number with country code.",
      });
      return;
    }

    const result = await dispatch(
      requestOTP({
        identifier: formattedMobile,
        channel: "sms",
        purpose: "mobile_verification",
      })
    );

    if (requestOTP.fulfilled.match(result)) {
      setRequestId(result.payload.requestId);
      setMobile(formattedMobile);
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
      verifyMobile({
        identifier: mobile,
        channel: "sms",
        requestId,
        code,
      })
    );

    // If verification is successful, fetch the latest user data
    if (verifyMobile.fulfilled.match(result)) {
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
        identifier: mobile,
        channel: "sms",
      })
    );
  };

  const handleBackToMobile = () => {
    setStep("mobile");
    setOtp("");
    setRequestId(null);
    dispatch(clearMobileVerificationState());
    dispatch(clearOTPRequestState());
  };

  const handleMobileChange = (value: string) => {
    const formatted = formatMobileNumber(value);
    setMobile(formatted);
  };

  const canResend = !isActive && resendAttempts < 3;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            {step === "mobile"
              ? "Verify Mobile Number"
              : "Enter Verification Code"}
          </DialogTitle>
          <DialogDescription>
            {step === "mobile"
              ? "Enter your mobile number to receive a verification code via SMS."
              : `Enter the 6-digit code sent to ${maskMobileNumber(mobile)}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {step === "mobile" ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile Number</Label>
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="+1234567890"
                  value={mobile}
                  onChange={(e) => handleMobileChange(e.target.value)}
                  disabled={otpRequestLoading}
                />
                <p className="text-xs text-muted-foreground">
                  Include country code (e.g., +1 for US, +44 for UK)
                </p>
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
                  disabled={otpRequestLoading || !mobile.trim()}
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
                  <p className="font-medium">{maskMobileNumber(mobile)}</p>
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
                  onClick={handleBackToMobile}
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
