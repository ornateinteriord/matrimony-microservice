// hooks/useUserProfileQuery.js
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { get, post, put, del } from "../authHooks";
import { toast } from "../../../utils/toast";


export const useUpgradeUserType = () => {
  const queryClient = useQueryClient();
  return useMutation<any, any, any>({
    mutationFn: async ({ userType, amountPaid, paidType, referenceNumber, registration_no, endDate }) => {
      const response = await post(`/api/admin/upgrade-user-type/${registration_no}`, {
        userType,
        amountPaid,
        paidType,
        referenceNumber,
        ...(endDate ? { endDate } : {}),
      });
      if (response?.success) {
        return response;
      } else {
        throw new Error(response?.message || "Failed to upgrade user");
      }
    },
    onSuccess: (response) => {
      if (response?.success) {
        toast.success(response?.message || "User upgraded successfully");
        queryClient.invalidateQueries({ queryKey: ["profiles"] });
        queryClient.invalidateQueries({ queryKey: ["renewalProfiles"] });
        queryClient.invalidateQueries({ queryKey: ["allUsers"] });
      } else {
        toast.error(response?.message || "Failed to upgrade user");
      }
    },
    onError: (err) => {
      const errorMessage = err?.response?.data?.message || err?.message || "Upgrade failed";
      toast.error(errorMessage);
    },
  });
};

export const getRenewalProfiles = () => {
  return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize, search = "" }) => {
      const response = await get("/api/admin/renewal-profiles", {
        page,
        pageSize,
        search,
      });
      
      if (response?.success) {
        return response;
      } else {
        throw new Error(response?.message || "Failed to fetch renewal profiles");
      }
    },
  });
};

export const getAllUserImageVerification = () => {
   return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize, search }) => {
      const payload: Record<string, any> = { page, pageSize };
      if (search && String(search).trim()) payload.search = String(search).trim();
      const response = await post("/api/admin/image-verification", payload);
      if (response?.success) {
        return response;

      } else {
        throw new Error(response?.message || "Failed to fetch users");
      }
    },
  });
};

export const getAllUserProfiles = () => {
   return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize, status, userType, promoterId, fromDate, toDate, search }) => {
      const payload: Record<string, any> = { page, pageSize };
      if (status && status !== "all" && status !== "status") payload.status = status;
      if (userType && userType !== "all") payload.userType = userType;
      if (promoterId && promoterId !== "all") payload.promoterId = promoterId;
      if (fromDate) payload.fromDate = fromDate;
      if (toDate) payload.toDate = toDate;
      if (search && String(search).trim()) payload.search = String(search).trim();
      const response = await post("/api/admin/all-user-details", payload);
      if (response?.success) {
        return response;
      } else {
        throw new Error(response?.message || "Failed to fetch users");
      }
    },
  });
};

export const UpgradeUserStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<any, any, any>({
    mutationFn: async ({ regno, status, image_verification,isProfileUpdate }) => {
      const response = await put(`/api/admin/upgrade-user/${regno}`, {
        status,
        image_verification,
        isProfileUpdate
      });
      return response;
    },
    onSuccess: (response) => {
      if (response?.success) {
        toast.success(response.message);
        queryClient.invalidateQueries({ queryKey: ["profiles"] });
      } else {
        toast.error(response?.message);
      }
    },
    onError: (err) => {
      const errorMessage = err.response?.data?.message;
      toast.error(errorMessage);
    },
  });
};

export const UserResetPassword = () => {
  const queryClient = useQueryClient();
  return useMutation<any, any, any>({
    mutationFn: async ({ regno, password }) => {
      const response = await put(`/api/admin/reset-password/${regno}`, {
        password,
      });
      return response;
    },
    onSuccess: (response) => {
      if (response?.success) {
        toast.success(response.message);
        queryClient.invalidateQueries({ queryKey: ["profiles"] });
      } else {
        toast.error(response?.message);
      }
    },
    onError: (err) => {
      const errorMessage = err.response?.data?.message;
      toast.error(errorMessage);
    },
  });
};

