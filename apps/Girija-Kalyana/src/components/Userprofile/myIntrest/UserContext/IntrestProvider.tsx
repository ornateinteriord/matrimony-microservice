import React, { createContext, useState, useCallback, useMemo, ReactNode } from "react";
import { del } from "../../../api/authHooks";
import TokenService from "../../../token/tokenService";
import { toast } from "../../../../utils/toast";

export interface RemoveConnectionOptions {
  sender?: string;
  recipient?: string;
  direction?: "sent" | "received";
}

export interface InterestContextValue {
  acceptedUsers: any[];
  acceptUser: (user: any) => void;
  removeUser: (targetRegNoOrId: string, options?: RemoveConnectionOptions) => Promise<void>;
}

export const InterestContext = createContext<InterestContextValue | any>(null);

const resolveLoggedInRegNo = (): string | null => {
  const tokenRegNo = TokenService.getRegistrationNo();
  if (tokenRegNo) return tokenRegNo;

  try {
    const userData = sessionStorage.getItem("userData");
    if (!userData) return null;
    const parsed = JSON.parse(userData);
    return parsed?.registration_no || parsed?.ref_no || parsed?._id || null;
  } catch {
    return null;
  }
};

export const InterestProvider = ({ children }: { children: ReactNode }) => {
  const [acceptedUsers, setAcceptedUsers] = useState<any[]>([]);

  const acceptUser = useCallback((user: any) => {
    setAcceptedUsers((prevUsers) => {
      const userKey = user?.registration_no || user?._id;
      if (userKey && prevUsers.some((u) => (u?.registration_no || u?._id) === userKey)) {
        return prevUsers;
      }
      return [...prevUsers, user];
    });
  }, []);

  const removeUser = useCallback(
    async (targetRegNoOrId: string, options?: RemoveConnectionOptions) => {
      const currentRegNo = resolveLoggedInRegNo();
      if (!currentRegNo || !targetRegNoOrId) return;

      const primarySender =
        options?.sender || (options?.direction === "sent" ? currentRegNo : targetRegNoOrId);
      const primaryRecipient =
        options?.recipient || (options?.direction === "sent" ? targetRegNoOrId : currentRegNo);

      try {
        await del("/api/user/remove-connection", {
          data: {
            sender: primarySender,
            recipient: primaryRecipient,
            isConnectionRemove: true,
          },
        });
      } catch (error: any) {
        // Retry reverse direction if initial lookup returned 404 (sent vs received connection)
        if (error?.response?.status === 404 && !options?.sender && !options?.recipient) {
          try {
            await del("/api/user/remove-connection", {
              data: {
                sender: primaryRecipient,
                recipient: primarySender,
                isConnectionRemove: true,
              },
            });
          } catch (retryError: any) {
            console.error("Error removing connection (reverse retry):", retryError);
            toast.error(retryError?.response?.data?.message || "Failed to remove connection");
            throw retryError;
          }
        } else {
          console.error("Error removing connection:", error);
          toast.error(error?.response?.data?.message || "Failed to remove connection");
          throw error;
        }
      }

      setAcceptedUsers((prevUsers) =>
        prevUsers.filter(
          (user) => user?._id !== targetRegNoOrId && user?.registration_no !== targetRegNoOrId
        )
      );
      toast.success("Connection removed successfully");
    },
    []
  );

  const value = useMemo(
    () => ({ acceptedUsers, acceptUser, removeUser }),
    [acceptedUsers, acceptUser, removeUser]
  );

  return (
    <InterestContext.Provider value={value}>
      {children}
    </InterestContext.Provider>
  );
};
