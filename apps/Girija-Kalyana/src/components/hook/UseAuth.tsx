import { useEffect, useState } from "react";
import TokenService from "../token/tokenService";

const useAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(
    TokenService.isValidToken()
  );

  useEffect(() => {
    const handleStorageChange = () => {
      setIsLoggedIn(TokenService.isValidToken());
    };

    handleStorageChange();
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return { isLoggedIn };
};

export default useAuth;