export const getAllAssistanceTransactions = () => {
  return useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      const response = await get("/api/admin/all-Assistance-transactions");
      if (response.success) {
        return response.transactions;
      } else {
        throw new Error(response.message);
      }
    },
  });
};
export const getAllUserCounts = () => {
  return useQuery({
    queryKey: ["user-counts"],
    queryFn: async () => {
      const response = await get("/api/admin/dashboard-stats");
      if (response.success) {
        return response.counts;
      } else {
        throw new Error(response.message);
      }
    },
  });
};
export const getAllAssistancePending = () => {
 return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize }) => {
      const response = await post("/api/admin/assistance-pending", {
        page,
        pageSize,
      });
      if (response?.success) {
        return response;
      
      } else {
        throw new Error(response?.message || "Failed to fetch users");
      }
    },
  });
};
export const getAllAssistanceSuccess = () => {
   return useMutation<any, any, any>({
    mutationFn: async ({ page, pageSize }) => {
      const response = await post("/api/admin/assistance-success", {
        page,
        pageSize,
      });
      if (response?.success) {
        return response;
      
      } else {
        throw new Error(response?.message || "Failed to fetch users");
      }
    },
  });
};
export const useOnlineTransactions = () => {
  return useQuery({
    queryKey: ["online-transactions"],
    queryFn: async () => {
      const response = await get("/api/admin/online-transactions");

      if (!response.success) {
        throw new Error(
          response.message || "Failed to fetch online transactions"
        );
      }

      console.log("API response:", response);
      return response.data; // This should be your array of transactions
    },
  });
};

export const useUpdateOnlineTransactionStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<any, any, any>({
    mutationFn: async ({ id, status, activateUser, usertype }) => {
      const response = await put(`/api/admin/online-transactions/${id}/update-status`, {
        status,
        activateUser,
        usertype,
      });
      if (response?.success) {
        return response;
      } else {
        throw new Error(response?.message || "Failed to update transaction status");
      }
    },
    onSuccess: (response) => {
      if (response?.success) {
        toast.success(response?.message || "Transaction updated successfully");
        queryClient.invalidateQueries({ queryKey: ["online-transactions"] });
        queryClient.invalidateQueries({ queryKey: ["profiles"] });
        queryClient.invalidateQueries({ queryKey: ["renewalProfiles"] });
        queryClient.invalidateQueries({ queryKey: ["allUsers"] });
      } else {
        toast.error(response?.message || "Failed to update transaction");
      }
    },
    onError: (err) => {
      const errorMessage = err?.response?.data?.message || err?.message || "Update failed";
      toast.error(errorMessage);
    },
  });
};

export const usePromotersEarnings = () => {
  return useQuery({
    queryKey: ['promoters-earnings'],
    queryFn: async () => {
      const response = await get('/api/admin/all-promoters-earnings');
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch promoter earnings');
      }
      return {
        aggregatedEarnings: response.Earnings || []
      };
    },
  });
};
export const useAllPromotersData = (promoterId, enabled) => {
  return useQuery({
    queryKey: ['promoter-transactions', promoterId],
    queryFn: async () => {
      const response = await get(`/api/admin/all-promoter-users/${promoterId}`);
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch promoter transactions');
      }
      return response.records || [];
    },
    enabled: !!promoterId && enabled, 
  });
};


export const usePromotersTransactions = () => {
  return useQuery({
    queryKey: ['promoters-transactions'],
    queryFn: async () => {
      const response = await get('/api/admin/all-promoters-transactions');
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch promoter transactions');
      }
      return response.Transactions;
    },
  });
};

export const usePromoters = (status?: string) => {
  const normalizedStatus = status ? String(status).trim() : "";
  return useQuery({
    queryKey: ['promoters', normalizedStatus || 'all'],
    queryFn: async () => {
      const response = await get(
        '/api/admin/all-promoters',
        normalizedStatus ? { status: normalizedStatus } : undefined
      );
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch promoters');
      }
      return response.Promoters; 
    },
  });
};


export const useUpdatePromoterStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<any, any, any>({
    mutationFn: async ({ id, status }) => {
      const response = await put(`/api/admin/promoters/${id}/status`, { status });
      return response;
    },
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Status updated successfully");
        queryClient.invalidateQueries({ queryKey: ["promoters"] });
      } else {
        toast.error(data.message || "Failed to update status");
      }
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Error updating status");
    },
  });
};

export const useAddPromoter = () => {
  const queryClient = useQueryClient();

  return useMutation<any, any, any>({
    mutationFn: async (data) => {
      const response = await post("/api/admin/add-promoter", data);
      if (!response?.success) {
        throw new Error(response?.message || "Failed to add promoter");
      }
      return response;
    },
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Promoter added successfully");
        queryClient.invalidateQueries({ queryKey: ["promoters"] });
      } else {
        toast.error(data.message || "Failed to add promoter");
      }
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message || error?.message || "Error adding promoter";
      toast.error(errorMessage);
    },
  });
};

