import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "../../../utils/toast";
import { del, get, post, put } from "../authHooks";
import TokenService from "../../token/tokenService";
import axios from "axios";

export interface InterestCountsResponse {
  received: number;
  sent: number;
  accepted: number;
}

export interface UserInteractionSets {
  receivedSenderIds: string[];
  sentRecipientIds: string[];
  connectedIds: string[];
  actedOnIds: string[];
  receivedProfiles: any[];
  receivedTotalRecords: number;
}

export interface SwipeLikeInput {
  selfRegNo: string;
  targetRegNo: string;
  isIncomingPending?: boolean;
  message?: string;
}

export interface SwipeLikeResult {
  matched: boolean;
  status: "pending" | "accepted";
  data: any;
}

export interface PromoCheckResponse {
  success: boolean;
  message: string;
  data?: {
    promocode: string;
    code: string;
    discount: number;
    promoterName: string;
    isValid: boolean;
    status: string;
  };
}

const invalidateInterestQueries = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({ queryKey: ["interestStatus"] });
  queryClient.invalidateQueries({ queryKey: ["interestCounts"] });
  queryClient.invalidateQueries({ queryKey: ["sentInterests"] });
  queryClient.invalidateQueries({ queryKey: ["receivedInterests"] });
  queryClient.invalidateQueries({ queryKey: ["acceptedInterests"] });
  queryClient.invalidateQueries({ queryKey: ["connections"] });
  queryClient.invalidateQueries({ queryKey: ["userInteractionIds"] });
};

const extractProfileRegNo = (profileOrReg: any): string => {
  if (!profileOrReg) return "";
  if (typeof profileOrReg === "string") return profileOrReg.trim();
  return String(profileOrReg.registration_no || profileOrReg.ref_no || "").trim();
};

export const extractInteractionSets = ({
  received = [],
  sent = [],
  connections = [],
  selfRegNo = "",
  receivedTotalRecords,
}: {
  received?: any[];
  sent?: any[];
  connections?: any[];
  selfRegNo?: string;
  receivedTotalRecords?: number;
}): UserInteractionSets => {
  const self = String(selfRegNo || "").trim();

  const receivedSenderSet = new Set<string>();
  const receivedProfiles: any[] = [];
  for (const item of received) {
    const senderReg = extractProfileRegNo(item?.sender);
    if (senderReg && senderReg !== self) {
      receivedSenderSet.add(senderReg);
    }
    if (item?.sender && typeof item.sender === "object") {
      receivedProfiles.push({ ...item.sender, _interestId: item._id });
    }
  }

  const sentRecipientSet = new Set<string>();
  for (const item of sent) {
    const recipientReg =
      extractProfileRegNo(item?.recipient) || extractProfileRegNo(item?.recipientdata);
    if (recipientReg && recipientReg !== self) {
      sentRecipientSet.add(recipientReg);
    }
  }

  const connectedSet = new Set<string>();
  for (const conn of connections) {
    const senderReg = extractProfileRegNo(conn?.sender);
    const recipientReg = extractProfileRegNo(conn?.recipient);
    const profileReg = extractProfileRegNo(conn?.profile);
    const otherReg =
      senderReg && self && senderReg === self
        ? recipientReg || profileReg
        : senderReg || profileReg;
    if (otherReg && otherReg !== self) {
      connectedSet.add(otherReg);
    }
  }

  const actedOnSet = new Set<string>([...sentRecipientSet, ...connectedSet]);

  return {
    receivedSenderIds: Array.from(receivedSenderSet),
    sentRecipientIds: Array.from(sentRecipientSet),
    connectedIds: Array.from(connectedSet),
    actedOnIds: Array.from(actedOnSet),
    receivedProfiles,
    receivedTotalRecords:
      typeof receivedTotalRecords === "number" ? receivedTotalRecords : received.length,
  };
};

// Direct page fetchers (usable from React Query hooks and multi-page deck prefetchers)
export const fetchMyMatchesPage = async ({
  page = 0,
  pageSize = 12,
}: {
  page?: number;
  pageSize?: number;
}) => {
  const response = await post("/api/user/my-matches", { page, pageSize });
  if (response?.success) {
    return response;
  }
  throw new Error(response?.message || "Failed to fetch matches");
};

