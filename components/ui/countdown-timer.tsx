"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface CountdownTimerProps {
  duration: number; // in seconds
  onComplete?: () => void;
  className?: string;
  format?: "mm:ss" | "ss";
}

export function CountdownTimer({
  duration,
  onComplete,
  className,
  format = "mm:ss",
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = React.useState(duration);
  const [isActive, setIsActive] = React.useState(true);

  React.useEffect(() => {
    if (!isActive || timeLeft <= 0) {
      if (timeLeft <= 0 && onComplete) {
        onComplete();
      }
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, isActive, onComplete]);

  const formatTime = (seconds: number): string => {
    if (format === "ss") {
      return seconds.toString().padStart(2, "0");
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const reset = () => {
    setTimeLeft(duration);
    setIsActive(true);
  };

  const pause = () => setIsActive(false);
  const resume = () => setIsActive(true);

  return (
    <span
      className={cn(
        "font-mono text-sm",
        timeLeft <= 10 ? "text-red-500" : "text-muted-foreground",
        className
      )}
    >
      {formatTime(timeLeft)}
    </span>
  );
}

// Hook for managing countdown state
export function useCountdown(initialDuration: number) {
  const [duration, setDuration] = React.useState(initialDuration);
  const [isActive, setIsActive] = React.useState(false);
  const [timeLeft, setTimeLeft] = React.useState(initialDuration);

  React.useEffect(() => {
    if (!isActive || timeLeft <= 0) {
      if (timeLeft <= 0) {
        setIsActive(false);
      }
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, isActive]);

  const start = (newDuration?: number) => {
    const durationToUse = newDuration || duration;
    setDuration(durationToUse);
    setTimeLeft(durationToUse);
    setIsActive(true);
  };

  const reset = () => {
    setTimeLeft(duration);
    setIsActive(false);
  };

  const pause = () => setIsActive(false);
  const resume = () => setIsActive(true);

  return {
    timeLeft,
    isActive,
    start,
    reset,
    pause,
    resume,
    isComplete: timeLeft === 0,
  };
}
