import { useState, useMemo, useCallback, ReactNode } from "react";
import ProfileContext from "./ProfileContext";
import { get } from "../api/authHooks";

const readInitialProfile = () => {
  try {
    const savedProfile = localStorage.getItem("currentProfile");
    return savedProfile ? JSON.parse(savedProfile) : null;
  } catch {
    return null;
  }
};

const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfileState] = useState<any>(readInitialProfile);

  const getProfileByRegistrationNo = useCallback(async (registrationNo: string) => {
    if (!registrationNo) {
      throw new Error("Registration number is required");
    }

    try {
      const response = await get(`/api/user/profile/${encodeURIComponent(registrationNo)}`);
      const profileData = response?.data ?? response;

      if (!profileData?.registration_no && !profileData?.ref_no) {
        throw new Error("Invalid profile data received from server");
      }

      return profileData;
    } catch (error) {
      console.error("Profile fetch error:", error);
      throw error;
    }
  }, []);

  const setProfile = useCallback((newProfile: any) => {
    try {
      if (newProfile) {
        localStorage.setItem("currentProfile", JSON.stringify(newProfile));
      } else {
        localStorage.removeItem("currentProfile");
      }
    } catch {
      // Ignore storage failures
    }
    setProfileState(newProfile);
  }, []);

  const contextValue = useMemo(
    () => ({
      profile,
      getProfileByRegistrationNo,
      setProfile,
    }),
    [profile, getProfileByRegistrationNo, setProfile]
  );

  return (
    <ProfileContext.Provider value={contextValue}>
      {children}
    </ProfileContext.Provider>
  );
};

export default ProfileProvider;