export const fetchAllUsersProfilesPage = async ({
  page = 0,
  pageSize = 12,
  gender,
  city,
  nativeLocation,
  workLocation,
  workCountry,
  country,
  caste,
  education,
  maritalStatus,
  diet,
  verifiedOnly,
}: {
  page?: number;
  pageSize?: number;
  gender?: string;
  city?: string;
  nativeLocation?: string;
  workLocation?: string;
  workCountry?: string;
  country?: string;
  caste?: string;
  education?: string;
  maritalStatus?: string;
  diet?: string;
  verifiedOnly?: boolean;
}) => {
  const response = await post("/api/user/all-users-profiles", {
    page,
    pageSize,
    ...(gender && gender !== "all" ? { gender } : {}),
    ...(city ? { city } : {}),
    ...(nativeLocation ? { nativeLocation } : {}),
    ...(workLocation ? { workLocation } : {}),
    ...(workCountry ? { workCountry } : {}),
    ...(country ? { country } : {}),
    ...(caste ? { caste } : {}),
    ...(education ? { education } : {}),
    ...(maritalStatus ? { maritalStatus } : {}),
    ...(diet ? { diet } : {}),
    ...(verifiedOnly ? { verifiedOnly: true } : {}),
  });
  if (response?.success) {
    return response;
  }
  throw new Error(response?.message || "Failed to fetch users");
};

// Get all user profiles
export const useGetAllUsersProfiles = () => {
  return useMutation<any, any, any>({
    mutationFn: async (params: any) => {
      return await fetchAllUsersProfilesPage(params || {});
    },
  });
};

export const useDeleteImage = () => {
  return useMutation<any, any, any>({
    mutationFn: async ({ regNo }: any) => {
      const response = await del(`/api/user/delete-image/${regNo}`);
      if (response?.success) {
        return response;
      } else {
        throw new Error(response?.message || "Failed to delete image");
      }
    },
  });
};

export const useGetMyMatches = () => {
  return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize }: any) => {
      return await fetchMyMatchesPage({ page, pageSize });
    },
  });
};

export interface UseSearchProfilesOptions {
  enabled?: boolean;
  limit?: number;
}

export const useGetSearchProfiles = (
  input?: any,
  isAdmin = false,
  options?: UseSearchProfilesOptions
) => {
  const trimmed = String(input ?? "").trim();
  const limit = options?.limit;
  const autoEnabled = Boolean(options?.enabled && trimmed.length > 0);

  return useQuery({
    queryKey: ["searchProfiles", trimmed, isAdmin, limit ?? null],
    queryFn: async ({ signal }) => {
      if (!trimmed) return [];

      const token = TokenService.getToken();
      const endpoint = isAdmin ? "/api/admin/search" : "/api/user/search";

      try {
        const res = await axios.get(endpoint, {
          baseURL: import.meta.env.VITE_API_URL,
          params: {
            input: trimmed,
            ...(limit ? { limit } : {}),
          },
          headers: {
            "Content-Type": "application/json",
            "x-project": "girijakalyana",
            "x-project-name": "Girija-Kalyana",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          signal,
        });

        const response = res.data;
        if (response?.success) {
          return Array.isArray(response.users) ? response.users : [];
        }
        throw new Error(
          response?.message || response?.data?.error?.message || "Failed to search profiles"
        );
      } catch (error: any) {
        if (error?.response?.status === 401) {
          TokenService.removeToken();
          window.location.href = "/";
        }
        throw error;
      }
    },
    enabled: autoEnabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    retry: 1,
  });
};

// Get single member details
export const useGetMemberDetails = (reg_No?: any) => {
  return useQuery({
    queryKey: ["userDetails", reg_No],
    queryFn: async () => {
      const response = await get(`/api/user/profile/${reg_No}`);
      if (response?.success) {
        return response.data;
      } else {
        throw new Error(response?.message || "Failed to fetch member details");
      }
    },
    enabled: !!reg_No,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });
};

// Update user profile
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation<any, any, any>({
    mutationFn: async (data: any) => {
      const reg_No = TokenService.getRegistrationNo();
      return await put(`/api/user/update-profile/${reg_No}`, data);
    },
    onSuccess: (response: any) => {
      if (response?.success) {
        const reg_No = TokenService.getRegistrationNo();
        toast.success(response.message);
        queryClient.invalidateQueries({ queryKey: ["userDetails", reg_No] });
        queryClient.invalidateQueries({ queryKey: ["myMatches"] });
      }
    },
    onError: (err: any) => {
      const errorMessage = err?.response?.data?.message || err?.message || "Update failed";
      toast.error(errorMessage);
    },
  });
};

