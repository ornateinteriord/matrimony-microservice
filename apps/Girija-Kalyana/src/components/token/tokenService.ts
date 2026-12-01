import { jwtDecode } from "jwt-decode";

export interface CustomJwtPayload {
  promoter_id?: string;
  username?: string;
  user_role?: string;
  ref_no?: string;
  user_id?: string | number;
  first_name?: string;
  last_name?: string;
  status?: string;
  user_status?: string;
  otherInfo?: string;
  [key: string]: any;
}

class TokenService {
  static setToken(token: string) {
    if (!token || token === "undefined" || token === "null") {
      this.removeToken();
      return;
    }
    localStorage.setItem("token", token);
  }

  static isValidToken(): boolean {
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "undefined" || token === "null" || token.trim() === "") {
        return false;
      }
      const decoded: any = jwtDecode(token);
      if (!decoded) {
        this.removeToken();
        return false;
      }
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        this.removeToken();
        return false;
      }
      return true;
    } catch {
      this.removeToken();
      return false;
    }
  }

  static getToken(): string | null {
    if (!this.isValidToken()) {
      return null;
    }
    return localStorage.getItem("token");
  }

  static decodeToken<T = CustomJwtPayload>(): T | null {
    if (!this.isValidToken()) return null;
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
      const decoded = jwtDecode<T>(token);
      return decoded;
    } catch (error) {
      console.error("Invalid token", error);
      this.removeToken();
      return null;
    }
  }

  static getRole(): string | null {
    const decoded = this.decodeToken();
    return decoded?.user_role || null;
  }

  static getRegistrationNo(): string | null {
    const decoded = this.decodeToken();
    return decoded?.ref_no || null;
  }

  static getUserId(): string | number | null {
    const decoded = this.decodeToken();
    return decoded?.user_id || null;
  }

  static getUser(): CustomJwtPayload | null {
    const decoded = this.decodeToken();
    return decoded || null;
  }

  static removeToken() {
    localStorage.removeItem("token");
  }
}

export default TokenService;
 