export const getPromoterUsersStats = () => {
  return useQuery({
    queryKey: ["promoter-user-stats"],
    queryFn: async () => {
      const response = await get("/api/admin/promoter-user-stats");
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message);
      }
    },
  });
};

export const getPromoterUsersList = (promoterId) => {
  return useQuery({
    queryKey: ["promoter-users-list",promoterId],
    queryFn: async () => {
      const response = await get(`/api/admin/promoter-users/${promoterId}`);
      if (response.success) {
        return response.users;
      } else {
        throw new Error(response.message);
      }
    },
    enabled: false
  });
};
export const getAllNews = () => {
  return useQuery({
    queryKey: ["news"],
    queryFn: async () => {
      const response = await get("/api/admin/all-news");
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message);
      }
    },
  });
};


export const useAddNews = () => {
  const queryClient = useQueryClient();
  return useMutation<any, any, any>({
    mutationFn: async (formData) => {
      const response = await post("/api/admin/add-news",formData);
      return response;
    },
    onSuccess: (response) => {
      if (response?.success) {
        toast.success(response.message);
        queryClient.invalidateQueries({ queryKey: ["news"] });
      } else {
        toast.error(response?.message);
      }
    },
    onError: (err) => {
      const errorMessage = err.response?.data?.message;
      toast.error(errorMessage);
    },
  });
};

export interface AdminNotificationItem {
  _id: string;
  type: string;
  category: "users" | "payments" | "verification" | "promoters" | string;
  title: string;
  message: string;
  target_reg_no?: string;
  target_name?: string;
  actor_role?: string;
  actor_id?: string;
  action_route?: string;
  metadata?: Record<string, any>;
  is_read: boolean;
  read_at?: string;
  createdAt?: string;
}

export interface AdminNotificationsParams {
  page?: number;
  pageSize?: number;
  category?: string;
  type?: string;
  status?: "unread" | "read" | "all";
  search?: string;
}

export const useAdminNotifications = (params: AdminNotificationsParams = {}, enabled = true) => {
  return useQuery({
    queryKey: ["admin-notifications", params],
    queryFn: async () => {
      const cleanParams: Record<string, any> = {};
      if (params.page !== undefined) cleanParams.page = params.page;
      if (params.pageSize !== undefined) cleanParams.pageSize = params.pageSize;
      if (params.category && params.category !== "all") cleanParams.category = params.category;
      if (params.type && params.type !== "all") cleanParams.type = params.type;
      if (params.status && params.status !== "all") cleanParams.status = params.status;
      if (params.search?.trim()) cleanParams.search = params.search.trim();
      const response = await get("/api/admin/notifications", cleanParams);
      if (response?.success) {
        return response;
      }
      return {
        success: true,
        notifications: [],
        unreadCount: 0,
        totalRecords: 0,
        currentPage: params.page ?? 0,
        pageSize: params.pageSize ?? 20,
      };
    },
    enabled,
  });
};

export const useAdminUnreadNotificationCount = (enabled = true) => {
  return useQuery({
    queryKey: ["admin-notifications-unread-count"],
    queryFn: async () => {
      const response = await get("/api/admin/notifications/unread-count");
      return Number(response?.unreadCount ?? 0);
    },
    enabled,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation<any, any, string>({
    mutationFn: async (id: string) => {
      return await put(`/api/admin/notifications/${id}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count"] });
      queryClient.invalidateQueries({ queryKey: ["user-counts"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to mark alert as read");
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation<any, any, { category?: string; ids?: string[] } | void>({
    mutationFn: async (payload) => {
      return await put("/api/admin/notifications/mark-all-read", payload || {});
    },
    onSuccess: (res: any) => {
      toast.success(res?.message || "Notifications marked as read");
      queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count"] });
      queryClient.invalidateQueries({ queryKey: ["user-counts"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to mark all as read");
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  return useMutation<any, any, string>({
    mutationFn: async (id: string) => {
      return await del(`/api/admin/notifications/${id}`);
    },
    onSuccess: () => {
      toast.success("Alert removed");
      queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count"] });
      queryClient.invalidateQueries({ queryKey: ["user-counts"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to remove alert");
    },
  });
};