// Express interest mutation (fixed unwrapped response + proper query invalidation)
export const useExpressInterest = () => {
  const queryClient = useQueryClient();

  return useMutation<any, any, any>({
    mutationFn: async ({ sender, recipient, message }: any) => {
      const response = await post("/api/user/interest", {
        sender,
        recipient,
        message,
      });
      return response?.data ?? response;
    },
    onSuccess: () => {
      toast.success("Interest expressed successfully!");
      invalidateInterestQueries(queryClient);
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || "";
      const status = error?.response?.status;

      if (
        status === 409 ||
        errorMessage.includes("already expressed") ||
        errorMessage.includes("Interest already exists")
      ) {
        toast.info("You have already expressed interest to this user.");
      } else {
        toast.error("Failed to express interest. Please try again.");
      }
    },
  });
};

// Swipe-Right / Express-Interest with automatic Mutual Match detection & acceptance
export const useSwipeLikeAction = () => {
  const queryClient = useQueryClient();

  return useMutation<SwipeLikeResult, any, SwipeLikeInput>({
    mutationFn: async ({
      selfRegNo,
      targetRegNo,
      isIncomingPending = false,
      message = "Expressed interest in you",
    }: SwipeLikeInput) => {
      if (!selfRegNo || !targetRegNo) {
        throw new Error("Sender and recipient registration numbers are required");
      }

      if (isIncomingPending) {
        const res = await put(`/api/user/interest/${targetRegNo}`, {
          recipient: selfRegNo,
          status: "accepted",
        });
        return {
          matched: true,
          status: "accepted",
          data: res?.data ?? res,
        };
      }

      try {
        const res = await post("/api/user/interest", {
          sender: selfRegNo,
          recipient: targetRegNo,
          message,
        });
        return {
          matched: false,
          status: "pending",
          data: res?.data ?? res,
        };
      } catch (err: any) {
        const statusCode = err?.response?.status;
        if (statusCode === 400 || statusCode === 409) {
          // Check whether the other user had actually already sent us a pending interest
          const statusRes = await get(
            `/api/user/interest/status/${selfRegNo}/${targetRegNo}`
          );
          const payload = statusRes?.data;
          if (payload && payload.status === "pending" && payload.isSender === false) {
            const acceptRes = await put(`/api/user/interest/${targetRegNo}`, {
              recipient: selfRegNo,
              status: "accepted",
            });
            return {
              matched: true,
              status: "accepted",
              data: acceptRes?.data ?? acceptRes,
            };
          }
        }
        throw err;
      }
    },
    onSuccess: () => {
      invalidateInterestQueries(queryClient);
    },
  });
};

export const useGetReceivedInterests = (recipient?: any) => {
  const queryClient = useQueryClient();
  return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize }: any) => {
      const response = await post(`/api/user/interest/received/${recipient}`, {
        page,
        pageSize,
      });

      if (response?.success) {
        return response;
      } else {
        throw new Error(response?.message || "Failed to fetch received interests");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interestCounts"] });
    },
  });
};

export const useGetSentInterests = (sender?: any) => {
  const queryClient = useQueryClient();
  return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize }: any) => {
      const response = await post(`/api/user/interest/sent/${sender}`, {
        page,
        pageSize,
      });

      if (response?.success) {
        return response;
      } else {
        throw new Error(response?.message || "Failed to fetch sent interests");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interestCounts"] });
    },
  });
};

