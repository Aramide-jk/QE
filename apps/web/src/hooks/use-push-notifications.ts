"use client";

import { useState, useCallback } from "react";

export function usePushNotifications() {
  const [isSupported] = useState(false);
  const [permission] = useState<NotificationPermission>("default");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subscribeToPush = useCallback(async (): Promise<boolean> => {
    void isSupported;
    setError("Push notifications are not enabled in this prototype.");
    return false;
  }, [isSupported]);

  const unsubscribeFromPush = useCallback(async (): Promise<boolean> => {
    void isSupported;
    setIsSubscribed(false);
    return false;
  }, [isSupported]);

  return {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    error,
    subscribeToPush,
    unsubscribeFromPush,
  };
}
