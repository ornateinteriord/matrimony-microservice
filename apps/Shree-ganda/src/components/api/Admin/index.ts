// hooks/useUserProfileQuery.js
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { get, post, put } from "../authHooks";
import { toast } from "react-toastify";


export const useUpgradeUserType = () => {
  const queryClient = useQueryClient();
  return useMutation({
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
  return useMutation({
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
   return useMutation({
    mutationFn: async ({ page, pageSize }) => {
      const response = await post("/api/admin/image-verification", {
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

export const getAllUserProfiles = () => {
   return useMutation({
    mutationFn: async ({ page, pageSize, status, userType, fromDate, toDate, search }: any) => {
      const payload: Record<string, any> = { page, pageSize };
      if (status && status !== "all" && status !== "status") payload.status = status;
      if (userType && userType !== "all") payload.userType = userType;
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
  return useMutation({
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
  return useMutation({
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
 return useMutation({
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
   return useMutation({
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
  return useMutation({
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

export const usePromoters = () => {
  return useQuery({
    queryKey: ['promoters'],
    queryFn: async () => {
      const response = await get('/api/admin/all-promoters');
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch promoters');
      }
      return response.Promoters; 
    },
  });
};


export const useUpdatePromoterStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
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

  return useMutation({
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
  return useMutation({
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