export const useUpdateInterestStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<any, any, any>({
    mutationFn: async ({ sender, recipient, status }: any) => {
      const response = await put(`/api/user/interest/${sender}`, {
        recipient,
        status,
      });
      return response?.data ?? response;
    },
    onSuccess: () => {
      toast.success("Interest updated successfully!");
      invalidateInterestQueries(queryClient);
    },
    onError: (_error: any) => {
      toast.error("Failed to update interest. Please try again.");
    },
  });
};

export const useGetAcceptedInterests = (recipient?: any) => {
  const queryClient = useQueryClient();
  return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize }: any) => {
      const response = await post(`/api/user/interest/accepted/${recipient}`, {
        page,
        pageSize,
      });

      if (response?.success) {
        return response;
      } else {
        throw new Error(response?.message || "Failed to fetch accepted interests");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interestCounts"] });
    },
  });
};

export const useRemoveAcceptedConnection = () => {
  const queryClient = useQueryClient();

  return useMutation<any, any, any>({
    mutationFn: ({ sender, recipient }: any) => {
      return del("/api/user/remove-connection", {
        data: {
          sender,
          recipient,
          isConnectionRemove: true,
        },
      });
    },
    onSuccess: (data: any) => {
      toast.success(data?.message || "Connection removed");
      invalidateInterestQueries(queryClient);
    },
    onError: (_error: any) => {
      toast.error("Failed to Remove Connection");
    },
  });
};

export const useCancelSentInterest = () => {
  const queryClient = useQueryClient();

  return useMutation<any, any, any>({
    mutationFn: ({ sender, recipient }: any) => {
      return del("/api/user/cancel", {
        data: {
          sender,
          recipient,
        },
      });
    },
    onSuccess: (data: any) => {
      toast.success(data?.message || "Interest cancelled");
      invalidateInterestQueries(queryClient);
    },
    onError: (_error: any) => {
      toast.error("Failed to cancel interest");
    },
  });
};

export const useImageKitUpload = (username?: any) => {
  return useMutation<any, any, any>({
    mutationFn: async (file: any) => {
      // 1. Get signature from backend
      const authRes: any = await get("/image-kit-auth");
      const { signature, expire, token } = authRes;

      // 2. Prepare form data
      const data = new FormData();
      data.append("file", file);
      data.append("fileName", username || "photo");
      data.append("publicKey", import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY);
      data.append("signature", signature);
      data.append("expire", expire);
      data.append("token", token);
      data.append("folder", "/profile-images");

      // 3. Upload to ImageKit
      const uploadRes = await axios.post(
        "https://upload.imagekit.io/api/v1/files/upload",
        data
      );

      return uploadRes.data;
    },
  });
};

const changePasswordAPI = async ({ registrationNo, oldPassword, newPassword }: any) => {
  return await post(`/api/user/change-password/${registrationNo}`, {
    oldPassword,
    newPassword,
  });
};

export const useChangePassword = () => {
  return useMutation<any, any, any>({
    mutationFn: changePasswordAPI,
  });
};

export const useGetInterestCounts = (reg_No?: any) => {
  return useSuspenseQuery<InterestCountsResponse>({
    queryKey: ["interestCounts", reg_No],
    queryFn: async () => {
      if (!reg_No) {
        return { received: 0, sent: 0, accepted: 0 };
      }
      const data = await get(`/api/user/interest-counts/${reg_No}`);
      return {
        received: data?.received || 0,
        sent: data?.sent || 0,
        accepted: data?.accepted || 0,
      };
    },
  });
};

// Non-suspense interest counts query for navigation badges and Explore Premium teasers
export const useInterestCountsQuery = (regNo?: string | null) => {
  return useQuery<InterestCountsResponse>({
    queryKey: ["interestCounts", regNo],
    queryFn: async () => {
      const data = await get(`/api/user/interest-counts/${regNo}`);
      return {
        received: data?.received || 0,
        sent: data?.sent || 0,
        accepted: data?.accepted || 0,
      };
    },
    enabled: Boolean(regNo),
    staleTime: 45_000,
    gcTime: 5 * 60_000,
  });
};

// Aggregated user interaction IDs (received, sent, accepted) for deck exclusion & mutual match detection
export const useUserInteractionSets = (regNo?: string | null) => {
  return useQuery<UserInteractionSets>({
    queryKey: ["userInteractionIds", regNo],
    queryFn: async () => {
      if (!regNo) {
        return extractInteractionSets({});
      }

      try {
        const compact = await get(`/api/user/interaction-sets/${regNo}`);
        if (compact?.success && compact?.data) {
          const d = compact.data;
          const receivedSenderIds: string[] = Array.isArray(d.receivedSenderIds) ? d.receivedSenderIds : [];
          const sentRecipientIds: string[] = Array.isArray(d.sentRecipientIds) ? d.sentRecipientIds : [];
          const connectedIds: string[] = Array.isArray(d.connectedIds) ? d.connectedIds : [];
          const actedSet = new Set<string>([
            ...receivedSenderIds,
            ...sentRecipientIds,
            ...connectedIds,
          ]);
          return {
            receivedSenderIds,
            sentRecipientIds,
            connectedIds,
            actedOnIds: Array.from(actedSet),
            receivedProfiles: Array.isArray(d.receivedProfiles) ? d.receivedProfiles : [],
            receivedTotalRecords:
              typeof d.receivedTotalRecords === "number"
                ? d.receivedTotalRecords
                : receivedSenderIds.length,
          };
        }
      } catch (err: any) {
        if (err?.response?.status && err.response.status !== 404) {
          // Fall back cleanly if endpoint isn't deployed yet
        }
      }

      const [receivedRes, sentRes, connectionsRes] = await Promise.allSettled([
        post(`/api/user/interest/received/${regNo}`, { page: 0, pageSize: 200 }),
        post(`/api/user/interest/sent/${regNo}`, { page: 0, pageSize: 200 }),
        get(`/api/user/connections/${regNo}`, { page: 0, pageSize: 200, userId: regNo }),
      ]);

      const receivedData = receivedRes.status === "fulfilled" ? receivedRes.value : null;
      const sentData = sentRes.status === "fulfilled" ? sentRes.value : null;
      const connectionsData = connectionsRes.status === "fulfilled" ? connectionsRes.value : null;

      return extractInteractionSets({
        received: receivedData?.content || [],
        sent: sentData?.content || [],
        connections: connectionsData?.content || [],
        selfRegNo: regNo,
        receivedTotalRecords: receivedData?.totalRecords,
      });
    },
    enabled: Boolean(regNo),
    staleTime: 45_000,
    gcTime: 5 * 60_000,
  });
};

export const useCheckPromoCode = () => {
  return useMutation<PromoCheckResponse, any, string>({
    mutationFn: async (code: string) => {
      const trimmed = String(code || "").trim().toUpperCase();
      if (!trimmed) {
        throw new Error("Promocode is required");
      }
      return await post("/api/promoter/promocheck", { promocode: trimmed });
    },
  });
};

export const useGetConnectionsQuery = (
  userId?: string | null,
  page = 1,
  pageSize = 6
) => {
  return useQuery({
    queryKey: ["connections", userId, page, pageSize],
    queryFn: async () => {
      const response = await get(`/api/user/connections/${userId}`, {
        page,
        pageSize,
        userId,
      });

      if (response?.success) {
        return {
          connections: response.content || [],
          currentPage: response.currentPage,
          pageSize: response.pageSize,
          totalRecords: response.totalRecords,
        };
      }
      throw new Error(response?.message || "Failed to fetch connections");
    },
    enabled: Boolean(userId),
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    placeholderData: keepPreviousData,
    retry: 1,
  });
};

export const useGetConnections = () => {
  return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize, userId }: any) => {
      const response = await get(`/api/user/connections/${userId}`, {
        page,
        pageSize,
        userId,
      });

      if (response?.success) {
        return {
          connections: response.content || [],
          currentPage: response.currentPage,
          pageSize: response.pageSize,
          totalRecords: response.totalRecords,
        };
      } else {
        throw new Error(response?.message || "Failed to fetch connections");
      }
    },
  });
};
